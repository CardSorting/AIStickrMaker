import { and, eq, sql } from "drizzle-orm";
import { db } from "../../../db";
import {
  stickers,
  categories,
  tags,
  stickerCategories,
  stickerTags,
} from "../../../db/schema";
import { IStickerCurationRepository } from "../interfaces/IStickerCurationRepository";
import {
  CuratedSticker,
  Category,
  Tag,
  FeedFilters,
  AddCategoriesDto,
  AddTagsDto,
} from "../../types/categorization";

export class StickerCurationRepository implements IStickerCurationRepository {
  async findCuratedSticker(id: string): Promise<CuratedSticker | null> {
    const [sticker] = await db
      .select({
        id: stickers.id,
        prompt: stickers.prompt,
        status: stickers.status,
        createdAt: stickers.createdAt,
        isPublished: stickers.isPublished,
      })
      .from(stickers)
      .where(eq(stickers.id, id))
      .limit(1);

    if (!sticker) return null;

    const [stickerCategories, stickerTags] = await Promise.all([
      this.getStickerCategories(id),
      this.getStickerTags(id),
    ]);

    return {
      ...sticker,
      categories: stickerCategories,
      tags: stickerTags,
    };
  }

  async findCuratedStickers(filters: FeedFilters): Promise<CuratedSticker[]> {
    return this.getFeed(filters);
  }

  async togglePublishStatus(id: string, userId: string): Promise<boolean> {
    const [result] = await db
      .update(stickers)
      .set({
        isPublished: sql`NOT ${stickers.isPublished}`,
      })
      .where(and(eq(stickers.id, id), eq(stickers.userId, userId)))
      .returning({ isPublished: stickers.isPublished });

    return result?.isPublished ?? false;
  }

  async getStickerCategories(stickerId: string): Promise<Category[]> {
    const result = await db
      .select({
        id: categories.id,
        name: categories.name,
        description: categories.description,
        createdAt: categories.createdAt,
      })
      .from(categories)
      .innerJoin(
        stickerCategories,
        eq(categories.id, stickerCategories.categoryId)
      )
      .where(eq(stickerCategories.stickerId, stickerId));

    return result;
  }

  async updateStickerCategories(
    stickerId: string,
    data: AddCategoriesDto
  ): Promise<void> {
    await db.transaction(async (tx) => {
      // Delete existing categories
      await tx
        .delete(stickerCategories)
        .where(eq(stickerCategories.stickerId, stickerId));

      // Add new categories
      if (data.categoryIds.length > 0) {
        await tx.insert(stickerCategories).values(
          data.categoryIds.map((categoryId) => ({
            stickerId,
            categoryId,
          }))
        );
      }
    });
  }

  async getStickerTags(stickerId: string): Promise<Tag[]> {
    const result = await db
      .select({
        id: tags.id,
        name: tags.name,
        useCount: tags.useCount,
        createdAt: tags.createdAt,
      })
      .from(tags)
      .innerJoin(stickerTags, eq(tags.id, stickerTags.tagId))
      .where(eq(stickerTags.stickerId, stickerId));

    return result;
  }

  async updateStickerTags(stickerId: string, data: AddTagsDto): Promise<void> {
    await db.transaction(async (tx) => {
      // Delete existing tags
      await tx
        .delete(stickerTags)
        .where(eq(stickerTags.stickerId, stickerId));

      // Add new tags
      if (data.tagNames.length > 0) {
        const tagIds = await Promise.all(
          data.tagNames.map(async (name) => {
            const [existingTag] = await tx
              .select()
              .from(tags)
              .where(eq(tags.name, name))
              .limit(1);

            if (existingTag) {
              await tx
                .update(tags)
                .set({ useCount: sql`${tags.useCount} + 1` })
                .where(eq(tags.id, existingTag.id));
              return existingTag.id;
            } else {
              const [newTag] = await tx
                .insert(tags)
                .values({ name, useCount: 1 })
                .returning({ id: tags.id });
              return newTag.id;
            }
          })
        );

        await tx.insert(stickerTags).values(
          tagIds.map((tagId) => ({
            stickerId,
            tagId,
          }))
        );
      }
    });
  }

