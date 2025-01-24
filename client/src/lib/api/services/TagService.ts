import { ITagService } from "../interfaces/IApiServices";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { BaseService } from "./BaseService";

export class TagService extends BaseService implements ITagService {
  constructor(http: IAuthenticatedHttpClient) {
    super(http, 'tags');
  }

  async getTrendingTags() {
    return this.http.get(this.getUrl('trending'));
  }

  async searchTags(query: string) {
    return this.http.get(this.getUrl(`search?query=${encodeURIComponent(query)}`));
  }

  async createTag(name: string) {
    return this.http.post(this.baseUrl, { name });
  }

  async addToSticker(stickerId: string, tagNames: string[]) {
    return this.http.post(`/api/stickers/${stickerId}/tags`, { tagNames });
  }
}
