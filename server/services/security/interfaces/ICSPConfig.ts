export interface ICSPConfig {
  getCSPDirectives(): string;
  getClerkDirectives(): string;
  getDefaultDirectives(): string;
  getWebSocketDirectives(): string;
}

export interface IClerkSecurityConfig {
  getClerkDirectives(): string;
}

export interface IWebSocketSecurityConfig {
  getWebSocketDirectives(): string;
}

export interface IDefaultSecurityConfig {
  getDefaultDirectives(): string;
}
