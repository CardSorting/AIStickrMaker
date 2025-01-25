import { Router } from "express";
import { db } from "@db";
import { users, follows, stickers } from "@db/schema";
import { desc, eq, and, sql } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";

const router = Router();

interface User {
  id: string;
  username: string;
  createdAt: Date;
  profile?: {
    bio: string | null;
    avatarUrl: string | null;
  };
  stickers: Array<{
    id: string;
    prompt: string;
    status: string;
    createdAt: Date;
    likes: Array<{ userId: string }>;
  }>;
}

interface MappedUser {
  id: string;
  userId: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  isFollowing: boolean;
  stickers: Array<{
    id: string;
    prompt: string;
    status: string;
    createdAt: Date;
    url?: string;
    likeCount: number;
    isLiked: boolean;
  }>;
}

// Get users for discovery with pagination
router.get("/", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    console.log("Discover route hit - Auth:", {
      userId: req.auth?.userId,
      headers: req.headers,
      url: req.url
    });

    const cursor = req.query.cursor as string | undefined;
    const limit = 12;

    if (!req.auth?.userId) {
      console.error("No auth userId found in request");
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUserUUID = await getUserUUID(req.auth.userId);
    console.log("Current user UUID:", currentUserUUID);

    interface DiscoverResponse {
      users: MappedUser[];
      nextCursor?: string;
    }

    // Query users with their profiles and recent stickers
    const result: DiscoverResponse = await db.transaction(async (tx) => {
      const queryResults: User[] = await tx.query.users.findMany({
        limit: limit + 1, // Get one extra to determine if there's a next page
        orderBy: [desc(users.createdAt)],
        where: cursor 
          ? sql`${users.createdAt} < ${new Date(cursor)}` 
          : undefined,
        columns: {
          id: true,
          username: true,
          createdAt: true,
        },
        with: {
          profile: {
            columns: {
              bio: true,
              avatarUrl: true,
            }
          },
          stickers: {
            limit: 1, // Only get the latest sticker for preview
            orderBy: [desc(stickers.createdAt)],
            columns: {
              id: true,
              prompt: true,
              status: true,
              createdAt: true,
            },
            with: {
              likes: {
                columns: {
                  userId: true,
                }
              }
            }
          }
        }
      });

      // Check if we have a next page
      const hasNextPage: boolean = queryResults.length > limit;
      const userResults = hasNextPage ? queryResults.slice(0, -1) : queryResults;

      // Get following status for each user
      const followingStatus = await Promise.all(
        userResults.map((user: User) =>
          tx.query.follows.findFirst({
            where: and(
              eq(follows.followerId, currentUserUUID),
              eq(follows.followingId, user.id)
            )
          })
        )
      );

      // Map results to include following status and format stickers
      const mappedUsers: MappedUser[] = userResults.map((user: User, index: number) => ({
        id: user.id,
        userId: user.id,
        username: user.username,
        bio: user.profile?.bio || null,
        avatarUrl: user.profile?.avatarUrl || null,
        isFollowing: !!followingStatus[index],
        stickers: user.stickers.map(sticker => ({
          ...sticker,
          url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
          likeCount: sticker.likes.length,
          isLiked: sticker.likes.some(like => like.userId === currentUserUUID)
        }))
      }));

      return {
        users: mappedUsers,
        nextCursor: hasNextPage ? userResults[userResults.length - 1].createdAt.toISOString() : undefined
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Discover users error:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      auth: req.auth
    });
    res.status(500).json({ 
      message: error instanceof Error ? error.message : "An unknown error occurred",
      type: "discover_error"
    });
  }
});

export default router;
