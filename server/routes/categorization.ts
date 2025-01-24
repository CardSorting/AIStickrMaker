import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../middleware/auth";
import { Response } from "express";
import { FeedFilters } from "../types/categorization";
import {
  categoryService,
  tagService,
  stickerCurationService,
} from "../services/categorization/ServiceFactory";

const router = Router();

// Get all categories
router.get("/categories", ...requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch categories" });
  }
});

// Get trending tags
router.get("/tags/trending", ...requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const tags = await tagService.getTrendingTags();
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch trending tags" });
  }
});

// Search tags
router.get("/tags/search", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const query = req.query.query as string;
  if (!query) {
    return res.status(400).json({ error: "Search query is required" });
  }

  try {
    const tags = await tagService.searchTags(query);
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to search tags" });
  }
});

// Add categories to sticker
router.post("/stickers/:id/categories", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const { id: stickerId } = req.params;
  const { categoryIds } = req.body;
  const { userId } = req.auth!;

  if (!Array.isArray(categoryIds)) {
    return res.status(400).json({ error: "categoryIds must be an array" });
  }

  try {
    await stickerCurationService.updateCategories(stickerId, userId, { categoryIds });
    res.json({ success: true });
  } catch (error) {
    const status = error instanceof Error && error.message.includes("Unauthorized") ? 403 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : "Failed to update categories" });
  }
});

// Add tags to sticker
router.post("/stickers/:id/tags", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const { id: stickerId } = req.params;
  const { tagNames } = req.body;
  const { userId } = req.auth!;

  if (!Array.isArray(tagNames)) {
    return res.status(400).json({ error: "tagNames must be an array" });
  }

  try {
    await stickerCurationService.updateTags(stickerId, userId, { tagNames });
    res.json({ success: true });
  } catch (error) {
    const status = error instanceof Error && error.message.includes("Unauthorized") ? 403 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : "Failed to update tags" });
  }
});

// Toggle sticker publish status
router.post("/stickers/:id/publish", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const { id: stickerId } = req.params;
  const { userId } = req.auth!;

  try {
    const isPublished = await stickerCurationService.togglePublishStatus(stickerId, userId);
    res.json({ success: true, isPublished });
  } catch (error) {
    const status = error instanceof Error && error.message.includes("Unauthorized") ? 403 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : "Failed to toggle publish status" });
  }
});

// Get curated sticker details
router.get("/stickers/:id/curated", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const sticker = await stickerCurationService.getCuratedSticker(id);
    res.json(sticker);
  } catch (error) {
    const status = error instanceof Error && error.message.includes("not found") ? 404 : 500;
    res.status(status).json({ error: error instanceof Error ? error.message : "Failed to fetch sticker" });
  }
});

// Get filtered feed
router.get("/stickers/feed", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const filters: FeedFilters = {
    categories: req.query.categories ? (req.query.categories as string).split(",") : undefined,
    tags: req.query.tags ? (req.query.tags as string).split(",") : undefined,
    publishedOnly: req.query.publishedOnly === "true",
  };

  try {
    const stickers = await stickerCurationService.getFeed(filters);
    res.json(stickers);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch feed" });
  }
});

// Get user's feed
router.get("/stickers/user/:userId/feed", ...requireAuth, async (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const filters: FeedFilters = {
    categories: req.query.categories ? (req.query.categories as string).split(",") : undefined,
    tags: req.query.tags ? (req.query.tags as string).split(",") : undefined,
    publishedOnly: req.query.publishedOnly === "true",
  };

  try {
    const stickers = await stickerCurationService.getFeedByUser(userId, filters);
    res.json(stickers);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch user feed" });
  }
});

export default router;
