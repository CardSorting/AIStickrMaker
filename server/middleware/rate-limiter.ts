import rateLimit from "express-rate-limit";
import { Request, Response } from "express";
import { ValidationError } from "./error-handler";

// Base rate limiter configuration
const createLimiter = (options: {
  windowMs: number;
  max: number;
  message: string;
}) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: options.message,
    handler: (_req: Request, _res: Response) => {
      throw new ValidationError(options.message);
    },
    // Skip rate limiting in development
    skip: () => process.env.NODE_ENV === "development",
  });
};

// Rate limiters for different endpoints
export const rateLimiters = {
  // Generation endpoints - stricter limits due to resource intensity
  generation: createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour
    message: "Too many sticker generation requests. Please try again later.",
  }),

  // Social interactions - moderate limits
  social: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
    message: "Too many social interactions. Please try again later.",
  }),

  // Image serving - lenient limits since responses are cached
  imageServing: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // 300 requests per 15 minutes
    message: "Too many image requests. Please try again later.",
  }),

  // Feed endpoints - moderate limits
  feed: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
    message: "Too many feed requests. Please try again later.",
  }),

  // Categorization endpoints - moderate limits
  categorization: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
    message: "Too many categorization requests. Please try again later.",
  }),

  // Global fallback limiter
  global: createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // 500 requests per 15 minutes
    message: "Too many requests. Please try again later.",
  }),
};

// Apply rate limiters to specific paths
export function applyRateLimiters(app: any) {
  // Apply specific rate limiters
  app.use("/api/generation", rateLimiters.generation);
  app.use("/api/social", rateLimiters.social);
  app.use("/api/stickers/:id/(image|thumbnail|preview)", rateLimiters.imageServing);
  app.use("/api/feed", rateLimiters.feed);
  app.use(["/api/categories", "/api/tags"], rateLimiters.categorization);

  // Apply global rate limiter as a fallback
  app.use(rateLimiters.global);
}
