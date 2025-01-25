import { useDiscoverUsers } from "@/hooks/useDiscoverUsers";
import { UserCard } from "@/components/social/UserCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";

export default function DiscoverPage() {
  const { isLoaded: isAuthLoaded, isSignedIn } = useAuth();

  // Always call hooks at the top level
  const {
    users,
    isLoading: isLoadingUsers,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    followUser,
    unfollowUser,
    voteProfile,
    removeVote,
    isVoting,
    isRemovingVote,
  } = useDiscoverUsers();

  // Show loading state while auth is initializing
  if (!isAuthLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="container py-8 max-w-6xl">
        <div className="text-center py-12 bg-background rounded-lg border">
          <h3 className="text-lg font-semibold mb-2">Sign in to discover creators</h3>
          <p className="text-muted-foreground mb-4">
            Join our community to find and follow other creators
          </p>
          <Button variant="outline" onClick={() => window.location.href = "/sign-in"}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (isLoadingUsers) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold mb-2">Error loading users</h3>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Discover Creators</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((profile) => (
          <UserCard
            key={profile.id}
            profile={profile}
            stickers={profile.stickers}
            onFollow={followUser}
            onUnfollow={unfollowUser}
            onVote={(profileId, voteType) => voteProfile({ profileId, voteType })}
            onRemoveVote={removeVote}
            isFollowing={profile.isFollowing}
            isVoting={isVoting}
            isRemovingVote={isRemovingVote}
          />
        ))}
      </div>

      {hasNextPage && (
        <div className="mt-8 text-center">
          <Button
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading more...
              </>
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      )}

      {!isLoadingUsers && users.length === 0 && (
        <div className="text-center py-12 bg-background rounded-lg border">
          <h3 className="text-lg font-semibold mb-2">No users found</h3>
          <p className="text-muted-foreground">
            Check back later for more creators to follow
          </p>
        </div>
      )}
    </div>
  );
}
