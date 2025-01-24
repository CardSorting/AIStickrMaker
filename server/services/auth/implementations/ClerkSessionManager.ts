import { createClerkClient } from '@clerk/backend';
import { ISessionManager, Session, SessionValidationResult } from '../../../types/auth';

export class ClerkSessionManager implements ISessionManager {
  private clerk: ReturnType<typeof createClerkClient>;

  constructor(secretKey: string) {
    if (!secretKey) {
      throw new Error('Missing Clerk secret key');
    }
    this.clerk = createClerkClient({ secretKey });
  }

  async createSession(userId: string, sessionId: string): Promise<Session> {
    // We don't create sessions directly - Clerk handles this
    // Just return the session info
    return {
      userId,
      sessionId,
      createdAt: Date.now(),
      lastAccessedAt: Date.now()
    };
  }

  async validateSession(sessionId: string): Promise<SessionValidationResult> {
    try {
      const session = await this.clerk.sessions.getSession(sessionId);
      
      if (!session) {
        return {
          isValid: false,
          error: 'Session not found'
        };
      }

      if (session.status !== 'active') {
        return {
          isValid: false,
          error: 'Session is not active'
        };
      }

      const sessionData: Session = {
        userId: session.userId,
        sessionId: session.id,
        createdAt: new Date(session.createdAt).getTime(),
        lastAccessedAt: new Date(session.lastActiveAt).getTime()
      };

      return {
        isValid: true,
        session: sessionData
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Session validation failed'
      };
    }
  }

  async updateLastAccessed(sessionId: string): Promise<void> {
    // No need to manually update - Clerk handles this automatically
  }

  async invalidateSession(sessionId: string): Promise<void> {
    try {
      await this.clerk.sessions.revokeSession(sessionId);
    } catch (error) {
      console.error('Failed to invalidate session:', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<Session | null> {
    try {
      const session = await this.clerk.sessions.getSession(sessionId);
      
      if (!session || session.status !== 'active') {
        return null;
      }

      return {
        userId: session.userId,
        sessionId: session.id,
        createdAt: new Date(session.createdAt).getTime(),
        lastAccessedAt: new Date(session.lastActiveAt).getTime()
      };
    } catch {
      return null;
    }
  }
}
