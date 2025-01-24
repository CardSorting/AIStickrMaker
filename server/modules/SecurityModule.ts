import { Request, Response, NextFunction } from 'express';
import { CSPConfigFactory } from '../services/security/config/CSPConfigFactory';
import { SecurityMiddlewareFactory } from '../middleware/security/SecurityMiddleware';
import { ICSPConfig } from '../services/security/interfaces/ICSPConfig';

export class SecurityModule {
  private cspConfig: ICSPConfig;

  constructor(environment?: string) {
    this.cspConfig = CSPConfigFactory.create(environment);
  }

  getCSPMiddleware(): (req: Request, res: Response, next: NextFunction) => void {
    return SecurityMiddlewareFactory.createCSPMiddleware(this.cspConfig);
  }

  // Allow access to the config for testing or custom middleware creation
  getCSPConfig(): ICSPConfig {
    return this.cspConfig;
  }
}

// Export a function to create the module with the specified environment
export const createSecurityModule = (environment?: string) => new SecurityModule(environment);
