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
      'script-src': [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'blob:',
        'https:',
        ...this.getClerkDomains()
      ],
      'connect-src': [
        "'self'",
        'https:',
        'wss:',
        'ws:',
        'http://localhost:*',
        'https://localhost:*',
        ...this.getClerkDomains()
      ],
      'img-src': ["'self'", 'data:', 'blob:', ...this.getClerkDomains()],
      'style-src': ["'self'", "'unsafe-inline'"],
      'font-src': ["'self'", 'data:'],
      'worker-src': ["'self'", 'blob:', 'https:'],
      'frame-src': ["'self'", ...this.getClerkDomains()],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"]
    });
  }

  getClerkDirectives(): string {
    return this.stringifyDirectives({});
  }

  getWebSocketDirectives(): string {
    return this.stringifyDirectives({});
  }
}
