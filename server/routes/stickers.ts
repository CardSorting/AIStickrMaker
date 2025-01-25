import { Router, Response, Request } from "express";
import { db } from "@db";
import { stickers, likes } from "@db/schema";
import { desc, eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import multer from "multer";
import { generateImage, analyzeImage } from "../lib/openai";
import { queueImageGeneration, getJobStatus } from "../services/queue/imageQueue";

const router = Router();

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload and analyze image
router.post("/upload", [...requireAuth, upload.single('image')], async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).send("No image file uploaded");
    }

    // Convert image to base64 for OpenAI Vision API
    const base64Image = req.file.buffer.toString('base64');

    // Analyze image using OpenAI Vision
    const generatedPrompt = await analyzeImage(base64Image);

    // After requireAuth middleware, we know req.auth is defined
    const { userId } = req.auth!;
    console.log('Generating sticker from uploaded image for user:', userId);
    // Get user's UUID from their Clerk ID
    const userUUID = await getUserUUID(userId);

    // Create a pending sticker record
    const result = await db.insert(stickers).values({
      prompt: generatedPrompt,
      userId: userUUID,
      status: 'pending',
    }).returning({ id: stickers.id });

    // Queue the image generation job
    const jobId = await queueImageGeneration(generatedPrompt, userUUID, result[0].id);

    // Update the sticker with the job ID
    await db.update(stickers)
      .set({ jobId: jobId.toString() })
      .where(eq(stickers.id, result[0].id));

    res.json({ 
      id: result[0].id,
      jobId: jobId.toString(),
      status: 'pending'
    });
  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Generate sticker from prompt
router.post("/generate", [...requireAuth], async (req: AuthRequest, res: Response) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).send("Prompt is required");
    }

    try {
      // After requireAuth middleware, we know req.auth is defined
      const { userId } = req.auth!;
      console.log('Generating sticker from prompt for user:', userId);
      const userUUID = await getUserUUID(userId);

      const result = await db.insert(stickers).values({
        prompt: prompt,
        userId: userUUID,
        status: 'pending',
      }).returning({ id: stickers.id });

      const jobId = await queueImageGeneration(prompt, userUUID, result[0].id);

      await db.update(stickers)
        .set({ jobId: jobId.toString() })
        .where(eq(stickers.id, result[0].id));

      res.json({ 
        id: result[0].id,
        jobId: jobId.toString(),
        status: 'pending'
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("safety system")) {
        return res.status(400).json({
          message: "Your prompt was rejected for safety reasons. Please try a different, more appropriate prompt."
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Sticker generation error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get job status
router.get("/job/:jobId", async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    
    const jobStatus = await getJobStatus(jobId);

    if (jobStatus === 'not_found') {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(jobStatus);
  } catch (error) {
    console.error("Job status error:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get user's stickers
router.get("/user/:userId", [...requireAuth], async (req: AuthRequest, res: Response) => {
  try {
    // Get target user's UUID
    const targetUserUUID = req.params.userId.startsWith('user_') 
      ? await getUserUUID(req.params.userId)
      : req.params.userId;

    // Get current user's UUID for like status
    const currentUserUUID = await getUserUUID(req.auth!.userId);
    
    const userStickers = await db.query.stickers.findMany({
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

    const mappedStickers = userStickers.map(sticker => ({
      ...sticker,
      url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
      likeCount: sticker.likes.length,
      isLiked: sticker.likes.some(like => like.userId === currentUserUUID)
    }));

    res.json({ stickers: mappedStickers });
  } catch (error) {
    console.error("Error fetching user stickers:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get recent stickers
router.get("/recent", [...requireAuth], async (req: AuthRequest, res: Response) => {
  try {
    // After requireAuth middleware, we know req.auth is defined
    const { userId } = req.auth!;
    console.log('Fetching recent stickers for user:', userId);
    const userUUID = await getUserUUID(userId);
    
    const recentStickers = await db.query.stickers.findMany({
      orderBy: [desc(stickers.createdAt)],
      limit: 12,
      columns: {
        id: true,
        prompt: true,
        createdAt: true,
        status: true,
        jobId: true,
      },
      with: {
        likes: {
          columns: {
            userId: true,
          }
        }
      }
    });

    const mappedStickers = recentStickers.map(sticker => ({
      ...sticker,
      url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
      likeCount: sticker.likes.length,
      isLiked: sticker.likes.some(like => like.userId === userUUID)
    }));

    res.json({ stickers: mappedStickers });
  } catch (error) {
    console.error("Error fetching recent stickers:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get sticker image
router.get("/:id/image", async (req: Request<{ id: string }>, res: Response) => {
  try {
    const sticker = await db.query.stickers.findFirst({
      where: (stickers, { eq }) => eq(stickers.id, req.params.id),
      columns: {
        imageData: true,
        contentType: true,
        status: true,
      }
    });

    if (!sticker) {
      return res.status(404).send("Sticker not found");
    }

    if (sticker.status !== 'completed' || !sticker.imageData) {
      return res.status(404).send("Image not ready");
    }

    res.setHeader('Content-Type', sticker.contentType!);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(sticker.imageData);
  } catch (error) {
    console.error("Error serving sticker image:", error);
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Like sticker
router.post("/:id/like", [...requireAuth], async (req: AuthRequest, res: Response) => {
  try {
    const stickerId = req.params.id;
    // After requireAuth middleware, we know req.auth is defined
    const { userId } = req.auth!;
    console.log('Liking sticker:', stickerId, 'for user:', userId);
    const userUUID = await getUserUUID(userId);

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
router.delete("/:id/like", [...requireAuth], async (req: AuthRequest, res: Response) => {
  try {
    const stickerId = req.params.id;
    // After requireAuth middleware, we know req.auth is defined
    const { userId } = req.auth!;
    console.log('Unliking sticker:', stickerId, 'for user:', userId);
    const userUUID = await getUserUUID(userId);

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
