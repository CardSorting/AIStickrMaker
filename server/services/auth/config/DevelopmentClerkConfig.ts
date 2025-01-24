import { BaseClerkConfig } from './BaseClerkConfig';

export class DevelopmentClerkConfig extends BaseClerkConfig {
  protected validateConfig(): void {
    // In development, we only require the publishable key
    this.getPublishableKey();
  }

  getDomain(): string {
    return this.getEnvironmentVariable('CLERK_DOMAIN', false) || 'http://localhost:5000';
  }

  getSecretKey(): string {
    // In development, we can use a placeholder if not provided
    return this.getEnvironmentVariable('CLERK_SECRET_KEY', false) || 'development_key';
  }
}
