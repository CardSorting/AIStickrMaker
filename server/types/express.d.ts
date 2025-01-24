import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      auth: {
        userId: string | null;
        isAuthenticated: boolean;
      };
    }
  }
}

// Need to export something to make it a module
export {};
