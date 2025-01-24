import { ICSPConfig, IClerkSecurityConfig, IWebSocketSecurityConfig, IDefaultSecurityConfig } from '../interfaces/ICSPConfig';

export abstract class BaseCSPConfig implements ICSPConfig, IClerkSecurityConfig, IWebSocketSecurityConfig, IDefaultSecurityConfig {
  protected abstract getClerkDomains(): string[];
  
  abstract getClerkDirectives(): string;
  abstract getDefaultDirectives(): string;
  abstract getWebSocketDirectives(): string;

  getCSPDirectives(): string {
    const directives = {
      ...this.parseDirectives(this.getDefaultDirectives()),
      ...this.parseDirectives(this.getClerkDirectives()),
      ...this.parseDirectives(this.getWebSocketDirectives())
    };

    return Object.entries(directives)
      .map(([key, values]) => `${key} ${values.join(' ')}`)
      .join('; ');
  }

  protected stringifyDirectives(directives: Record<string, string[]>): string {
    return Object.entries(directives)
      .map(([key, values]) => `${key} ${values.join(' ')}`)
      .join('; ');
  }

  protected parseDirectives(directivesString: string): Record<string, string[]> {
    const directives: Record<string, string[]> = {};
    
    directivesString.split(';').forEach(directive => {
      const [key, ...values] = directive.trim().split(' ');
      if (key && values.length) {
        if (!directives[key]) {
          directives[key] = [];
        }
        directives[key].push(...values);
        directives[key] = [...new Set(directives[key])];
      }
    });

    return directives;
  }
}
