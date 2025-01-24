import { ICategoryService } from "../interfaces/IApiServices";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { BaseService } from "./BaseService";

export class CategoryService extends BaseService implements ICategoryService {
  constructor(http: IAuthenticatedHttpClient) {
    super(http, 'categories');
  }

  async getCategories() {
    return this.http.get(this.baseUrl);
  }

  async getCategoryById(id: string) {
    return this.http.get(this.getUrl(id));
  }

  async addToSticker(stickerId: string, categoryIds: string[]) {
    return this.http.post(`/api/stickers/${stickerId}/categories`, { categoryIds });
  }
}
