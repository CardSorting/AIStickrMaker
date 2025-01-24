import { eq } from "drizzle-orm";
import { db } from "../../../db";
import { categories } from "../../../db/schema";
import { ICategoryRepository } from "../interfaces/ICategoryRepository";
import { Category, CreateCategoryDto } from "../../types/categorization";

export class CategoryRepository implements ICategoryRepository {
  async findAll(): Promise<Category[]> {
    const result = await db.select().from(categories);
    return result.map(this.mapToCategory);
  }

  async findById(id: string): Promise<Category | null> {
    const [result] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    return result ? this.mapToCategory(result) : null;
  }

  async create(data: CreateCategoryDto): Promise<Category> {
    const [result] = await db
      .insert(categories)
      .values({
        name: data.name,
        description: data.description || null,
      })
      .returning();

    return this.mapToCategory(result);
  }

  async update(id: string, data: Partial<Category>): Promise<Category> {
    const [result] = await db
      .update(categories)
      .set({
        name: data.name,
        description: data.description,
      })
      .where(eq(categories.id, id))
      .returning();

    return this.mapToCategory(result);
  }

  async delete(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  private mapToCategory(data: typeof categories.$inferSelect): Category {
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      createdAt: data.createdAt,
    };
  }
}
