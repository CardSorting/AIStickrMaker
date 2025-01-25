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
    console.log('Auth headers:', {
      authorization: req.header('Authorization'),
      headers: req.headers
    });

    const sessionToken = req.header('Authorization')?.split(' ')[1];
    
    if (!sessionToken) {
      console.error('Auth error: No session token in Authorization header', {
        headers: req.headers,
        url: req.url,
        method: req.method
      });
      return res.status(401).json({ 
        error: 'No session token provided',
        type: 'auth_error',
        detail: 'Missing Authorization header or Bearer token'
      });
    }

    console.log('Attempting to verify token...');
    const verifiedToken = await verifyToken(sessionToken, {
      secretKey: process.env.CLERK_SECRET_KEY!,
    });

    if (!verifiedToken.sub) {
      console.error('Auth error: Token verified but no subject (sub) claim', {
        token: verifiedToken,
        url: req.url,
        method: req.method
      });
      return res.status(401).json({ 
        error: 'Invalid session token',
        type: 'auth_error',
        detail: 'Token verification succeeded but no user ID found'
      });
    }

    console.log('Token verified successfully:', {
      userId: verifiedToken.sub,
      sessionId: verifiedToken.sid
    });

    req.auth = {
      userId: verifiedToken.sub,
      sessionId: verifiedToken.sid as string
    };

    next();
  } catch (error) {
    console.error('Auth error: Token verification failed', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      url: req.url,
      method: req.method,
      headers: req.headers
    });
    return res.status(401).json({ 
      error: 'Invalid session token',
      type: 'auth_error',
      detail: error instanceof Error ? error.message : 'Token verification failed'
    });
  }
};

// Middleware to ensure user exists in our database
export const ensureUserExists = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.auth?.userId) {
      console.error('Auth error: No auth.userId in request', {
        url: req.url,
        method: req.method,
        auth: req.auth
      });
      return res.status(401).json({ 
        error: 'Unauthorized',
        type: 'auth_error',
        detail: 'Missing user ID in request'
      });
    }

    console.log('Checking if user exists:', req.auth.userId);

    // Check if user exists in our database
    const existingUser = await db.query.users.findFirst({
      where: eq(users.clerkId, req.auth.userId),
    });

    if (!existingUser) {
      console.log('User not found in database, fetching from Clerk');
      try {
        // Get user details from Clerk
        const clerkUser = await clerk.users.getUser(req.auth.userId);
        console.log('Clerk user details:', {
          id: clerkUser.id,
          username: clerkUser.username,
          email: clerkUser.emailAddresses[0]?.emailAddress
        });
        
        // Try to find user one more time before creating
        const user = await db.query.users.findFirst({
          where: eq(users.clerkId, req.auth.userId),
        });

        if (!user) {
          console.log('Creating new user in database');
          // Create new user
          await db.transaction(async (tx) => {
            await tx.insert(users).values({
              clerkId: clerkUser.id,
              email: clerkUser.emailAddresses[0]?.emailAddress || '',
              username: clerkUser.username || 'user',
            });
          });
          console.log('User created successfully');
        } else {
          console.log('User was created by another request');
        }
      } catch (error: any) {
        // If error is not a unique violation, return 500
        if (error?.code !== '23505') {
          console.error('Auth error: Failed to create user', {
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            userId: req.auth.userId,
            url: req.url,
            method: req.method
          });
          return res.status(500).json({ error: 'Failed to create user' });
        }
        // If it's a unique violation, the user was created by another request
        // Just continue to the next middleware
      }
    }

    next();
  } catch (error) {
    console.error('Auth error: ensureUserExists middleware failed', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      userId: req.auth?.userId,
      url: req.url,
      method: req.method
    });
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
      console.warn('Auth warning: Token verification failed in optionalAuth', {
        error: error instanceof Error ? error.message : String(error),
        url: req.url,
        method: req.method
      });
    }
    
    next();
  } catch (error) {
    console.error('Auth error: optionalAuth middleware failed', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      url: req.url,
      method: req.method
    });
    next();
  }
};

// Combine Clerk auth validation and user existence check
export const requireAuth = [validateAuth, ensureUserExists] as const;
