import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { stickers, users, profiles, follows, likes } from "@db/schema";
import { generateImage, analyzeImage } from "./lib/openai";
import { desc, eq, and, sql } from "drizzle-orm";
import { queueImageGeneration, getJobStatus } from "./services/queue/imageQueue";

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
import multer from "multer";
import { Buffer } from "buffer";
import { requireAuth, optionalAuth, type AuthRequest } from "./middleware/auth";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

export function registerRoutes(app: Express): Server {
  app.post("/api/stickers/upload", ...requireAuth, upload.single('image'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).send("No image file uploaded");
      }

      // Convert image to base64 for OpenAI Vision API
      const base64Image = req.file.buffer.toString('base64');

      // Analyze image using OpenAI Vision
      const generatedPrompt = await analyzeImage(base64Image);

      // Get user's UUID from their Clerk ID
      const userUUID = await getUserUUID(req.auth!.userId);

      // Create a pending sticker record
      const result = await db.insert(stickers).values({
        prompt: generatedPrompt,
        userId: userUUID,
        status: 'pending',
      }).returning({ id: stickers.id });

      // Queue the image generation job
      const jobId = await queueImageGeneration(generatedPrompt, userUUID, result[0].id);

      // Update the sticker with the job ID (convert to string)
      await db.update(stickers)
        .set({ jobId: jobId.toString() })
        .where(eq(stickers.id, result[0].id));

      // Return the sticker ID and job ID
      res.json({ 
        id: result[0].id,
        jobId: jobId.toString(),
        status: 'pending'
      });
    } catch (error) {
      console.error("Image upload error:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.post("/api/stickers/generate", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const { prompt } = req.body;

      if (!prompt) {
        return res.status(400).send("Prompt is required");
      }

      try {
        // Get user's UUID from their Clerk ID
        const userUUID = await getUserUUID(req.auth!.userId);

        // Create a pending sticker record
        const result = await db.insert(stickers).values({
          prompt: prompt,
          userId: userUUID,
          status: 'pending',
        }).returning({ id: stickers.id });

        // Queue the image generation job
        const jobId = await queueImageGeneration(prompt, userUUID, result[0].id);

        // Update the sticker with the job ID (convert to string)
        await db.update(stickers)
          .set({ jobId: jobId.toString() })
          .where(eq(stickers.id, result[0].id));

        // Return the sticker ID and job ID
        res.json({ 
          id: result[0].id,
          jobId: jobId.toString(),
          status: 'pending'
        });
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

  app.get("/api/stickers/job/:jobId", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const { jobId } = req.params;
      
      // Get the job status
      const jobStatus = await getJobStatus(jobId);

      if (jobStatus === 'not_found') {
        return res.status(404).json({ message: 'Job not found' });
      }

      res.json(jobStatus);
    } catch (error) {
      console.error("Job status error:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.get("/api/stickers/recent", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      // Get user's UUID from their Clerk ID
      const userUUID = await getUserUUID(req.auth!.userId);
      
      const recentStickers = await db.query.stickers.findMany({
        orderBy: [desc(stickers.createdAt)],
        limit: 12,
        columns: {
          id: true,
          prompt: true,
          createdAt: true,
          status: true,
          jobId: true,
        },
        with: {
          likes: {
            columns: {
              userId: true,
            }
          }
        }
      });

      // Map the results to include image URLs and like information
      const mappedStickers = recentStickers.map(sticker => ({
        ...sticker,
        url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
        likeCount: sticker.likes.length,
        isLiked: sticker.likes.some(like => like.userId === userUUID)
      }));

      res.json({ stickers: mappedStickers });
    } catch (error) {
      console.error("Error fetching recent stickers:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.get("/api/stickers/:id/image", async (req, res) => {
    try {
      const sticker = await db.query.stickers.findFirst({
        where: (stickers, { eq }) => eq(stickers.id, req.params.id),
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

      res.setHeader('Content-Type', sticker.contentType!);
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      res.send(sticker.imageData);
    } catch (error) {
      console.error("Error serving sticker image:", error instanceof Error ? error.message : String(error));
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  // Social Profile Routes
  app.post("/api/profile", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const { bio, avatarUrl } = req.body;
      const userUUID = await getUserUUID(req.auth!.userId);

      // Upsert profile (create or update)
      await db.insert(profiles)
        .values({
          userId: userUUID,
          bio,
          avatarUrl,
        })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: { bio, avatarUrl, updatedAt: new Date() }
        });

      res.json({ success: true });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.get("/api/profile/:userId", optionalAuth, async (req: AuthRequest, res) => {
    try {
      // Check if the userId is a Clerk ID (starts with "user_") or UUID
      const isClerkId = req.params.userId.startsWith('user_');
      console.log(`Profile request for ${req.params.userId} (isClerkId: ${isClerkId})`);
      
      // For non-Clerk IDs, verify it's a valid UUID that exists in the database
      let targetUserUUID: string;
      if (isClerkId) {
        targetUserUUID = await getUserUUID(req.params.userId);
      } else {
        // Check if user exists with this UUID
        const user = await db.query.users.findFirst({
          where: eq(users.id, req.params.userId),
          columns: { id: true }
        });
        if (!user) {
          console.error(`No user found with UUID: ${req.params.userId}`);
          return res.status(404).json({ message: "User not found" });
        }
        targetUserUUID = req.params.userId;
      }
      console.log(`Target User UUID: ${targetUserUUID}`);
      
      // Get current user UUID if authenticated
      const currentUserUUID = req.auth?.userId ? await getUserUUID(req.auth.userId) : undefined;
      console.log(`Current User UUID: ${currentUserUUID || 'unauthenticated'}`);

      // Get user profile with stats
      const userProfile = await db.transaction(async (tx) => {
        let profile = await tx.query.profiles.findFirst({
          where: eq(profiles.userId, targetUserUUID),
          with: {
            user: {
              columns: {
                username: true,
              }
            }
          }
        });

        // If no profile exists, create a default one
        // Helper function to generate random bio
      const generateRandomBio = () => {
        const adjectives = ['Creative', 'Passionate', 'Artistic', 'Innovative', 'Enthusiastic'];
        const nouns = ['sticker maker', 'designer', 'creator', 'artist', 'enthusiast'];
        const activities = ['Making cool stickers', 'Designing unique art', 'Creating digital art', 'Exploring creativity', 'Crafting stickers'];
        
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const activity = activities[Math.floor(Math.random() * activities.length)];
        
        return `${adj} ${noun}. ${activity}`;
      };

      if (!profile) {
          console.log(`No profile found for user ${targetUserUUID}, creating default profile`);
          
          // Get the username for the profile
          const user = await tx.query.users.findFirst({
            where: eq(users.id, targetUserUUID),
            columns: {
              username: true
            }
          });
          
          if (!user) {
            throw new Error("User not found"); // This shouldn't happen due to earlier checks
          }

          // Create default profile with random bio
          await tx.insert(profiles)
            .values({
              userId: targetUserUUID,
              bio: generateRandomBio(), // Generate random bio instead of empty
              avatarUrl: "", // Default empty avatar URL
            });

          // Re-fetch the profile with all the relations to ensure consistent structure
          profile = await tx.query.profiles.findFirst({
            where: eq(profiles.userId, targetUserUUID),
            with: {
              user: {
                columns: {
                  username: true,
                }
              }
            }
          });

          if (!profile) {
            throw new Error("Failed to create profile");
          }
        }

        // Get follower/following counts
        const followerCount = await tx
          .select({ count: sql<number>`cast(count(*) as int)` })
          .from(follows)
          .where(eq(follows.followingId, targetUserUUID))
          .then(res => res[0].count);

        const followingCount = await tx
          .select({ count: sql<number>`cast(count(*) as int)` })
          .from(follows)
          .where(eq(follows.followerId, targetUserUUID))
          .then(res => res[0].count);

        // Check if current user follows this profile (if authenticated)
        const isFollowing = currentUserUUID ? await tx
          .select()
          .from(follows)
          .where(
            and(
              eq(follows.followerId, currentUserUUID),
              eq(follows.followingId, targetUserUUID)
            )
          )
          .then(res => res.length > 0) : false;

        // Get recent stickers
        const recentStickers = await tx.query.stickers.findMany({
          where: eq(stickers.userId, targetUserUUID),
          orderBy: [desc(stickers.createdAt)],
          limit: 12,
          columns: {
            id: true,
            prompt: true,
            createdAt: true,
            status: true,
          },
          with: {
            likes: {
              columns: {
                userId: true,
              }
            }
          }
        });

        return {
          id: profile.id,
          userId: profile.userId,
          bio: profile.bio,
          avatarUrl: profile.avatarUrl,
          username: profile.user.username,
          followerCount,
          followingCount,
          isFollowing,
          stickers: recentStickers.map(sticker => ({
            ...sticker,
            url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
            likeCount: sticker.likes.length,
            isLiked: currentUserUUID ? sticker.likes.some(like => like.userId === currentUserUUID) : false
          }))
        };
      });

      res.json(userProfile);
    } catch (error) {
      console.error("Profile fetch error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.post("/api/follow/:userId", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const isClerkId = req.params.userId.startsWith('user_');
      
      // For non-Clerk IDs, verify it's a valid UUID that exists in the database
      let targetUserUUID: string;
      if (isClerkId) {
        targetUserUUID = await getUserUUID(req.params.userId);
      } else {
        // Check if user exists with this UUID
        const user = await db.query.users.findFirst({
          where: eq(users.id, req.params.userId),
          columns: { id: true }
        });
        if (!user) {
          console.error(`No user found with UUID: ${req.params.userId}`);
          return res.status(404).json({ message: "User not found" });
        }
        targetUserUUID = req.params.userId;
      }
      const currentUserUUID = await getUserUUID(req.auth!.userId);

      if (targetUserUUID === currentUserUUID) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }

      await db.insert(follows)
        .values({
          followerId: currentUserUUID,
          followingId: targetUserUUID,
        })
        .onConflictDoNothing();

      res.json({ success: true });
    } catch (error) {
      console.error("Follow error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.delete("/api/follow/:userId", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const isClerkId = req.params.userId.startsWith('user_');
      
      // For non-Clerk IDs, verify it's a valid UUID that exists in the database
      let targetUserUUID: string;
      if (isClerkId) {
        targetUserUUID = await getUserUUID(req.params.userId);
      } else {
        // Check if user exists with this UUID
        const user = await db.query.users.findFirst({
          where: eq(users.id, req.params.userId),
          columns: { id: true }
        });
        if (!user) {
          console.error(`No user found with UUID: ${req.params.userId}`);
          return res.status(404).json({ message: "User not found" });
        }
        targetUserUUID = req.params.userId;
      }
      const currentUserUUID = await getUserUUID(req.auth!.userId);

      await db.delete(follows)
        .where(
          and(
            eq(follows.followerId, currentUserUUID),
            eq(follows.followingId, targetUserUUID)
          )
        );

      res.json({ success: true });
    } catch (error) {
      console.error("Unfollow error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.post("/api/stickers/:id/like", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const stickerId = req.params.id;
      const userUUID = await getUserUUID(req.auth!.userId);

      await db.insert(likes)
        .values({
          userId: userUUID,
          stickerId: stickerId,
        })
        .onConflictDoNothing();

      res.json({ success: true });
    } catch (error) {
      console.error("Like error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  app.delete("/api/stickers/:id/like", ...requireAuth, async (req: AuthRequest, res) => {
    try {
      const stickerId = req.params.id;
      const userUUID = await getUserUUID(req.auth!.userId);

      await db.delete(likes)
        .where(
          and(
            eq(likes.userId, userUUID),
            eq(likes.stickerId, stickerId)
          )
        );

      res.json({ success: true });
    } catch (error) {
      console.error("Unlike error:", error);
      res.status(500).send(error instanceof Error ? error.message : "An unknown error occurred");
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
