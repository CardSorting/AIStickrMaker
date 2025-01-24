import { IClerkConfig } from '../interfaces/IClerkConfig';

export abstract class BaseClerkConfig implements IClerkConfig {
  protected abstract validateConfig(): void;

  getPublishableKey(): string {
    const key = process.env.VITE_CLERK_PUBLISHABLE_KEY;
    if (!key) {
      throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY environment variable');
    }
    return key;
  }

  getSecretKey(): string {
    const key = process.env.CLERK_SECRET_KEY;
    if (!key) {
      throw new Error('Missing CLERK_SECRET_KEY environment variable');
    }
    return key;
  }

  getDomain(): string {
    const domain = process.env.CLERK_DOMAIN;
    if (!domain) {
      throw new Error('Missing CLERK_DOMAIN environment variable');
    }
    return domain;
  }

  protected getEnvironmentVariable(name: string, required: boolean = true): string | undefined {
    const value = process.env[name];
    if (required && !value) {
      throw new Error(`Missing ${name} environment variable`);
    }
    return value;
  }
}
