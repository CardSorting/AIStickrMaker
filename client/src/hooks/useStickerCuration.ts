import { useState, useCallback } from "react";
import { Category, Tag, CuratedSticker } from "@/types/categorization";
import { CategoryService, TagService, StickerCurationService } from "@/services/categorization";

const categoryService = new CategoryService();
const tagService = new TagService();
const curationService = new StickerCurationService();

export function useStickerCuration(stickerId: string) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [suggestedTags, setSuggestedTags] = useState<Tag[]>([]);
  const [sticker, setSticker] = useState<CuratedSticker | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [allCategories, curatedSticker] = await Promise.all([
        categoryService.getCategories(),
        curationService.getCuratedSticker(stickerId),
      ]);

      setCategories(allCategories);
      setSticker(curatedSticker);

      // Load initial trending tags
      const trending = await tagService.getTrendingTags();
      setSuggestedTags(trending);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load curation data");
    } finally {
      setIsLoading(false);
    }
  }, [stickerId]);

  // Category management
  const addCategory = useCallback(async (category: Category) => {
    if (!sticker) return;
    try {
      await curationService.addCategories(stickerId, [category.id]);
      setSticker({
        ...sticker,
        categories: [...sticker.categories, category],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add category");
    }
  }, [sticker, stickerId]);

  const removeCategory = useCallback(async (category: Category) => {
    if (!sticker) return;
    try {
      await curationService.addCategories(
        stickerId,
        sticker.categories
          .filter((c) => c.id !== category.id)
          .map((c) => c.id)
      );
      setSticker({
        ...sticker,
        categories: sticker.categories.filter((c) => c.id !== category.id),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove category");
    }
  }, [sticker, stickerId]);

  // Tag management
  const searchTags = useCallback(async (query: string) => {
    if (!query.trim()) {
      const trending = await tagService.getTrendingTags();
      setSuggestedTags(trending);
      return;
    }

    try {
      const results = await tagService.searchTags(query);
      setSuggestedTags(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search tags");
    }
  }, []);

  const addTag = useCallback(async (tagName: string) => {
    if (!sticker) return;
    try {
      await curationService.addTags(stickerId, [tagName]);
      const newTag = await tagService.createTag(tagName);
      setSticker({
        ...sticker,
        tags: [...sticker.tags, newTag],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add tag");
    }
  }, [sticker, stickerId]);

  const removeTag = useCallback(async (tag: Tag) => {
    if (!sticker) return;
    try {
      await curationService.addTags(
        stickerId,
        sticker.tags
          .filter((t) => t.id !== tag.id)
          .map((t) => t.name)
      );
      setSticker({
        ...sticker,
        tags: sticker.tags.filter((t) => t.id !== tag.id),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove tag");
    }
  }, [sticker, stickerId]);

  // Publishing
  const togglePublish = useCallback(async () => {
    if (!sticker) return;
    try {
      await curationService.togglePublish(stickerId);
      setSticker({
        ...sticker,
        isPublished: !sticker.isPublished,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle publish status");
    }
  }, [sticker, stickerId]);

  return {
    sticker,
    categories,
    suggestedTags,
    isLoading,
    error,
    loadData,
    addCategory,
    removeCategory,
    searchTags,
    addTag,
    removeTag,
    togglePublish,
  };
}
