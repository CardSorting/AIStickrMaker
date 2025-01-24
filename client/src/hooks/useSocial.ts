import { useApi } from "@/lib/api";
import { useAuth } from "@clerk/clerk-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Profile } from "@/types/social";

export function useSocial(profileUserId?: string) {
  const api = useApi();
  const { userId: currentUserId } = useAuth();
  const queryClient = useQueryClient();

  // Get profile data
  const {
    data: profile,
    isLoading,
    error,
    refetch: refetchProfile
  } = useQuery<Profile>({
    queryKey: [`/api/profile/${profileUserId || currentUserId}`],
    queryFn: () => api.getProfile(profileUserId || currentUserId!),
    enabled: !!currentUserId && (!!profileUserId || !!currentUserId),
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

  // Like sticker mutation
  const likeMutation = useMutation({
    mutationFn: (stickerId: string) => api.likeSticker(stickerId),
    onSuccess: (_, stickerId) => {
      // Invalidate both profile and recent stickers queries
      queryClient.invalidateQueries({
        queryKey: [`/api/profile/${profileUserId}`],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/stickers/recent"],
      });
    },
  });

  // Unlike sticker mutation
  const unlikeMutation = useMutation({
    mutationFn: (stickerId: string) => api.unlikeSticker(stickerId),
    onSuccess: (_, stickerId) => {
      // Invalidate both profile and recent stickers queries
      queryClient.invalidateQueries({
        queryKey: [`/api/profile/${profileUserId}`],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/stickers/recent"],
      });
    },
  });

  return {
    profile,
    isLoading,
    error,
    refetchProfile,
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
