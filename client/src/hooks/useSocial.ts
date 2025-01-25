import { useApi } from "@/lib/api";
import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Profile, SocialSticker } from "@/types/social";
import { useState, useEffect } from "react";

interface RecentStickersResponse {
  stickers: SocialSticker[];
}

export function useSocial(profileUserId?: string) {
  const api = useApi();
  const { user } = useAuth();
  const currentUserId = user?.id;
  const queryClient = useQueryClient();

  // Get profile data and user stickers
  const {
    data: profileData,
    isLoading: isLoadingProfile,
    error: profileError,
    refetch: refetchProfile
  } = useQuery({
    queryKey: [`/api/profile/${profileUserId || currentUserId}`],
    queryFn: async () => {
      try {
        const [profileResponse, stickersResponse] = await Promise.all([
          api.getProfile(profileUserId || currentUserId!) as Promise<Profile>,
          api.getUserStickers(profileUserId || currentUserId!) as Promise<{ stickers: any[] }>
        ]);

        return {
          ...profileResponse,
          stickers: stickersResponse.stickers || []
        } as Profile;
      } catch (err) {
        console.error('Failed to load profile:', err);
        return {
          id: profileUserId || currentUserId!,
          userId: profileUserId || currentUserId!,
          username: 'Unknown User',
          bio: null,
          avatarUrl: null,
          stickers: [],
          isFollowing: false,
          followerCount: 0,
          followingCount: 0
        };
      }
    },
    enabled: !!currentUserId && (!!profileUserId || !!currentUserId),
    refetchInterval: false,
    staleTime: 30000, // Consider data fresh for 30 seconds
    initialData: {
      id: profileUserId || currentUserId || '',
      userId: profileUserId || currentUserId || '',
      username: 'Unknown User',
      bio: null,
      avatarUrl: null,
      stickers: [],
      isFollowing: false,
      followerCount: 0,
      followingCount: 0
    }
  });

  const profile = profileData;

  // Track if a sticker is being generated
  const [isGenerating, setIsGenerating] = useState(false);

  // Watch for sticker generation status
  useEffect(() => {
    const subscription = queryClient.getQueryCache().subscribe((event) => {
      if (event?.query.queryKey[0] === "jobStatus") {
        const data = event.query.state.data as { state?: string } | undefined;
        setIsGenerating(data?.state === "active" || data?.state === "pending");
      }
    });
    return () => {
      subscription();
    };
  }, [queryClient]);

  // Get recent stickers with dynamic stale time
  const {
    data: recentStickers,
    isLoading: isLoadingRecent,
    error: recentError,
    refetch: refetchRecent
  } = useQuery<RecentStickersResponse>({
    queryKey: ["/api/stickers/recent"],
    queryFn: async () => {
      try {
        const response = await api.getRecentStickers() as RecentStickersResponse;
        return response;
      } catch (err) {
        console.error('Failed to load recent stickers:', err);
        return { stickers: [] };
      }
    },
    enabled: !!currentUserId,
    refetchInterval: isGenerating ? 1000 : false, // Poll during generation
    staleTime: isGenerating ? 0 : 30000, // No cache during generation
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: { bio?: string; avatarUrl?: string }) => 
      api.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/profile/${currentUserId}`],
      });
    },
  });

  // Follow mutation
  const followMutation = useMutation({
    mutationFn: (targetUserId: string) => api.followUser(targetUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/profile/${profileUserId}`],
      });
    },
  });

  // Unfollow mutation
  const unfollowMutation = useMutation({
    mutationFn: (targetUserId: string) => api.unfollowUser(targetUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/profile/${profileUserId}`],
      });
    },
  });

  // Like sticker mutation with optimistic update
  const likeMutation = useMutation({
    mutationFn: (stickerId: string) => api.likeSticker(stickerId),
    onMutate: async (stickerId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [`/api/profile/${profileUserId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/stickers/recent"] });

      // Snapshot current data
      const previousProfile = queryClient.getQueryData<Profile>([`/api/profile/${profileUserId}`]);
      const previousRecent = queryClient.getQueryData<RecentStickersResponse>(["/api/stickers/recent"]);

      // Helper function to update a sticker
      const updateSticker = (sticker: SocialSticker): SocialSticker => 
        sticker.id === stickerId 
          ? { ...sticker, isLiked: true, likeCount: sticker.likeCount + 1 }
          : sticker;

      // Optimistically update profile stickers
      if (previousProfile) {
        const updatedStickers = previousProfile.stickers.map(updateSticker);
        queryClient.setQueryData<Profile>([`/api/profile/${profileUserId}`], {
          ...previousProfile,
          stickers: updatedStickers
        });
      }

      // Optimistically update recent stickers
      if (previousRecent) {
        const updatedStickers = previousRecent.stickers.map(updateSticker);
        queryClient.setQueryData<RecentStickersResponse>(["/api/stickers/recent"], {
          ...previousRecent,
          stickers: updatedStickers
        });
      }

      return { previousProfile, previousRecent };
    },
    onError: (_, __, context) => {
      // On error, rollback to previous values
      if (context?.previousProfile) {
        queryClient.setQueryData([`/api/profile/${profileUserId}`], context.previousProfile);
      }
      if (context?.previousRecent) {
        queryClient.setQueryData(["/api/stickers/recent"], context.previousRecent);
      }
    },
    onSettled: () => {
      // Refetch to ensure server-client consistency
      queryClient.invalidateQueries({ queryKey: [`/api/profile/${profileUserId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
    },
  });

  // Unlike sticker mutation with optimistic update
  const unlikeMutation = useMutation({
    mutationFn: (stickerId: string) => api.unlikeSticker(stickerId),
    onMutate: async (stickerId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [`/api/profile/${profileUserId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/stickers/recent"] });

      // Snapshot current data
      const previousProfile = queryClient.getQueryData<Profile>([`/api/profile/${profileUserId}`]);
      const previousRecent = queryClient.getQueryData<RecentStickersResponse>(["/api/stickers/recent"]);

      // Helper function to update a sticker
      const updateSticker = (sticker: SocialSticker): SocialSticker => 
        sticker.id === stickerId 
          ? { ...sticker, isLiked: false, likeCount: sticker.likeCount - 1 }
          : sticker;

      // Optimistically update profile stickers
      if (previousProfile) {
        const updatedStickers = previousProfile.stickers.map(updateSticker);
        queryClient.setQueryData<Profile>([`/api/profile/${profileUserId}`], {
          ...previousProfile,
          stickers: updatedStickers
        });
      }

      // Optimistically update recent stickers
      if (previousRecent) {
        const updatedStickers = previousRecent.stickers.map(updateSticker);
        queryClient.setQueryData<RecentStickersResponse>(["/api/stickers/recent"], {
          ...previousRecent,
          stickers: updatedStickers
        });
      }

      return { previousProfile, previousRecent };
    },
    onError: (_, __, context) => {
      // On error, rollback to previous values
      if (context?.previousProfile) {
        queryClient.setQueryData([`/api/profile/${profileUserId}`], context.previousProfile);
      }
      if (context?.previousRecent) {
        queryClient.setQueryData(["/api/stickers/recent"], context.previousRecent);
      }
    },
    onSettled: () => {
      // Refetch to ensure server-client consistency
      queryClient.invalidateQueries({ queryKey: [`/api/profile/${profileUserId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
    },
  });

  return {
    profile,
    recentStickers,
    isLoading: isLoadingProfile || isLoadingRecent,
    error: profileError || recentError,
    refetchProfile,
    refetchRecent,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    follow: followMutation.mutate,
    isFollowing: followMutation.isPending,
    unfollow: unfollowMutation.mutate,
    isUnfollowing: unfollowMutation.isPending,
    likeSticker: likeMutation.mutate,
    isLiking: likeMutation.isPending,
    unlikeSticker: unlikeMutation.mutate,
    isUnliking: unlikeMutation.isPending,
  };
}
