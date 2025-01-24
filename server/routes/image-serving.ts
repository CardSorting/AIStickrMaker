import { Router } from "express";
import { db } from "@db";
import { stickers } from "@db/schema";
import { eq } from "drizzle-orm";
import { Response, Request } from "express";

const router = Router();

// Get sticker image
router.get("/stickers/:id/image", async (req: Request, res: Response) => {
  try {
    const sticker = await db.query.stickers.findFirst({
      where: eq(stickers.id, req.params.id),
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

    // Set cache headers for better performance
    res.setHeader('Content-Type', sticker.contentType!);
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
    res.send(sticker.imageData);
  } catch (error) {
    console.error("Error serving sticker image:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get sticker thumbnail (future enhancement)
router.get("/stickers/:id/thumbnail", async (req: Request, res: Response) => {
  try {
    const sticker = await db.query.stickers.findFirst({
      where: eq(stickers.id, req.params.id),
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

    // TODO: Implement thumbnail generation and caching
    // For now, serve the full image
    res.setHeader('Content-Type', sticker.contentType!);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(sticker.imageData);
  } catch (error) {
    console.error("Error serving sticker thumbnail:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

// Get sticker preview (lower quality for feed)
router.get("/stickers/:id/preview", async (req: Request, res: Response) => {
  try {
    const sticker = await db.query.stickers.findFirst({
      where: eq(stickers.id, req.params.id),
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

    // TODO: Implement preview image generation and caching
    // For now, serve the full image
    res.setHeader('Content-Type', sticker.contentType!);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(sticker.imageData);
  } catch (error) {
    console.error("Error serving sticker preview:", error instanceof Error ? error.message : String(error));
    res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
  }
});

export default router;
