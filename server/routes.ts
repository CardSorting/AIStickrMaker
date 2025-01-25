import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import routes from "./routes/index";
import cors from "cors";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

export function registerRoutes(app: Express): Server {
  // Enable CORS
  app.use(cors());

  // Log all API requests
  app.use('/api', (req, res, next) => {
    console.log(`${req.method} ${req.url}`, {
      headers: req.headers,
      body: req.body,
      query: req.query
    });
    next();
  });

  // Mount all routes
  app.use(routes);

  // Error handling middleware
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('Global error handler:', {
      error: err,
      stack: err.stack,
      url: req.url,
      method: req.method
    });
    
    res.status(err.status || 500).json({
      error: err.message || 'Internal Server Error',
      type: err.type || 'server_error'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
