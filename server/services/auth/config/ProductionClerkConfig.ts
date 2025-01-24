import { BaseClerkConfig } from './BaseClerkConfig';

export class ProductionClerkConfig extends BaseClerkConfig {
  protected validateConfig(): void {
    // In production, we require all configuration values
    this.getPublishableKey();
    this.getSecretKey();
    this.getDomain();
    
    // Additional production-specific validations
    if (!this.getDomain().startsWith('https://')) {
      throw new Error('Production Clerk domain must use HTTPS');
    }
  }

  getDomain(): string {
    const domain = super.getDomain();
    // Ensure domain is properly formatted
    return domain.endsWith('/') ? domain.slice(0, -1) : domain;
  }
}
