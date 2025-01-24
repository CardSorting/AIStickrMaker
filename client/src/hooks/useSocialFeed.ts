import { useState, useCallback, useEffect, useMemo } from "react";
import { CuratedSticker, Category, Tag, FeedFilters } from "@/types/categorization";
import { CategoryService, TagService, SocialFeedService } from "@/services/categorization";
import { useApi } from "@/lib/api";

export function useSocialFeed() {
  const api = useApi();
  
  // Initialize services with the API instance
  const services = useMemo(() => ({
    categoryService: new CategoryService(api),
    tagService: new TagService(api),
    feedService: new SocialFeedService(api)
  }), [api]);
  const [stickers, setStickers] = useState<CuratedSticker[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [trendingTags, setTrendingTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<FeedFilters>({
    categories: [],
    tags: [],
    publishedOnly: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load categories and trending tags
  const loadMetadata = useCallback(async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        services.categoryService.getCategories(),
        services.tagService.getTrendingTags(),
      ]);
      setCategories(categoriesData);
      setTrendingTags(tagsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load feed metadata");
    }
  }, [services]);

  // Load feed with provided filters
  const loadFeed = useCallback(async (currentFilters: FeedFilters) => {
    try {
      setIsLoading(true);
      setError(null);
      const feedStickers = await services.feedService.getFeed(currentFilters);
      setStickers(feedStickers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load feed");
    } finally {
      setIsLoading(false);
    }
  }, [services]);

  // Initialize feed
  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  // Reload feed when filters change
  useEffect(() => {
    loadFeed(filters);
  }, [filters, loadFeed]);

  // Filter management
  const toggleCategoryFilter = useCallback((categoryId: string) => {
    setFilters((prev) => {
      const currentCategories = prev.categories || [];
      const newCategories = currentCategories.includes(categoryId)
        ? currentCategories.filter((id) => id !== categoryId)
        : [...currentCategories, categoryId];
      
      return {
        ...prev,
        categories: newCategories,
      };
    });
  }, []);

  const toggleTagFilter = useCallback((tagName: string) => {
    setFilters((prev) => {
      const currentTags = prev.tags || [];
      const newTags = currentTags.includes(tagName)
        ? currentTags.filter((name) => name !== tagName)
        : [...currentTags, tagName];
      
      return {
        ...prev,
        tags: newTags,
      };
    });
  }, []);

  const setPublishedOnly = useCallback((publishedOnly: boolean) => {
    setFilters((prev) => ({
      ...prev,
      publishedOnly,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      categories: [],
      tags: [],
      publishedOnly: true,
    });
  }, []);

  return {
    stickers,
    categories,
    trendingTags,
    filters,
    isLoading,
    error,
    toggleCategoryFilter,
    toggleTagFilter,
    setPublishedOnly,
    clearFilters,
    refresh: () => loadFeed(filters),
  };
}
