import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { connectToDatabase } from '../src/config/database.mjs'

const mode = process.argv[2]
const metadataPath = process.argv[3]

const BATCH_SIZE = 100
const MIB = 1024 ** 2

let client
let cursor
let sampler
let stage = 'Configuration'

function mib(bytes) {
  return Number((bytes / MIB).toFixed(2))
}

try {
  assert.ok(['array', 'cursor'].includes(mode))
  assert.ok(metadataPath)
  assert.equal(typeof global.gc, 'function')

  assert.equal(
    process.env.MONGODB_DB_NAME,
    'express_studio_hw08'
  )

  const metadata = JSON.parse(
    await readFile(resolve(metadataPath), 'utf8')
  )

  assert.equal(metadata.database, 'express_studio_hw08')
  assert.equal(metadata.collection, 'articles')
  assert.equal(metadata.expectedDocuments, 10000)

  assert.match(
    metadata.runId,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  )

  assert.equal(
    metadata.author,
    `HW08 Benchmark ${metadata.runId}`
  )

  stage = 'Atlas connection'

  const connection = await connectToDatabase()
  client = connection.client

  const { db } = connection

  assert.equal(db.databaseName, metadata.database)

  const collection = db.collection(metadata.collection)

  const filter = { author: metadata.author }

  const options = {
    projection: {
      _id: 1,
      title: 1,
      description: 1,
      category: 1,
      author: 1
    },
    sort: { _id: 1 },
    batchSize: BATCH_SIZE,
    limit: metadata.expectedDocuments,
    maxTimeMS: 10000
  }

  stage = 'Dataset verification'

  assert.equal(
    await collection.countDocuments(filter),
    metadata.expectedDocuments
  )

  await db.command({ ping: 1 })

  global.gc()

  const baseline = process.memoryUsage()

  let peakHeap = baseline.heapUsed
  let peakRss = baseline.rss

  function sampleMemory() {
    const memory = process.memoryUsage()

    peakHeap = Math.max(peakHeap, memory.heapUsed)
    peakRss = Math.max(peakRss, memory.rss)
  }

  const hash = createHash('sha256')

  let processed = 0
  let payloadBytes = 0
  let firstDocumentMs = null

  const started = performance.now()

  function processDocument(document) {
    if (firstDocumentMs === null) {
      firstDocumentMs = performance.now() - started
    }

    const serialized = JSON.stringify(document) + '\n'

    hash.update(serialized)

    payloadBytes += Buffer.byteLength(serialized)
    processed += 1

    if (processed % BATCH_SIZE === 0) {
      sampleMemory()
    }
  }

  sampler = setInterval(sampleMemory, 10)

  stage = 'Benchmark measurement'

  cursor = collection.find(filter, options)

  if (mode === 'array') {
    const documents = await cursor.toArray()

    sampleMemory()

    for (const document of documents) {
      processDocument(document)
    }

    sampleMemory()
  } else {
    for await (const document of cursor) {
      processDocument(document)
    }

    sampleMemory()
  }

  const durationMs = performance.now() - started

  clearInterval(sampler)
  sampler = undefined

  assert.equal(processed, metadata.expectedDocuments)

  const result = {
    mode,
    documents: processed,
    batchSize: BATCH_SIZE,
    payloadBytes,
    durationMs: Number(durationMs.toFixed(2)),
    firstDocumentMs: Number(firstDocumentMs.toFixed(2)),
    baselineHeapMiB: mib(baseline.heapUsed),
    peakHeapMiB: mib(peakHeap),
    heapIncreaseMiB: mib(peakHeap - baseline.heapUsed),
    baselineRssMiB: mib(baseline.rss),
    peakRssMiB: mib(peakRss),
    rssIncreaseMiB: mib(peakRss - baseline.rss),
    checksum: hash.digest('hex')
  }

  console.log(JSON.stringify(result))

} catch (error) {
  console.error('FAIL stage:', stage)
  console.error('Error type:', error.name)
  console.error('Error code:', error.code ?? 'N/A')

  process.exitCode = 1
} finally {
  if (sampler) clearInterval(sampler)

  try {
    if (cursor) await cursor.close()
  } finally {
    if (client) await client.close()
  }
}
