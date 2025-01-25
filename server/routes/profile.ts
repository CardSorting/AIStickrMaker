import { Router } from "express";
import { db } from "@db";
import { profiles, users, follows, stickers } from "@db/schema";
import { desc, eq, and, sql } from "drizzle-orm";
import { requireAuth, optionalAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";

const router = Router();

// Update profile
router.post("/", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    const { bio, avatarUrl } = req.body;
    const userUUID = await getUserUUID(req.auth!.userId);

    // Upsert profile (create or update)
    await db.insert(profiles)
      .values({
        userId: userUUID,
        bio,
        avatarUrl,
      })
      .onConflictDoUpdate({
        target: profiles.userId,
        set: { bio, avatarUrl, updatedAt: new Date() }
      });

    res.json({ success: true });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get profile
router.get("/:userId", optionalAuth, async (req: AuthRequest, res) => {
  try {
    // Check if the userId is a Clerk ID (starts with "user_") or UUID
    const isClerkId = req.params.userId.startsWith('user_');
    
    // For non-Clerk IDs, verify it's a valid UUID that exists in the database
    let targetUserUUID: string;
    if (isClerkId) {
      targetUserUUID = await getUserUUID(req.params.userId);
    } else {
      // Check if user exists with this UUID
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.params.userId),
        columns: { id: true }
      });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      targetUserUUID = req.params.userId;
    }
    
    // Get current user UUID if authenticated
    const currentUserUUID = req.auth?.userId ? await getUserUUID(req.auth.userId) : undefined;

    // Get user profile with stats
    const userProfile = await db.transaction(async (tx) => {
      let profile = await tx.query.profiles.findFirst({
        where: eq(profiles.userId, targetUserUUID),
        with: {
          user: {
            columns: {
              username: true,
            }
          }
        }
      });

      // If no profile exists, create a default one
      if (!profile) {
        // Get the username for the profile
        const user = await tx.query.users.findFirst({
          where: eq(users.id, targetUserUUID),
          columns: {
            username: true
          }
        });
        
        if (!user) {
          throw new Error("User not found");
        }

        // Create default profile with random bio
        await tx.insert(profiles)
          .values({
            userId: targetUserUUID,
            bio: generateRandomBio(),
            avatarUrl: "",
          });

        // Re-fetch the profile
        profile = await tx.query.profiles.findFirst({
          where: eq(profiles.userId, targetUserUUID),
          with: {
            user: {
              columns: {
                username: true,
              }
            }
          }
        });

        if (!profile) {
          throw new Error("Failed to create profile");
        }
      }

      // Get follower/following counts
      const followerCount = await tx
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(follows)
        .where(eq(follows.followingId, targetUserUUID))
        .then(res => res[0].count);

      const followingCount = await tx
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(follows)
        .where(eq(follows.followerId, targetUserUUID))
        .then(res => res[0].count);

      // Check if current user follows this profile
      const isFollowing = currentUserUUID ? await tx
        .select()
        .from(follows)
        .where(
          and(
            eq(follows.followerId, currentUserUUID),
            eq(follows.followingId, targetUserUUID)
          )
        )
        .then(res => res.length > 0) : false;

      // Get recent stickers
      const recentStickers = await tx.query.stickers.findMany({
        where: eq(stickers.userId, targetUserUUID),
        orderBy: [desc(stickers.createdAt)],
        limit: 12,
        columns: {
          id: true,
          prompt: true,
          createdAt: true,
          status: true,
        },
        with: {
          likes: {
            columns: {
              userId: true,
            }
          }
        }
      });

      return {
        id: profile.id,
        userId: profile.userId,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        username: profile.user.username,
        followerCount,
        followingCount,
        isFollowing,
        stickers: recentStickers.map(sticker => ({
          ...sticker,
          url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
          likeCount: sticker.likes.length,
          isLiked: currentUserUUID ? sticker.likes.some(like => like.userId === currentUserUUID) : false
        }))
      };
    });

    res.json(userProfile);
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Helper function to generate random bio
function generateRandomBio(): string {
  const adjectives = ['Creative', 'Passionate', 'Artistic', 'Innovative', 'Enthusiastic'];
  const nouns = ['sticker maker', 'designer', 'creator', 'artist', 'enthusiast'];
  const activities = ['Making cool stickers', 'Designing unique art', 'Creating digital art', 'Exploring creativity', 'Crafting stickers'];
  
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const activity = activities[Math.floor(Math.random() * activities.length)];
  
  return `${adj} ${noun}. ${activity}`;
}

export default router;
