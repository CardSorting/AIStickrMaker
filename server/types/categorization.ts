export interface Category {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  useCount: number;
  createdAt: Date;
}

export interface StickerCategory {
  stickerId: string;
  categoryId: string;
  createdAt: Date;
}

export interface StickerTag {
  stickerId: string;
  tagId: string;
  createdAt: Date;
}

export interface CuratedSticker {
  id: string;
  prompt: string;
  status: string;
  createdAt: Date;
  isPublished: boolean;
  categories: Category[];
  tags: Tag[];
}

export interface FeedFilters {
  categories?: string[];
  tags?: string[];
  publishedOnly?: boolean;
}

// DTOs
export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
}

export interface CreateTagDto {
  name: string;
}

export interface UpdateTagDto {
  name?: string;
  useCount?: number;
}

export interface AddCategoriesDto {
  categoryIds: string[];
}

export interface AddTagsDto {
  tagNames: string[];
}
