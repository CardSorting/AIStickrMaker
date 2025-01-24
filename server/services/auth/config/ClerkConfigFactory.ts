import { IClerkConfig } from '../interfaces/IClerkConfig';
import { DevelopmentClerkConfig } from './DevelopmentClerkConfig';
import { ProductionClerkConfig } from './ProductionClerkConfig';

export class ClerkConfigFactory {
  static create(environment: string = process.env.NODE_ENV || 'development'): IClerkConfig {
    let config: IClerkConfig;
    
    switch (environment.toLowerCase()) {
      case 'production':
        config = new ProductionClerkConfig();
        break;
      case 'development':
        config = new DevelopmentClerkConfig();
        break;
      default:
        console.warn(`Unknown environment '${environment}', falling back to development Clerk config`);
        config = new DevelopmentClerkConfig();
    }

    // Validate configuration on creation
    (config as any).validateConfig();
    return config;
  }
}
