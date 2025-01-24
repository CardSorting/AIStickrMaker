import { ICSPConfig } from '../interfaces/ICSPConfig';
import { DevelopmentCSPConfig } from './DevelopmentCSPConfig';
import { ProductionCSPConfig } from './ProductionCSPConfig';

export class CSPConfigFactory {
  static create(environment: string = process.env.NODE_ENV || 'development'): ICSPConfig {
    switch (environment.toLowerCase()) {
      case 'production':
        return new ProductionCSPConfig();
      case 'development':
        return new DevelopmentCSPConfig();
      default:
        console.warn(`Unknown environment '${environment}', falling back to development CSP config`);
        return new DevelopmentCSPConfig();
    }
  }
}
