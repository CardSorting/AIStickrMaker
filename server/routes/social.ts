import { Router } from "express";
import { db } from "@db";
import { users, follows } from "@db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";

const router = Router();

// Follow user
router.post("/:userId", ...requireAuth, async (req: AuthRequest, res) => {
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
router.delete("/:userId", ...requireAuth, async (req: AuthRequest, res) => {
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

export default router;
