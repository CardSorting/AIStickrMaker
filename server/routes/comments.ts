import { Router } from "express";
import { db } from "@db";
import { comments, profiles, commentVotes } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";
import { commentRateLimit, rateLimit } from "../middleware/rateLimit";
import { Request } from "express";

// Create vote rate limiter - 10 votes per minute
const voteRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: "Too many vote attempts, please try again later"
});

import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";

interface RateLimitRequest extends Request {
  clientIp?: string;
}

const router = Router();

// Vote on a comment
router.post("/:commentId/vote", ...requireAuth, voteRateLimit, async (req: AuthRequest, res) => {
  try {
    const { voteType } = req.body;
    const commentId = req.params.commentId;
    
    if (!req.auth?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (voteType !== 'upvote' && voteType !== 'downvote') {
      return res.status(400).json({ message: "Invalid vote type" });
    }

    const voterId = await getUserUUID(req.auth.userId);

    // Check if comment exists
    const comment = await db.query.comments.findFirst({
      where: eq(comments.id, commentId)
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user has already voted
    const existingVote = await db.query.commentVotes.findFirst({
      where: and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.voterId, voterId)
      )
    });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote if same type
        await db.delete(commentVotes)
          .where(eq(commentVotes.id, existingVote.id));
      } else {
        // Update vote if different type
        await db.update(commentVotes)
          .set({ voteType, updatedAt: new Date() })
          .where(eq(commentVotes.id, existingVote.id));
      }
    } else {
      // Create new vote
      await db.insert(commentVotes)
        .values({
          commentId,
          voterId,
          voteType
        });
    }

    // Get updated comment with vote count
    const updatedComment = await db.query.comments.findFirst({
      where: eq(comments.id, commentId),
      columns: {
        id: true,
        voteCount: true
      }
    });

    res.json({
      success: true,
      comment: updatedComment
    });
  } catch (error) {
    console.error("Vote comment error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Remove vote from a comment
router.delete("/:commentId/vote", ...requireAuth, voteRateLimit, async (req: AuthRequest, res) => {
  try {
    const commentId = req.params.commentId;
    
    if (!req.auth?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const voterId = await getUserUUID(req.auth.userId);

    // Check if vote exists
    const vote = await db.query.commentVotes.findFirst({
      where: and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.voterId, voterId)
      )
    });

    if (!vote) {
      return res.status(404).json({ message: "Vote not found" });
    }

    // Delete vote
    await db.delete(commentVotes)
      .where(eq(commentVotes.id, vote.id));

    // Get updated comment with vote count
    const updatedComment = await db.query.comments.findFirst({
      where: eq(comments.id, commentId),
      columns: {
        id: true,
        voteCount: true
      }
    });

    res.json({
      success: true,
      comment: updatedComment
    });
  } catch (error) {
    console.error("Remove vote error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get comments for a profile
router.get("/profiles/:profileId/comments", async (req, res) => {
  try {
    const allComments = await db.query.comments.findMany({
      where: eq(comments.profileId, req.params.profileId),
      with: {
        author: {
          with: {
            profile: true
          }
        },
        votes: true
      },
      orderBy: [desc(comments.createdAt)]
    });

    interface CommentWithReplies {
      id: string;
      profileId: string;
      authorId: string | null;
      content: string;
      parentId: string | null;
      createdAt: Date;
      updatedAt: Date;
      author?: {
        username: string;
        profile: {
          displayName: string | null;
          avatarUrl: string | null;
        } | null;
      };
      replies: CommentWithReplies[];
    }

    // Organize comments into a tree structure
    const commentMap = new Map<string, CommentWithReplies>();
    const topLevelComments: CommentWithReplies[] = [];

    // First pass: Create map of all comments
    allComments.forEach(comment => {
      commentMap.set(comment.id, {
        ...comment,
        replies: []
      } as CommentWithReplies);
    });

    // Second pass: Organize into tree structure
    allComments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id);
      if (commentWithReplies) {
        if (comment.parentId) {
          const parent = commentMap.get(comment.parentId);
          if (parent) {
            parent.replies.push(commentWithReplies);
          }
        } else {
          topLevelComments.push(commentWithReplies);
        }
      }
    });

    res.json({
      success: true,
      comments: topLevelComments.map(comment => {
        const { author, ...rest } = comment;
        return {
          ...rest,
          author: author ? {
            username: author.username,
            displayName: author.profile?.displayName,
            avatarUrl: author.profile?.avatarUrl
          } : null,
          replies: comment.replies.map(reply => {
            const { author: replyAuthor, ...replyRest } = reply;
            return {
              ...replyRest,
              author: replyAuthor ? {
                username: replyAuthor.username,
                displayName: replyAuthor.profile?.displayName,
                avatarUrl: replyAuthor.profile?.avatarUrl
              } : null
            };
          })
        };
      })
    });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Create a comment
router.post("/profiles/:profileId/comments", commentRateLimit, async (req: RateLimitRequest, res) => {
  try {
    const { content, parentId } = req.body;
    const profileId = req.params.profileId;

    // Verify profile exists
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.id, profileId),
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // If parentId is provided, verify it exists and belongs to the same profile
    if (parentId) {
      const parentComment = await db.query.comments.findFirst({
        where: and(
          eq(comments.id, parentId),
          eq(comments.profileId, profileId)
        )
      });
      if (!parentComment) {
        return res.status(404).json({ message: "Parent comment not found" });
      }
    }

    // Insert comment
    const [newComment] = await db.insert(comments)
      .values({
        profileId,
        content,
        parentId: parentId || null,
        ipAddress: req.clientIp
      })
      .returning();

    res.json({
      success: true,
      comment: {
        ...newComment,
        author: null // Anonymous comment
      }
    });
  } catch (error) {
    console.error("Create comment error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
