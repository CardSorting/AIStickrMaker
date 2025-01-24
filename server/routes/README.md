# Image Serving API Documentation

## Overview
The image serving API provides optimized access to sticker images with support for different sizes and formats. It includes caching, compression, monitoring, and security features.

## Endpoints

### Image Endpoints

#### GET `/stickers/:id/image`
Get the original sticker image.
- Parameters:
  - `id`: Sticker ID (alphanumeric)
- Headers:
  - `Accept`: Image content type
  - `If-None-Match`: ETag for conditional requests
  - `If-Modified-Since`: Date for conditional requests
- Response:
  - `200`: Image data with appropriate content type
  - `304`: Not modified (if cache is valid)
  - `404`: Sticker not found or not ready
  - `500`: Server error

#### GET `/stickers/:id/thumbnail`
Get a 150x150 thumbnail version of the sticker.
- Same parameters and headers as `/image`
- Returns WebP format for better compression
- Size: 150x150 pixels

#### GET `/stickers/:id/preview`
Get a 300x300 preview version of the sticker.
- Same parameters and headers as `/image`
- Returns WebP format with 80% quality
- Size: 300x300 pixels

### Monitoring Endpoints

#### GET `/health`
Get the health status of the image serving system.
- Response:
  ```json
  {
    "status": "healthy" | "degraded",
    "metrics": {
      "image": { ... },
      "thumbnail": { ... },
      "preview": { ... }
    },
    "timestamp": "ISO date"
  }
  ```

#### GET `/metrics`
Get detailed metrics about image serving (requires admin authentication).
- Headers:
  - `x-admin-api-key`: Admin API key
- Response:
  ```json
  {
    "metrics": {
      "image": {
        "totalRequests": number,
        "successfulRequests": number,
        "failedRequests": number,
        "notFoundErrors": number,
        "serverErrors": number,
        "averageResponseTime": number
      },
      "thumbnail": { ... },
      "preview": { ... }
    },
    "timestamp": "ISO date"
  }
  ```

#### POST `/metrics/reset`
Reset all metrics counters (requires admin authentication).
- Headers:
  - `x-admin-api-key`: Admin API key
- Response:
  ```json
  {
    "message": "Metrics reset successfully",
    "timestamp": "ISO date"
  }
  ```

## Features

### Caching
- ETag support for client-side caching
- Conditional GET support with If-Modified-Since
- Cache-Control headers for CDN optimization

### Performance
- Image compression using WebP format
- Response compression (gzip/deflate)
- Optimized thumbnail and preview generation

### Security
- Rate limiting per IP address
- Input validation for sticker IDs
- CORS configuration
- Security headers (CSP, nosniff)
- Admin authentication for sensitive endpoints

### Monitoring
- Request counting
- Error tracking
- Response time monitoring
- Health status tracking

## Environment Variables
- `ALLOWED_ORIGINS`: Comma-separated list of allowed CORS origins
- `ADMIN_API_KEY`: API key for admin endpoints

## Error Handling
All endpoints use standardized error responses:
```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```
