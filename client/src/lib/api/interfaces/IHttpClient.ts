export interface IHttpClient {
  get(url: string, token?: string): Promise<any>;
  post(url: string, data?: any, token?: string): Promise<any>;
  put(url: string, data?: any, token?: string): Promise<any>;
  delete(url: string, token?: string): Promise<any>;
}

export interface IAuthenticatedHttpClient extends IHttpClient {
  getToken(): Promise<string | null>;
}
