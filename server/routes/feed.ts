import { Router } from "express";
import { db } from "@db";
import { stickers, likes } from "@db/schema";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import { Response } from "express";
import { desc } from "drizzle-orm";

const router = Router();

// Get recent stickers feed
router.get("/recent", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userUUID = await getUserUUID(req.auth!.userId);
    
    const recentStickers = await db.query.stickers.findMany({
      where: (stickers, { eq }) => eq(stickers.isPublished, true),
      orderBy: [desc(stickers.createdAt)],
      limit: 12,
      columns: {
        id: true,
        prompt: true,
        createdAt: true,
        status: true,
        jobId: true,
        isPublished: true,
      },
      with: {
        likes: {
          columns: {
            userId: true,
          }
        }
      }
    });

    // Map the results to include image URLs and like information
    const mappedStickers = recentStickers.map(sticker => ({
      ...sticker,
      url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
      previewUrl: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/preview` : undefined,
      thumbnailUrl: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/thumbnail` : undefined,
      likeCount: sticker.likes.length,
      isLiked: sticker.likes.some(like => like.userId === userUUID)
    }));

    res.json({ stickers: mappedStickers });
  } catch (error) {
    console.error("Error fetching recent stickers:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get user's sticker feed
router.get("/user/:userId", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const targetUserUUID = req.params.userId.startsWith('user_') 
      ? await getUserUUID(req.params.userId)
      : req.params.userId;
    
    const currentUserUUID = await getUserUUID(req.auth!.userId);
    
    const userStickers = await db.query.stickers.findMany({
      where: (stickers, { and, eq, or }) => 
        targetUserUUID === currentUserUUID
          ? eq(stickers.userId, targetUserUUID) // Show all stickers if viewing own profile
          : and(
              eq(stickers.userId, targetUserUUID),
              eq(stickers.isPublished, true)
            ), // Show only published stickers for other users
      orderBy: [desc(stickers.createdAt)],
      limit: 20,
      columns: {
        id: true,
        prompt: true,
        createdAt: true,
        status: true,
        jobId: true,
        isPublished: true,
      },
      with: {
        likes: {
          columns: {
            userId: true,
          }
        }
      }
    });

    // Map the results to include image URLs and like information
    const mappedStickers = userStickers.map(sticker => ({
      ...sticker,
      url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
      previewUrl: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/preview` : undefined,
      thumbnailUrl: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/thumbnail` : undefined,
      likeCount: sticker.likes.length,
      isLiked: sticker.likes.some(like => like.userId === currentUserUUID)
    }));

    res.json({ stickers: mappedStickers });
  } catch (error) {
    console.error("Error fetching user stickers:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
