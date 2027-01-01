# CloudVault API

A Node.js and Express REST API for managing vault items (`note` and `link` entries). Items are stored in a local SQLite database, and all responses use JSON.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express
- **Storage:** SQLite via `better-sqlite3`

## Project Structure

```text
items-api/
├── .gitignore
├── db.js
├── package.json
├── routes/
│   └── items.js
├── README.md
└── server.js
```

The database is stored in `vault.db` in the project directory and is created automatically when the server starts.
If an existing database does not yet have the `created_at` column, startup adds it and assigns the migration time to existing records.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server with automatic reload on file changes:

   ```bash
   npm run dev
   ```

   Or start it without reload:

   ```bash
   npm start
   ```

3. The API is available at `http://localhost:3000`.

## Data Model

Each item follows this shape:

```json
{
  "id": 1,
  "title": "Sprint retrospective notes",
  "type": "note",
  "content": "Keep demos under 5 minutes and lock scope before Wednesday.",
  "created_at": "2027-01-01 17:50:00"
}
```

- `id`: number
- `title`: string
- `type`: `"note"` | `"link"`
- `content`: string (plain-text note or HTTP/HTTPS URL)
- `created_at`: UTC timestamp set automatically when the item is created

Validation rules:

- `title`, `type`, and `content` are required.
- `title` must be fewer than 100 characters.
- `type` must be either `note` or `link`.
- A `link` item's `content` must start with `http://` or `https://`.

## API Endpoints

| Method   | Endpoint         | Description                                                    |
| :------- | :--------------- | :------------------------------------------------------------- |
| `GET`    | `/api`           | API health check                                               |
| `GET`    | `/api/items`     | Searches, sorts, and paginates items using `type`, `search`, `sort`, `page`, and `limit` |
| `GET`    | `/api/items/:id` | Returns an item by numeric `id`                                |
| `POST`   | `/api/items`     | Creates a new item                                             |
| `PUT`    | `/api/items/:id` | Replaces an existing item's `title`, `type`, and `content`     |
| `DELETE` | `/api/items/:id` | Deletes an existing item                                       |
| `GET`    | `/api/stats`     | Returns the number of notes and links currently in the API     |

### Examples

#### Health check

```http
GET /api
```

```json
{
  "message": "CloudVault API is running"
}
```

#### List all items

```http
GET /api/items
```

The list endpoint returns `{ "page": 1, "limit": 10, "total": 0, "items": [] }` when the database is empty. All responses include `page`, `limit`, `total`, and `items`; `total` counts matching records before pagination. `page` and `limit` default to `1` and `10` and must be positive integers. Each item includes its `created_at` timestamp.

#### Filter items by type

```http
GET /api/items?type=link
```

#### Search item titles

```http
GET /api/items?search=react
```

Search matches titles containing the term. It can be combined with the type filter and pagination.

#### Paginate results

```http
GET /api/items?page=2&limit=5
```

The response includes the requested `page` and `limit`, the total number of matching items before pagination, and the current page's `items`.

#### Sort by creation time

```http
GET /api/items?sort=newest
GET /api/items?sort=oldest
```

`newest` sorts by creation time descending; `oldest` sorts ascending. When timestamps match, item IDs provide a consistent order. Without `sort`, items remain ordered by ID ascending. Sorting can be combined with search, type filtering, and pagination.

#### Get one item

```http
GET /api/items/1
```

#### Create an item

```http
POST /api/items
Content-Type: application/json
```

```json
{
  "title": "Express documentation",
  "type": "link",
  "content": "https://expressjs.com/"
}
```

Returns `201 Created` with the created item.

#### Update an item

```http
PUT /api/items/1
Content-Type: application/json
```

```json
{
  "title": "Updated retrospective notes",
  "type": "note",
  "content": "Keep demos under 10 minutes and confirm scope on Monday."
}
```

Returns `200 OK` with the updated item.

#### Delete an item

```http
DELETE /api/items/1
```

```json
{
  "message": "Item deleted successfully"
}
```

#### Get item counts

```http
GET /api/stats
```

```json
{
  "notesCount": 3,
  "linksCount": 2
}
```

## Error Responses

The API uses standard HTTP status codes:

| Status | Response |
| :----- | :------- |
| `400 Bad Request` | Missing fields, invalid item values, or invalid query parameters |
| `404 Not Found` | `{ "error": "Item not found" }` |
| `500 Internal Server Error` | `{ "error": "Internal server error" }` |

Unexpected server errors are logged to the server console; the response hides internal error details.

The validation error bodies include one of these messages:

- `Title, type, and content are required`
- `Title must not exceed 100 characters`
- `Type must be either 'note' or 'link'`
- `Link must start with http:// or https://`
- `Type must be a single value`
- `Search must be a single value`
- `Sort must be either 'newest' or 'oldest'`
- `Page must be a positive integer`
- `Limit must be a positive integer`
- `Page and limit result in an invalid offset`

## Testing

Verify the routes with a browser, Thunder Client, Postman, or `curl`. Items created through the API remain in `vault.db` when the server restarts.
