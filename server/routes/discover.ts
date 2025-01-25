import { Router } from "express";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { getUserUUID } from "../utils/auth";
import { DiscoveryService } from "../services/discovery/DiscoveryService";
import { ScoringStrategyFactory, StrategyType } from "../services/discovery/strategies/ScoringStrategyFactory";

const router = Router();

// Initialize the discovery service with the default strategy
const discoveryService = new DiscoveryService(
  ScoringStrategyFactory.getDefaultStrategy()
);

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
    const strategyType = req.query.strategy as StrategyType | undefined;

    if (!req.auth?.userId) {
      console.error("No auth userId found in request");
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUserUUID = await getUserUUID(req.auth.userId);
    console.log("Current user UUID:", currentUserUUID);

    // Create a new service instance with the requested strategy if specified
    const service = strategyType ? 
      new DiscoveryService(ScoringStrategyFactory.createStrategy(strategyType)) :
      discoveryService;

    const result = await service.getUsers(currentUserUUID, cursor, limit);
    res.json({
      ...result,
      availableStrategies: ScoringStrategyFactory.getAvailableStrategies()
    });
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

// Get available scoring strategies
router.get("/strategies", ...requireAuth, (req: AuthRequest, res) => {
  res.json({
    strategies: ScoringStrategyFactory.getAvailableStrategies(),
    default: "rotating-follower"
  });
});

export default router;
