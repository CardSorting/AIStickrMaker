import { Router } from "express";
import multer from "multer";
import { db } from "@db";
import { stickers } from "@db/schema";
import { analyzeImage } from "../lib/openai";
import { queueImageGeneration, getJobStatus } from "../services/queue/imageQueue";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import { Response } from "express";
import { eq } from "drizzle-orm";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const router = Router();

// Upload image and generate sticker
router.post("/upload", ...requireAuth, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).send("No image file uploaded");
    }

    // Convert image to base64 for OpenAI Vision API
    const base64Image = req.file.buffer.toString('base64');

    // Analyze image using OpenAI Vision
    const generatedPrompt = await analyzeImage(base64Image);

    // Get user's UUID from their Clerk ID
    const userUUID = await getUserUUID(req.auth!.userId);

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

    // Return the sticker ID and job ID
    res.json({ 
      id: result[0].id,
      jobId: jobId.toString(),
      status: 'pending'
    });
  } catch (error) {
    console.error("Image upload error:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Generate sticker from prompt
router.post("/generate", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).send("Prompt is required");
    }

    try {
      const userUUID = await getUserUUID(req.auth!.userId);

      // Create a pending sticker record
      const result = await db.insert(stickers).values({
        prompt: prompt,
        userId: userUUID,
        status: 'pending',
      }).returning({ id: stickers.id });

      // Queue the image generation job
      const jobId = await queueImageGeneration(prompt, userUUID, result[0].id);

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
      if (error instanceof Error && error.message.includes("safety system")) {
        return res.status(400).json({
          message: "Your prompt was rejected for safety reasons. Please try a different, more appropriate prompt."
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Sticker generation error:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get job status
router.get("/job/:jobId", ...requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    
    // Get the job status
    const jobStatus = await getJobStatus(jobId);

    if (jobStatus === 'not_found') {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(jobStatus);
  } catch (error) {
    console.error("Job status error:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
