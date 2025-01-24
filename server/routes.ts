import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers, users } from "@db/schema";
import { generateImage, analyzeImage } from "./lib/openai";
import { desc, eq } from "drizzle-orm";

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

      // Generate sticker using the analyzed prompt
      const dalleResult = await generateImage(generatedPrompt);

      // Download the generated sticker
      const imageResponse = await fetch(dalleResult.url);
      if (!imageResponse.ok) {
        throw new Error('Failed to download generated image');
      }

      // Convert to binary data
      const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

      // Get user's UUID from their Clerk ID
      const userUUID = await getUserUUID(req.auth!.userId);

      // Save to database with user association
      const result = await db.insert(stickers).values({
        prompt: generatedPrompt,
        imageData: imageBuffer as any,
        contentType: 'image/png',
        userId: userUUID,
      }).returning({ id: stickers.id });

      // Return URL to access the stored image
      res.json({ url: `/api/stickers/${result[0].id}/image` });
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
        // Generate image with DALL-E
        const dalleResult = await generateImage(prompt);

        // Download the image from DALL-E
        const imageResponse = await fetch(dalleResult.url);
        if (!imageResponse.ok) {
          throw new Error('Failed to download generated image');
        }

        // Convert to binary data
        const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

        // Get user's UUID from their Clerk ID
        const userUUID = await getUserUUID(req.auth!.userId);

        // Save to database with image data and user association
        const result = await db.insert(stickers).values({
          prompt: prompt,
          imageData: imageBuffer as any,
          contentType: 'image/png',
          userId: userUUID,
        }).returning({ id: stickers.id });

        // Return URL to access the stored image
        res.json({ url: `/api/stickers/${result[0].id}/image` });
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
        }
      });

      // Map the results to include image URLs instead of binary data
      const mappedStickers = recentStickers.map(sticker => ({
        ...sticker,
        url: `/api/stickers/${sticker.id}/image`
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
        }
      });

      if (!sticker) {
        return res.status(404).send("Sticker not found");
      }

      res.setHeader('Content-Type', sticker.contentType);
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
