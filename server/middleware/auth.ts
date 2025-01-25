import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  auth?: {
    userId: string;
    sessionId?: string;
    isAuthenticated: boolean;
  };
}
import { createAuthModule } from '../modules/AuthModule';

const authModule = createAuthModule();

export function requireAuth() {
  return authModule.requireAuth();
}

export function requireNoAuth() {
  return authModule.requireNoAuth();
}

export function getAuthData() {
  return authModule.getAuthData();
}

// Initialize auth system
authModule.initialize();

// Export auth module for use in other parts of the application
export { authModule };
