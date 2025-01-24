import { Request, Response, NextFunction } from 'express';

export interface IClerkConfig {
  getPublishableKey(): string;
  getSecretKey(): string;
  getDomain(): string;
}

export interface IClerkInitializer {
  initialize(): void;
  getConfig(): IClerkConfig;
}

export interface IClerkMiddleware {
  requireAuth(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
  requireNoAuth(): (req: Request, res: Response, next: NextFunction) => void;
  getAuthData(): (req: Request) => Promise<{
    userId: string | null;
    isAuthenticated: boolean;
  }>;
}
