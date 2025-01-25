import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import routes from "./routes/index";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

export function registerRoutes(app: Express): Server {
  // Mount all routes
  app.use(routes);

  const httpServer = createServer(app);
  return httpServer;
}
