import { CategoryRepository } from "../../repositories/implementations/CategoryRepository";
import { TagRepository } from "../../repositories/implementations/TagRepository";
import { StickerCurationRepository } from "../../repositories/implementations/StickerCurationRepository";
import { CategoryService, ICategoryService } from "./CategoryService";
import { TagService, ITagService } from "./TagService";
import { StickerCurationService, IStickerCurationService } from "./StickerCurationService";

export class ServiceFactory {
  private static categoryService: ICategoryService | null = null;
  private static tagService: ITagService | null = null;
  private static stickerCurationService: IStickerCurationService | null = null;

  static getCategoryService(): ICategoryService {
    if (!this.categoryService) {
      const repository = new CategoryRepository();
      this.categoryService = new CategoryService(repository);
    }
    return this.categoryService;
  }

  static getTagService(): ITagService {
    if (!this.tagService) {
      const repository = new TagRepository();
      this.tagService = new TagService(repository);
    }
    return this.tagService;
  }

  static getStickerCurationService(): IStickerCurationService {
    if (!this.stickerCurationService) {
      const repository = new StickerCurationRepository();
      const categoryService = this.getCategoryService();
      const tagService = this.getTagService();
      this.stickerCurationService = new StickerCurationService(
        repository,
        categoryService,
        tagService
      );
    }
    return this.stickerCurationService;
  }

  // Reset services (useful for testing)
  static reset(): void {
    this.categoryService = null;
    this.tagService = null;
    this.stickerCurationService = null;
  }
}

// Export singleton instances for convenience
export const categoryService = ServiceFactory.getCategoryService();
export const tagService = ServiceFactory.getTagService();
export const stickerCurationService = ServiceFactory.getStickerCurationService();
