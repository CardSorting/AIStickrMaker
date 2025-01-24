export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Tag {
  id: string;
  name: string;
  useCount: number;
}

export interface CuratedSticker {
  id: string;
  prompt: string;
  createdAt: string;
  status: string;
  url?: string;
  likeCount: number;
  isLiked: boolean;
  categories: Category[];
  tags: Tag[];
  isPublished: boolean;
}

export interface FeedFilters {
  categories?: string[];
  tags?: string[];
  publishedOnly?: boolean;
}
