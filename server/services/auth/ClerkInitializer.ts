import { IClerkConfig, IClerkInitializer } from './interfaces/IClerkConfig';
import { ClerkConfigFactory } from './config/ClerkConfigFactory';

export class ClerkInitializer implements IClerkInitializer {
  private config: IClerkConfig;
  private initialized: boolean = false;

  constructor(environment?: string) {
    this.config = ClerkConfigFactory.create(environment);
  }

  initialize(): void {
    if (this.initialized) {
      console.warn('Clerk already initialized');
      return;
    }

    try {
      // Set environment variables for Clerk
      process.env.VITE_CLERK_PUBLISHABLE_KEY = this.config.getPublishableKey();
      process.env.CLERK_SECRET_KEY = this.config.getSecretKey();
      process.env.CLERK_DOMAIN = this.config.getDomain();

      this.initialized = true;
      console.log('Clerk initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Clerk:', error);
      throw error;
    }
  }

  getConfig(): IClerkConfig {
    return this.config;
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}

// Export a function to create the initializer
export const createClerkInitializer = (environment?: string) => new ClerkInitializer(environment);
