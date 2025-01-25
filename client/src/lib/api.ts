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
      throw new Error("Authentication required");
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

export async function getUserStickers(userId: string, token?: string) {
  const response = await fetchWithAuth(`/api/stickers/user/${userId}`, {}, { token });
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

export async function updateProfile(data: { bio?: string; avatarUrl?: string; displayName?: string }, token?: string) {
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
  const response = await fetchWithAuth(`/api/social/follow/${userId}`, {
    method: "POST",
  }, { token });
  return response.json();
}

export async function unfollowUser(userId: string, token?: string) {
  const response = await fetchWithAuth(`/api/social/follow/${userId}`, {
    method: "DELETE",
  }, { token });
  return response.json();
}

export async function voteProfile(profileId: string, voteType: 'upvote' | 'downvote', token?: string) {
  const response = await fetchWithAuth(`/api/social/vote/${profileId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ voteType }),
  }, { token });
  return response.json();
}

export async function removeVote(profileId: string, token?: string) {
  const response = await fetchWithAuth(`/api/social/vote/${profileId}`, {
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

export async function discoverUsers(cursor?: string, token?: string) {
  const url = new URL("/api/users/discover", window.location.origin);
  if (cursor) {
    url.searchParams.set("cursor", cursor);
  }
  const response = await fetchWithAuth(url.toString(), {}, { token });
  return response.json();
}

export async function getComments(profileId: string) {
  const response = await fetchWithAuth(`/api/comments/profiles/${profileId}/comments`);
  if (!response.ok) {
    throw new Error('Failed to fetch comments');
  }
  return response.json();
}

export async function createComment(profileId: string, content: string, parentId?: string) {
  const response = await fetchWithAuth(`/api/comments/profiles/${profileId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content, parentId }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create comment');
  }
  return response.json();
}

export async function voteComment(commentId: string, voteType: 'upvote' | 'downvote', token?: string) {
  const response = await fetchWithAuth(`/api/comments/${commentId}/vote`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ voteType }),
  }, { token });
  return response.json();
}

export async function removeCommentVote(commentId: string, token?: string) {
  const response = await fetchWithAuth(`/api/comments/${commentId}/vote`, {
    method: "DELETE",
  }, { token });
  return response.json();
}

// Hook for components to use the API with auth
export function useApi() {
  const { getToken } = useAuth();

  return {
    generateSticker: async (prompt: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return generateSticker(prompt, token);
    },
    uploadImage: async (file: File) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return uploadImage(file, token);
    },
    getUserStickers: async (userId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return getUserStickers(userId, token);
    },
    getRecentStickers: async () => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return getRecentStickers(token);
    },
    getProfile: async (userId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return getProfile(userId, token);
    },
    updateProfile: async (data: { bio?: string; avatarUrl?: string; displayName?: string }) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return updateProfile(data, token);
    },
    followUser: async (userId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return followUser(userId, token);
    },
    unfollowUser: async (userId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return unfollowUser(userId, token);
    },
    likeSticker: async (stickerId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return likeSticker(stickerId, token);
    },
    unlikeSticker: async (stickerId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return unlikeSticker(stickerId, token);
    },
    getJobStatus: async (jobId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return getJobStatus(jobId, token);
    },
    discoverUsers: async (cursor?: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return discoverUsers(cursor, token);
    },
    getComments: async (profileId: string) => {
      const token = await getToken();
      return getComments(profileId);
    },
    createComment: async (profileId: string, content: string, parentId?: string) => {
      const token = await getToken();
      return createComment(profileId, content, parentId);
    },
    voteComment: async (commentId: string, voteType: 'upvote' | 'downvote') => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return voteComment(commentId, voteType, token);
    },
    removeCommentVote: async (commentId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return removeCommentVote(commentId, token);
    },
    voteProfile: async (profileId: string, voteType: 'upvote' | 'downvote') => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return voteProfile(profileId, voteType, token);
    },
    removeVote: async (profileId: string) => {
      const token = await getToken();
      if (!token) {
        console.warn('API call attempted without auth token');
        throw new Error('Authentication required');
      }
      return removeVote(profileId, token);
    },
  };
}
