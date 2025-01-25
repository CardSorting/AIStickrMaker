import { Router } from "express";
import { db } from "@db";
import { users, follows, profiles, profileVotes } from "@db/schema";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";

const router = Router();

// Vote on a profile
router.post("/vote/:userId", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    const { voteType } = req.body;
    if (!voteType || !['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({ message: "Invalid vote type" });
    }

    const currentUserUUID = await getUserUUID(req.auth!.userId);
    const targetUserUUID = req.params.userId;

    // Get profile ID for target user
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, targetUserUUID),
      columns: { id: true }
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Remove any existing vote first
    await db.delete(profileVotes)
      .where(
        and(
          eq(profileVotes.voterId, currentUserUUID),
          eq(profileVotes.profileId, profile.id)
        )
      );

    // Insert new vote
    await db.insert(profileVotes)
      .values({
        voterId: currentUserUUID,
        profileId: profile.id,
        voteType: voteType,
      });

    // Get updated vote count
    const result = await db.select({
      upvotes: sql<number>`sum(case when vote_type = 'upvote' then 1 else 0 end)`,
      downvotes: sql<number>`sum(case when vote_type = 'downvote' then 1 else 0 end)`
    })
    .from(profileVotes)
    .where(eq(profileVotes.profileId, profile.id));

    const voteCount = (result[0].upvotes || 0) - (result[0].downvotes || 0);

    res.json({
      success: true,
      voteCount,
      userVote: voteType
    });
  } catch (error) {
    console.error("Vote error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Remove vote from a profile
router.delete("/vote/:userId", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    const currentUserUUID = await getUserUUID(req.auth!.userId);
    const targetUserUUID = req.params.userId;

    // Get profile ID for target user
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, targetUserUUID),
      columns: { id: true }
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    await db.delete(profileVotes)
      .where(
        and(
          eq(profileVotes.voterId, currentUserUUID),
          eq(profileVotes.profileId, profile.id)
        )
      );

    // Get updated vote count
    const result = await db.select({
      upvotes: sql<number>`sum(case when vote_type = 'upvote' then 1 else 0 end)`,
      downvotes: sql<number>`sum(case when vote_type = 'downvote' then 1 else 0 end)`
    })
    .from(profileVotes)
    .where(eq(profileVotes.profileId, profile.id));

    const voteCount = (result[0].upvotes || 0) - (result[0].downvotes || 0);

    res.json({
      success: true,
      voteCount,
      userVote: null
    });
  } catch (error) {
    console.error("Remove vote error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Follow user
router.post("/follow/:userId", ...requireAuth, async (req: AuthRequest, res) => {
  try {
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
router.delete("/follow/:userId", ...requireAuth, async (req: AuthRequest, res) => {
  try {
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

// Vote on a profile
router.post("/profiles/:profileId/vote", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    const { voteType } = req.body;
    if (!voteType || !['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({ message: "Invalid vote type" });
    }

    const currentUserUUID = await getUserUUID(req.auth!.userId);
    const profileId = req.params.profileId;

    // Verify profile exists
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.id, profileId),
      columns: { id: true }
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Remove any existing vote first
    await db.delete(profileVotes)
      .where(
        and(
          eq(profileVotes.voterId, currentUserUUID),
          eq(profileVotes.profileId, profileId)
        )
      );

    // Insert new vote
    await db.insert(profileVotes)
      .values({
        voterId: currentUserUUID,
        profileId: profileId,
        voteType: voteType,
      });

    // Get updated vote count
    const result = await db.select({
      upvotes: sql<number>`sum(case when vote_type = 'upvote' then 1 else 0 end)`,
      downvotes: sql<number>`sum(case when vote_type = 'downvote' then 1 else 0 end)`
    })
    .from(profileVotes)
    .where(eq(profileVotes.profileId, profileId));

    const voteCount = (result[0].upvotes || 0) - (result[0].downvotes || 0);

    res.json({
      success: true,
      voteCount,
      userVote: voteType
    });
  } catch (error) {
    console.error("Vote error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Remove vote from a profile
router.delete("/profiles/:profileId/vote", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    const currentUserUUID = await getUserUUID(req.auth!.userId);
    const profileId = req.params.profileId;

    await db.delete(profileVotes)
      .where(
        and(
          eq(profileVotes.voterId, currentUserUUID),
          eq(profileVotes.profileId, profileId)
        )
      );

    // Get updated vote count
    const result = await db.select({
      upvotes: sql<number>`sum(case when vote_type = 'upvote' then 1 else 0 end)`,
      downvotes: sql<number>`sum(case when vote_type = 'downvote' then 1 else 0 end)`
    })
    .from(profileVotes)
    .where(eq(profileVotes.profileId, profileId));

    const voteCount = (result[0].upvotes || 0) - (result[0].downvotes || 0);

    res.json({
      success: true,
      voteCount,
      userVote: null
    });
  } catch (error) {
    console.error("Remove vote error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
