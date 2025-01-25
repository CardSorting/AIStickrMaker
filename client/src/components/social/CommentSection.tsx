import { useState } from "react";
import { Comment } from "@/types/social";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageCircle, Reply, ThumbsUp, ThumbsDown, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface CommentSectionProps {
  profileId: string;
  comments: Comment[];
  onAddComment: (content: string, parentId?: string) => Promise<void>;
  onVote?: (commentId: string, voteType: 'upvote' | 'downvote') => Promise<void>;
  onRemoveVote?: (commentId: string) => Promise<void>;
  isLoading?: boolean;
  isVoting?: boolean;
}

export function CommentSection({
  profileId,
  comments,
  onAddComment,
  onVote,
  onRemoveVote,
  isLoading = false,
  isVoting = false,
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;
    await onAddComment(newComment);
    setNewComment("");
  };

  const handleSubmitReply = async (parentId: string) => {
    if (!replyContent.trim()) return;
    await onAddComment(replyContent, parentId);
    setReplyingToId(null);
    setReplyContent("");
  };

  const startReplying = (commentId: string) => {
    setReplyingToId(commentId);
    setReplyContent("");
  };

  const { toast } = useToast();

  const handleVoteError = (error: Error) => {
    toast({
      title: "Vote Failed",
      description: error.message || "Failed to update vote. Please try again.",
      variant: "destructive",
      duration: 3000
    });
  };

  const renderComment = (comment: Comment, isReply = false) => {
    const isReplying = replyingToId === comment.id;
    const isAnonymous = !comment.author;
    const initials = isAnonymous ? "AN" : comment.author?.username.slice(0, 2).toUpperCase() || "AN";
    const displayName = isAnonymous ? "Anonymous" : (comment.author?.displayName || comment.author?.username || "Anonymous");

    return (
      <div key={comment.id} className={`mb-4 ${isReply ? "ml-8" : ""}`}>
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center mr-2">
              <Button
                size="sm"
                variant={comment.userVote === 'upvote' ? 'default' : 'ghost'}
                className={cn(
                  "hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors",
                  comment.userVote === 'upvote' && "bg-green-100 hover:bg-green-200 dark:bg-green-900/50 dark:hover:bg-green-900/70 text-green-700 dark:text-green-400"
                )}
                onClick={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onVote && onRemoveVote) {
                    try {
                      await (comment.userVote === 'upvote'
                        ? onRemoveVote(comment.id)
                        : onVote(comment.id, 'upvote'));
                    } catch (error) {
                      handleVoteError(error as Error);
                    }
                  }
                }}
                disabled={isVoting}
              >
                {isVoting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ThumbsUp className={cn(
                    "h-4 w-4",
                    comment.userVote === 'upvote' && "text-green-700 dark:text-green-400"
                  )} />
                )}
              </Button>
              <span className={cn(
                "text-sm font-medium my-1 transition-all duration-300",
                comment.voteCount > 0 && "text-green-600 dark:text-green-400",
                comment.voteCount < 0 && "text-red-600 dark:text-red-400"
              )}>
                {comment.voteCount || 0}
              </span>
              <Button
                size="sm"
                variant={comment.userVote === 'downvote' ? 'default' : 'ghost'}
                className={cn(
                  "hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors",
                  comment.userVote === 'downvote' && "bg-red-100 hover:bg-red-200 dark:bg-red-900/50 dark:hover:bg-red-900/70 text-red-700 dark:text-red-400"
                )}
                onClick={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onVote && onRemoveVote) {
                    try {
                      await (comment.userVote === 'downvote'
                        ? onRemoveVote(comment.id)
                        : onVote(comment.id, 'downvote'));
                    } catch (error) {
                      handleVoteError(error as Error);
                    }
                  }
                }}
                disabled={isVoting}
              >
                {isVoting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ThumbsDown className={cn(
                    "h-4 w-4",
                    comment.userVote === 'downvote' && "text-red-700 dark:text-red-400"
                  )} />
                )}
              </Button>
            </div>
            <Avatar className="h-8 w-8">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{displayName}</span>
              <span className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>
            <p className="mt-1">{comment.content}</p>
            <div className="mt-2 flex gap-2">
              {!isReply && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2"
                  onClick={() => startReplying(comment.id)}
                >
                  <Reply className="mr-1 h-4 w-4" />
                  Reply
                </Button>
              )}
            </div>
            {isReplying && (
              <div className="mt-2">
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write a reply..."
                  className="min-h-[60px]"
                />
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => handleSubmitReply(comment.id)}>
                    Reply
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setReplyingToId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2">
            {comment.replies.map((reply) => renderComment(reply, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Comments</h3>
      </div>
      <div className="space-y-4">
        <div>
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="min-h-[80px]"
          />
          <div className="mt-2 flex justify-end">
            <Button
              onClick={handleSubmitComment}
              disabled={isLoading || !newComment.trim()}
            >
              Comment
            </Button>
          </div>
        </div>
        <div className="space-y-6">
          {comments.map((comment) => renderComment(comment))}
        </div>
      </div>
    </div>
  );
}
