# Product Management API — Documentation

Base URL (local): `http://localhost:4000/api/v1`

All request and response bodies are JSON. All timestamps are ISO 8601 UTC strings.

## Authentication

`GET` requests are open. Every `POST`, `PUT`, `PATCH`, and `DELETE` requires an API key header:

```
x-api-key: demo-key-123
```

Requests missing or with an invalid key receive `401 UNAUTHORIZED`.

## The Product object

| Field         | Type              | Notes                                              |
|---------------|-------------------|-----------------------------------------------------|
| `id`          | string (UUID)     | Assigned by the server, read-only                   |
| `name`        | string            | Required                                            |
| `description` | string            | Optional, defaults to `""`                          |
| `sku`         | string            | Required, must be unique                            |
| `category`    | string            | Defaults to `"Uncategorized"`                       |
| `price`       | number            | Required, non-negative                              |
| `currency`    | string            | Defaults to `"USD"`                                 |
| `stock`       | integer           | Defaults to `0`, non-negative                       |
| `status`      | enum              | `active` \| `draft` \| `archived`, defaults to `draft` |
| `tags`        | string[]          | Defaults to `[]`                                    |
| `imageUrl`    | string \| null    | Optional                                            |
| `createdAt`   | string (ISO date) | Assigned by the server, read-only                   |
| `updatedAt`   | string (ISO date) | Assigned by the server, read-only                   |

## Endpoints

### `GET /products`

List products with filtering, search, sorting, and pagination.

**Query parameters** (all optional):

| Param      | Type    | Default     | Description                                      |
|------------|---------|-------------|---------------------------------------------------|
| `page`     | integer | `1`         | Page number                                        |
| `limit`    | integer | `10`        | Results per page, capped at `100`                  |
| `category` | string  | —           | Exact category match (case-insensitive)            |
| `status`   | string  | —           | `active` \| `draft` \| `archived`                  |
| `search`   | string  | —           | Matches against name, description, and SKU         |
| `sortBy`   | string  | `createdAt` | `name` \| `price` \| `stock` \| `createdAt` \| `updatedAt` |
| `order`    | string  | `desc`      | `asc` \| `desc`                                    |

**Response `200`**

```json
{
  "data": [
    {
      "id": "b3f1...",
      "name": "Aurora Mechanical Keyboard",
      "sku": "KEY-AUR-75",
      "category": "Electronics",
      "price": 129.99,
      "stock": 42,
      "status": "active",
      "...": "..."
    }
  ],
  "pagination": { "total": 4, "page": 1, "limit": 10, "totalPages": 1 }
}
```

---

### `GET /products/:id`

Fetch a single product by id.

**Response `200`** → `{ "data": { ...product } }`
**Response `404`** → product not found

---

### `GET /products/categories`

Returns the distinct list of categories currently in use.

**Response `200`** → `{ "data": ["Electronics", "Home & Kitchen", "Outdoor"] }`

---

### `POST /products`

Create a new product. Requires `x-api-key`.

**Body** — `name`, `sku`, and `price` are required; everything else is optional.

```json
{
  "name": "Traverse 32L Daypack",
  "sku": "BAG-TRV-32",
  "category": "Outdoor",
  "price": 89.5,
  "stock": 25,
  "status": "active",
  "tags": ["bag", "travel"]
}
```

**Response `201`** → `{ "data": { ...created product } }`
**Response `409`** → `DUPLICATE_SKU` if the SKU already exists
**Response `422`** → `VALIDATION_ERROR` with a `details` array of problems

---

### `PUT /products/:id`

Full replace of a product. Same body and validation rules as `POST`; fields you omit are reset to their defaults (this is a replace, not a merge). Requires `x-api-key`.

**Response `200`** → `{ "data": { ...updated product } }`
**Response `404` / `409` / `422`** — same meanings as above

---

### `PATCH /products/:id`

Partial update — send only the fields you want to change. Requires `x-api-key`.

```json
{ "price": 84.5, "status": "active" }
```

**Response `200`** → `{ "data": { ...updated product } }`

---

### `PATCH /products/:id/stock`

Adjust stock atomically without a read-modify-write race. Requires `x-api-key`.

```json
{ "delta": -3 }
```

Use a positive `delta` to receive stock, negative to draw it down.

**Response `200`** → `{ "data": { ...updated product } }`
**Response `409`** → `INSUFFICIENT_STOCK` if the adjustment would take stock below `0`

---

### `DELETE /products/:id`

Remove a product permanently. Requires `x-api-key`.

**Response `204`** → empty body
**Response `404`** → product not found

---

### `GET /health`

Liveness check.

**Response `200`** → `{ "status": "ok", "uptimeSeconds": 42, "timestamp": "..." }`

## Errors

All errors share one shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request payload is invalid.",
    "details": ["price must be a non-negative number"]
  }
}
```

| HTTP Status | Code               | Meaning                                   |
|-------------|--------------------|--------------------------------------------|
| 401         | `UNAUTHORIZED`     | Missing/invalid `x-api-key`                |
| 404         | `PRODUCT_NOT_FOUND`| No product with that id                    |
| 404         | `ROUTE_NOT_FOUND`  | No matching route                          |
| 409         | `DUPLICATE_SKU`    | SKU already exists on another product      |
| 409         | `INSUFFICIENT_STOCK`| Stock adjustment would go below 0        |
| 422         | `VALIDATION_ERROR` | Payload failed validation                  |
| 429         | —                  | Rate limit exceeded (100 req/min/IP)       |
| 500         | `INTERNAL_ERROR`   | Unexpected server error                    |

## Example: cURL walkthrough

```bash
# List active products, newest first
curl "http://localhost:4000/api/v1/products?status=active&sortBy=createdAt&order=desc"

# Create a product
curl -X POST http://localhost:4000/api/v1/products \
  -H "Content-Type: application/json" \
  -H "x-api-key: demo-key-123" \
  -d '{"name":"Test Widget","sku":"WID-001","price":19.99,"stock":100,"status":"active"}'

# Draw down stock by 5
curl -X PATCH http://localhost:4000/api/v1/products/<id>/stock \
  -H "Content-Type: application/json" \
  -H "x-api-key: demo-key-123" \
  -d '{"delta":-5}'

# Delete a product
curl -X DELETE http://localhost:4000/api/v1/products/<id> \
  -H "x-api-key: demo-key-123"
```
