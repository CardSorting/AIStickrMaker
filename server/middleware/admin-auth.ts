import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/http';

const ADMIN_API_KEY = process.env.ADMIN_API_KEY;

if (!ADMIN_API_KEY) {
  console.warn('Warning: ADMIN_API_KEY environment variable not set. Admin endpoints will be inaccessible.');
}

export function requireAdminAuth(req: Request, _res: Response, next: NextFunction) {
  const apiKey = req.headers['x-admin-api-key'];

  if (!ADMIN_API_KEY) {
    throw new HttpError(503, 'Admin authentication not configured');
  }

  if (!apiKey || apiKey !== ADMIN_API_KEY) {
    throw new HttpError(401, 'Invalid or missing admin API key');
  }

  next();
}
