import { useState, useEffect, useCallback } from "react";
import { Comment } from "@/types/social";
import { getComments, createComment, voteComment, removeCommentVote } from "@/lib/api";

interface UseCommentsProps {
  profileId: string;
}

export function useComments({ profileId }: UseCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getComments(profileId);
      setComments(response.comments);
    } catch (err) {
      setError("Failed to load comments");
      console.error("Error fetching comments:", err);
    } finally {
      setIsLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (content: string, parentId?: string) => {
    try {
      setError(null);
      const response = await createComment(profileId, content, parentId);

      if (parentId) {
        // Add reply to parent comment
        setComments(prevComments =>
          prevComments.map(comment => {
            if (comment.id === parentId) {
              return {
                ...comment,
                replies: [...(comment.replies || []), response.comment]
              };
            }
            return comment;
          })
        );
      } else {
        // Add new top-level comment
        setComments(prevComments => [response.comment, ...prevComments]);
      }
    } catch (err) {
      setError("Failed to add comment");
      console.error("Error adding comment:", err);
      throw err;
    }
  };

  const updateCommentVote = (commentId: string, voteType: 'upvote' | 'downvote' | null, voteChange: number) => {
    setComments(prevComments => 
      prevComments.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            voteCount: comment.voteCount + voteChange,
            userVote: voteType
          };
        }
        // Handle nested replies
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map(reply => 
              reply.id === commentId 
                ? { ...reply, voteCount: reply.voteCount + voteChange, userVote: voteType }
                : reply
            )
          };
        }
        return comment;
      })
    );
  };

  const handleVote = async (commentId: string, voteType: 'upvote' | 'downvote') => {
    try {
      setIsVoting(true);
      // Find current comment state
      const currentComment = comments.find(c => c.id === commentId) || 
        comments.flatMap(c => c.replies || []).find(r => r.id === commentId);
      
      if (!currentComment) return;

      // Calculate vote change for optimistic update
      let voteChange = 1;
      if (currentComment.userVote === 'downvote' && voteType === 'upvote') {
        voteChange = 2; // From -1 to +1 = change of 2
      } else if (currentComment.userVote === 'upvote' && voteType === 'downvote') {
        voteChange = -2; // From +1 to -1 = change of -2
      } else if (currentComment.userVote === voteType) {
        voteChange = -1; // Removing existing vote
      }

      // Store current state for error recovery
      const previousComments = [...comments];

      try {
        // Optimistic update
        updateCommentVote(commentId, voteType, voteChange);

        const response = await voteComment(commentId, voteType);
        
        if (!response.success) {
          throw new Error(response.message || 'Failed to update vote');
        }

        // Update with actual server response
        setComments(prevComments => 
          prevComments.map(comment => {
            if (comment.id === commentId) {
              return {
                ...comment,
                voteCount: response.comment.voteCount,
                userVote: voteType
              };
            }
            // Handle nested replies
            if (comment.replies) {
              return {
                ...comment,
                replies: comment.replies.map(reply =>
                  reply.id === commentId
                    ? { ...reply, voteCount: response.comment.voteCount, userVote: voteType }
                    : reply
                )
              };
            }
            return comment;
          })
        );
      } catch (err) {
        console.error("Error voting on comment:", err);
        // Revert to previous state on error
        setComments(previousComments);
        throw err;
      }
    } finally {
      setIsVoting(false);
    }
  };

  const handleRemoveVote = async (commentId: string) => {
    try {
      setIsVoting(true);
      // Find current comment state
      const currentComment = comments.find(c => c.id === commentId) ||
        comments.flatMap(c => c.replies || []).find(r => r.id === commentId);
      
      if (!currentComment) return;

      // Calculate vote change for optimistic update
      const voteChange = currentComment.userVote === 'upvote' ? -1 : 1;

      // Store current state for error recovery
      const previousComments = [...comments];

      try {
        // Optimistic update
        updateCommentVote(commentId, null, voteChange);

        const response = await removeCommentVote(commentId);
        
        if (!response.success) {
          throw new Error(response.message || 'Failed to remove vote');
        }

        // Update with actual server response
        setComments(prevComments => 
          prevComments.map(comment => {
            if (comment.id === commentId) {
              return {
                ...comment,
                voteCount: response.comment.voteCount,
                userVote: null
              };
            }
            // Handle nested replies
            if (comment.replies) {
              return {
                ...comment,
                replies: comment.replies.map(reply =>
                  reply.id === commentId
                    ? { ...reply, voteCount: response.comment.voteCount, userVote: null }
                    : reply
                )
              };
            }
            return comment;
          })
        );
      } catch (err) {
        console.error("Error removing vote:", err);
        // Revert to previous state on error
        setComments(previousComments);
        throw err;
      }
    } finally {
      setIsVoting(false);
    }
  };

  return {
    comments,
    isLoading,
    error,
    isVoting,
    fetchComments,
    addComment,
    handleVote,
    handleRemoveVote
  };
}
