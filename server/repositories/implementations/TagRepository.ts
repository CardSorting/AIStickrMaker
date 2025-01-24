import { eq, sql } from "drizzle-orm";
import { db } from "../../../db";
import { tags } from "../../../db/schema";
import { ITagRepository } from "../interfaces/ITagRepository";
import { Tag, CreateTagDto, UpdateTagDto } from "../../types/categorization";

export class TagRepository implements ITagRepository {
  async findAll(): Promise<Tag[]> {
    const result = await db.select().from(tags);
    return result.map(this.mapToTag);
  }

  async findById(id: string): Promise<Tag | null> {
    const [result] = await db
      .select()
      .from(tags)
      .where(eq(tags.id, id))
      .limit(1);

    return result ? this.mapToTag(result) : null;
  }

  async findByName(name: string): Promise<Tag | null> {
    const [result] = await db
      .select()
      .from(tags)
      .where(eq(tags.name, name))
      .limit(1);

    return result ? this.mapToTag(result) : null;
  }

  async findTrending(limit: number = 20): Promise<Tag[]> {
    const result = await db
      .select()
      .from(tags)
      .orderBy(sql`${tags.useCount} DESC`)
      .limit(limit);

    return result.map(this.mapToTag);
  }

  async search(query: string): Promise<Tag[]> {
    const result = await db
      .select()
      .from(tags)
      .where(sql`${tags.name} ILIKE ${`%${query}%`}`)
      .limit(10);

    return result.map(this.mapToTag);
  }

  async create(data: CreateTagDto): Promise<Tag> {
    const [result] = await db
      .insert(tags)
      .values({
        name: data.name,
        useCount: 0,
      })
      .returning();

    return this.mapToTag(result);
  }

  async update(id: string, data: UpdateTagDto): Promise<Tag> {
    const [result] = await db
      .update(tags)
      .set({
        name: data.name,
        useCount: data.useCount,
      })
      .where(eq(tags.id, id))
      .returning();

    return this.mapToTag(result);
  }

  async incrementUseCount(id: string): Promise<void> {
    await db
      .update(tags)
      .set({
        useCount: sql`${tags.useCount} + 1`,
      })
      .where(eq(tags.id, id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(tags).where(eq(tags.id, id));
  }

  private mapToTag(data: typeof tags.$inferSelect): Tag {
    return {
      id: data.id,
      name: data.name,
      useCount: data.useCount,
      createdAt: data.createdAt,
    };
  }
}
