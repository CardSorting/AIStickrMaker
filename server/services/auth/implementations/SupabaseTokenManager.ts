import { createClient } from '@supabase/supabase-js';
import type { ITokenManager, TokenValidationResult } from '../../../types/auth';

export class SupabaseTokenManager implements ITokenManager {
  private supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_KEY!
  );

  async validateToken(token: string): Promise<TokenValidationResult> {
    try {
      const { data: { user }, error } = await this.supabase.auth.getUser(token);
      
      if (error || !user) {
        return {
          isValid: false,
          error: error?.message || 'Invalid user'
        };
      }

      return {
        isValid: true,
        userId: user.id,
        sessionId: user.id // Supabase doesn't expose session IDs like Clerk
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Token validation failed'
      };
    }
  }

  async parseToken(token: string) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser(token);
      if (!user) return null;

      // Decode JWT payload without verifying
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString()
      );

      return {
        value: token,
        userId: user.id,
        sessionId: user.id,
        expiresAt: payload.exp * 1000
      };
    } catch {
      return null;
    }
  }

  async invalidateToken(token: string): Promise<void> {
    // Supabase tokens are short-lived by default (1 hour)
    // For immediate revocation you'd need to implement a denylist
  }

  async getCachedToken(token: string) {
    return this.parseToken(token);
  }
}
