import { Request, Response, NextFunction } from 'express';
import { SupabaseTokenManager } from '../services/auth/implementations/SupabaseTokenManager';

export class AuthModule {
  private tokenManager: SupabaseTokenManager;
  private initialized: boolean = false;

  constructor() {
    this.tokenManager = new SupabaseTokenManager();
  }

  // Initialize auth system
  initialize(): void {
    // Verify Supabase credentials exist
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
      throw new Error('Missing Supabase credentials in environment variables');
    }
    this.initialized = true;
  }

  // Middleware to require authentication
  requireAuth() {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
          return res.status(401).json({ error: 'No authentication token provided' });
        }

        const validation = await this.tokenManager.validateToken(token);
        
        if (!validation.isValid) {
          return res.status(401).json({ error: validation.error || 'Invalid authentication token' });
        }

        // Attach user data to request
        if (!validation.userId || !validation.sessionId) {
          return res.status(401).json({ error: 'Invalid user data' });
        }

        req.auth = {
          userId: validation.userId,
          sessionId: validation.sessionId,
          isAuthenticated: true
        };

        next();
      } catch (error) {
        return res.status(401).json({ error: 'Authentication failed' });
      }
    };
  }

  // Middleware to require no authentication
  requireNoAuth() {
    return (req: Request, res: Response, next: NextFunction) => {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (token) {
        return res.status(403).json({ error: 'Already authenticated' });
      }

      next();
    };
  }

  // Get authentication data
  getAuthData() {
    return async (req: Request) => {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return undefined;
      }

      const validation = await this.tokenManager.validateToken(token);
      
      if (!validation.isValid || !validation.userId) {
        return undefined;
      }

      return {
        userId: validation.userId,
        sessionId: validation.sessionId,
        isAuthenticated: true
      };
    };
  }

  // Check if auth is initialized
  isInitialized(): boolean {
    return this.initialized;
  }
}

// Export a function to create the auth module
export const createAuthModule = () => new AuthModule();
