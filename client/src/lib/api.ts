import { authenticatedHttpClient } from "./api/http/AuthenticatedHttpClient";

// Hook for components to use the API
export function useApi() {
  return {
    generateSticker: async (prompt: string) => {
      return authenticatedHttpClient.post("/api/stickers/generate", { prompt });
    },
    uploadImage: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return authenticatedHttpClient.post("/api/stickers/upload", formData);
    },
    getRecentStickers: async () => {
      return authenticatedHttpClient.get("/api/stickers/recent");
    },
    getProfile: async (userId: string) => {
      return authenticatedHttpClient.get(`/api/profile/${userId}`);
    },
    updateProfile: async (data: { bio?: string; avatarUrl?: string }) => {
      return authenticatedHttpClient.post("/api/profile", data);
    },
    followUser: async (userId: string) => {
      return authenticatedHttpClient.post(`/api/follow/${userId}`);
    },
    unfollowUser: async (userId: string) => {
      return authenticatedHttpClient.delete(`/api/follow/${userId}`);
    },
    likeSticker: async (stickerId: string) => {
      return authenticatedHttpClient.post(`/api/stickers/${stickerId}/like`);
    },
    unlikeSticker: async (stickerId: string) => {
      return authenticatedHttpClient.delete(`/api/stickers/${stickerId}/like`);
    },
    getJobStatus: async (jobId: string) => {
      return authenticatedHttpClient.get(`/api/stickers/job/${jobId}`);
    },
    getCategories: async () => {
      return authenticatedHttpClient.get("/api/categories");
    },
    getCategoryById: async (id: string) => {
      return authenticatedHttpClient.get(`/api/categories/${id}`);
    },
    getTrendingTags: async () => {
      return authenticatedHttpClient.get("/api/tags/trending");
    },
    searchTags: async (query: string) => {
      return authenticatedHttpClient.get(`/api/tags/search?query=${encodeURIComponent(query)}`);
    },
    createTag: async (name: string) => {
      return authenticatedHttpClient.post("/api/tags", { name });
    },
    addCategoriesToSticker: async (stickerId: string, categoryIds: string[]) => {
      return authenticatedHttpClient.post(`/api/stickers/${stickerId}/categories`, { categoryIds });
    },
    addTagsToSticker: async (stickerId: string, tagNames: string[]) => {
      return authenticatedHttpClient.post(`/api/stickers/${stickerId}/tags`, { tagNames });
    },
    toggleStickerPublish: async (stickerId: string) => {
      return authenticatedHttpClient.post(`/api/stickers/${stickerId}/publish`);
    },
    getCuratedSticker: async (stickerId: string) => {
      return authenticatedHttpClient.get(`/api/stickers/${stickerId}/curated`);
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
      return authenticatedHttpClient.get(`/api/feed/recent?${params.toString()}`);
    },
    getUserStickers: async (userId: string) => {
      return authenticatedHttpClient.get(`/api/feed/user/${userId}`);
    },
  };
}
