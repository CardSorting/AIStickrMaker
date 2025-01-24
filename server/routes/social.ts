import { Router } from "express";
import { db } from "@db";
import { profiles, follows, likes, users } from "@db/schema";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import { Response } from "express";
import { eq, and, desc, sql } from "drizzle-orm";
import { stickers } from "@db/schema";

const router = Router();

// Toggle sticker publish status
router.post("/stickers/:id/publish", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const stickerId = req.params.id;
    const userUUID = await getUserUUID(req.auth!.userId);

    // Get the sticker and verify ownership
    const sticker = await db.query.stickers.findFirst({
      where: eq(stickers.id, stickerId),
      columns: {
        userId: true,
        isPublished: true,
        status: true
      }
    });

    if (!sticker) {
      return res.status(404).json({ message: "Sticker not found" });
    }

    if (sticker.userId !== userUUID) {
      return res.status(403).json({ message: "Not authorized to modify this sticker" });
    }

    if (sticker.status !== 'completed') {
      return res.status(400).json({ message: "Cannot publish an incomplete sticker" });
    }

    // Toggle the publish status
    await db
      .update(stickers)
      .set({ 
        isPublished: !sticker.isPublished,
        updatedAt: new Date()
      })
      .where(eq(stickers.id, stickerId));

    res.json({ 
      success: true,
      isPublished: !sticker.isPublished
    });
  } catch (error) {
    console.error("Publish toggle error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});


// Update or create profile
router.post("/profile", ...requireAuth, async (req: AuthRequest, res: Response) => {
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

// Get user profile with stats
router.get("/profile/:userId", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    // Check if the userId is a Clerk ID (starts with "user_") or UUID
    const isClerkId = req.params.userId.startsWith('user_');
    console.log(`Profile request for ${req.params.userId} (isClerkId: ${isClerkId})`);
    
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
        console.error(`No user found with UUID: ${req.params.userId}`);
        return res.status(404).json({ message: "User not found" });
      }
      targetUserUUID = req.params.userId;
    }
    
    const currentUserUUID = await getUserUUID(req.auth!.userId);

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
        const user = await tx.query.users.findFirst({
          where: eq(users.id, targetUserUUID),
          columns: {
            username: true
          }
        });
        
        if (!user) {
          throw new Error("User not found");
        }

        // Create default profile
        await tx.insert(profiles)
          .values({
            userId: targetUserUUID,
            bio: `${user.username}'s creative space`,
            avatarUrl: "",
          });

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
      const isFollowing = await tx
        .select()
        .from(follows)
        .where(
          and(
            eq(follows.followerId, currentUserUUID),
            eq(follows.followingId, targetUserUUID)
          )
        )
        .then(res => res.length > 0);

      return {
        id: profile.id,
        userId: profile.userId,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        username: profile.user.username,
        followerCount,
        followingCount,
        isFollowing,
      };
    });

    res.json(userProfile);
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Follow user
router.post("/follow/:userId", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const isClerkId = req.params.userId.startsWith('user_');
    
    let targetUserUUID: string;
    if (isClerkId) {
      targetUserUUID = await getUserUUID(req.params.userId);
    } else {
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.params.userId),
        columns: { id: true }
      });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      targetUserUUID = req.params.userId;
    }
    const currentUserUUID = await getUserUUID(req.auth!.userId);

    if (targetUserUUID === currentUserUUID) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    await db.insert(follows)
      .values({
        followerId: currentUserUUID,
        followingId: targetUserUUID,
      })
      .onConflictDoNothing();

    res.json({ success: true });
  } catch (error) {
    console.error("Follow error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Unfollow user
router.delete("/follow/:userId", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const isClerkId = req.params.userId.startsWith('user_');
    
    let targetUserUUID: string;
    if (isClerkId) {
      targetUserUUID = await getUserUUID(req.params.userId);
    } else {
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.params.userId),
        columns: { id: true }
      });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      targetUserUUID = req.params.userId;
    }
    const currentUserUUID = await getUserUUID(req.auth!.userId);

    await db.delete(follows)
      .where(
        and(
          eq(follows.followerId, currentUserUUID),
          eq(follows.followingId, targetUserUUID)
        )
      );

    res.json({ success: true });
  } catch (error) {
    console.error("Unfollow error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Like sticker
router.post("/stickers/:id/like", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const stickerId = req.params.id;
    const userUUID = await getUserUUID(req.auth!.userId);

    await db.insert(likes)
      .values({
        userId: userUUID,
        stickerId: stickerId,
      })
      .onConflictDoNothing();

    res.json({ success: true });
  } catch (error) {
    console.error("Like error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Unlike sticker
router.delete("/stickers/:id/like", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const stickerId = req.params.id;
    const userUUID = await getUserUUID(req.auth!.userId);

    await db.delete(likes)
      .where(
        and(
          eq(likes.userId, userUUID),
          eq(likes.stickerId, stickerId)
        )
      );

    res.json({ success: true });
  } catch (error) {
    console.error("Unlike error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
