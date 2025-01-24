import { Router } from "express";
import { ImageService } from "../services/image/ImageService";
import { validateImageRequest, imageRateLimit } from "../middleware/image-validation";
import { sendImage, handleError, HttpError } from "../utils/http";
import { imageMonitoring, healthCheck } from "../utils/monitoring";
import { requireAdminAuth } from "../middleware/admin-auth";
import compression from "compression";
import cors from "cors";

const router = Router();
const imageService = ImageService.getInstance();

// Enable CORS with specific options for image routes
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  methods: ['GET'],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 200
};

// Apply middleware
router.use(cors(corsOptions));
router.use(compression()); // Compress responses
router.use(imageRateLimit);

// Health check endpoint
router.get("/health", healthCheck);

// Get sticker image
router.get("/stickers/:id/image", 
  validateImageRequest,
  imageMonitoring.middleware('image'),
  async (req, res) => {
    try {
      const image = await imageService.getImage(req.params.id);
      
      if (!image) {
        throw new HttpError(404, "Sticker not found or image not ready");
      }

      sendImage(res, image);
    } catch (error) {
      handleError(res, error);
    }
  }
);

// Get sticker thumbnail
router.get("/stickers/:id/thumbnail",
  validateImageRequest,
  imageMonitoring.middleware('thumbnail'),
  async (req, res) => {
    try {
      const thumbnail = await imageService.getThumbnail(req.params.id);
      
      if (!thumbnail) {
        throw new HttpError(404, "Sticker not found or thumbnail not ready");
      }

      sendImage(res, thumbnail);
    } catch (error) {
      handleError(res, error);
    }
  }
);

// Get sticker preview
router.get("/stickers/:id/preview",
  validateImageRequest,
  imageMonitoring.middleware('preview'),
  async (req, res) => {
    try {
      const preview = await imageService.getPreview(req.params.id);
      
      if (!preview) {
        throw new HttpError(404, "Sticker not found or preview not ready");
      }

      sendImage(res, preview);
    } catch (error) {
      handleError(res, error);
    }
  }
);

// Reset metrics endpoint (protected)
router.post("/metrics/reset",
  requireAdminAuth,
  (req, res) => {
    imageMonitoring.resetMetrics();
    res.json({ 
      message: "Metrics reset successfully",
      timestamp: new Date().toISOString()
    });
  }
);

// Get current metrics (protected)
router.get("/metrics",
  requireAdminAuth,
  (req, res) => {
    res.json({
      metrics: imageMonitoring.getMetrics(),
      timestamp: new Date().toISOString()
    });
  }
);

export default router;
