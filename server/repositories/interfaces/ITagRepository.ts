import { Tag, CreateTagDto, UpdateTagDto } from "../../types/categorization";

export interface ITagRepository {
  findAll(): Promise<Tag[]>;
  findById(id: string): Promise<Tag | null>;
  findByName(name: string): Promise<Tag | null>;
  findTrending(limit?: number): Promise<Tag[]>;
  search(query: string): Promise<Tag[]>;
  create(tag: CreateTagDto): Promise<Tag>;
  update(id: string, tag: UpdateTagDto): Promise<Tag>;
  incrementUseCount(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}
