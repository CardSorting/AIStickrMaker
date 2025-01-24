import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/http';
import rateLimit from 'express-rate-limit';

// Rate limiting specifically for image endpoints
export const imageRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many image requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export function validateImageRequest(req: Request, _res: Response, next: NextFunction) {
  const { id } = req.params;
  
  if (!id || typeof id !== 'string' || !id.match(/^[a-zA-Z0-9-_]+$/)) {
    return next(new HttpError(400, 'Invalid sticker ID format'));
  }

  // Validate accept header for proper content negotiation
  const accept = req.headers.accept;
  if (accept && !accept.includes('*/*') && !accept.includes('image/')) {
    return next(new HttpError(406, 'Client does not accept image formats'));
  }

  next();
}
