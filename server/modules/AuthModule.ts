import { Request, Response, NextFunction } from 'express';
import { createClerkInitializer } from '../services/auth/ClerkInitializer';
import { createClerkMiddleware } from '../services/auth/ClerkMiddleware';
import { IClerkConfig } from '../services/auth/interfaces/IClerkConfig';

export class AuthModule {
  private clerkInitializer;
  private clerkMiddleware;

  constructor(environment?: string) {
    // Initialize Clerk components
    this.clerkInitializer = createClerkInitializer(environment);
    this.clerkMiddleware = createClerkMiddleware(environment);
  }

  // Initialize auth system
  initialize(): void {
    this.clerkInitializer.initialize();
  }

  // Get the current configuration
  getConfig(): IClerkConfig {
    return this.clerkInitializer.getConfig();
  }

  // Middleware to require authentication
  requireAuth(): (req: Request, res: Response, next: NextFunction) => Promise<void> {
    return this.clerkMiddleware.requireAuth();
  }

  // Middleware to require no authentication
  requireNoAuth(): (req: Request, res: Response, next: NextFunction) => void {
    return this.clerkMiddleware.requireNoAuth();
  }

  // Get authentication data
  getAuthData(): (req: Request) => Promise<{ userId: string | null; isAuthenticated: boolean }> {
    return this.clerkMiddleware.getAuthData();
  }

  // Check if auth is initialized
  isInitialized(): boolean {
    return this.clerkInitializer.isInitialized();
  }
}

// Export a function to create the auth module
export const createAuthModule = (environment?: string) => new AuthModule(environment);
