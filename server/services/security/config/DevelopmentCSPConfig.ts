import { BaseCSPConfig } from './BaseCSPConfig';

export class DevelopmentCSPConfig extends BaseCSPConfig {
  protected getClerkDomains(): string[] {
    return [
      'https://*.clerk.dev',
      'https://*.clerk.com',
      'https://*.clerk.accounts.dev'
    ];
  }

  getClerkDirectives(): string {
    return this.stringifyDirectives({
      'script-src': [...this.getClerkDomains(), "'unsafe-inline'", "'unsafe-eval'", 'blob:', "'self'"],
      'connect-src': [...this.getClerkDomains(), 'wss:', 'ws:', "'self'"],
      'frame-src': [...this.getClerkDomains(), "'self'"],
      'worker-src': ["'self'", 'blob:']
    });
  }

  getDefaultDirectives(): string {
    return this.stringifyDirectives({
      'default-src': ["'self'"],
      'img-src': ["'self'", 'data:', ...this.getClerkDomains()],
      'style-src': ["'self'", "'unsafe-inline'"],
      'font-src': ["'self'", 'data:']
    });
  }

  getWebSocketDirectives(): string {
    return this.stringifyDirectives({
      'connect-src': ["'self'", 'wss:', 'ws:', 'http://localhost:*', 'https://localhost:*']
    });
  }
}
