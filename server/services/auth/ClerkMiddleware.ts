import { Request, Response, NextFunction } from 'express';
import { IClerkMiddleware } from './interfaces/IClerkConfig';
import { ClerkInitializer } from './ClerkInitializer';
import { clerkClient } from '@clerk/clerk-sdk-node';

export class ClerkMiddleware implements IClerkMiddleware {
  private initializer: ClerkInitializer;

  constructor(environment?: string) {
    this.initializer = new ClerkInitializer(environment);
    this.initializer.initialize();
    
    // Configure Clerk client
    process.env.CLERK_SECRET_KEY = this.initializer.getConfig().getSecretKey();
    process.env.CLERK_API_URL = this.initializer.getConfig().getDomain();
  }

  requireAuth() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      if (!this.initializer.isInitialized()) {
        res.status(500).json({ error: 'Authentication not initialized' });
        return;
      }

      try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
          res.status(401).json({ error: 'No authorization token' });
          return;
        }

        const sessionId = req.cookies?.__session;
        if (!sessionId) {
          res.status(401).json({ error: 'No session cookie' });
          return;
        }
        
        const session = await clerkClient.sessions.verifySession(sessionId, token);
        if (!session) {
          res.status(401).json({ error: 'Invalid session' });
          return;
        }

        // Add session data to request
        req.auth = {
          userId: session.userId,
          sessionId: session.id,
          isAuthenticated: true
        };

        next();
      } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ error: 'Invalid authentication' });
      }
    };
  }

  requireNoAuth() {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!this.initializer.isInitialized()) {
        res.status(500).json({ error: 'Authentication not initialized' });
        return;
      }

      const authHeader = req.headers.authorization;
      if (authHeader) {
        res.status(403).json({ error: 'Already authenticated' });
        return;
      }

      next();
    };
  }

  getAuthData() {
    return async (req: Request): Promise<{
      userId: string | null;
      isAuthenticated: boolean;
    }> => {
      if (!this.initializer.isInitialized()) {
        throw new Error('Authentication not initialized');
      }

      try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
          return {
            userId: null,
            isAuthenticated: false
          };
        }

        const session = await clerkClient.sessions.verifySession(token, token);
        return {
          userId: session?.userId || null,
          isAuthenticated: !!session
        };
      } catch (error) {
        console.error('Error getting auth data:', error);
        return {
          userId: null,
          isAuthenticated: false
        };
      }
    };
  }
}

// Export a function to create the middleware
export const createClerkMiddleware = (environment?: string) => new ClerkMiddleware(environment);
