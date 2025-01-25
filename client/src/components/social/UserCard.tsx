import { useState } from "react";
import { Profile, SocialSticker, VoteType } from "@/types/social";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";
import { CommentSection } from "./CommentSection";
import { useComments } from "@/hooks/useComments";

interface UserCardProps {
  profile: Profile;
  stickers?: SocialSticker[];
  onFollow: (userId: string) => void;
  onUnfollow: (userId: string) => void;
  onVote: (profileId: string, voteType: VoteType) => void;
  onRemoveVote: (profileId: string) => void;
  isFollowing?: boolean;
  isVoting?: boolean;
  isRemovingVote?: boolean;
}

export function UserCard({ 
  profile, 
  stickers = [], 
  onFollow, 
  onUnfollow, 
  onVote,
  onRemoveVote,
  isFollowing,
  isVoting,
  isRemovingVote
}: UserCardProps) {
  const [showComments, setShowComments] = useState(false);
  const {
    comments,
    isLoading,
    addComment,
    updateComment,
    deleteComment,
    currentUserId
  } = useComments({ profileId: profile.id });

  const latestSticker = stickers[0];
  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-4 pb-4">
        <div className="flex flex-col items-center mr-2">
          <Button
            size="sm"
            variant={profile.userVote === 'upvote' ? 'default' : 'ghost'}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              profile.userVote === 'upvote' 
                ? onRemoveVote(profile.userId)
                : onVote(profile.userId, 'upvote');
            }}
            disabled={isVoting || isRemovingVote}
          >
            <ThumbsUp className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium my-1">{profile.voteCount}</span>
          <Button
            size="sm"
            variant={profile.userVote === 'downvote' ? 'default' : 'ghost'}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              profile.userVote === 'downvote'
                ? onRemoveVote(profile.userId)
                : onVote(profile.userId, 'downvote');
            }}
            disabled={isVoting || isRemovingVote}
          >
            <ThumbsDown className="h-4 w-4" />
          </Button>
        </div>
        <Avatar className="h-12 w-12">
          <AvatarImage src={profile.avatarUrl || undefined} alt={profile.username} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-semibold">{profile.displayName || profile.username}</h3>
          {profile.bio && (
            <p className="text-sm text-muted-foreground line-clamp-2">{profile.bio}</p>
          )}
        </div>
        <Button
          variant={isFollowing ? "outline" : "default"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            isFollowing ? onUnfollow(profile.userId) : onFollow(profile.userId);
          }}
          className="ml-auto"
        >
          {isFollowing ? "Unfollow" : "Follow"}
        </Button>
      </CardHeader>
      <CardContent className="pb-4">
        {latestSticker ? (
          <div className="space-y-2">
            <div className="aspect-square rounded-md overflow-hidden">
              <img 
                src={latestSticker.url} 
                alt={latestSticker.prompt}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-muted-foreground">{latestSticker.prompt}</p>
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            No stickers yet
          </div>
        )}
        <div className="mt-4 border-t pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            {comments.length} Comments
          </Button>
          {showComments && (
            <div className="mt-4">
              <CommentSection
                profileId={profile.id}
                comments={comments}
                onAddComment={addComment}
                onUpdateComment={updateComment}
                onDeleteComment={deleteComment}
                currentUserId={currentUserId || ""}
                isLoading={isLoading}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
