import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers } from "@db/schema";
import { generateImage } from "./lib/openai";
import { uploadImageToB2 } from "./lib/storage";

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

        // Upload to B2 and get permanent URL
        const permanentUrl = await uploadImageToB2(dalleResult.url);

        // Save to database with permanent URL
        await db.insert(stickers).values({
          prompt: prompt,
          url: permanentUrl,
        });

        res.json({ url: permanentUrl });
      } catch (error) {
        if (error instanceof Error && error.message.includes("safety system")) {
          return res.status(400).json({
            message: "Your prompt was rejected for safety reasons. Please try a different, more appropriate prompt."
          });
        }
        throw error; // Re-throw other errors to be caught by outer catch
      }
    } catch (error) {
      console.error("Sticker generation error:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.get("/api/stickers/recent", async (_req, res) => {
    try {
      const recentStickers = await db.query.stickers.findMany({
        orderBy: (stickers, { desc }) => [desc(stickers.createdAt)],
        limit: 12,
      });

      res.json(recentStickers);
    } catch (error) {
      console.error("Error fetching recent stickers:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}