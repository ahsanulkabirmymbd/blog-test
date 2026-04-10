# Blog API Authentication Guide

## Overview
The Blog API now requires authentication for write operations (create, update, delete). Read operations (GET) remain public.

## Authentication
All protected endpoints require two headers:
- `API-ID`: Your API identifier
- `API-KEY`: Your secret API key

## Default Credentials (Development Only)
For development/testing, the default credentials are:
- **API-ID**: `mabs-api-2026`
- **API-KEY**: `G58Tf-51R5V-88ECO-X8V14-JQ001`

⚠️ **Important**: Change these credentials in production!

## Protected Endpoints

### Create Article
**POST** `/api/article`

**Headers Required:**
```
API-ID: blog-api-2026
API-KEY: secure-key-12345
```

**Request Body:**
```json
{
  "title": "Your Article Title",
  "content": "Article content here...",
  "featured_image": "optional-image.jpg",
  "author": "Author Name"
}
```

### Delete Article
**DELETE** `/api/articles/:id`

**Headers Required:**
```
API-ID: mabs-api-2026
API-KEY: G58Tf-51R5V-88ECO-X8V14-JQ001
```

## Media Upload API

### Upload Media File
**POST** `/api/media-upload`

Upload images, videos, documents, and other media files.

**Headers Required:**
```
API-ID: mabs-api-2026
API-KEY: G58Tf-51R5V-88ECO-X8V14-JQ001
Content-Type: multipart/form-data
```

**Request Body (Form Data):**
- `file`: The media file to upload (required)

**Supported File Types:**
- Images: JPEG, JPG, PNG, GIF, WebP
- Videos: MP4, AVI, MOV
- Documents: PDF, DOC, DOCX, TXT, CSV, JSON

**File Size Limit:** 10MB

**Response (Success):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "id": 1,
    "filename": "1775128840523-788671411.jpg",
    "original_name": "my-photo.jpg",
    "mimetype": "image/jpeg",
    "size": 2048576,
    "url": "/uploads/1775128840523-788671411.jpg",
    "uploaded_by": "API User",
    "uploaded_at": "2026-04-02T11:20:40.539Z"
  }
}
```

### List Uploaded Media
**GET** `/api/media-upload`

Retrieve a list of all uploaded media files.

**Headers Required:**
```
API-ID: mabs-api-2026
API-KEY: G58Tf-51R5V-88ECO-X8V14-JQ001
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "filename": "1775128840523-788671411.jpg",
      "original_name": "my-photo.jpg",
      "mimetype": "image/jpeg",
      "size": 2048576,
      "uploaded_by": "API User",
      "uploaded_at": "2026-04-02T11:20:40.000Z",
      "url": "/uploads/1775128840523-788671411.jpg"
    }
  ]
}
```

### Delete Media File
**DELETE** `/api/media-upload/:id`

Delete a specific media file by its ID.

**Headers Required:**
```
API-ID: mabs-api-2026
API-KEY: G58Tf-51R5V-88ECO-X8V14-JQ001
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Media file deleted successfully"
}
```

## Public Endpoints (No Authentication Required)

### Get Single Article
**GET** `/api/article/:id`

### Get All Articles
**GET** `/api/articles` (with optional pagination/search parameters)

## Example API Calls

### Create Article with curl
```bash
curl -X POST http://localhost:3000/api/article \
  -H "Content-Type: application/json" \
  -H "API-ID: blog-api-2026" \
  -H "API-KEY: secure-key-12345" \
  -d '{
    "title": "My New Article",
    "content": "This is the content of my article.",
    "author": "John Doe"
  }'
```

### Delete Article with curl
```bash
curl -X DELETE http://localhost:3000/api/articles/5 \
  -H "API-ID: blog-api-2026" \
  -H "API-KEY: secure-key-12345"
```

## Error Responses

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

## Production Setup

1. Create a `.env` file in your project root
2. Set secure API credentials:
   ```
   API_ID=your-production-api-id
   API_KEY=your-very-secure-api-key
   ```
3. Restart your application
4. Update your API clients with the new credentials

## Security Notes

- Never commit API credentials to version control
- Use strong, unique API keys in production
- Consider implementing API key rotation
- Monitor API usage for security threats
- Use HTTPS in production to encrypt headers