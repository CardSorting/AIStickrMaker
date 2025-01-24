import { IStickerCurationRepository } from "../../repositories/interfaces/IStickerCurationRepository";
import { ICategoryService } from "./CategoryService";
import { ITagService } from "./TagService";
import {
  CuratedSticker,
  Category,
  Tag,
  FeedFilters,
  AddCategoriesDto,
  AddTagsDto,
} from "../../types/categorization";

export interface IStickerCurationService {
  getCuratedSticker(id: string): Promise<CuratedSticker>;
  getFeed(filters: FeedFilters): Promise<CuratedSticker[]>;
  getFeedByUser(userId: string, filters: FeedFilters): Promise<CuratedSticker[]>;
  updateCategories(stickerId: string, userId: string, data: AddCategoriesDto): Promise<void>;
  updateTags(stickerId: string, userId: string, data: AddTagsDto): Promise<void>;
  togglePublishStatus(stickerId: string, userId: string): Promise<boolean>;
}

export class StickerCurationService implements IStickerCurationService {
  constructor(
    private readonly curationRepository: IStickerCurationRepository,
    private readonly categoryService: ICategoryService,
    private readonly tagService: ITagService
  ) {}

  async getCuratedSticker(id: string): Promise<CuratedSticker> {
    const sticker = await this.curationRepository.findCuratedSticker(id);
    if (!sticker) {
      throw new Error(`Sticker with id ${id} not found`);
    }
    return sticker;
  }

  async getFeed(filters: FeedFilters): Promise<CuratedSticker[]> {
    return this.curationRepository.getFeed(filters);
  }

  async getFeedByUser(userId: string, filters: FeedFilters): Promise<CuratedSticker[]> {
    return this.curationRepository.getFeedByUser(userId, filters);
  }

  async updateCategories(
    stickerId: string,
    userId: string,
    data: AddCategoriesDto
  ): Promise<void> {
    // Validate ownership
    const hasAccess = await this.curationRepository.validateStickerOwnership(
      stickerId,
      userId
    );
    if (!hasAccess) {
      throw new Error("Unauthorized to modify this sticker");
    }

    // Validate categories exist
    const validCategories = await this.curationRepository.validateCategories(
      data.categoryIds
    );
    if (!validCategories) {
      throw new Error("One or more categories are invalid");
    }

    await this.curationRepository.updateStickerCategories(stickerId, data);
  }

  async updateTags(
    stickerId: string,
    userId: string,
    data: AddTagsDto
  ): Promise<void> {
    // Validate ownership
    const hasAccess = await this.curationRepository.validateStickerOwnership(
      stickerId,
      userId
    );
    if (!hasAccess) {
      throw new Error("Unauthorized to modify this sticker");
    }

    // Process tags (create new ones if needed and increment use counts)
    await this.tagService.processTagNames(data.tagNames);

    // Update sticker's tags
    await this.curationRepository.updateStickerTags(stickerId, data);
  }

  async togglePublishStatus(stickerId: string, userId: string): Promise<boolean> {
    // Validate ownership
    const hasAccess = await this.curationRepository.validateStickerOwnership(
      stickerId,
      userId
    );
    if (!hasAccess) {
      throw new Error("Unauthorized to modify this sticker");
    }

    // Get current sticker state
    const sticker = await this.getCuratedSticker(stickerId);

    // Validate sticker has at least one category before publishing
    if (!sticker.isPublished && sticker.categories.length === 0) {
      throw new Error("Sticker must have at least one category before publishing");
    }

    return this.curationRepository.togglePublishStatus(stickerId, userId);
  }
}
