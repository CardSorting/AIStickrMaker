import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

// Interface for structured log entries
interface LogEntry {
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  query?: object;
  body?: object;
  userId?: string;
  duration?: number;
  status?: number;
  error?: string;
}

// Create a request logger
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  // Generate unique request ID
  const requestId = randomUUID();
  req.headers["x-request-id"] = requestId;

  // Capture request start time
  const startTime = process.hrtime();

  // Create base log entry
  const logEntry: LogEntry = {
    timestamp: new Date().toISOString(),
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
    userId: (req as any).auth?.userId,
  };

  // Log request body for non-GET requests, excluding sensitive data and file uploads
  if (req.method !== "GET" && !req.path.includes("/upload")) {
    const sanitizedBody = { ...req.body };
    // Remove sensitive fields
    delete sanitizedBody.password;
    delete sanitizedBody.token;
    logEntry.body = sanitizedBody;
  }

  // Log request start
  console.log("Request:", logEntry);

  // Override res.json to capture response
  const originalJson = res.json;
  res.json = function(body: any) {
    const hrTime = process.hrtime(startTime);
    const duration = hrTime[0] * 1000 + hrTime[1] / 1000000; // Convert to milliseconds

    // Log response
    console.log("Response:", {
      ...logEntry,
      duration,
      status: res.statusCode,
    });

    return originalJson.call(this, body);
  };

  // Handle errors
  const errorHandler = (err: Error) => {
    const hrTime = process.hrtime(startTime);
    const duration = hrTime[0] * 1000 + hrTime[1] / 1000000;

    // Log error
    console.error("Error:", {
      ...logEntry,
      duration,
      status: res.statusCode,
      error: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  };

  res.on("error", errorHandler);
  next();
};

// Create a performance logger
export const performanceLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = process.hrtime();

  res.on("finish", () => {
    const hrTime = process.hrtime(startTime);
    const duration = hrTime[0] * 1000 + hrTime[1] / 1000000;

    // Only log slow requests (> 1000ms)
    if (duration > 1000) {
      console.warn("Slow Request:", {
        method: req.method,
        path: req.path,
        duration,
        requestId: req.headers["x-request-id"],
      });
    }
  });

  next();
};

// Create a security logger
export const securityLogger = (req: Request, res: Response, next: NextFunction) => {
  // Log potentially suspicious requests
  const suspiciousPatterns = [
    /\.\.\//, // Path traversal
    /[<>]/, // Potential XSS
    /'--|;/, // SQL injection
  ];

  const requestData = {
    path: req.path,
    query: JSON.stringify(req.query),
    body: req.method !== "GET" ? JSON.stringify(req.body) : undefined,
  };

  for (const pattern of suspiciousPatterns) {
    if (
      pattern.test(requestData.path) ||
      pattern.test(requestData.query) ||
      (requestData.body && pattern.test(requestData.body))
    ) {
      console.warn("Security Warning:", {
        timestamp: new Date().toISOString(),
        requestId: req.headers["x-request-id"],
        method: req.method,
        path: req.path,
        query: req.query,
        body: req.body,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        pattern: pattern.toString(),
      });
      break;
    }
  }

  next();
};
