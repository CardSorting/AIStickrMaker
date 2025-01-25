import { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { ClerkTokenManager } from '../services/auth/implementations/ClerkTokenManager';
import { ClerkSessionManager } from '../services/auth/implementations/ClerkSessionManager';

if (!process.env.CLERK_SECRET_KEY) {
  throw new Error('Missing CLERK_SECRET_KEY environment variable');
}

const tokenManager = new ClerkTokenManager(process.env.CLERK_SECRET_KEY);
const sessionManager = new ClerkSessionManager(process.env.CLERK_SECRET_KEY);

// Type for authenticated request
export interface AuthRequest extends Request {
  auth?: {
    userId: string;
    sessionId: string;
    isAuthenticated: boolean;
  };
}

// Middleware to validate clerk session token
export const validateAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.header('Authorization')?.split(' ')[1];
    
    if (!sessionToken) {
      return res.status(401).json({ error: 'No session token provided' });
    }

    const validationResult = await tokenManager.validateToken(sessionToken);
    
    if (!validationResult.isValid || !validationResult.userId || !validationResult.sessionId) {
      return res.status(401).json({ error: validationResult.error || 'Invalid session token' });
    }

    // Validate the session is still active
    const sessionValidation = await sessionManager.validateSession(validationResult.sessionId);
    if (!sessionValidation.isValid) {
      return res.status(401).json({ error: sessionValidation.error || 'Invalid session' });
    }

    req.auth = {
      userId: validationResult.userId,
      sessionId: validationResult.sessionId,
      isAuthenticated: true
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Authentication failed' });
  }
};

// Middleware to ensure user exists in our database
export const ensureUserExists = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.auth?.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user exists in our database
    const existingUser = await db.query.users.findFirst({
      where: eq(users.clerkId, req.auth.userId),
    });

    if (!existingUser) {
      const session = await sessionManager.getSession(req.auth.sessionId);
      if (!session) {
        return res.status(401).json({ error: 'Invalid session' });
      }

      // Create new user
      await db.insert(users).values({
        clerkId: req.auth.userId,
        email: '', // We'll need to fetch this from Clerk if needed
        username: 'user', // We'll need to fetch this from Clerk if needed
      });
    }

    next();
  } catch (error) {
    console.error('Error in ensureUserExists middleware:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Combine Clerk auth validation and user existence check
export const requireAuth = [validateAuth, ensureUserExists] as const;
