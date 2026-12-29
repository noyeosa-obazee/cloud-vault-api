# CloudVault API

A Node.js and Express REST API for managing vault items (`note` and `link` entries). Items are stored in an in-memory array, and all responses use JSON.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express
- **Storage:** In-memory array

## Project Structure

```text
items-api/
├── data.js
├── .gitignore
├── package.json
├── routes/
│   └── items.js
├── README.md
└── server.js
```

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
  "content": "Keep demos under 5 minutes and lock scope before Wednesday."
}
```

- `id`: number
- `title`: string
- `type`: `"note"` | `"link"`
- `content`: string (plain-text note or HTTP/HTTPS URL)

Validation rules:

- `title`, `type`, and `content` are required.
- `title` must be fewer than 100 characters.
- `type` must be either `note` or `link`.
- A `link` item's `content` must start with `http://` or `https://`.

## API Endpoints

| Method   | Endpoint         | Description                                                    |
| :------- | :--------------- | :------------------------------------------------------------- |
| `GET`    | `/api`           | API health check                                               |
| `GET`    | `/api/items`     | Returns all items; supports `?type=note` or `?type=link`       |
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

#### Filter items by type

```http
GET /api/items?type=link
```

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
| `400 Bad Request` | Missing fields, invalid title, invalid type, or invalid link URL |
| `404 Not Found` | `{ "error": "Item not found" }` |

The validation error bodies include one of these messages:

- `Title, type, and content are required`
- `Title must not exceed 100 characters`
- `Type must be either 'note' or 'link'`
- `Link must start with http:// or https://`

## Testing

Verify the routes with a browser, Thunder Client, Postman, or `curl`. Because storage is in-memory, restarting the server resets the items to the sample data in `data.js`.
