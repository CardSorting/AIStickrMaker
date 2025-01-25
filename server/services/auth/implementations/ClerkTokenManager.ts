import { createClerkClient } from '@clerk/backend';
import { ITokenManager, TokenValidationResult } from '../../../types/auth';
import { verifyToken } from '@clerk/backend';

export class ClerkTokenManager implements ITokenManager {
  private clerk: ReturnType<typeof createClerkClient>;
  private secretKey: string;

  constructor(secretKey: string) {
    if (!secretKey) {
      throw new Error('Missing Clerk secret key');
    }
    this.secretKey = secretKey;
    this.clerk = createClerkClient({ secretKey });
  }

  async validateToken(token: string): Promise<TokenValidationResult> {
    try {
      const verifiedToken = await verifyToken(token, {
        secretKey: this.secretKey
      });
      
      if (!verifiedToken.sub) {
        return {
          isValid: false,
          error: 'Invalid token: missing subject'
        };
      }

      // Get the active session from Clerk
      const session = await this.clerk.sessions.getSession(verifiedToken.sid as string);
      
      if (!session || session.status !== 'active') {
        return {
          isValid: false,
          error: 'Invalid or expired session'
        };
      }

      return {
        isValid: true,
        userId: verifiedToken.sub,
        sessionId: verifiedToken.sid as string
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
      const verifiedToken = await verifyToken(token, {
        secretKey: this.secretKey
      });
      if (!verifiedToken.sub || !verifiedToken.exp || !verifiedToken.sid) {
        return null;
      }

      return {
        value: token,
        userId: verifiedToken.sub,
        sessionId: verifiedToken.sid as string,
        expiresAt: verifiedToken.exp * 1000
      };
    } catch {
      return null;
    }
  }

  async invalidateToken(token: string): Promise<void> {
    try {
      const verifiedToken = await verifyToken(token, {
        secretKey: this.secretKey
      });
      if (verifiedToken.sid) {
        await this.clerk.sessions.revokeSession(verifiedToken.sid as string);
      }
    } catch {
      // Token is already invalid or revocation failed
    }
  }

  async getCachedToken(token: string) {
    // We don't cache tokens - always verify with Clerk
    return this.parseToken(token);
  }
}
