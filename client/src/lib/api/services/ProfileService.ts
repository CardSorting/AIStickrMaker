import { IProfileService } from "../interfaces/IApiServices";
import { IAuthenticatedHttpClient } from "../interfaces/IHttpClient";
import { BaseService } from "./BaseService";

export class ProfileService extends BaseService implements IProfileService {
  constructor(http: IAuthenticatedHttpClient) {
    super(http, 'profile');
  }

  async getProfile(userId: string) {
    return this.http.get(this.getUrl(userId));
  }

  async updateProfile(data: { bio?: string; avatarUrl?: string }) {
    return this.http.post(this.baseUrl, data);
  }

  async followUser(userId: string) {
    return this.http.post(`/api/follow/${userId}`);
  }

  async unfollowUser(userId: string) {
    return this.http.delete(`/api/follow/${userId}`);
  }
}
