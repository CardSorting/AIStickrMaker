import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";

export abstract class BaseService {
  protected readonly baseUrl: string;
  
  constructor(
    protected readonly http: IAuthenticatedHttpClient,
    protected readonly path: string
  ) {
    this.baseUrl = `/api/${path}`;
  }

  protected getUrl(endpoint?: string): string {
    return endpoint ? `${this.baseUrl}/${endpoint}` : this.baseUrl;
  }
}
