import { ICategoryRepository } from "../../repositories/interfaces/ICategoryRepository";
import { Category, CreateCategoryDto, UpdateCategoryDto } from "../../types/categorization";

export interface ICategoryService {
  getAllCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category>;
  createCategory(data: CreateCategoryDto): Promise<Category>;
  updateCategory(id: string, data: UpdateCategoryDto): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
}

export class CategoryService implements ICategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async getAllCategories(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }

  async getCategoryById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new Error(`Category with id ${id} not found`);
    }
    return category;
  }

  async createCategory(data: CreateCategoryDto): Promise<Category> {
    // Validate category name is unique
    const existingCategories = await this.categoryRepository.findAll();
    if (existingCategories.some(c => c.name.toLowerCase() === data.name.toLowerCase())) {
      throw new Error(`Category with name ${data.name} already exists`);
    }

    return this.categoryRepository.create(data);
  }

  async updateCategory(id: string, data: UpdateCategoryDto): Promise<Category> {
    // Ensure category exists
    await this.getCategoryById(id);

    // If name is being updated, validate it's unique
    if (data.name) {
      const existingCategories = await this.categoryRepository.findAll();
      if (existingCategories.some(c => 
        c.id !== id && c.name.toLowerCase() === data.name!.toLowerCase()
      )) {
        throw new Error(`Category with name ${data.name} already exists`);
      }
    }

    return this.categoryRepository.update(id, data);
  }

  async deleteCategory(id: string): Promise<void> {
    // Ensure category exists
    await this.getCategoryById(id);
    
    await this.categoryRepository.delete(id);
  }
}
