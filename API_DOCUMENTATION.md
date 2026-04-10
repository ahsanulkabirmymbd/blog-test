# Blog API Documentation

## Overview

This document explains the API in a simple, practical way.

Use it when you want to:

- Read article data from the blog
- Read media data from the media library
- Create articles from an external client
- Update articles from an external client
- Upload files into the media library
- Delete articles or media records

Base URL:

```text
http://localhost:3030
```

---

## Authentication

Some endpoints are public, and some require authentication.

Protected endpoints accept either:

- A logged-in admin session in the browser
- API headers from an external client

Current API headers:

```text
api_id: mabs-api-2026
api_key: G58Tf-51R5V-88ECO-X8V14-JQ001
```

Important:

- Rotate these credentials before production use.
- Header names in this app are read as `api_id` and `api_key`.

---

## Quick Route Summary

| Method | Route | Auth Required | Purpose |
|---|---|---:|---|
| `GET` | `/api/articles` | No | List articles |
| `GET` | `/api/article/:id` | No | Get one article |
| `POST` | `/api/article` | Yes | Create an article |
| `PUT` | `/api/article/:id` | Yes | Update an article |
| `DELETE` | `/api/articles/:id` | Yes | Delete an article |
| `GET` | `/api/media` | No | List media items |
| `POST` | `/api/media-upload` | Yes | Upload a file |
| `GET` | `/api/media-upload` | Yes | List uploaded media |
| `DELETE` | `/api/media/:id` | Yes | Delete a media item |
| `DELETE` | `/api/media-upload/:id` | Yes | Delete media via upload route |

---

## Response Format

Most endpoints return JSON in one of these shapes.

Success example:

```json
{
  "success": true,
  "data": []
}
```

Error example:

```json
{
  "success": false,
  "error": "Validation error",
  "message": "Title is required"
}
```

Common status codes:

- `200` Success
- `201` Created
- `400` Bad request
- `401` Missing authentication
- `403` Invalid credentials
- `404` Resource not found
- `500` Server error

---

## Articles API

### 1. List Articles

Route:

```text
GET /api/articles
```

What it does:

- Returns a paginated article list
- Supports searching and sorting

Authentication:

- Not required

Query parameters:

| Parameter | Type | Default | Notes |
|---|---|---:|---|
| `page` | integer | `1` | Must be `>= 1` |
| `per_page` | integer | `10` | Must be between `1` and `100` |
| `search` | string | none | Searches `title` and `content` |
| `order` | string | `DESC` | Allowed: `ASC`, `DESC` |

Example:

```bash
curl "http://localhost:3030/api/articles?page=1&per_page=5&search=node&order=DESC"
```

Example response:

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "title": "Getting Started with Node.js",
      "content": "Node.js is a powerful JavaScript runtime...",
      "author": "John Doe",
      "created_at": "2026-04-02T00:00:00.000Z",
      "updated_at": "2026-04-02T00:00:00.000Z"
    }
  ],
  "search": {
    "term": "node"
  },
  "sort": {
    "order": "DESC",
    "field": "created_at"
  },
  "pagination": {
    "current_page": 1,
    "per_page": 5,
    "total_articles": 1,
    "total_pages": 1,
    "has_next": false,
    "has_prev": false
  }
}
```

### 2. Get One Article

Route:

```text
GET /api/article/:id
```

What it does:

- Returns one full article record

Authentication:

- Not required

Path parameter:

- `id`: numeric article ID

Example:

```bash
curl "http://localhost:3030/api/article/1"
```

Example response:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Welcome to Our Blog",
    "content": "This is the first article on our blog...",
    "featured_image": null,
    "author": "Admin",
    "created_at": "2026-04-02T00:00:00.000Z",
    "updated_at": "2026-04-02T00:00:00.000Z"
  }
}
```

Special note:

- `GET /api/article` without an ID does not return an article. It returns a guidance message telling the caller to include an ID.

### 3. Create an Article

Route:

```text
POST /api/article
```

What it does:

- Creates a new article

Authentication:

- Required

Request headers:

```text
api_id: mabs-api-2026
api_key: G58Tf-51R5V-88ECO-X8V14-JQ001
Content-Type: application/json
```

Request body:

| Field | Required | Type | Notes |
|---|---:|---|---|
| `title` | Yes | string | Must not be empty |
| `content` | No | string | Article body |
| `featured_image` | No | string | Image path or URL |
| `author` | No | string | Author label |

Example:

```bash
curl -X POST "http://localhost:3030/api/article" \
  -H "Content-Type: application/json" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001" \
  -d '{
    "title": "Created from API",
    "content": "This article was posted by an API client.",
    "featured_image": "/uploads/example.jpg",
    "author": "Integration Service"
  }'
```

Example response:

```json
{
  "success": true,
  "message": "Article created successfully",
  "data": {
    "id": 58,
    "title": "Created from API",
    "content": "This article was posted by an API client.",
    "featured_image": "/uploads/example.jpg",
    "author": "Integration Service"
  }
}
```

### 4. Update an Article

Route:

```text
PUT /api/article/:id
```

What it does:

- Updates one existing article

Authentication:

- Required

Path parameter:

- `id`: numeric article ID

Request headers:

```text
api_id: mabs-api-2026
api_key: G58Tf-51R5V-88ECO-X8V14-JQ001
Content-Type: application/json
```

Request body:

