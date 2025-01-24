import { Response } from 'express';
import { ImageResponse } from '../services/image/ImageService';

export class HttpError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'HttpError';
  }
}

export function sendImage(res: Response, image: ImageResponse) {
  // Set cache and optimization headers
  res.setHeader('Content-Type', image.contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000');
  res.setHeader('ETag', `"${image.etag}"`);
  res.setHeader('Last-Modified', image.lastModified.toUTCString());
  
  // Handle conditional requests
  const ifNoneMatch = res.req.headers['if-none-match'];
  const ifModifiedSince = res.req.headers['if-modified-since'];

  if (ifNoneMatch === `"${image.etag}"` || 
      (ifModifiedSince && new Date(ifModifiedSince) >= image.lastModified)) {
    return res.status(304).end();
  }

  // Set security headers
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');

  res.send(image.imageData);
}

export function handleError(res: Response, error: unknown) {
  console.error('Image serving error:', error);

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({
      error: error.message
    });
  }

  if (error instanceof Error) {
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }

  res.status(500).json({
    error: 'Internal server error',
    message: String(error)
  });
}
