import { CuratedSticker } from "@/types/categorization";
import { IStickerService } from "../interfaces/IApiServices";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { BaseService } from "./BaseService";

export class StickerService extends BaseService implements IStickerService {
  constructor(http: IAuthenticatedHttpClient) {
    super(http, 'stickers');
  }

  async generateSticker(prompt: string) {
    return this.http.post(this.getUrl('generate'), { prompt });
  }

  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post(this.getUrl('upload'), formData);
  }

  async getRecentStickers() {
    return this.http.get(this.getUrl('recent'));
  }

  async getJobStatus(jobId: string) {
    return this.http.get(this.getUrl(`job/${jobId}`));
  }

  async togglePublish(stickerId: string) {
    return this.http.post(this.getUrl(`${stickerId}/publish`));
  }

  async like(stickerId: string) {
    return this.http.post(this.getUrl(`${stickerId}/like`));
  }

  async unlike(stickerId: string) {
    return this.http.delete(this.getUrl(`${stickerId}/like`));
  }

  async getCurated(stickerId: string): Promise<CuratedSticker> {
    return this.http.get(this.getUrl(`${stickerId}/curated`));
  }
}
