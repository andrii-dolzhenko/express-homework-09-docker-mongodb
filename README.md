# Express Studio · Homework 08 · MongoDB Cursors & Aggregation

[![CI](https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation/actions/workflows/test.yml)
[![GitHub Pages](https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation/actions/workflows/deploy-pages.yml/badge.svg?branch=main)](https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation/actions/workflows/deploy-pages.yml)
![Tests](https://img.shields.io/badge/tests-790%20passed-brightgreen)
![Line Coverage](https://img.shields.io/badge/line%20coverage-97.53%25-brightgreen)
![HTML Validation](https://img.shields.io/badge/HTML-0%20errors-brightgreen)
![CSS Validation](https://img.shields.io/badge/CSS-0%20errors-brightgreen)
![Security Audit](https://img.shields.io/badge/vulnerabilities-0-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-00ED64)

**[Repository](https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation) · [Static Demo](https://andrii-dolzhenko.github.io/express-homework-08-mongodb-cursors-aggregation/)**

GitHub Pages is a static preview with sample documents. Run Express locally for live MongoDB Atlas queries, streaming, aggregation, authentication and CRUD. The static URL is the configured publication target; availability depends on a successful Pages deployment.

## Overview

Express Studio extends Homework 07's MongoDB CRUD workspace with incremental NDJSON streaming, deterministic sorting, bounded offset pagination and server-side aggregation. It uses Express 5 and the native MongoDB Node.js Driver, without an ODM.

## Homework Requirements

| LMS requirement | Implementation and evidence |
|---|---|
| Continue the existing Express and MongoDB Atlas project | Existing CRUD, Passport, Pug/EJS and REST routes retained; separate HW08 database |
| Iterate documents using cursors rather than loading the entire result into an array | `GET /articles/database/cursor`, `for await...of`, NDJSON and HTTP backpressure |
| Sorting, limit and skip | `GET /articles/database/paginated`; allowlisted sort fields and deterministic ObjectId tie-breaker |
| At least one aggregation query | `GET /articles/database/stats`; counts, unique authors/categories, average and Top 20 |
| Demonstrate large-data handling | Six isolated benchmark measurements and a live HTTP stream of 10,000 documents |
| Document routes, technical details, examples and testing | API reference, read examples, benchmark reproduction and test commands below |
| Git repository | Source and configured CI/Pages workflows |

## Features

- Public cursor streaming, paginated reads, search and aggregation with exact-match filters.
- Safe inclusion/exclusion projections and scalar serialization.
- Incremental browser NDJSON decoding, cancellation, and a preview limited to 20 documents.
- Analytics dashboard, category distribution, pagination navigation and HTTP inspector.
- Seven authenticated MongoDB write operations carried forward from Homework 07.
- Passport Local, bcrypt, server-side sessions, responsive Pug/EJS and Light/Dark themes.
- Static fixture-based preview with live controls disabled.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 24 | JavaScript runtime and native watch mode |
| Express 5 | Web server, routing, and middleware |
| MongoDB Atlas | Cloud document database |
| MongoDB Node.js Driver 7 | Native MongoDB operations |
| Passport / passport-local | Local authentication |
| express-session | Server-side sessions |
| bcryptjs | Password hashing |
| Pug / EJS | Server-side HTML rendering |
| Vanilla JavaScript | Interactive database workspace |
| CSS | Responsive layout and Light/Dark Theme |
| Vitest 5.1.2 / Supertest 7.3.2 | Automated testing |
| JSDOM | Client behaviour tests and static preview |
| Vite 7 | Vitest test infrastructure |
| Yarn Classic | Dependency management |
| GitHub Actions | Continuous integration and static deployment |

The project was verified using Node.js 24.21.0 and Yarn 1.22.22.

## Architecture

```mermaid
flowchart TD
    Browser["Browser / Database Workspace"] --> App["Express Application"]
    App --> Router["MongoDB Router"]
    Router --> Read["Public Read Routes + Validation"]
    Router --> Auth["Passport Authentication"]
    Auth --> Guard["Write Request Protection"]
    Guard --> Validation["Input Validation"]
    Read --> Controller["MongoDB Controllers"]
    Validation --> Controller
    Controller --> Driver["MongoDB Node.js Driver"]
    Driver --> Atlas["MongoDB Atlas"]
    Controller --> JSON["JSON / NDJSON Response"]
    Controller --> EJS["EJS HTML View"]
    JSON --> Browser
    EJS --> Browser
```

| Component | Location |
|---|---|
| Express application | `src/app.mjs` |
| HTTP server entry point | `src/server.mjs` |
| MongoDB connection | `src/config/database.mjs` |
| Server lifecycle | `src/config/serverLifecycle.mjs` |
| MongoDB router | `src/routes/databaseArticles.mjs` |
| MongoDB read, aggregation and write controllers | `src/controllers/databaseArticles.mjs` |
| Server-rendered database library | `src/controllers/articles.mjs` |
| MongoDB validation | `src/middlewares/databaseValidation.mjs` |
| Passport configuration | `src/config/passport.mjs` |
| Authentication guard | `src/middlewares/requireAuth.mjs` |
| Session middleware | `src/middlewares/session.mjs` |
| Database workspace template | `src/views/articles/database.ejs` |
| Database workspace client | `src/public/js/database.js` |
| Database workspace stylesheet | `src/public/css/database.css` |

The database connection is initialized before the HTTP server starts and is stored in `app.locals.database`.

The lifecycle module closes MongoClient if HTTP startup fails and provides an idempotent graceful shutdown function.

The Express application can be imported independently without starting an HTTP listener or opening a MongoDB connection.

MongoDB routes are mounted before the legacy article router to avoid routing conflicts.

The original in-memory REST API remains independent of MongoDB Atlas.

## Installation

### Prerequisites

- Node.js 24
- Yarn Classic 1.22+
- MongoDB Atlas account
- Internet access to MongoDB Atlas

Clone the repository and install dependencies:

```bash
git clone https://github.com/andrii-dolzhenko/express-homework-08-mongodb-cursors-aggregation.git
cd express-homework-08-mongodb-cursors-aggregation
yarn install --frozen-lockfile
```

## MongoDB Atlas Configuration

### 1. Create or select a cluster

Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create or select a database cluster.

The development environment uses the following configuration:

| Setting | Value |
|---|---|
| Cluster | ExpressStudio |
| Tier | Free |
| Cloud provider | AWS |
| Region | Frankfurt (eu-central-1) |
| Database | express_studio_hw08 |
| Collection | articles |

The cluster name, provider, and region may differ in your own environment.

### 2. Configure network access

Open **Database & Network Access** and add your current public IP address to the IP Access List.

Only trusted IP addresses should be authorized.

Avoid allowing unrestricted access from all IP addresses.

### 3. Create the database and collection

Open **Data Explorer** and create:

- Database: `express_studio_hw08`
- Collection: `articles`

Insert the following 12 sample documents into an empty coursework collection (do not repeat the insertion into a populated collection):

```json
[
  {
    "title": "Getting Started with MongoDB Atlas",
    "description": "Connecting a Node.js application to a cloud database.",
    "category": "Database",
    "author": "Express Studio"
  },
  {
    "title": "Building REST APIs with Express",
    "description": "Creating modular routes, controllers, and middleware.",
    "category": "Backend",
    "author": "Express Studio"
  },
  {
    "title": "Authentication with Passport.js",
    "description": "Managing user authentication and server-side sessions.",
    "category": "Security",
    "author": "Express Studio"
  },
  {
    "title": "MongoDB Cursor Fundamentals",
    "description": "Iterating over documents without buffering the entire result set.",
    "category": "Database",
    "author": "Alice Morgan"
  },
  {
    "title": "MongoDB Aggregation Pipelines",
    "description": "Calculating collection statistics using aggregation stages.",
    "category": "Database",
    "author": "Alice Morgan"
  },
  {
    "title": "Sorting and Pagination",
    "description": "Using sort, limit, and skip for deterministic query results.",
    "category": "Database",
    "author": "Daniel Reed"
  },
  {
    "title": "MongoDB Field Projection",
    "description": "Selecting public document fields and reducing response payloads.",
    "category": "Database",
    "author": "Daniel Reed"
  },
  {
    "title": "NDJSON Response Streaming",
    "description": "Sending JSON documents incrementally over an HTTP response.",
    "category": "Backend",
    "author": "Alice Morgan"
  },
  {
    "title": "Express Error Handling",
    "description": "Returning controlled API errors without exposing internal details.",
    "category": "Backend",
    "author": "Daniel Reed"
  },
  {
    "title": "Managing HTTP Backpressure",
    "description": "Respecting writable stream capacity during incremental responses.",
    "category": "Backend",
    "author": "Emma Wilson"
  },
  {
    "title": "Preventing NoSQL Injection",
    "description": "Validating query parameters and restricting database operators.",
    "category": "Security",
    "author": "Emma Wilson"
  },
  {
    "title": "Memory-Efficient Data Processing",
    "description": "Comparing cursor iteration with array-based document processing.",
    "category": "Performance",
    "author": "Emma Wilson"
  }
]
```

MongoDB automatically generates a unique `_id` for each inserted document.

### 4. Create a database user

Create a password-authenticated application database user.

Apply the principle of least privilege:

- Role: `readWrite`
- Database: `express_studio_hw08`
- Cluster access: restrict to the selected application cluster where available.

The application does not require administrative permissions or access to unrelated databases.

HW08 uses a separate database from HW07. A dedicated database-scoped user is sufficient; the development user also retained its existing HW07 permissions for read-only integrity verification.

### 5. Configure environment variables

Open the cluster connection dialog, select **Drivers**, and choose **Node.js**.

Create a local environment file:

```bash
cp .env.example .env
chmod 600 .env
```

Configure the following values:

```dotenv
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority&authSource=admin
MONGODB_DB_NAME=express_studio_hw08
SESSION_SECRET=replace-with-a-random-secret
```

Replace the placeholders with your own MongoDB Atlas connection details.

Special characters in credentials must be percent-encoded when included in a connection URI.

Generate a secure session secret:

```bash
openssl rand -hex 32
```

If `SESSION_SECRET` is omitted, the application generates a temporary random secret.

Never commit `.env` or share database credentials.

## Running the Application

Start the development server with native Node.js watch mode:

```bash
yarn dev
```

Alternatively, start the application without automatic restart:

```bash
yarn start
```

A successful startup displays:

```text
[DATABASE] MongoDB Atlas connected
Server running at http://127.0.0.1:3000
```

| Page | Local URL |
|---|---|
| Interactive dashboard | http://127.0.0.1:3000/demo |
| Users | http://127.0.0.1:3000/users |
| In-memory articles | http://127.0.0.1:3000/articles |
| MongoDB workspace | http://127.0.0.1:3000/articles/database |
| Favicon preview | http://127.0.0.1:3000/demo/icon |

The local HTTP server binds to `127.0.0.1`.

Use the same hostname throughout authentication and workspace testing so that the browser sends the corresponding session cookie.

The live server requires a valid MongoDB configuration.

Press Ctrl+C to initiate graceful shutdown.

## Interactive MongoDB Workspace

Open `/articles/database` to access the database workspace.

The interface provides:

- Connected database metadata and document cards.
- Passport session status and a link to the authentication dashboard.
- Search filters for title, category, and author.
- Cursor streaming with cancellation, received-document counters and a bounded preview.
- Sort, order, limit and offset controls with previous/next navigation.
- Aggregation dashboard with total articles, unique authors/categories, average and Top 20.
- Inclusion and exclusion projection.
- A selector for all seven MongoDB write operations.
- Method-specific JSON request examples.
- ObjectId input for single-document operations.
- Confirmation dialogs for replacement, deletion, and bulk updates.
- HTTP request and response inspection.
- A refresh action to reload the document cards after a write.

Public users can search documents.

Write operations require a valid authenticated Passport session.

The interface blocks concurrent submissions while a request is pending and displays explicit feedback when authentication expires or a write outcome is uncertain.

## API Reference

### MongoDB endpoints

| HTTP Method | Endpoint | MongoDB Method | Authentication |
|---|---|---|---|
| GET | `/articles/database` | `find()` | Public |
| GET | `/articles/database/search` | `find()` | Public |
| GET | `/articles/database/cursor` | `find()` + async iteration | Public |
| GET | `/articles/database/paginated` | `find()` + async iteration | Public |
| GET | `/articles/database/stats` | `aggregate()` + `next()` | Public |
| POST | `/articles/database` | `insertOne()` | Required |
| POST | `/articles/database/many` | `insertMany()` | Required |
| PATCH | `/articles/database/:id` | `updateOne()` | Required |
| PATCH | `/articles/database/many` | `updateMany()` | Required |
| PUT | `/articles/database/:id` | `replaceOne()` | Required |
| DELETE | `/articles/database/:id` | `deleteOne()` | Required |
| DELETE | `/articles/database/many` | `deleteMany()` | Required |

All MongoDB routes are defined in `src/routes/databaseArticles.mjs`.

The `/many` routes are registered before their parameterized equivalents.

### Controller implementation

| MongoDB Method | Controller Function |
|---|---|
| `find()` (HTML) | `listDatabaseArticles` |
| `find()` (JSON) | `searchDatabaseArticles` |
| Cursor streaming | `streamDatabaseArticles` |
| Offset pagination | `paginateDatabaseArticles` |
| Aggregation | `getDatabaseArticleStats` |
| `insertOne()` | `insertArticle` |
| `insertMany()` | `insertArticles` |
| `updateOne()` | `updateDatabaseArticle` |
| `updateMany()` | `updateDatabaseArticles` |
| `replaceOne()` | `replaceDatabaseArticle` |
| `deleteOne()` | `deleteDatabaseArticle` |
| `deleteMany()` | `deleteDatabaseArticles` |

The HTML library controller is located in `src/controllers/articles.mjs`.

All other controllers listed above are located in `src/controllers/databaseArticles.mjs`.

### Document schema

| Field | Type | Validation |
|---|---|---|
| `_id` | MongoDB ObjectId | Generated by MongoDB |
| `title` | String | 1-120 characters |
| `description` | String | 1-2000 characters |
| `category` | String | 1-60 characters |
| `author` | String | 1-100 characters |

Text is trimmed before validation and persistence. Length limits use JavaScript UTF-16 code units (`String.length`), not grapheme counts.

Full creation and replacement requests require all four text fields.

Partial updates require at least one allowed text field.

Client-supplied identifiers, unexpected fields, nested objects, and MongoDB operators are rejected.

### Authentication and request headers

Register or sign in using `/demo` before executing write operations in the browser.

Programmatic clients must send a valid session cookie and the following headers:

```http
Content-Type: application/json
X-Database-Request: true
```

These headers are required even for a single-document DELETE without a request body.

For command-line examples, create a temporary cookie jar:

```bash
BASE_URL=http://127.0.0.1:3000
COOKIE_JAR="$(mktemp)"
chmod 600 "$COOKIE_JAR"

curl -i \
  -c "$COOKIE_JAR" \
  -H 'Content-Type: application/json' \
  --data '{
    "email": "hw08-api@example.com",
    "password": "ExampleOnly123!"
  }' \
  "$BASE_URL/auth/register"
```

Use a unique test email if the example account already exists, or authenticate through `/auth/login`.

The example password is for local coursework testing only.

Include `-b "$COOKIE_JAR"` in subsequent authenticated requests.

## Cursor Streaming, Pagination and Aggregation

All examples assume the 12-document sample collection above. Counts will differ for other datasets.

### Read parameters

| Parameter | Search | Cursor | Paginated | Stats |
|---|---|---|---|---|
| `title`, `category`, `author` | Exact match | Exact match | Exact match | Exact match |
| `fields` | Supported | Supported | Supported | Not allowed |
| `sort` | Fixed `_id` | `_id`, `title`, `category`, `author` | Same as cursor | Not allowed |
| `order` | Fixed ascending | `asc` (default), `desc` | Same as cursor | Not allowed |
| `limit` | Fixed 100 | 1–10,000 (default 100) | 1–100 (default 20) | Not allowed |
| `skip` | Not allowed | Not allowed | 0–10,000 (default 0) | Not allowed |

Filters can be combined and are trimmed; blank values, unknown keys, repeated query parameters and MongoDB operators are rejected. Numeric read parameters must be canonical non-negative decimal integers within their allowed range (no leading zeros except `0`). Sorting defaults to `_id: 1`; other sort fields append `_id` in the same direction to resolve ties. The allowed public fields are `_id`, `title`, `description`, `category`, and `author`. Inclusion and exclusion cannot be mixed except for excluding `_id` in an inclusion projection.

### GET /articles/database/cursor

The controller creates a native `find()` cursor with the validated filter, projection, sort, limit, zero skip, `batchSize: 100` and `maxTimeMS: 10000`. It iterates using `for await...of`, serializes one document at a time, and writes one JSON record followed by a newline. It does not accumulate the complete result in an application array.

```javascript
// Simplified illustration; see streamDatabaseArticles for lifecycle handling.
for await (const record of cursor) {
  const document = serializeDatabaseArticle(record, selectedFields)
  // The actual controller waits for drain when write() returns false.
  response.write(JSON.stringify(document) + '\n')
}
```

The actual controller waits for `drain` on backpressure, detects response closure, and attempts cursor cleanup in `finally`. It returns JSON HTTP 503 if a database failure occurs before headers are sent; after headers are sent it terminates the incomplete stream rather than appending an error as an article. An empty result is HTTP 200 with an empty body.

```bash
curl -fsS -N -G 'http://127.0.0.1:3000/articles/database/cursor' \
  --data-urlencode 'author=Alice Morgan' \
  --data-urlencode 'fields=title,category,-_id' \
  --data-urlencode 'sort=title' \
  --data-urlencode 'limit=3'
```

Expected HTTP 200, `Content-Type: application/x-ndjson; charset=utf-8`, `Cache-Control: no-store`, and `X-Content-Type-Options: nosniff`.

```ndjson
{"title":"MongoDB Aggregation Pipelines","category":"Database"}
{"title":"MongoDB Cursor Fundamentals","category":"Database"}
{"title":"NDJSON Response Streaming","category":"Backend"}
```

NDJSON records are newline-delimited, not a JSON array. HTTP chunk boundaries need not coincide with document boundaries. The browser uses a streaming UTF-8 decoder, validates complete lines, counts received documents, keeps at most 20 preview records, supports cancellation using `AbortController`, and releases its reader. An interrupted response is not presented as a successful completed stream.

### GET /articles/database/paginated

The same validated cursor options are used, including `skip`. The controller iterates the cursor and accumulates only the bounded page (at most 100 documents), returns JSON, and attempts to close the cursor in `finally`.

```bash
curl -fsS -G 'http://127.0.0.1:3000/articles/database/paginated' \
  --data-urlencode 'author=Alice Morgan' \
  --data-urlencode 'fields=title,-_id' \
  --data-urlencode 'sort=title' \
  --data-urlencode 'skip=1' \
  --data-urlencode 'limit=2'
```

Expected HTTP 200:

```json
{
  "count": 2,
  "skip": 1,
  "limit": 2,
  "documents": [
    {"title": "MongoDB Cursor Fundamentals"},
    {"title": "NDJSON Response Streaming"}
  ]
}
```

The `count` is the number returned, not the number of all matching documents. An offset beyond the result yields an empty page with `count: 0`. With 12 documents and limit 5, consecutive offsets 0, 5 and 10 yield 5, 5 and 2 documents. If the final page is exactly full, another page request may be needed to discover the end. Concurrent changes may shift offset-based pages.

### GET /articles/database/stats

The controller validates only the three exact-match filters. The pipeline runs in MongoDB Atlas:

1. `$match` selects matching documents.
2. `$project` retains author and category.
3. `$facet` computes four independent results: total count (`$count`), unique authors (`$group`, `$count`), category count and average (`$group`, `$sum`, `$avg`), and category distribution (`$group`, `$sum`, `$sort`, `$limit`, `$project`).
4. `aggregate()` uses `maxTimeMS: 10000` and `allowDiskUse: true`; the controller reads the single result with `next()`, normalizes absent results to zero/empty arrays, and attempts cursor cleanup.

Only nonblank string authors/categories are included in their respective group calculations; malformed or blank values are excluded from these groups but still contribute to total matched documents. Grouping uses original stored strings (not trimmed or case-normalized group keys). The average is the mean article count across all valid category groups. The breakdown is sorted by count descending, category ascending for ties, and limited to 20; global KPI values are not limited to the displayed groups.

```bash
curl -fsS 'http://127.0.0.1:3000/articles/database/stats'
```

Expected HTTP 200:

```json
{
  "totalArticles": 12,
  "uniqueAuthors": 4,
  "uniqueCategories": 4,
  "averageArticlesPerCategory": 3,
  "categories": [
    {"category": "Database", "count": 5},
    {"category": "Backend", "count": 4},
    {"category": "Security", "count": 2},
    {"category": "Performance", "count": 1}
  ]
}
```

```bash
curl -fsS -G 'http://127.0.0.1:3000/articles/database/stats' \
  --data-urlencode 'author=Alice Morgan'
```

Expected KPI: 3 articles, 1 author, 2 categories, average 1.5; Database 2, Backend 1. A nonexistent category returns HTTP 200:

```json
{"totalArticles":0,"uniqueAuthors":0,"uniqueCategories":0,"averageArticlesPerCategory":0,"categories":[]}
```

Invalid request examples:

| Request (relative to `/articles/database`) | Expected |
|---|---|
| `/cursor?limit=10001` | 400, `Invalid limit or skip parameter` |
| `/cursor?skip=1` | 400, `Invalid read parameter` |
| `/paginated?skip=-1` | 400, `Invalid limit or skip parameter` |
| `/paginated?limit=5&limit=10` | 400, `Invalid read parameter` |
| `/cursor?sort=description` | 400, `Invalid sort parameter` |
| `/cursor?fields=title,-author` | 400, `Invalid field projection` |
| `/cursor?category%5B%24ne%5D=Database` | 400, `Invalid read parameter` |
| `/stats?limit=5` | 400, `Invalid statistics filter` |

The legacy `/search` and server-rendered HTML library intentionally retain bounded `toArray()` reads (maximum 100 documents). The new cursor route is the large-result alternative.

## Request and Response Examples

The following examples use temporary documents. ObjectIds in example responses are illustrative.

Replace them with the identifiers returned by your own insertion requests.

### 1. Create one document - insertOne()

**POST `/articles/database`**

```json
{
  "title": "CRUD example",
  "description": "Example MongoDB document.",
  "category": "Temporary",
  "author": "HW08 Workspace"
}
```

The controller calls:

```javascript
collection.insertOne(validatedArticle)
```

Expected response: **201 Created**

```json
{
  "acknowledged": true,
  "insertedId": "507f1f77bcf86cd799439011"
}
```

### 2. Create multiple documents - insertMany()

**POST `/articles/database/many`**

```json
[
  {
    "title": "Batch article 01",
    "description": "First batch document.",
    "category": "Temporary",
    "author": "HW08 Workspace"
  },
  {
    "title": "Batch article 02",
    "description": "Second batch document.",
    "category": "Temporary",
    "author": "HW08 Workspace"
  }
]
```

The controller calls:

```javascript
collection.insertMany(validatedArticles, { ordered: true })
```

Expected response: **201 Created**

```json
{
  "acknowledged": true,
  "insertedCount": 2,
  "insertedIds": [
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013"
  ]
}
```

A batch must contain between 1 and 50 valid documents.

Ordered insertion is not an atomic transaction. Some documents may already have been inserted if the batch fails.

The API includes a warning about possible partial insertion when a batch write fails. Check the current database state before retrying.

### 3. Update one document - updateOne()

**PATCH `/articles/database/507f1f77bcf86cd799439011`**

```json
{
  "title": "Updated CRUD example"
}
```

The controller calls:

```javascript
collection.updateOne(
  { _id: databaseId },
  { $set: validatedUpdate },
  { upsert: false }
)
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1
}
```

Only the specified fields are updated. Other document fields remain unchanged.

### 4. Update multiple documents - updateMany()

**PATCH `/articles/database/many`**

```json
{
  "filter": {
    "category": "Temporary",
    "author": "HW08 Workspace"
  },
  "update": {
    "category": "Updated"
  }
}
```

The controller calls:

```javascript
collection.updateMany(
  validatedFilter,
  { $set: validatedUpdate },
  { upsert: false }
)
```

Expected response after the preceding sample insertions: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 3,
  "modifiedCount": 3
}
```

Bulk filters require at least one exact-match criterion.

A valid filter can affect every matching document. Review the target documents before executing a bulk update. A duplicate-key failure in `updateMany()` returns HTTP 409 with a warning that some documents may already have been updated.

### 5. Replace one document - replaceOne()

**PUT `/articles/database/507f1f77bcf86cd799439011`**

```json
{
  "title": "Replaced CRUD example",
  "description": "Document fully replaced using replaceOne.",
  "category": "Updated",
  "author": "HW08 Workspace"
}
```

The controller calls:

```javascript
collection.replaceOne(
  { _id: databaseId },
  validatedArticle,
  { upsert: false }
)
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1
}
```

Unlike `updateOne()`, this operation replaces the complete document while preserving its existing MongoDB identifier.

All four required text fields must be provided.

### 6. Delete one document - deleteOne()

**DELETE `/articles/database/507f1f77bcf86cd799439011`**

No request body is required.

The controller calls:

```javascript
collection.deleteOne({ _id: databaseId })
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "deletedCount": 1
}
```

A missing document returns HTTP 404.

### 7. Delete multiple documents - deleteMany()

**DELETE `/articles/database/many`**

```json
{
  "filter": {
    "category": "Updated",
    "author": "HW08 Workspace"
  }
}
```

The controller calls:

```javascript
collection.deleteMany(validatedFilter)
```

Expected response after completing the preceding example sequence: **200 OK**

```json
{
  "acknowledged": true,
  "deletedCount": 2
}
```

Empty filters are rejected.

A bulk deletion that matches no documents returns HTTP 200 with `deletedCount: 0`.

### 8. Legacy search and projection

```bash
curl -fsS -G 'http://127.0.0.1:3000/articles/database/search' \
  --data-urlencode 'title=Getting Started with MongoDB Atlas' \
  --data-urlencode 'fields=title,category,-_id'
```

Expected HTTP 200:

```json
{"count":1,"documents":[{"title":"Getting Started with MongoDB Atlas","category":"Database"}]}
```

The legacy search is sorted by ObjectId ascending and returns at most 100 documents. No matches yields `{"count":0,"documents":[]}`.

| Projection | Result |
|---|---|
| `fields=title,author` | Title, author and ObjectId |
| `fields=title,-_id` | Title only |
| `fields=-description` | All public fields except description |
| `fields=-description,-author,-_id` | Title and category |
| `fields=_id` | ObjectId only |

Exclusion projections are converted into safe inclusion projections over the public schema. Unexpected or malformed stored values are omitted by the serializer.

### HTTP response status codes

| Status | Meaning |
|---|---|
| 200 OK | Successful read, update, replacement, or deletion |
| 201 Created | Successful insertion |
| 400 Bad Request | Invalid identifier, request body, filter, or projection |
| 401 Unauthorized | Authentication required |
| 403 Forbidden | Missing write protection header or rejected cross-site request |
| 404 Not Found | Missing single document or unknown database route |
| 409 Conflict | Duplicate document conflict |
| 413 Payload Too Large | Request exceeds the configured body limit |
| 415 Unsupported Media Type | JSON Content-Type required or unsupported encoding |
| 500 Internal Server Error | Unexpected application failure |
| 503 Service Unavailable | Database unavailable or database operation failed |

Single-document updates and replacements return HTTP 404 if no document matches.

A matched document that does not require any changes returns HTTP 200 with `modifiedCount: 0`.

Bulk operations may return zero matching or affected documents without being considered an error.

Request parsing errors are handled by the global Express error handler and may use plain-text responses.

After command-line testing, log out and remove the temporary cookie jar:

```bash
curl -i -b "$COOKIE_JAR" \
  -X POST "$BASE_URL/auth/logout"

rm -f "$COOKIE_JAR"
```

### Executable CRUD smoke test

Run this Bash script against the local Express server and a disposable coursework database. It requires `curl` and Node.js. It creates a uniquely labelled group of temporary articles, checks the HTTP status of each request, and deletes only that group. Stop on any error; if a write fails, inspect the database for the printed author before retrying. Do not run against production data.

```bash
bash <<'BASH'
set -euo pipefail
BASE=http://127.0.0.1:3000
ROUTE="$BASE/articles/database"
COOKIE_JAR=$(mktemp)
RESPONSE=$(mktemp)
trap 'rm -f "$COOKIE_JAR" "$RESPONSE"' EXIT
chmod 600 "$COOKIE_JAR" "$RESPONSE"
RUN_ID=$(node -e 'console.log(require("node:crypto").randomUUID())')
AUTHOR="HW08 smoke $RUN_ID"
printf 'Temporary author: %s\n' "$AUTHOR"

request() {
  local expected="$1" method="$2" url="$3" status
  shift 3
  status=$(curl -sS --max-time 30 -o "$RESPONSE" -w '%{http_code}' \
    -b "$COOKIE_JAR" -c "$COOKIE_JAR" -X "$method" \
    -H 'Content-Type: application/json' \
    -H 'X-Database-Request: true' "$@" "$url")
  cat "$RESPONSE" >&2
  printf '\nHTTP %s\n' "$status" >&2
  test "$status" = "$expected"
}

request 201 POST "$BASE/auth/register" --data \
  "{\"email\":\"hw08-$RUN_ID@example.com\",\"password\":\"ExampleOnly123!\"}"

# insertOne
request 201 POST "$ROUTE" --data \
  "{\"title\":\"Smoke one\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"}"
ID=$(node -e 'const r=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); if (!/^[a-f0-9]{24}$/i.test(r.insertedId)) process.exit(1); console.log(r.insertedId)' "$RESPONSE")

# insertMany
request 201 POST "$ROUTE/many" --data \
  "[{\"title\":\"Smoke two\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"},{\"title\":\"Smoke three\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"}]"

# updateOne
request 200 PATCH "$ROUTE/$ID" --data '{"title":"Smoke updated"}'

# updateMany
request 200 PATCH "$ROUTE/many" --data \
  "{\"filter\":{\"author\":\"$AUTHOR\",\"category\":\"Temporary\"},\"update\":{\"category\":\"Updated\"}}"

# replaceOne
request 200 PUT "$ROUTE/$ID" --data \
  "{\"title\":\"Smoke replacement\",\"description\":\"Replacement article\",\"category\":\"Updated\",\"author\":\"$AUTHOR\"}"

# find and projection
curl -fsS --max-time 30 -G "$ROUTE/search" \
  --data-urlencode "author=$AUTHOR" \
  --data-urlencode 'fields=title,category,-_id'
printf '\n'

# deleteOne
request 200 DELETE "$ROUTE/$ID"

# deleteMany (only this run's documents)
request 200 DELETE "$ROUTE/many" --data \
  "{\"filter\":{\"author\":\"$AUTHOR\"}}"

# Verify cleanup
curl -fsS --max-time 30 -G "$ROUTE/search" \
  --data-urlencode "author=$AUTHOR" -o "$RESPONSE"
node -e 'const r=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); require("node:assert/strict").deepEqual(r,{count:0,documents:[]}); console.log("Cleanup: PASS")' "$RESPONSE"
request 204 POST "$BASE/auth/logout"
BASH
```

Expected successful write results are shown in the examples above. The script checks HTTP statuses and final cleanup; it is not a substitute for the automated regression suite.

## Server-Rendered Database Library

**GET `/articles/database`**

The HTML route retrieves documents using a fixed field projection and renders the database workspace using EJS.

The page displays the connected database name, document count, title, description, category, author, and MongoDB ObjectId.

Unexpected or missing document values receive safe display fallbacks.

An empty collection displays an informative empty state.

Database values are escaped by EJS before rendering.

Both HTML and JSON reads return up to 100 documents ordered by ObjectId. Counts describe displayed or returned documents, not the total collection size.

`find()` returns a cursor. `toArray()` materializes its results in memory and is convenient for these bounded educational result sets. Larger workloads can use the new cursor streaming or paginated endpoints instead.

## Existing REST API

The original in-memory REST API remains available.

| Method | Path | Description |
|---|---|---|
| GET | `/` | Root endpoint |
| GET | `/demo` | Interactive dashboard |
| GET | `/demo/icon` | Favicon preview |
| GET | `/users` | Users collection or HTML page |
| POST | `/users` | Create a user |
| GET | `/users/:userId` | Read a user |
| PUT | `/users/:userId` | Update a user |
| DELETE | `/users/:userId` | Delete a user |
| POST | `/users/strict` | Strict-access demo |
| GET | `/articles` | In-memory articles or HTML page |
| POST | `/articles` | Create an in-memory article |
| GET | `/articles/:articleId` | Read an article |
| PUT | `/articles/:articleId` | Update an article |
| DELETE | `/articles/:articleId` | Delete an article |
| POST | `/articles/strict` | Strict-access demo |

These routes are independent of the MongoDB workspace and do not modify documents stored in Atlas.

In-memory users and articles receive UUID-based identifiers generated with `node:crypto`.

## Authentication, Sessions, and Theme

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register and authenticate |
| POST | `/auth/login` | Authenticate with Passport Local |
| GET | `/auth/me` | Return the authenticated user |
| POST | `/auth/logout` | Destroy the authenticated session |
| GET | `/protected` | Passport-protected endpoint |
| GET | `/session` | Increment the session counter |
| DELETE | `/session` | Reset the session counter |
| GET | `/theme` | Read the selected theme |
| POST | `/theme` | Update the selected theme |

Registration validates email format and password length.

Both registration and login enforce bcrypt's 72-byte UTF-8 password limit.

Concurrent registrations for the same normalized email cannot overwrite an existing account within the single-process in-memory implementation.

Successful authentication regenerates the session identifier.

Logout invalidates the authenticated session. Resetting the visit counter preserves authentication.

### Session configuration

| Setting | Value |
|---|---|
| Cookie name | `hw07.sid` (retained for compatibility) |
| Inactivity timeout | 30 minutes |
| Rolling renewal | Enabled |
| HttpOnly | Enabled |
| SameSite | Lax |
| Secure | Enabled in production mode |
| Session storage | Express MemoryStore |

Active sessions are renewed on subsequent HTTP requests.

The browser client disables write operations when an authentication failure is detected and prompts the user to sign in again.

Accounts and sessions are stored in memory and do not survive application restarts.

## Performance Benchmark

**Raw measurement data:** [Six benchmark runs (JSONL)](docs/benchmark/results.jsonl).

Measured on December 8, 2026 using Node.js 24 on a MacBook Air M1 and real MongoDB Atlas. The temporary dataset contained 10,000 documents, 25 categories (400 documents each), one unique benchmark author and 1,800-character ASCII descriptions. Each approach used the same filter, projection, `_id` ordering, limit and batch size of 100. Six separate Node processes (three per approach) ran with explicit garbage collection before measurement and identical per-document JSON serialization and SHA-256 hashing.

The following are medians of the three measurements per approach. MiB means 1,048,576 bytes; MB below is decimal.

| Metric | `toArray()` | Cursor iteration | Reduction |
|---|---:|---:|---:|
| Total duration (ms) | 4,758.64 | 4,596.05 | 3.42% |
| Time to first processed document (ms) | 4,695.17 | 141.56 | 96.98% |
| Baseline heap (MiB) | 12.88 | 12.88 | 0.00% |
| Sampled peak heap (MiB) | 65.16 | 21.17 | 67.51% |
| Additional heap (MiB) | 52.29 | 8.12 | 84.47% |
| Sampled peak RSS (MiB) | 159.73 | 96.56 | 39.55% |
| Additional RSS (MiB) | 80.11 | 18.03 | 77.49% |

All six runs processed 10,000 documents and 19,840,000 serialized bytes, with identical SHA-256 checksums (`24a398ea46f1912fbadea33d4c5a0fe62f3680a945d499e97898e8272858f78c`).

The cursor reduced additional heap by 84.47% and allowed processing to begin about 33 times earlier. Total duration was similar in these runs. This is an observed comparison, not a universal performance guarantee. Memory peaks are sampled process measurements, not exact maximums or Atlas server memory. Network latency, server state and garbage collection affect timings.

### Live Express streaming

| Metric | Result |
|---|---:|
| Documents | 10,000 |
| Payload | 19,840,000 bytes |
| HTTP chunks | 669 |
| Maximum decoded client buffer | 67,124 characters |
| Time to headers | 192.45 ms |
| First processed document | 194.76 ms |
| Total duration | 5,335.46 ms |

The HTTP client decoded the stream incrementally without retaining the complete result array. Document order, payload size and SHA-256 matched the native-driver benchmark. This is a separate end-to-end measurement, not the same timing scope as the driver benchmark.

### Reproduce the benchmark

Use only your own disposable coursework database named `express_studio_hw08`. Stop other writers and the local Express server before the direct-driver comparison. The benchmark script is read-only; the setup and cleanup commands below perform controlled writes. They use a fresh UUID-tagged author, never delete other authors, and retain metadata outside the repository.

Set the metadata path and prepare the dataset. The file must not already exist; if insertion fails, keep the file and inspect the matching documents before retrying.

```bash
export BENCH_META="$HOME/hw08-benchmark-run.json"

node --env-file=.env --input-type=module - <<'JS'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { connectToDatabase } from './src/config/database.mjs'

assert.equal(process.env.MONGODB_DB_NAME, 'express_studio_hw08')
assert.ok(process.env.BENCH_META)

const runId = randomUUID()
const author = `HW08 Benchmark ${runId}`
const { client, db } = await connectToDatabase()

try {
  assert.equal(db.databaseName, 'express_studio_hw08')
  const collection = db.collection('articles')
  assert.equal(await collection.countDocuments({ author }), 0)

  await writeFile(process.env.BENCH_META, JSON.stringify({
    runId, author, database: db.databaseName,
    collection: 'articles', expectedDocuments: 10000,
    categoryCount: 25
  }, null, 2), { flag: 'wx', mode: 0o600 })

  for (let offset = 0; offset < 10000; offset += 100) {
    const documents = Array.from({ length: 100 }, (_, index) => {
      const number = offset + index + 1
      const title = String(number).padStart(5, '0')
      const category = String((number - 1) % 25 + 1).padStart(2, '0')
      return {
        title: `Benchmark Article ${title}`,
        description: (`Benchmark document ${title}. ` +
          'MongoDB cursor memory efficiency. '.repeat(60)).slice(0, 1800),
        category: `Benchmark Category ${category}`,
        author
      }
    })
    const result = await collection.insertMany(documents, { ordered: true })
    assert.equal(result.acknowledged, true)
    assert.equal(result.insertedCount, 100)
  }

  assert.equal(await collection.countDocuments({ author }), 10000)
  console.log('Benchmark dataset ready:', author)
} finally {
  await client.close()
}
JS
```

From the repository root, run the comparison in fresh processes and save the output outside Git:

```bash
bash <<'BASH'
set -euo pipefail
test -f "$BENCH_META"
RESULTS="$HOME/hw08-benchmark-results.jsonl"
test ! -e "$RESULTS"
for mode in array cursor cursor array array cursor; do
  node --expose-gc --env-file=.env scripts/benchmark-cursors.mjs \
    "$mode" "$BENCH_META" >> "$RESULTS"
done
cat "$RESULTS"
BASH
```

Verify the output and compute median results:

```bash
node --input-type=module - <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const runs = readFileSync(process.env.HOME + '/hw08-benchmark-results.jsonl', 'utf8')
  .trim().split('\n').map(line => JSON.parse(line))
assert.equal(runs.length, 6)
assert.ok(runs.every(run => run.documents === 10000))
assert.equal(new Set(runs.map(run => run.checksum)).size, 1)
assert.equal(new Set(runs.map(run => run.payloadBytes)).size, 1)
const median = values => [...values].sort((a, b) => a - b)[1]
const groups = ['array', 'cursor'].map(mode => runs.filter(run => run.mode === mode))
assert.ok(groups.every(group => group.length === 3))
console.table(['durationMs', 'firstDocumentMs', 'peakHeapMiB', 'heapIncreaseMiB',
  'peakRssMiB', 'rssIncreaseMiB'].map(metric => {
  const [array, cursor] = groups.map(group => median(group.map(run => run[metric])))
  return { metric, array, cursor,
    reductionPercent: array ? ((1 - cursor / array) * 100).toFixed(2) : 'N/A' }
}))
JS
```

Fresh ObjectIds cause checksums to differ from the recorded historical run; the six checksums within your own run must agree.

For a live HTTP check, start Express, then stream the temporary author using the metadata value:

```bash
bash <<'BASH'
set -euo pipefail
AUTHOR=$(node -e 'console.log(JSON.parse(require("node:fs").readFileSync(process.env.BENCH_META,"utf8")).author)')
COUNT=$(curl -fsS -N -G 'http://127.0.0.1:3000/articles/database/cursor' \
  --data-urlencode "author=$AUTHOR" \
  --data-urlencode 'limit=10000' \
  --data-urlencode 'sort=_id' | wc -l)
test "$COUNT" -eq 10000
printf 'PASS: %s streamed documents.\n' "$COUNT"
BASH
```

Expected: 10,000 lines. For `/stats` with the same author, expect 10,000 articles, one unique author, 25 unique categories, average 400 and 20 returned categories of 400 articles each.

After all measurements, stop other writes. Delete only the verified temporary group. If any assertion fails, do not repeat blindly or broaden the filter.

```bash
node --env-file=.env --input-type=module - <<'JS'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { connectToDatabase } from './src/config/database.mjs'

assert.equal(process.env.MONGODB_DB_NAME, 'express_studio_hw08')
const metadata = JSON.parse(await readFile(process.env.BENCH_META, 'utf8'))
assert.equal(metadata.database, 'express_studio_hw08')
assert.equal(metadata.collection, 'articles')
assert.equal(metadata.expectedDocuments, 10000)
assert.match(metadata.runId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
assert.equal(metadata.author, `HW08 Benchmark ${metadata.runId}`)

const runs = (await readFile(process.env.HOME + '/hw08-benchmark-results.jsonl', 'utf8'))
  .trim().split('\n').map(line => JSON.parse(line))
assert.equal(runs.length, 6)
assert.ok(runs.every(run => run.documents === 10000))
assert.equal(new Set(runs.map(run => run.checksum)).size, 1)

const { client, db } = await connectToDatabase()
try {
  assert.equal(db.databaseName, metadata.database)
  const collection = db.collection('articles')
  const filter = { author: metadata.author }
  const originals = { author: { $ne: metadata.author } }
  async function fingerprint(filter) {
    const hash = createHash('sha256')
    let count = 0
    const cursor = collection.find(filter, { sort: { _id: 1 }, batchSize: 100 })
    try {
      for await (const document of cursor) {
        hash.update(JSON.stringify(document) + '\n')
        count += 1
      }
    } finally { await cursor.close() }
    return { count, checksum: hash.digest('hex') }
  }
  const before = await fingerprint(originals)
  const hash = createHash('sha256')
  let count = 0
  const cursor = collection.find(filter, {
    projection: { _id: 1, title: 1, description: 1, category: 1, author: 1 },
    sort: { _id: 1 }, batchSize: 100
  })
  try {
    for await (const document of cursor) {
      hash.update(JSON.stringify(document) + '\n')
      count += 1
    }
  } finally { await cursor.close() }
  assert.equal(count, 10000)
  assert.equal(hash.digest('hex'), runs[0].checksum)
  const result = await collection.deleteMany(filter)
  assert.equal(result.acknowledged, true)
  assert.equal(result.deletedCount, 10000)
  assert.equal(await collection.countDocuments(filter), 0)
  assert.deepEqual(await fingerprint(originals), before)
  console.log('Cleanup PASS: original documents unchanged.')
} finally {
  await client.close()
}
JS
```

These reproduction commands are adapted from the recorded local benchmark workflow; the recorded run used additional HW07/HW08 integrity checks and has already been cleaned up.

## Execution Plan Analysis

Read-only `explain('executionStats')` results from the 10,012-document collection (12 sample + 10,000 benchmark documents). Only the default unique `_id_` index existed.

| Query | Returned | Documents examined | Keys examined | Server ms | Main stages |
|---|---:|---:|---:|---:|---|
| Default ObjectId sort | 100 | 100 | 100 | 0 | IXSCAN, FETCH, LIMIT |
| Full benchmark cursor | 10,000 | 10,012 | 10,012 | 21 | IXSCAN, FETCH, LIMIT |
| Author/category filter | 100 | 2,488 | 2,488 | 4 | IXSCAN, FETCH, LIMIT |
| Author filter, title sort | 100 | 10,012 | 0 | 14 | COLLSCAN, SORT |
| Author filter, category sort | 100 | 10,012 | 0 | 15 | COLLSCAN, SORT |
| Author filter, skip 9,000 | 100 | 9,112 | 9,112 | 14 | IXSCAN, FETCH, SKIP, LIMIT |

The default index handles ObjectId sorting efficiently, while other sorts and deep offsets can examine much larger result sets. A reported 0 ms is a rounded server timing, not zero work. No additional indexes were created. Potential production candidates include `{ author: 1, _id: 1 }`, `{ author: 1, category: 1, _id: 1 }` and `{ author: 1, title: 1, _id: 1 }`; these candidates were not benchmarked. Choose indexes from actual workloads and account for write/storage costs. Keyset pagination is a future option for deep offsets.

Example read-only explain:

```javascript
await collection.find(
  { author: benchmarkAuthor },
  { sort: { title: 1, _id: 1 }, limit: 100, batchSize: 100 }
).explain('executionStats')
```

## Automated Testing

```bash
yarn test
yarn test:watch
yarn test:coverage
```

Verified on December 8, 2026:

| Test group | Passed |
|---|---:|
| Inherited regression tests (including bulk update hardening) | 389 |
| MongoDB cursor and pagination | 83 |
| Cursor lifecycle | 10 |
| Aggregation | 59 |
| Database workspace rendering | 37 |
| Browser database client | 200 |
| Demo UI contrast and typography | 12 |
| **Total** | **790** |
| **Test files** | **32** |

The six HW08-specific test files contain 401 tests and are included in the total. Run them separately with `yarn vitest run hw08`.

MongoDB dependencies and HTTP responses are mocked in the automated suite; no Atlas credentials or `.env` are required. Browser tests use JSDOM and actual application sources, not a full browser layout engine.

## Quality Assurance

### Coverage and validation

Final verification was performed on December 8, 2026 using Vitest 5.1.2 with the V8 coverage provider.

| Metric | Coverage |
|---|---:|
| Statements | 96.58% |
| Branches | 93.15% |
| Functions | 100.00% |
| Lines | 97.53% |

#### Key MongoDB modules

| Module | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| Database controller | 98.38% | 97.22% | 100% | 98.31% |
| Database validation | 99.48% | 99.38% | 100% | 100% |
| Database router | 100% | 100% | 100% | 100% |
| Database configuration | 100% | 100% | 100% | 100% |
| Session middleware | 100% | 100% | 100% | 100% |

Browser scripts executed inside JSDOM are additionally tested but not represented by the backend V8 coverage percentages.

#### Final validation

| Quality gate | Result |
|---|---|
| Automated tests | 790/790 passed |
| Test suites | 32/32 passed |
| W3C Nu HTML Checker | 10 pages, 0 errors, 0 warnings |
| W3C CSS Validator | 3 stylesheets, 0 errors |
| JavaScript syntax | Passed |
| Static preview validation | 10/10 pages passed |
| Git diff validation | Passed |
| Environment file protection | Passed |

The complete automated regression suite (790 tests), including 12 UI regression tests, and static preview checks (10 HTML pages) passed. Theme-aware metadata color tests cover the WCAG AA 4.5:1 threshold for the selected text/background pairs; this is not a full accessibility audit.

### Live Atlas verification

| Check group | Result |
|---|---:|
| HTTP smoke | 13/13 |
| Advanced cursor and pagination | 17/17 |
| Aggregation accuracy and invalid input | 27/27 |
| Large HTTP stream | 1/1 |
| Top 20 aggregation | 14/14 |
| Cancellation and recovery | 10/10 |
| **Live HTTP checks** | **82/82** |
| Execution plans | 6/6 |
| Direct-driver measurements | 6/6 |

The large aggregation included all 25 benchmark categories and returned only the first 20 (8,000 articles in the breakdown, 10,000 in the total). The full collection had 10,012 articles, five authors and 29 categories; the average was 345.2413793103. After testing, exactly 10,000 tagged benchmark documents were deleted. All 12 HW08 sample documents and three original HW07 documents retained their SHA-256 fingerprints.

Cancellation tests with 12 documents verify client cancellation and subsequent server availability; the response may already have been delivered before cancellation. Mocked lifecycle tests cover cursor closure, backpressure and error handling. Immediate interruption of an in-flight Atlas operation was not demonstrated.

Manual browser review covered filtered and empty aggregation, sorted streaming, pagination, authentication, desktop/mobile layouts and both themes. Some individual post-logout and mobile control interactions were not independently confirmed in sampled video frames; their behavior is additionally covered by automated tests.

### Dependency security

```bash
yarn audit --groups dependencies
yarn audit
```

Verified on December 8, 2026:

| Audit | Packages audited | Reported vulnerabilities |
|---|---:|---:|
| Production dependencies | 141 | 0 |
| All dependencies | 301 | 0 |

Audit findings depend on the advisory database at the time of execution and do not guarantee the absence of undiscovered vulnerabilities.

## Static GitHub Pages Preview

The project includes a static preview generated from Express-rendered HTML.

GitHub Pages: [Express Studio · Homework 08](https://andrii-dolzhenko.github.io/express-homework-08-mongodb-cursors-aggregation/)

Build and validate the preview locally:

```bash
node scripts/build-pages-preview.mjs
node scripts/check-pages-preview.mjs
```

The generated `.pages-dist` directory contains 10 generated and structurally checked HTML pages.

The build uses synthetic database fixtures and does not connect to MongoDB Atlas.

| Feature | Live Express | Static Preview |
|---|---|---|
| Real MongoDB documents | Yes | No |
| Sample database documents | Optional seed data | Yes |
| MongoDB search and projection | Yes | Disabled |
| Cursor streaming and pagination | Yes | Disabled |
| Aggregation analytics | Live | Fixture-derived only |
| MongoDB write operations | Yes | Disabled |
| Passport authentication | Yes | Disabled |
| Server-side sessions | Yes | Disabled |
| REST API mutations | Yes | Disabled |
| Light/Dark switching | Yes | Client-side preview |
| Server-side theme cookies | Yes | No |

Static database documents are explicitly labelled as sample data.

GitHub Pages cannot execute Express or access MongoDB through the server-side driver.

Run the application locally to verify the complete interactive functionality.

## Continuous Integration

GitHub Actions workflows are configured to:

- Install dependencies using the frozen Yarn lockfile.
- Check JavaScript syntax.
- Run the complete automated test suite.
- Build and validate the static preview.
- Deploy the static preview to GitHub Pages when configured.

The CI and static preview workflows do not require MongoDB Atlas credentials.

## Project Structure

```text
src/
  app.mjs                        Express application
  server.mjs                     HTTP startup
  config/database.mjs            Atlas connection
  config/serverLifecycle.mjs     Graceful shutdown
  controllers/databaseArticles.mjs
  controllers/articles.mjs
  middlewares/databaseValidation.mjs
  routes/databaseArticles.mjs
  views/articles/database.ejs
  views/demo.pug
  public/css/
  public/js/
  __test__/                      32 automated test files
scripts/
  benchmark-cursors.mjs
  build-pages-preview.mjs
  check-pages-preview.mjs
  pages-preview.js
.github/workflows/
.env.example
package.json
yarn.lock
README.md
```

## Security and Limitations

- Database credentials are stored in local environment variables.
- The MongoDB application user has database-scoped readWrite permissions.
- Atlas network access is restricted to authorized IP addresses.
- The local server binds to the loopback interface.
- MongoDB write operations require Passport authentication.
- Write routes require JSON and a custom request header as CSRF mitigation.
- Requests identified as cross-site by Fetch Metadata are rejected.
- MongoDB request payloads are omitted from request logs.
- Internal database errors and credentials are not exposed in API responses.
- Field allowlists prevent arbitrary MongoDB operators and mass assignment.
- ObjectIds must contain exactly 24 hexadecimal characters.
- Bulk filters cannot be empty.
- Updates and replacements explicitly disable upserts: creation belongs to POST routes, while missing single-document targets return HTTP 404.
- MongoDB JSON request bodies are limited to 1 MB.
- Bulk insertion is limited to 50 documents per request.
- JSON search responses are limited to 100 documents.
- Cursor streaming is capped at 10,000 documents; paginated reads at 100 documents per page and skip at 10,000.
- Driver batches, HTTP buffers and server-side sorting still consume memory. Streaming avoids retaining the entire result array but does not guarantee constant total memory or eliminate server-side sort costs.
- Advanced reads and aggregation use `maxTimeMS: 10000`; this is a MongoDB operation setting, not an end-to-end HTTP deadline.
- On a client disconnect, cursor iteration stops when the pending iteration returns control; immediate cancellation of an in-flight MongoDB operation is not guaranteed. Cleanup failures are logged without leaking internals.
- `$facet` has its own 100 MB limit and cannot spill to disk; `allowDiskUse: true` does not remove this restriction. The final aggregation document is also subject to BSON size limits. Top 20 bounds the returned breakdown, not intermediate group cardinality.
- Offset pagination is deterministic for unchanged data, not a snapshot across concurrent writes. Deep offsets can be inefficient.
- Ordered batch insertion can partially succeed before an error occurs.
- Multi-document operations are not transactional.
- The application does not automatically repeat unsuccessful write requests. The MongoDB driver may retry eligible writes according to its `retryWrites=true` configuration. Check the database before manually retrying an uncertain write.
- The local `.env` file is excluded from version control.
- EJS escapes database values before rendering.
- Passwords are hashed using bcryptjs.
- Authentication accounts and sessions remain in memory.
- Express MemoryStore is used for educational purposes only.
- Authenticated users share the same coursework database workspace.
- The application does not implement per-document ownership or role-based access control.
- Legacy Basic authorization middleware is a coursework demonstration.
- The HTML article library displays up to 100 documents, ordered by ObjectId.
- Production deployment would require persistent account and session storage, HTTPS, stronger authorization, rate limiting, and additional security controls.
- GitHub Pages is a static visual preview, not a live backend deployment.

## License

This project is an educational homework submission.

Copyright © 2026 Andrii Dolzhenko. All Rights Reserved.
