import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers } from "@db/schema";
import { generateImage } from "./lib/openai";

export function registerRoutes(app: Express): Server {
  app.post("/api/stickers/generate", async (req, res) => {
    try {
      const { prompt } = req.body;

      if (!prompt) {
        return res.status(400).send("Prompt is required");
      }

      // Enhance the prompt for sticker-specific generation
      const enhancedPrompt = `Create a cute sticker design of: ${prompt}. Make it suitable for printing as a sticker with a clean background and bold, appealing colors.`;

      const result = await generateImage(enhancedPrompt);

      // Save to database
      await db.insert(stickers).values({
        prompt: prompt,
        url: result.url,
      });

      res.json(result);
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