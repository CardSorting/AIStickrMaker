import { Router } from "express";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import { DiscoveryService } from "../services/discovery/DiscoveryService";

const router = Router();

// Initialize the discovery service
const discoveryService = new DiscoveryService(12); // Default limit of 12 users

// Get users for discovery with pagination
router.get("/", ...requireAuth, async (req: AuthRequest, res) => {
  try {
    console.log("Discover route hit - Auth:", {
      userId: req.auth?.userId,
      headers: req.headers,
      url: req.url
    });

    const cursor = req.query.cursor as string | undefined;
    const limit = 12;

    if (!req.auth?.userId) {
      console.error("No auth userId found in request");
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUserUUID = await getUserUUID(req.auth.userId);
    console.log("Current user UUID:", currentUserUUID);

    const result = await discoveryService.getUsers(currentUserUUID, cursor, limit);
    res.json(result);
  } catch (error) {
    console.error("Discover users error:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      auth: req.auth
    });
    res.status(500).json({ 
      message: error instanceof Error ? error.message : "An unknown error occurred",
      type: "discover_error"
    });
  }
});

export default router;
