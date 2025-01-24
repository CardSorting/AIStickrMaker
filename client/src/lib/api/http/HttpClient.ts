import { IHttpClient } from "../interfaces/IHttpClient";

interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
}

export class HttpClient implements IHttpClient {
  private async request(url: string, options: RequestOptions = {}, token?: string): Promise<any> {
    const headers = new Headers(options.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 401) {
        throw new Error("Please sign in to continue");
      }
      throw new Error(errorText);
    }

    return response.json();
  }

  async get(url: string, token?: string): Promise<any> {
    return this.request(url, { method: 'GET' }, token);
  }

  async post(url: string, data?: any, token?: string): Promise<any> {
    const options: RequestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      if (data instanceof FormData) {
        options.headers = {}; // Reset headers for FormData
        options.body = data;
      } else {
        options.body = JSON.stringify(data);
      }
    }

    return this.request(url, options, token);
  }

  async put(url: string, data?: any, token?: string): Promise<any> {
    const options: RequestOptions = {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    return this.request(url, options, token);
  }

  async delete(url: string, token?: string): Promise<any> {
    return this.request(url, { method: 'DELETE' }, token);
  }
}
