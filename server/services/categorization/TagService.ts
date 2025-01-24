import { ITagRepository } from "../../repositories/interfaces/ITagRepository";
import { Tag, CreateTagDto, UpdateTagDto } from "../../types/categorization";

export interface ITagService {
  getTrendingTags(limit?: number): Promise<Tag[]>;
  searchTags(query: string): Promise<Tag[]>;
  createTag(data: CreateTagDto): Promise<Tag>;
  updateTag(id: string, data: UpdateTagDto): Promise<Tag>;
  deleteTag(id: string): Promise<void>;
  getTagByName(name: string): Promise<Tag | null>;
  incrementTagUseCount(id: string): Promise<void>;
  processTagNames(tagNames: string[]): Promise<Tag[]>;
}

export class TagService implements ITagService {
  constructor(private readonly tagRepository: ITagRepository) {}

  async getTrendingTags(limit?: number): Promise<Tag[]> {
    return this.tagRepository.findTrending(limit);
  }

  async searchTags(query: string): Promise<Tag[]> {
    if (!query.trim()) {
      return this.getTrendingTags(10);
    }
    return this.tagRepository.search(query);
  }

  async createTag(data: CreateTagDto): Promise<Tag> {
    // Check if tag already exists
    const existingTag = await this.tagRepository.findByName(data.name);
    if (existingTag) {
      // If tag exists, increment its use count instead of creating a new one
      await this.tagRepository.incrementUseCount(existingTag.id);
      return {
        ...existingTag,
        useCount: existingTag.useCount + 1,
      };
    }

    // Create new tag
    return this.tagRepository.create(data);
  }

  async updateTag(id: string, data: UpdateTagDto): Promise<Tag> {
    const tag = await this.tagRepository.findById(id);
    if (!tag) {
      throw new Error(`Tag with id ${id} not found`);
    }

    // If name is being updated, ensure it's unique
    if (data.name && data.name !== tag.name) {
      const existingTag = await this.tagRepository.findByName(data.name);
      if (existingTag) {
        throw new Error(`Tag with name ${data.name} already exists`);
      }
    }

    return this.tagRepository.update(id, data);
  }

  async deleteTag(id: string): Promise<void> {
    const tag = await this.tagRepository.findById(id);
    if (!tag) {
      throw new Error(`Tag with id ${id} not found`);
    }

    await this.tagRepository.delete(id);
  }

  async getTagByName(name: string): Promise<Tag | null> {
    return this.tagRepository.findByName(name);
  }

  async incrementTagUseCount(id: string): Promise<void> {
    const tag = await this.tagRepository.findById(id);
    if (!tag) {
      throw new Error(`Tag with id ${id} not found`);
    }

    await this.tagRepository.incrementUseCount(id);
  }

  // Helper method to process multiple tags at once
  async processTagNames(tagNames: string[]): Promise<Tag[]> {
    return Promise.all(
      tagNames.map(async (name) => {
        const existingTag = await this.getTagByName(name);
        if (existingTag) {
          await this.incrementTagUseCount(existingTag.id);
          return {
            ...existingTag,
            useCount: existingTag.useCount + 1,
          };
        } else {
          return this.createTag({ name });
        }
      })
    );
  }
}
