import { useApi } from "@/lib/api";
import { Profile, SocialSticker } from "@/types/social";
import { useInfiniteQuery, useMutation, useQueryClient, InfiniteData } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";

interface DiscoverUser extends Profile {
  stickers: SocialSticker[];
}

interface DiscoverUsersResponse {
  users: DiscoverUser[];
  nextCursor?: string;
}

export function useDiscoverUsers() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { isLoaded: isAuthLoaded, getToken } = useAuth();

  // Fetch users for discovery
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery<DiscoverUsersResponse, Error, InfiniteData<DiscoverUsersResponse>, [string], string | undefined>({
    queryKey: ["/api/users/discover"],
    queryFn: ({ pageParam }) => api.discoverUsers(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined,
    staleTime: 30000, // Consider data fresh for 30 seconds
    enabled: isAuthLoaded && !!getToken, // Only fetch when auth is fully loaded and token is available
    retry: (failureCount, error) => {
      if (error.message === "Authentication required") {
        return false; // Don't retry auth failures
      }
      return failureCount < 3;
    },
  });

  // Follow user mutation
  const followMutation = useMutation({
    mutationFn: (userId: string) => api.followUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/users/discover"],
      });
    },
  });

  // Unfollow user mutation
  const unfollowMutation = useMutation({
    mutationFn: (userId: string) => api.unfollowUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/users/discover"],
      });
    },
  });

  // Vote mutation with optimistic update
  const voteMutation = useMutation({
    mutationFn: ({ profileId, voteType }: { profileId: string; voteType: 'upvote' | 'downvote' }) => 
      api.voteProfile(profileId, voteType),
    onMutate: async ({ profileId, voteType }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/users/discover"] });
      const previousData = queryClient.getQueryData<InfiniteData<DiscoverUsersResponse>>(["/api/users/discover"]);

      if (previousData) {
        queryClient.setQueryData<InfiniteData<DiscoverUsersResponse>>(["/api/users/discover"], {
          ...previousData,
          pages: previousData.pages.map(page => ({
            ...page,
            users: page.users.map(user => {
              if (user.userId === profileId) {
                const oldVoteCount = user.voteCount || 0;
                const oldVoteType = user.userVote;
                let newVoteCount = oldVoteCount;

                // Remove old vote if exists
                if (oldVoteType === 'upvote') newVoteCount--;
                if (oldVoteType === 'downvote') newVoteCount++;

                // Add new vote
                if (voteType === 'upvote') newVoteCount++;
                if (voteType === 'downvote') newVoteCount--;

                return {
                  ...user,
                  voteCount: newVoteCount,
                  userVote: voteType
                };
              }
              return user;
            })
          }))
        });
      }

      return { previousData };
    },
    onError: (_, __, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["/api/users/discover"], context.previousData);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/discover"] });
    },
  });

  // Remove vote mutation with optimistic update
  const removeVoteMutation = useMutation({
    mutationFn: (profileId: string) => api.removeVote(profileId),
    onMutate: async (profileId) => {
      await queryClient.cancelQueries({ queryKey: ["/api/users/discover"] });
      const previousData = queryClient.getQueryData<InfiniteData<DiscoverUsersResponse>>(["/api/users/discover"]);

      if (previousData) {
        queryClient.setQueryData<InfiniteData<DiscoverUsersResponse>>(["/api/users/discover"], {
          ...previousData,
          pages: previousData.pages.map(page => ({
            ...page,
            users: page.users.map(user => {
              if (user.userId === profileId) {
                const oldVoteCount = user.voteCount || 0;
                const oldVoteType = user.userVote;
                let newVoteCount = oldVoteCount;

                // Remove old vote
                if (oldVoteType === 'upvote') newVoteCount--;
                if (oldVoteType === 'downvote') newVoteCount++;

                return {
                  ...user,
                  voteCount: newVoteCount,
                  userVote: null
                };
              }
              return user;
            })
          }))
        });
      }

      return { previousData };
    },
    onError: (_, __, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["/api/users/discover"], context.previousData);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/discover"] });
    },
  });

  return {
    users: data?.pages.flatMap((page: DiscoverUsersResponse) => page.users) || [],
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    followUser: followMutation.mutate,
    unfollowUser: unfollowMutation.mutate,
    voteProfile: voteMutation.mutate,
    removeVote: removeVoteMutation.mutate,
    isFollowing: followMutation.isPending,
    isUnfollowing: unfollowMutation.isPending,
    isVoting: voteMutation.isPending,
    isRemovingVote: removeVoteMutation.isPending,
  };
}
