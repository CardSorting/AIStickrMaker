export interface CachedToken {
  value: string;
  userId: string;
  sessionId: string;
  expiresAt: number;
}

export interface TokenValidationResult {
  isValid: boolean;
  userId?: string;
  sessionId?: string;
  error?: string;
}

export interface ITokenManager {
  validateToken(token: string): Promise<TokenValidationResult>;
  parseToken(token: string): Promise<CachedToken | null>;
  invalidateToken(token: string): Promise<void>;
  getCachedToken(token: string): Promise<CachedToken | null>;
}

export interface Session {
  userId: string;
  sessionId: string;
  createdAt: number;
  lastAccessedAt: number;
}

export interface SessionValidationResult {
  isValid: boolean;
  session?: Session;
  error?: string;
}

export interface ISessionManager {
  createSession(userId: string, sessionId: string): Promise<Session>;
  validateSession(sessionId: string): Promise<SessionValidationResult>;
  updateLastAccessed(sessionId: string): Promise<void>;
  invalidateSession(sessionId: string): Promise<void>;
  getSession(sessionId: string): Promise<Session | null>;
}
