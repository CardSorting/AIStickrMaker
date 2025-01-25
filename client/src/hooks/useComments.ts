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

  const handleVote = async (commentId: string, voteType: 'upvote' | 'downvote') => {
    try {
      setIsVoting(true);
      const response = await voteComment(commentId, voteType);
      
      // Update comment in state
      setComments(prevComments => 
        prevComments.map(comment => {
          if (comment.id === commentId) {
            return {
              ...comment,
              voteCount: response.comment.voteCount,
              userVote: voteType
            };
          }
          return comment;
        })
      );
    } catch (err) {
      console.error("Error voting on comment:", err);
      throw err;
    } finally {
      setIsVoting(false);
    }
  };

  const handleRemoveVote = async (commentId: string) => {
    try {
      setIsVoting(true);
      const response = await removeCommentVote(commentId);
      
      // Update comment in state
      setComments(prevComments => 
        prevComments.map(comment => {
          if (comment.id === commentId) {
            return {
              ...comment,
              voteCount: response.comment.voteCount,
              userVote: null
            };
          }
          return comment;
        })
      );
    } catch (err) {
      console.error("Error removing vote:", err);
      throw err;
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
