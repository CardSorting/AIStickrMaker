import { useAuth } from "@clerk/clerk-react";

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

// Hook for components to use the API with auth
export function useApi() {
  const { getToken } = useAuth();

  return {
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
  };
}
