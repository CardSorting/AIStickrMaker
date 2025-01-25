import { User } from '@supabase/supabase-js';

export interface TokenValidationResult {
  user: User;
  sessionId: string;
  newToken?: string;
}

export interface AuthMetadata {
  userId: string;
  sessionId: string;
  isAuthenticated: boolean;
  metadata?: Record<string, any>;
}

export interface AuthError {
  code: 
    | 'AUTH_NO_TOKEN'
    | 'AUTH_INVALID_TOKEN'
    | 'AUTH_EXPIRED_TOKEN'
    | 'AUTH_FAILED'
    | 'AUTH_ALREADY_AUTHENTICATED';
  message: string;
  status: number;
}

export interface AuthResponse {
  success: boolean;
  error?: AuthError;
  data?: AuthMetadata;
}

// Rate limiting configuration
export interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  max: number;       // Max number of requests per windowMs
  message: string;   // Error message when limit is exceeded
}

// Default rate limit settings
export const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                 // 100 requests per windowMs
  message: 'Too many authentication attempts, please try again later'
};
