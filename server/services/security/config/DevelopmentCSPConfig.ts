import { BaseCSPConfig } from './BaseCSPConfig';

export class DevelopmentCSPConfig extends BaseCSPConfig {
  protected getClerkDomains(): string[] {
    return [
      'https://*.clerk.dev',
      'https://*.clerk.com',
      'https://*.clerk.accounts.dev'
    ];
  }

  getDefaultDirectives(): string {
    return this.stringifyDirectives({
      'default-src': ["'self'"],
      'img-src': ["'self'", 'data:', ...this.getClerkDomains()],
      'style-src': ["'self'", "'unsafe-inline'"],
      'font-src': ["'self'", 'data:'],
      'worker-src': ["'self'", 'blob:', 'https:']
    });
  }

  getClerkDirectives(): string {
    return this.stringifyDirectives({
      'script-src': [...this.getClerkDomains(), "'unsafe-inline'", "'unsafe-eval'", 'blob:', "'self'", 'https:'],
      'connect-src': [...this.getClerkDomains(), "'self'", 'https:', 'wss:', 'ws:', 'http://localhost:*', 'https://localhost:*'],
      'frame-src': [...this.getClerkDomains(), "'self'"]
    });
  }

  getWebSocketDirectives(): string {
    return this.stringifyDirectives({
      'connect-src': ['wss:', 'ws:', 'http://localhost:*', 'https://localhost:*']
    });
  }
}
