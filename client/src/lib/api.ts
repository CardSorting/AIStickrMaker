import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useMemo } from "react";

interface ApiOptions {
  token?: string;
}

async function fetchWithAuth(url: string, options: RequestInit = {}, apiOptions: ApiOptions = {}) {
  const headers = new Headers(options.headers);
  
  if (apiOptions.token) {
    headers.set('Authorization', `Bearer ${apiOptions.token}`);
  }

  const response = await fetch(url, { 
    ...options, 
    headers 
  });

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 401) {
      throw new Error("Please sign in to continue");
    }
    throw new Error(errorText);
  }

  return response;
}

export async function generateSticker(prompt: string, token?: string) {
  const response = await fetchWithAuth("/api/stickers/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  }, { token });

  return response.json();
}

export async function uploadImage(file: File, token?: string) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetchWithAuth("/api/stickers/upload", {
    method: "POST",
    body: formData,
  }, { token });

  return response.json();
}

export async function getRecentStickers(token?: string) {
  const response = await fetchWithAuth("/api/stickers/recent", {}, { token });
  return response.json();
}

export async function getProfile(userId: string, token?: string) {
  const response = await fetchWithAuth(`/api/profile/${userId}`, {}, { token });
  return response.json();
}

export async function updateProfile(data: { bio?: string; avatarUrl?: string }, token?: string) {
  const response = await fetchWithAuth("/api/profile", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }, { token });
  return response.json();
}

export async function followUser(userId: string, token?: string) {
  const response = await fetchWithAuth(`/api/follow/${userId}`, {
    method: "POST",
  }, { token });
  return response.json();
}

export async function unfollowUser(userId: string, token?: string) {
  const response = await fetchWithAuth(`/api/follow/${userId}`, {
    method: "DELETE",
  }, { token });
  return response.json();
}

export async function likeSticker(stickerId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/like`, {
    method: "POST",
  }, { token });
  return response.json();
}

export async function unlikeSticker(stickerId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/like`, {
    method: "DELETE",
  }, { token });
  return response.json();
}

export async function getJobStatus(jobId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/job/${jobId}`, {}, { token });
  return response.json();
}

// Categorization API functions
export async function getCategories(token?: string) {
  const response = await fetchWithAuth("/api/categories", {}, { token });
  return response.json();
}

export async function getCategoryById(id: string, token?: string) {
  const response = await fetchWithAuth(`/api/categories/${id}`, {}, { token });
  return response.json();
}

export async function getTrendingTags(token?: string) {
  const response = await fetchWithAuth("/api/tags/trending", {}, { token });
  return response.json();
}

export async function searchTags(query: string, token?: string) {
  const response = await fetchWithAuth(`/api/tags/search?query=${encodeURIComponent(query)}`, {}, { token });
  return response.json();
}

export async function createTag(name: string, token?: string) {
  const response = await fetchWithAuth("/api/tags", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  }, { token });
  return response.json();
}

export async function addCategoriesToSticker(stickerId: string, categoryIds: string[], token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ categoryIds }),
  }, { token });
  return response.json();
}

export async function addTagsToSticker(stickerId: string, tagNames: string[], token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tagNames }),
  }, { token });
  return response.json();
}

export async function toggleStickerPublish(stickerId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/publish`, {
    method: "POST",
  }, { token });
  return response.json();
}

export async function getCuratedSticker(stickerId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/${stickerId}/curated`, {}, { token });
  return response.json();
}

export async function getFeed(filters: { categories?: string[]; tags?: string[]; publishedOnly?: boolean }, token?: string) {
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
  
  const response = await fetchWithAuth(`/api/feed/recent?${params.toString()}`, {}, { token });
  return response.json();
}

// Hook for components to use the API with auth
export function useApi() {
  const { getToken } = useAuth();

  return useMemo(() => ({
    generateSticker: async (prompt: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return generateSticker(prompt, token);
    },
    uploadImage: async (file: File) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return uploadImage(file, token);
    },
    getRecentStickers: async () => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getRecentStickers(token);
    },
    getProfile: async (userId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getProfile(userId, token);
    },
    updateProfile: async (data: { bio?: string; avatarUrl?: string }) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return updateProfile(data, token);
    },
    followUser: async (userId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return followUser(userId, token);
    },
    unfollowUser: async (userId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return unfollowUser(userId, token);
    },
    likeSticker: async (stickerId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return likeSticker(stickerId, token);
    },
    unlikeSticker: async (stickerId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return unlikeSticker(stickerId, token);
    },
    getJobStatus: async (jobId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getJobStatus(jobId, token);
    },
    // Categorization API methods
    getCategories: async () => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getCategories(token);
    },
    getCategoryById: async (id: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getCategoryById(id, token);
    },
    getTrendingTags: async () => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getTrendingTags(token);
    },
    searchTags: async (query: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return searchTags(query, token);
    },
    createTag: async (name: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return createTag(name, token);
    },
    addCategoriesToSticker: async (stickerId: string, categoryIds: string[]) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return addCategoriesToSticker(stickerId, categoryIds, token);
    },
    addTagsToSticker: async (stickerId: string, tagNames: string[]) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return addTagsToSticker(stickerId, tagNames, token);
    },
    toggleStickerPublish: async (stickerId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return toggleStickerPublish(stickerId, token);
    },
    getCuratedSticker: async (stickerId: string) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getCuratedSticker(stickerId, token);
    },
    getFeed: async (filters: { categories?: string[]; tags?: string[]; publishedOnly?: boolean }) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      return getFeed(filters, token);
    },
  }), [getToken]);
}
