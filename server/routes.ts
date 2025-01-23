import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers } from "@db/schema";
import { generateImage } from "./lib/openai";
import { desc } from "drizzle-orm";

export function registerRoutes(app: Express): Server {
  app.post("/api/stickers/generate", async (req, res) => {
    try {
      const { prompt } = req.body;

      if (!prompt) {
        return res.status(400).send("Prompt is required");
      }

      // Create a more specific and safe prompt for sticker generation
      const enhancedPrompt = `Create a cute and friendly cartoon sticker illustration of: ${prompt}. The style should be simple, cheerful, and suitable for all ages. Use clean lines, bright colors, and ensure it's appropriate for printing as a sticker with a clear background.`;

      try {
        // Generate image with DALL-E
        const dalleResult = await generateImage(enhancedPrompt);

        // Download the image from DALL-E
        const imageResponse = await fetch(dalleResult.url);
        if (!imageResponse.ok) {
          throw new Error('Failed to download generated image');
        }

        // Convert to binary data
        const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

        // Save to database with image data
        const result = await db.insert(stickers).values({
          prompt: prompt,
          imageData: imageBuffer as any, // Type assertion needed due to Drizzle's type system
          contentType: 'image/png',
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

  app.get("/api/stickers/recent", async (_req, res) => {
    try {
      const recentStickers = await db.query.stickers.findMany({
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

  // Add endpoint to serve images directly from the database
  app.get("/api/stickers/:id/image", async (req, res) => {
    try {
      const sticker = await db.query.stickers.findFirst({
        where: (stickers, { eq }) => eq(stickers.id, parseInt(req.params.id)),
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