  async getCategoriesAndTags(stickerId: string): Promise<{
    categories: Category[];
    tags: Tag[];
  }> {
    const [categories, tags] = await Promise.all([
      this.getStickerCategories(stickerId),
      this.getStickerTags(stickerId),
    ]);

    return { categories, tags };
  }

  async getFeed(filters: FeedFilters): Promise<CuratedSticker[]> {
    const baseQuery = db
      .select({
        id: stickers.id,
        prompt: stickers.prompt,
        status: stickers.status,
        createdAt: stickers.createdAt,
        isPublished: stickers.isPublished,
      })
      .from(stickers);

    const conditions = [];

    if (filters.categories?.length) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM ${stickerCategories}
        WHERE ${stickerCategories.stickerId} = ${stickers.id}
        AND ${stickerCategories.categoryId} = ANY(${filters.categories})
      )`);
    }

    if (filters.tags?.length) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM ${stickerTags}
        JOIN ${tags} ON ${stickerTags.tagId} = ${tags.id}
        WHERE ${stickerTags.stickerId} = ${stickers.id}
        AND ${tags.name} = ANY(${filters.tags})
      )`);
    }

    if (filters.publishedOnly) {
      conditions.push(eq(stickers.isPublished, true));
    }

    const stickersResult = await (conditions.length > 0
      ? baseQuery.where(and(...conditions))
      : baseQuery).orderBy(stickers.createdAt);

    // Get categories and tags for each sticker
    const curatedStickers = await Promise.all(
      stickersResult.map(async (sticker) => {
        const [categories, tags] = await Promise.all([
          this.getStickerCategories(sticker.id),
          this.getStickerTags(sticker.id),
        ]);

        return {
          ...sticker,
          categories,
          tags,
        };
      })
    );

    return curatedStickers;
  }

  async getFeedByUser(
    userId: string,
    filters: FeedFilters
  ): Promise<CuratedSticker[]> {
    const baseQuery = db
      .select({
        id: stickers.id,
        prompt: stickers.prompt,
        status: stickers.status,
        createdAt: stickers.createdAt,
        isPublished: stickers.isPublished,
      })
      .from(stickers);

    const conditions = [eq(stickers.userId, userId)];

    if (filters.categories?.length) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM ${stickerCategories}
        WHERE ${stickerCategories.stickerId} = ${stickers.id}
        AND ${stickerCategories.categoryId} = ANY(${filters.categories})
      )`);
    }

    if (filters.tags?.length) {
      conditions.push(sql`EXISTS (
        SELECT 1 FROM ${stickerTags}
        JOIN ${tags} ON ${stickerTags.tagId} = ${tags.id}
        WHERE ${stickerTags.stickerId} = ${stickers.id}
        AND ${tags.name} = ANY(${filters.tags})
      )`);
    }

    if (filters.publishedOnly) {
      conditions.push(eq(stickers.isPublished, true));
    }

    const stickersResult = await baseQuery
      .where(and(...conditions))
      .orderBy(stickers.createdAt);

    // Get categories and tags for each sticker
    const curatedStickers = await Promise.all(
      stickersResult.map(async (sticker) => {
        const [categories, tags] = await Promise.all([
          this.getStickerCategories(sticker.id),
          this.getStickerTags(sticker.id),
        ]);

        return {
          ...sticker,
          categories,
          tags,
        };
      })
    );

    return curatedStickers;
  }

  async validateStickerOwnership(
    stickerId: string,
    userId: string
  ): Promise<boolean> {
    const [sticker] = await db
      .select({ id: stickers.id })
      .from(stickers)
      .where(and(eq(stickers.id, stickerId), eq(stickers.userId, userId)))
      .limit(1);

    return !!sticker;
  }

  async validateCategories(categoryIds: string[]): Promise<boolean> {
    const foundCategories = await db
      .select({ id: categories.id })
      .from(categories)
      .where(sql`${categories.id} = ANY(${categoryIds})`);

    return foundCategories.length === categoryIds.length;
  }
}
