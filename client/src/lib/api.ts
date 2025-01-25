import { useMemo } from "react";
import { useAuthenticatedHttpClient } from "./api/http/AuthenticatedHttpClient";

// Hook for components to use the API
export function useApi() {
  const client = useAuthenticatedHttpClient();

  return useMemo(() => ({
    generateSticker: async (prompt: string) => {
      return client.post("/api/stickers/generate", { prompt });
    },
    uploadImage: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return client.post("/api/stickers/upload", formData);
    },
    getRecentStickers: async () => {
      return client.get("/api/stickers/recent");
    },
    getProfile: async (userId: string) => {
      return client.get(`/api/profile/${userId}`);
    },
    updateProfile: async (data: { bio?: string; avatarUrl?: string }) => {
      return client.post("/api/profile", data);
    },
    followUser: async (userId: string) => {
      return client.post(`/api/follow/${userId}`);
    },
    unfollowUser: async (userId: string) => {
      return client.delete(`/api/follow/${userId}`);
    },
    likeSticker: async (stickerId: string) => {
      return client.post(`/api/stickers/${stickerId}/like`);
    },
    unlikeSticker: async (stickerId: string) => {
      return client.delete(`/api/stickers/${stickerId}/like`);
    },
    getJobStatus: async (jobId: string) => {
      return client.get(`/api/stickers/job/${jobId}`);
    },
    getCategories: async () => {
      return client.get("/api/categories");
    },
    getCategoryById: async (id: string) => {
      return client.get(`/api/categories/${id}`);
    },
    getTrendingTags: async () => {
      return client.get("/api/tags/trending");
    },
    searchTags: async (query: string) => {
      return client.get(`/api/tags/search?query=${encodeURIComponent(query)}`);
    },
    createTag: async (name: string) => {
      return client.post("/api/tags", { name });
    },
    addCategoriesToSticker: async (stickerId: string, categoryIds: string[]) => {
      return client.post(`/api/stickers/${stickerId}/categories`, { categoryIds });
    },
    addTagsToSticker: async (stickerId: string, tagNames: string[]) => {
      return client.post(`/api/stickers/${stickerId}/tags`, { tagNames });
    },
    toggleStickerPublish: async (stickerId: string) => {
      return client.post(`/api/stickers/${stickerId}/publish`);
    },
    getCuratedSticker: async (stickerId: string) => {
      return client.get(`/api/stickers/${stickerId}/curated`);
    },
    getFeed: async (filters: { categories?: string[]; tags?: string[]; publishedOnly?: boolean }) => {
      const params = new URLSearchParams();
      if (filters.categories?.length) {
        params.append('categories', filters.categories.join(','));
      }
      if (filters.tags?.length) {
        params.append('tags', filters.tags.join(','));
      }
      if (filters.publishedOnly !== undefined) {
        params.append('publishedOnly', filters.publishedOnly.toString());
      }
      return client.get(`/api/feed/recent?${params.toString()}`);
    },
  }), [client]);
}
