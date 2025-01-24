import { CuratedSticker } from "@/types/categorization";

export interface IStickerService {
  generateSticker(prompt: string): Promise<any>;
  uploadImage(file: File): Promise<any>;
  getRecentStickers(): Promise<{ stickers: CuratedSticker[] }>;
  getJobStatus(jobId: string): Promise<any>;
  togglePublish(stickerId: string): Promise<any>;
  like(stickerId: string): Promise<any>;
  unlike(stickerId: string): Promise<any>;
  getCurated(stickerId: string): Promise<CuratedSticker>;
}

export interface IProfileService {
  getProfile(userId: string): Promise<any>;
  updateProfile(data: { bio?: string; avatarUrl?: string }): Promise<any>;
  followUser(userId: string): Promise<any>;
  unfollowUser(userId: string): Promise<any>;
}

export interface ICategoryService {
  getCategories(): Promise<any>;
  getCategoryById(id: string): Promise<any>;
  addToSticker(stickerId: string, categoryIds: string[]): Promise<any>;
}

export interface ITagService {
  getTrendingTags(): Promise<any>;
  searchTags(query: string): Promise<any>;
  createTag(name: string): Promise<any>;
  addToSticker(stickerId: string, tagNames: string[]): Promise<any>;
}

export interface IFeedService {
  getFeed(filters: { 
    categories?: string[]; 
    tags?: string[]; 
    publishedOnly?: boolean 
  }): Promise<{ stickers: CuratedSticker[] }>;
}

// Composite interface that combines all services
export interface IApiClient {
  stickers: IStickerService;
  profiles: IProfileService;
  categories: ICategoryService;
  tags: ITagService;
  feed: IFeedService;
}
