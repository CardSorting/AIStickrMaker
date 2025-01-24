import { CuratedSticker } from "@/types/categorization";
import { IFeedService } from "../interfaces/IApiServices";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { BaseService } from "./BaseService";

export class FeedService extends BaseService implements IFeedService {
  constructor(http: IAuthenticatedHttpClient) {
    super(http, 'feed');
  }

  async getFeed(filters: { categories?: string[]; tags?: string[]; publishedOnly?: boolean }): Promise<{ stickers: CuratedSticker[] }> {
    const params = new URLSearchParams();
    
    if (filters.categories?.length) {
      params.append('categories', filters.categories.join(','));
    }
    if (filters.tags?.length) {
      params.append('tags', filters.tags.join(','));
    }
    if (filters.publishedOnly !== undefined) {
      params.append('publishedOnly', filters.publishedOnly.toString());
    }

    const queryString = params.toString();
    const url = queryString ? this.getUrl(`recent?${queryString}`) : this.getUrl('recent');
    
    return this.http.get(url);
  }
}
