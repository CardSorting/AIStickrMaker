import { Router } from "express";
import { db } from "@db";
import { comments, profiles } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";
import { commentRateLimit } from "../middleware/rateLimit";
import { Request } from "express";

interface RateLimitRequest extends Request {
  clientIp?: string;
}

const router = Router();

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
        }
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
