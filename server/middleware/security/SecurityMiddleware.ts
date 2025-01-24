import { Request, Response, NextFunction } from 'express';
import { ICSPConfig } from '../../services/security/interfaces/ICSPConfig';

export interface ISecurityMiddleware {
  apply(req: Request, res: Response, next: NextFunction): void;
}

export class CSPMiddleware implements ISecurityMiddleware {
  constructor(private cspConfig: ICSPConfig) {}
  
  apply(req: Request, res: Response, next: NextFunction): void {
    res.setHeader('Content-Security-Policy', this.cspConfig.getCSPDirectives());
    next();
  }
}

export class SecurityMiddlewareFactory {
  static createCSPMiddleware(cspConfig: ICSPConfig): (req: Request, res: Response, next: NextFunction) => void {
    const middleware = new CSPMiddleware(cspConfig);
    return middleware.apply.bind(middleware);
  }
}
