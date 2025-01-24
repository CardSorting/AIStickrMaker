import { Request, Response, NextFunction } from "express";

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  error: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("API Error:", {
    message: error.message,
    code: error.code,
    stack: error.stack,
  });

  // Default to 500 if no status code is set
  const statusCode = error.statusCode || 500;
  const message = error.message || "An unexpected error occurred";

  // Don't expose stack traces in production
  const response = process.env.NODE_ENV === "production"
    ? { error: message }
    : { 
        error: message,
        code: error.code,
        stack: error.stack,
      };

  res.status(statusCode).json(response);
}

// Custom error classes
export class NotFoundError extends Error implements ApiError {
  statusCode = 404;
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends Error implements ApiError {
  statusCode = 401;
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error implements ApiError {
  statusCode = 403;
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class ValidationError extends Error implements ApiError {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

// Async error wrapper
export const asyncHandler = (fn: Function) => (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
