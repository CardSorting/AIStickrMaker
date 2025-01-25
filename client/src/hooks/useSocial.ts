import { useApi } from "@/lib/api";
import { useAuth } from "@clerk/clerk-react";
import { useMutation, useQuery, useQueryClient, Query } from "@tanstack/react-query";
import type { Profile, SocialSticker } from "@/types/social";
import { useState, useEffect } from "react";

interface StickersResponse {
  stickers: SocialSticker[];
}

export function useSocial(profileUserId?: string) {
  const api = useApi();
  const { userId: currentUserId, getToken, isLoaded: isAuthLoaded } = useAuth();
  const queryClient = useQueryClient();

  // Get profile data
  const {
    data: profile,
    isLoading: isLoadingProfile,
    error: profileError,
    refetch: refetchProfile
  } = useQuery<Profile>({
    queryKey: [`/api/profile/${profileUserId || currentUserId}`],
    queryFn: () => api.getProfile(profileUserId || currentUserId!),
    enabled: isAuthLoaded && !!currentUserId && !!getToken,
    retry: (failureCount, error) => {
      if (error.message === "Authentication required") {
        return false; // Don't retry auth failures
      }
      return failureCount < 3;
    },
    refetchInterval: false,
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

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

  // Get user's stickers
  const {
    data: userStickers,
    isLoading: isLoadingStickers,
    error: stickersError,
    refetch: refetchStickers
  } = useQuery<StickersResponse>({
    queryKey: [`/api/stickers/user/${profileUserId || currentUserId}`],
    queryFn: () => api.getUserStickers(profileUserId || currentUserId!),
    enabled: isAuthLoaded && !!currentUserId && !!getToken,
    retry: (failureCount, error) => {
      if (error.message === "Authentication required") {
        return false; // Don't retry auth failures
      }
      return failureCount < 3;
    },
    refetchInterval: isGenerating ? 1000 : false, // Poll during generation
    staleTime: isGenerating ? 0 : 30000, // No cache during generation
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: { bio?: string; avatarUrl?: string; displayName?: string }) => 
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
      await queryClient.cancelQueries({ queryKey: [`/api/stickers/user/${profileUserId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/stickers/recent"] });

      // Snapshot current data
      const previousUserStickers = queryClient.getQueryData<StickersResponse>([`/api/stickers/user/${profileUserId}`]);
      const previousRecent = queryClient.getQueryData<StickersResponse>(["/api/stickers/recent"]);

      // Helper function to update a sticker
      const updateSticker = (sticker: SocialSticker): SocialSticker => 
        sticker.id === stickerId 
          ? { ...sticker, isLiked: true, likeCount: sticker.likeCount + 1 }
          : sticker;

      // Optimistically update user stickers
      if (previousUserStickers) {
        const updatedStickers = previousUserStickers.stickers.map(updateSticker);
        queryClient.setQueryData<StickersResponse>([`/api/stickers/user/${profileUserId}`], {
          ...previousUserStickers,
          stickers: updatedStickers
        });
      }

      // Optimistically update recent stickers
      if (previousRecent) {
        const updatedStickers = previousRecent.stickers.map(updateSticker);
        queryClient.setQueryData<StickersResponse>(["/api/stickers/recent"], {
          ...previousRecent,
          stickers: updatedStickers
        });
      }

      return { previousUserStickers, previousRecent };
    },
    onError: (_, __, context) => {
      // On error, rollback to previous values
      if (context?.previousUserStickers) {
        queryClient.setQueryData([`/api/stickers/user/${profileUserId}`], context.previousUserStickers);
      }
      if (context?.previousRecent) {
        queryClient.setQueryData(["/api/stickers/recent"], context.previousRecent);
      }
    },
    onSettled: () => {
      // Refetch to ensure server-client consistency
      queryClient.invalidateQueries({ queryKey: [`/api/stickers/user/${profileUserId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
    },
  });

  // Unlike sticker mutation with optimistic update
  const unlikeMutation = useMutation({
    mutationFn: (stickerId: string) => api.unlikeSticker(stickerId),
    onMutate: async (stickerId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [`/api/stickers/user/${profileUserId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/stickers/recent"] });

      // Snapshot current data
      const previousUserStickers = queryClient.getQueryData<StickersResponse>([`/api/stickers/user/${profileUserId}`]);
      const previousRecent = queryClient.getQueryData<StickersResponse>(["/api/stickers/recent"]);

      // Helper function to update a sticker
      const updateSticker = (sticker: SocialSticker): SocialSticker => 
        sticker.id === stickerId 
          ? { ...sticker, isLiked: false, likeCount: sticker.likeCount - 1 }
          : sticker;

      // Optimistically update user stickers
      if (previousUserStickers) {
        const updatedStickers = previousUserStickers.stickers.map(updateSticker);
        queryClient.setQueryData<StickersResponse>([`/api/stickers/user/${profileUserId}`], {
          ...previousUserStickers,
          stickers: updatedStickers
        });
      }

      // Optimistically update recent stickers
      if (previousRecent) {
        const updatedStickers = previousRecent.stickers.map(updateSticker);
        queryClient.setQueryData<StickersResponse>(["/api/stickers/recent"], {
          ...previousRecent,
          stickers: updatedStickers
        });
      }

      return { previousUserStickers, previousRecent };
    },
    onError: (_, __, context) => {
      // On error, rollback to previous values
      if (context?.previousUserStickers) {
        queryClient.setQueryData([`/api/stickers/user/${profileUserId}`], context.previousUserStickers);
      }
      if (context?.previousRecent) {
        queryClient.setQueryData(["/api/stickers/recent"], context.previousRecent);
      }
    },
    onSettled: () => {
      // Refetch to ensure server-client consistency
      queryClient.invalidateQueries({ queryKey: [`/api/stickers/user/${profileUserId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/stickers/recent"] });
    },
  });

  // Vote mutation with optimistic update
  const voteMutation = useMutation({
    mutationFn: ({ profileId, voteType }: { profileId: string; voteType: 'upvote' | 'downvote' }) => 
      api.voteProfile(profileId, voteType),
    onMutate: async ({ profileId, voteType }) => {
      await queryClient.cancelQueries({ queryKey: [`/api/profile/${profileId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/users/discover"] });

      const previousProfile = queryClient.getQueryData<Profile>([`/api/profile/${profileId}`]);

      if (previousProfile) {
        queryClient.setQueryData<Profile>([`/api/profile/${profileId}`], {
          ...previousProfile,
          voteCount: previousProfile.voteCount + (voteType === 'upvote' ? 1 : -1),
          userVote: voteType
        });
      }

      return { previousProfile };
    },
    onError: (_, __, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData([`/api/profile/${context.previousProfile.id}`], context.previousProfile);
      }
    },
    onSettled: (_, __, { profileId }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/profile/${profileId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/discover"] });
    },
  });

  // Remove vote mutation with optimistic update
  const removeVoteMutation = useMutation({
    mutationFn: (profileId: string) => api.removeVote(profileId),
    onMutate: async (profileId) => {
      await queryClient.cancelQueries({ queryKey: [`/api/profile/${profileId}`] });
      await queryClient.cancelQueries({ queryKey: ["/api/users/discover"] });

      const previousProfile = queryClient.getQueryData<Profile>([`/api/profile/${profileId}`]);

      if (previousProfile) {
        queryClient.setQueryData<Profile>([`/api/profile/${profileId}`], {
          ...previousProfile,
          voteCount: previousProfile.voteCount + (previousProfile.userVote === 'upvote' ? -1 : 1),
          userVote: null
        });
      }

      return { previousProfile };
    },
    onError: (_, __, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData([`/api/profile/${context.previousProfile.id}`], context.previousProfile);
      }
    },
    onSettled: (_, __, profileId) => {
      queryClient.invalidateQueries({ queryKey: [`/api/profile/${profileId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/discover"] });
    },
  });

  return {
    profile,
    stickers: userStickers?.stickers || [],
    isLoading: isLoadingProfile || isLoadingStickers,
    error: profileError || stickersError,
    refetchProfile,
    refetchStickers,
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
    voteProfile: voteMutation.mutate,
    isVoting: voteMutation.isPending,
    removeVote: removeVoteMutation.mutate,
    isRemovingVote: removeVoteMutation.isPending,
  };
}
