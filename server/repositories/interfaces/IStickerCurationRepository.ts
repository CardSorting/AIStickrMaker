import {
  CuratedSticker,
  Category,
  Tag,
  FeedFilters,
  AddCategoriesDto,
  AddTagsDto,
} from "../../types/categorization";

export interface IStickerCurationRepository {
  // Sticker operations
  findCuratedSticker(id: string): Promise<CuratedSticker | null>;
  findCuratedStickers(filters: FeedFilters): Promise<CuratedSticker[]>;
  togglePublishStatus(id: string, userId: string): Promise<boolean>;
  
  // Category operations
  getStickerCategories(stickerId: string): Promise<Category[]>;
  updateStickerCategories(stickerId: string, data: AddCategoriesDto): Promise<void>;
  
  // Tag operations
  getStickerTags(stickerId: string): Promise<Tag[]>;
  updateStickerTags(stickerId: string, data: AddTagsDto): Promise<void>;
  
  // Batch operations
  getCategoriesAndTags(stickerId: string): Promise<{
    categories: Category[];
    tags: Tag[];
  }>;
  
  // Feed operations
  getFeed(filters: FeedFilters): Promise<CuratedSticker[]>;
  getFeedByUser(userId: string, filters: FeedFilters): Promise<CuratedSticker[]>;
  
  // Validation
  validateStickerOwnership(stickerId: string, userId: string): Promise<boolean>;
  validateCategories(categoryIds: string[]): Promise<boolean>;
}
