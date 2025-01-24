import { BaseCSPConfig } from './BaseCSPConfig';

export class ProductionCSPConfig extends BaseCSPConfig {
  protected getClerkDomains(): string[] {
    return [
      'https://*.clerk.dev',
      'https://*.clerk.com',
      'https://*.clerk.accounts.dev'
    ];
  }

  getClerkDirectives(): string {
    return this.stringifyDirectives({
      'script-src': [...this.getClerkDomains(), "'self'", 'blob:'],
      'connect-src': [...this.getClerkDomains(), "'self'"],
      'frame-src': [...this.getClerkDomains(), "'self'"],
      'worker-src': ["'self'", 'blob:']
    });
  }

  getDefaultDirectives(): string {
    return this.stringifyDirectives({
      'default-src': ["'self'"],
      'img-src': ["'self'", 'data:', ...this.getClerkDomains()],
      'style-src': ["'self'", "'unsafe-inline'"], // Keeping unsafe-inline for styled-components
      'font-src': ["'self'", 'data:'],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"],
      'upgrade-insecure-requests': [""]
    });
  }

  getWebSocketDirectives(): string {
    return this.stringifyDirectives({
      'connect-src': ["'self'", 'wss:', 'ws:']
    });
  }
}
