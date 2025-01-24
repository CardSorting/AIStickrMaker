import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers, users, profiles, follows, likes } from "@db/schema";
import { generateImage, analyzeImage } from "./lib/openai";
import { desc, eq, and, sql } from "drizzle-orm";
import { queueImageGeneration, getJobStatus } from "./services/queue/imageQueue";
import multer from "multer";
import { Buffer } from "buffer";
import { requireAuth, type AuthRequest } from "./middleware/auth";
import categorizationRoutes from "./routes/categorization";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Helper function to get user's UUID from their Clerk ID
async function getUserUUID(clerkId: string): Promise<string> {
  try {
    console.log(`Getting UUID for Clerk ID: ${clerkId}`);
    
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
      columns: {
        id: true,
        clerkId: true
      }
    });
    
    if (!user) {
      console.error(`No user found for Clerk ID: ${clerkId}`);
      throw new Error('User not found');
    }
    
    console.log(`Found user:`, user);
    return user.id;
  } catch (error) {
    console.error('Error in getUserUUID:', error);
    throw error;
  }
}

export function registerRoutes(app: Express): Server {
  // Register categorization routes
  app.use("/api", categorizationRoutes);

  guExecvS