| Field | Required | Type | Notes |
|---|---:|---|---|
| `title` | No | string | Must not be empty if provided |
| `content` | No | string | Article body |
| `featured_image` | No | string | Image path or URL |
| `author` | No | string | Author label |

Important:

- Send at least one allowed field.
- You only need to send the fields you want to change.

Example:

```bash
curl -X PUT "http://localhost:3030/api/article/58" \
  -H "Content-Type: application/json" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001" \
  -d '{
    "title": "Updated from API",
    "content": "This article was edited by an API client."
  }'
```

Example response:

```json
{
  "success": true,
  "message": "Article updated successfully",
  "data": {
    "id": 58,
    "title": "Updated from API",
    "content": "This article was edited by an API client.",
    "featured_image": "/uploads/example.jpg",
    "author": "Integration Service",
    "created_at": "2026-04-02T00:00:00.000Z",
    "updated_at": "2026-04-03T00:00:00.000Z"
  }
}
```

### 5. Delete an Article

Route:

```text
DELETE /api/articles/:id
```

What it does:

- Deletes one article by ID

Authentication:

- Required

Example:

```bash
curl -X DELETE "http://localhost:3030/api/articles/58" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001"
```

Example response:

```json
{
  "success": true,
  "message": "Article with ID 58 deleted successfully"
}
```

---

## Media API

### 1. List Media

Route:

```text
GET /api/media
```

What it does:

- Returns paginated media records
- Supports filtering and sorting

Authentication:

- Not required

Query parameters:

| Parameter | Type | Default | Notes |
|---|---|---:|---|
| `page` | integer | `1` | Must be `>= 1` |
| `per_page` | integer | `10` | Must be between `1` and `100` |
| `order` | string | `DESC` | Allowed: `ASC`, `DESC` |
| `file_type` | string | none | Example: `image/jpeg` |
| `date_from` | string | none | Valid date string |
| `date_to` | string | none | Valid date string |

Example:

```bash
curl "http://localhost:3030/api/media?per_page=6&file_type=image/jpeg&order=DESC"
```

Example response:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "filename": "sample-1.jpg",
      "original_name": "sample-1.jpg",
      "mimetype": "image/jpeg",
      "size": 110000,
      "uploaded_by": "Admin",
      "uploaded_at": "2026-04-02T00:00:00.000Z",
      "url": "/uploads/sample-1.jpg"
    }
  ],
  "filters": {
    "page": 1,
    "per_page": 6,
    "order": "DESC",
    "file_type": "image/jpeg",
    "date_from": null,
    "date_to": null
  },
  "pagination": {
    "current_page": 1,
    "per_page": 6,
    "total_items": 10,
    "total_pages": 2,
    "has_next": true,
    "has_prev": false
  }
}
```

### 2. Upload Media

Route:

```text
POST /api/media-upload
```

What it does:

- Uploads a file into `public/uploads`
- Creates a media record in the database

Authentication:

- Required

Request type:

```text
multipart/form-data
```

Form field:

- `file`

Supported file types:

- JPEG, JPG, PNG, GIF, WebP
- MP4, AVI, MOV
- PDF, DOC, DOCX, TXT, CSV, JSON

File size limit:

- 10 MB

Example:

```bash
curl -X POST "http://localhost:3030/api/media-upload" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001" \
  -F "file=@/absolute/path/to/file.jpg"
```

Example response:

```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "id": 51,
    "filename": "1775140552859-649903387.jpg",
    "original_name": "file.jpg",
    "mimetype": "image/jpeg",
    "size": 2048576,
    "url": "/uploads/1775140552859-649903387.jpg",
    "uploaded_by": "API User"
  }
}
```

### 3. List Uploaded Media

Route:

```text
GET /api/media-upload
```

What it does:

- Returns uploaded media records ordered by upload date

Authentication:

- Required

Example:

```bash
curl "http://localhost:3030/api/media-upload" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001"
```

### 4. Delete Media

Primary route:

```text
DELETE /api/media/:id
```

Alternative route:

```text
DELETE /api/media-upload/:id
```

What they do:

- Delete a media record
- Try to remove the physical uploaded file too

Authentication:

- Required

Example:

```bash
curl -X DELETE "http://localhost:3030/api/media/51" \
  -H "api_id: mabs-api-2026" \
  -H "api_key: G58Tf-51R5V-88ECO-X8V14-JQ001"
```

---

## Common Errors

### Missing Authentication

```json
{
  "success": false,
  "error": "Authentication required",
  "message": "API_ID and API_KEY headers are required for this operation"
}
```

### Invalid Credentials

```json
{
  "success": false,
  "error": "Authentication failed",
  "message": "Invalid API credentials"
}
```

### Validation Error

```json
{
  "success": false,
  "error": "Validation error",
  "message": "Title is required"
}
```

### Article Not Found

```json
{
  "success": false,
  "error": "Article not found",
  "message": "No article found with ID: 58"
}
```

### Invalid File Type

```json
{
  "success": false,
  "error": "Upload failed",
  "message": "Invalid file type. Only images, videos, and documents are allowed."
}
```

---

## Practical Notes

- Dates are returned in ISO 8601 format.
- File sizes are returned in bytes.
- Public routes are useful for websites, mobile apps, and external readers.
- Protected routes are intended for content management and integrations.
- This markdown file matches the in-app `/api-docs` page.
