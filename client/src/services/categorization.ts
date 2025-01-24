import { useApi } from "@/lib/api";
import { Category, Tag, CuratedSticker, FeedFilters } from "@/types/categorization";

export interface ICategoryService {
  getCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category>;
}

export interface ITagService {
  getTrendingTags(): Promise<Tag[]>;
  searchTags(query: string): Promise<Tag[]>;
  createTag(name: string): Promise<Tag>;
}

export interface IStickerCurationService {
  addCategories(stickerId: string, categoryIds: string[]): Promise<void>;
  addTags(stickerId: string, tagNames: string[]): Promise<void>;
  togglePublish(stickerId: string): Promise<void>;
  getCuratedSticker(stickerId: string): Promise<CuratedSticker>;
}

export interface ISocialFeedService {
  getFeed(filters: FeedFilters): Promise<CuratedSticker[]>;
}

// Implementation using the API client
export class CategoryService implements ICategoryService {
  constructor(private readonly api: ReturnType<typeof useApi>) {}

  async getCategories(): Promise<Category[]> {
    return this.api.getCategories();
  }

  async getCategoryById(id: string): Promise<Category> {
    return this.api.getCategoryById(id);
  }
}

export class TagService implements ITagService {
  constructor(private readonly api: ReturnType<typeof useApi>) {}

  async getTrendingTags(): Promise<Tag[]> {
    return this.api.getTrendingTags();
  }

  async searchTags(query: string): Promise<Tag[]> {
    return this.api.searchTags(query);
  }

  async createTag(name: string): Promise<Tag> {
    return this.api.createTag(name);
  }
}

export class StickerCurationService implements IStickerCurationService {
  constructor(private readonly api: ReturnType<typeof useApi>) {}

  async addCategories(stickerId: string, categoryIds: string[]): Promise<void> {
    await this.api.addCategoriesToSticker(stickerId, categoryIds);
  }

  async addTags(stickerId: string, tagNames: string[]): Promise<void> {
    await this.api.addTagsToSticker(stickerId, tagNames);
  }

  async togglePublish(stickerId: string): Promise<void> {
    await this.api.toggleStickerPublish(stickerId);
  }

  async getCuratedSticker(stickerId: string): Promise<CuratedSticker> {
    return this.api.getCuratedSticker(stickerId);
  }
}

export class SocialFeedService implements ISocialFeedService {
  constructor(private readonly api: ReturnType<typeof useApi>) {}

  async getFeed(filters: FeedFilters): Promise<CuratedSticker[]> {
    return this.api.getFeed(filters);
  }
}
