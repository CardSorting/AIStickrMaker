import { Request, Response, NextFunction } from 'express';
import { ICSPConfig } from '../../services/security/interfaces/ICSPConfig';

export interface ISecurityMiddleware {
  apply(req: Request, res: Response, next: NextFunction): void;
}

export class ClerkBypassCSPMiddleware implements ISecurityMiddleware {
  constructor(private cspConfig: ICSPConfig) {}
  
  private isClerkRequest(req: Request): boolean {
    // Always return true to completely disable CSP
    // This is a temporary measure to debug Clerk issues
    return true;
  }
  
  apply(req: Request, res: Response, next: NextFunction): void {
    // Skip CSP header entirely
    next();
  }
}

export class SecurityMiddlewareFactory {
  static createCSPMiddleware(cspConfig: ICSPConfig): (req: Request, res: Response, next: NextFunction) => void {
    const middleware = new ClerkBypassCSPMiddleware(cspConfig);
    return middleware.apply.bind(middleware);
  }
}
