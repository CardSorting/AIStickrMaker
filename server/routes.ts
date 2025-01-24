import type { Express } from "express";
import { createServer, type Server } from "http";
import categorizationRoutes from "./routes/categorization";
import stickerGenerationRoutes from "./routes/sticker-generation";
import socialRoutes from "./routes/social";
import imageServingRoutes from "./routes/image-serving";
import feedRoutes from "./routes/feed";
import { errorHandler } from "./middleware/error-handler";
import { applyRateLimiters } from "./middleware/rate-limiter";
import { requestLogger, performanceLogger, securityLogger } from "./middleware/logger";
import express from "express";
import helmet from "helmet";
import compression from "compression";

export function registerRoutes(app: Express): Server {
  // Security middleware first
  // Configure Helmet with development-friendly CSP
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'", // Required for Vite's development server
            "'unsafe-eval'", // Required for React refresh
            "https:", // Allow loading scripts from HTTPS sources
          ],
          connectSrc: ["'self'", "ws:", "wss:"], // Allow WebSocket connections for HMR
          imgSrc: ["'self'", "data:", "blob:"], // Allow images from data URLs
          styleSrc: ["'self'", "'unsafe-inline'"], // Allow inline styles
          fontSrc: ["'self'", "data:"], // Allow loading fonts from data URLs
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
    })
  ); // Security headers
  app.use(securityLogger); // Log suspicious requests

  // Essential middleware
  app.use(compression()); // Response compression
  app.use(express.json()); // Parse JSON bodies
  app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

  // Logging middleware
  app.use(requestLogger); // Log all requests
  app.use(performanceLogger); // Monitor request performance

  // Rate limiting
  applyRateLimiters(app);

  // API routes
  app.use("/api", categorizationRoutes);
  app.use("/api/generation", stickerGenerationRoutes);
  app.use("/api/social", socialRoutes);
  app.use("/api", imageServingRoutes); // Keep image serving at root for simpler URLs
  app.use("/api/feed", feedRoutes);

  // Error handling must be last
  app.use(errorHandler);

  // Create and return HTTP server
  const httpServer = createServer(app);
  return httpServer;
}
