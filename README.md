# CloudVault API

A beginner Node.js and Express REST API that serves vault items (`note` and `link` entries) from an in-memory array and returns JSON responses.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express

## Project Structure

```text
cloudvault-api/
├──data.js
├── .gitignore
├── package.json
├──routes/
   ├──itemRoutes.js
├── README.md
└── server.js
```

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server with auto-reload on file changes:

   ```bash
   npm run dev
   ```

3. The API listens on `http://localhost:3000` by default.

## Data Model

Each item in the in-memory `items` array follows this shape:

```json
{
  "id": 1,
  "title": "Sprint retrospective notes",
  "type": "note",
  "content": "Keep demos under 5 minutes and lock scope before Wednesday."
}
```

- `id`: number
- `title`: string
- `type`: `"note"` | `"link"`
- `content`: string (plain text note or URL)

## API Endpoints

| Method | Endpoint         | Description                                                         |
| :----- | :--------------- | :------------------------------------------------------------------ |
| `GET`  | `/`              | Health check returning `{ "message": "CloudVault API is running" }` |
| `GET`  | `/api/items`     | Returns all items; supports `?type=note` or `?type=link`            |
| `GET`  | `/api/items/:id` | Returns a single item by numeric `id`, or `404` if not found        |
| `GET`  | `/api/stats`     | _(Stretch)_ Returns counts of notes, links, and total items         |

### Examples

**List all items**

```http
GET /api/items
```

**Filter by type**

```http
GET /api/items?type=link
```

**Get one item**

```http
GET /api/items/1
```

**Missing item (`404`)**

```http
GET /api/items/999
```

```json
{
  "error": "Item not found"
}
```

## Testing

Verify routes in your browser, Thunder Client, or Postman. Because storage is in-memory, restarts reset the sample array to its initial state.
