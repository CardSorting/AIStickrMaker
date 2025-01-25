import { createClerkClient } from '@clerk/backend';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@clerk/backend';

if (!process.env.CLERK_SECRET_KEY) {
  throw new Error('Missing CLERK_SECRET_KEY environment variable');
}

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

// Type for authenticated request
export interface AuthRequest extends Request {
  auth?: {
    userId: string;
    sessionId: string;
  };
}

// Middleware to validate clerk session token
export const validateAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.header('Authorization')?.split(' ')[1];
    
    if (!sessionToken) {
      return res.status(401).json({ error: 'No session token provided' });
    }

    const verifiedToken = await verifyToken(sessionToken, {
      secretKey: process.env.CLERK_SECRET_KEY!,
    });

    if (!verifiedToken.sub) {
      return res.status(401).json({ error: 'Invalid session token' });
    }

    req.auth = {
      userId: verifiedToken.sub,
      sessionId: verifiedToken.sid as string
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid session token' });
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
      try {
        // Get user details from Clerk
        const clerkUser = await clerk.users.getUser(req.auth.userId);
        
        // Try to find user one more time before creating
        const user = await db.query.users.findFirst({
          where: eq(users.clerkId, req.auth.userId),
        });

        if (!user) {
          // Create new user
          await db.transaction(async (tx) => {
            await tx.insert(users).values({
              clerkId: clerkUser.id,
              email: clerkUser.emailAddresses[0]?.emailAddress || '',
              username: clerkUser.username || 'user',
            });
          });
        }
      } catch (error: any) {
        // If error is not a unique violation, return 500
        if (error?.code !== '23505') {
          console.error('Error creating user:', error);
          return res.status(500).json({ error: 'Failed to create user' });
        }
        // If it's a unique violation, the user was created by another request
        // Just continue to the next middleware
      }
    }

    next();
  } catch (error) {
    console.error('Error in ensureUserExists middleware:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Optional auth middleware that doesn't require authentication but provides auth info if available
export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.header('Authorization')?.split(' ')[1];
    
    if (!sessionToken) {
      next();
      return;
    }

    try {
      const verifiedToken = await verifyToken(sessionToken, {
        secretKey: process.env.CLERK_SECRET_KEY!,
      });

      if (verifiedToken.sub) {
        req.auth = {
          userId: verifiedToken.sub,
          sessionId: verifiedToken.sid as string
        };
      }
    } catch (error) {
      // If token verification fails, continue without auth
      console.warn('Token verification failed in optionalAuth:', error);
    }
    
    next();
  } catch (error) {
    console.error('Error in optionalAuth middleware:', error);
    next();
  }
};

// Combine Clerk auth validation and user existence check
export const requireAuth = [validateAuth, ensureUserExists] as const;
