import { Router } from "express";
import discoverRouter from "./discover";
import stickersRouter from "./stickers";
import profileRouter from "./profile";
import socialRouter from "./social";

const router = Router();

// Mount routes
router.use("/api/users/discover", discoverRouter);
router.use("/api/stickers", stickersRouter);
router.use("/api/profile", profileRouter);
router.use("/api/follow", socialRouter);

export default router;
