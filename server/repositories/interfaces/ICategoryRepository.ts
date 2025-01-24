import { Category, CreateCategoryDto, UpdateCategoryDto } from "../../types/categorization";

export interface ICategoryRepository {
  findAll(): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  create(category: CreateCategoryDto): Promise<Category>;
  update(id: string, category: UpdateCategoryDto): Promise<Category>;
  delete(id: string): Promise<void>;
}
