import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers, users } from "@db/schema";
import { generateImage, analyzeImage } from "./lib/openai";
import { desc, eq } from "drizzle-orm";
import { queueImageGeneration, getJobStatus } from "./services/queue/imageQueue";

// Helper function to get user's UUID from their Clerk ID
async function getUserUUID(clerkId: string): Promise<string> {
  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
    columns: {
      id: true
    }
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  return user.id;
}
import multer from "multer";
import { Buffer } from "buffer";
import { requireAuth, type AuthRequest } from "./middleware/auth";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

export function registerRoutes(app: Express): Server {
  app.post("/api/stickers/upload", ...requireAuth, upload.single('image'), async (req: AuthRequest, res) => {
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

      // Update the sticker with the job ID (convert to string)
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

  app.post("/api/stickers/generate", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const { prompt } = req.body;

      if (!prompt) {
        return res.status(400).send("Prompt is required");
      }

      try {
        // Get user's UUID from their Clerk ID
        const userUUID = await getUserUUID(req.auth!.userId);

        // Create a pending sticker record
        const result = await db.insert(stickers).values({
          prompt: prompt,
          userId: userUUID,
          status: 'pending',
        }).returning({ id: stickers.id });

        // Queue the image generation job
        const jobId = await queueImageGeneration(prompt, userUUID, result[0].id);

        // Update the sticker with the job ID (convert to string)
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

  app.get("/api/stickers/job/:jobId", ...requireAuth, async (req: AuthRequest, res) => {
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

  app.get("/api/stickers/recent", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      // Get user's UUID from their Clerk ID
      const userUUID = await getUserUUID(req.auth!.userId);
      
      const recentStickers = await db.query.stickers.findMany({
        where: (stickers, { eq }) => eq(stickers.userId, userUUID),
        orderBy: [desc(stickers.createdAt)],
        limit: 12,
        columns: {
          id: true,
          prompt: true,
          createdAt: true,
          status: true,
          jobId: true,
        }
      });

      // Map the results to include image URLs for completed stickers
      const mappedStickers = recentStickers.map(sticker => ({
        ...sticker,
        url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined
      }));

      res.json(mappedStickers);
    } catch (error) {
      console.error("Error fetching recent stickers:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.get("/api/stickers/:id/image", async (req, res) => {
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
      console.error("Error serving sticker image:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
