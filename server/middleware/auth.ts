import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { rateLimit } from 'express-rate-limit';
import { AuthMetadata } from '../types/auth';

class SupabaseAuthMiddleware {
  private supabase;

  private static instance: SupabaseAuthMiddleware;
  private initialized = false;

  private constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase credentials in environment variables');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  static getInstance(): SupabaseAuthMiddleware {
    if (!SupabaseAuthMiddleware.instance) {
      SupabaseAuthMiddleware.instance = new SupabaseAuthMiddleware();
    }
    return SupabaseAuthMiddleware.instance;
  }

  initialize(): void {
    if (!process.env.SUPABASE_URL || !(process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY)) {
      throw new Error('Missing Supabase credentials in environment variables');
    }
    this.initialized = true;
  }

  private async validateAndRefreshToken(token: string) {
    try {
      const { data: { user }, error: userError } = await this.supabase.auth.getUser(token);
      
      if (userError || !user) {
        throw new Error(userError?.message || 'Invalid user');
      }

      // Check if token is nearing expiration (15 minutes)
      const tokenData = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
      const expiresAt = tokenData.exp * 1000;
      const timeUntilExpiry = expiresAt - Date.now();

      if (timeUntilExpiry < 900000) { // 15 minutes
        const { data: { session }, error: refreshError } = 
          await this.supabase.auth.refreshSession({ refresh_token: tokenData.refresh_token });
        
        if (refreshError || !session) {
          throw new Error(refreshError?.message || 'Failed to refresh token');
        }

        return {
          user,
          newToken: session.access_token,
          sessionId: session.user.id
        };
      }

      return {
        user,
        sessionId: user.id
      };
    } catch (error) {
      throw error;
    }
  }

  requireAuth() {
    if (!this.initialized) {
      throw new Error('Auth middleware not initialized');
    }

    // Rate limiting for auth requests
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per windowMs
      message: 'Too many authentication attempts, please try again later'
    });

    return [
      authLimiter,
      async (req: Request, res: Response, next: NextFunction) => {
        try {
          const token = req.headers.authorization?.split(' ')[1];
          
          if (!token) {
            return res.status(401).json({ 
              error: 'No authentication token provided',
              code: 'AUTH_NO_TOKEN'
            });
          }

          const validation = await this.validateAndRefreshToken(token);
          
          // Attach user data to request
          req.auth = {
            userId: validation.user.id,
            sessionId: validation.sessionId,
            isAuthenticated: true,
            metadata: validation.user.user_metadata
          } as AuthMetadata;

          // If token was refreshed, send new token in response header
          if (validation.newToken) {
            res.setHeader('X-New-Token', validation.newToken);
          }

          next();
        } catch (error) {
          console.error('Auth error:', error);
          return res.status(401).json({ 
            error: error instanceof Error ? error.message : 'Authentication failed',
            code: 'AUTH_FAILED'
          });
        }
      }
    ];
  }

  requireNoAuth() {
    return (req: Request, res: Response, next: NextFunction) => {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (token) {
        return res.status(403).json({ 
          error: 'Already authenticated',
          code: 'AUTH_ALREADY_AUTHENTICATED'
        });
      }

      next();
    };
  }
}

// Create and initialize singleton instance
const authMiddleware = SupabaseAuthMiddleware.getInstance();
authMiddleware.initialize();

// Export middleware functions
export const requireAuth = () => authMiddleware.requireAuth();
export const requireNoAuth = () => authMiddleware.requireNoAuth();
