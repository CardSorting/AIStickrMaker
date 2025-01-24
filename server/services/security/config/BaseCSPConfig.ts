import { ICSPConfig, IClerkSecurityConfig, IWebSocketSecurityConfig, IDefaultSecurityConfig } from '../interfaces/ICSPConfig';

export abstract class BaseCSPConfig implements ICSPConfig, IClerkSecurityConfig, IWebSocketSecurityConfig, IDefaultSecurityConfig {
  protected abstract getClerkDomains(): string[];
  
  abstract getClerkDirectives(): string;
  abstract getDefaultDirectives(): string;
  abstract getWebSocketDirectives(): string;

  getCSPDirectives(): string {
    const allDirectives: Record<string, Set<string>> = {};
    
    // Helper to merge directives
    const mergeDirectives = (directivesString: string) => {
      const parsed = this.parseDirectives(directivesString);
      for (const [key, values] of Object.entries(parsed)) {
        if (!allDirectives[key]) {
          allDirectives[key] = new Set();
        }
        values.forEach(value => allDirectives[key].add(value));
      }
    };

    // Merge all directives in order
    mergeDirectives(this.getDefaultDirectives());
    mergeDirectives(this.getClerkDirectives());
    mergeDirectives(this.getWebSocketDirectives());

    // Convert back to string format
    return Object.entries(allDirectives)
      .map(([key, values]) => `${key} ${[...values].join(' ')}`)
      .join('; ');
  }

  protected stringifyDirectives(directives: Record<string, string[]>): string {
    return Object.entries(directives)
      .map(([key, values]) => `${key} ${[...new Set(values)].join(' ')}`)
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
      }
    });

    return directives;
  }
}
