import { pgTable, text, timestamp, customType, uuid, boolean, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";

// Define a custom BYTEA type since Drizzle doesn't have a built-in one
const bytea = customType<{ data: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

// Users table to store Clerk user data
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull(),
  username: text("username").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Stickers table with user relationship
export const stickers = pgTable("stickers", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  prompt: text("prompt").notNull(),
  imageData: bytea("image_data"),  // Make nullable since we'll store data after job completes
  contentType: text("content_type"),  // Make nullable
  jobId: text("job_id"),  // Add jobId field
  status: text("status").default('pending').notNull(),  // Add status field
  error: text("error"),  // Add error field for failed jobs
  progress: integer("progress"),  // Add progress field as integer
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),  // Add completion timestamp
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Define relationships
// Profiles table to store user social info
export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id).unique(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Follows table to track user following relationships
export const follows = pgTable("follows", {
  id: uuid("id").defaultRandom().primaryKey(),
  followerId: uuid("follower_id").notNull().references(() => users.id),
  followingId: uuid("following_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Likes table to track sticker likes
export const likes = pgTable("likes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  stickerId: uuid("sticker_id").notNull().references(() => stickers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comment rate limits table for IP-based rate limiting
export const commentRateLimits = pgTable("comment_rate_limits", {
  id: uuid("id").defaultRandom().primaryKey(),
  ipAddress: text("ip_address").notNull(),
  lastCommentAt: timestamp("last_comment_at").defaultNow().notNull(),
  commentCount: integer("comment_count").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  stickers: many(stickers),
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  followers: many(follows),
  following: many(follows),
}));

// Add follows relations
export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
  }),
  following: one(users, {
    fields: [follows.followingId],
    references: [users.id],
  }),
}));

export const stickersRelations = relations(stickers, ({ one, many }) => ({
  user: one(users, {
    fields: [stickers.userId],
    references: [users.id],
  }),
  likes: many(likes),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
  sticker: one(stickers, {
    fields: [likes.stickerId],
    references: [stickers.id],
  }),
}));

// Profile votes table to track user votes on profiles
export const profileVotes = pgTable("profile_votes", {
  id: uuid("id").defaultRandom().primaryKey(),
  voterId: uuid("voter_id").notNull().references(() => users.id),
  profileId: uuid("profile_id").notNull().references(() => profiles.id),
  voteType: text("vote_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  voterProfileUnique: unique().on(table.voterId, table.profileId),
}));

export const profileVotesRelations = relations(profileVotes, ({ one }) => ({
  voter: one(users, {
    fields: [profileVotes.voterId],
    references: [users.id],
  }),
  profile: one(profiles, {
    fields: [profileVotes.profileId],
    references: [profiles.id],
  }),
}));

// Comments table for user profile discussions
export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").notNull().references(() => profiles.id),
  authorId: uuid("author_id").references(() => users.id), // Made optional
  content: text("content").notNull(),
  parentId: uuid("parent_id"),
  ipAddress: text("ip_address"), // Added for rate limiting
  voteCount: integer("vote_count").default(0).notNull(), // Added for comment voting
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Comment votes table to track votes on comments
export const commentVotes = pgTable("comment_votes", {
  id: uuid("id").defaultRandom().primaryKey(),
  commentId: uuid("comment_id").notNull().references(() => comments.id),
  voterId: uuid("voter_id").notNull().references(() => users.id),
  voteType: text("vote_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  voterCommentUnique: unique().on(table.voterId, table.commentId),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [comments.profileId],
    references: [profiles.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
  replies: many(comments, { relationName: "parent" }),
  votes: many(commentVotes),
}));

export const commentVotesRelations = relations(commentVotes, ({ one }) => ({
  comment: one(comments, {
    fields: [commentVotes.commentId],
    references: [comments.id],
  }),
  voter: one(users, {
    fields: [commentVotes.voterId],
    references: [users.id],
  }),
}));

// Schema validation
export const insertCommentSchema = createInsertSchema(comments);
export const selectCommentSchema = createSelectSchema(comments);
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);
export const insertStickerSchema = createInsertSchema(stickers);
export const selectStickerSchema = createSelectSchema(stickers);
export const insertProfileSchema = createInsertSchema(profiles);
export const selectProfileSchema = createSelectSchema(profiles);
export const insertLikeSchema = createInsertSchema(likes);
export const selectLikeSchema = createSelectSchema(likes);
export const insertFollowSchema = createInsertSchema(follows);
export const selectFollowSchema = createSelectSchema(follows);
export const insertCommentRateLimitSchema = createInsertSchema(commentRateLimits);
export const selectCommentRateLimitSchema = createSelectSchema(commentRateLimits);
export const insertCommentVoteSchema = createInsertSchema(commentVotes);
export const selectCommentVoteSchema = createSelectSchema(commentVotes);

// Types
export type InsertUser = typeof users.$inferInsert;
export type SelectUser = typeof users.$inferSelect;
export type InsertSticker = typeof stickers.$inferInsert;
export type SelectSticker = typeof stickers.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
export type SelectProfile = typeof profiles.$inferSelect;
export type InsertLike = typeof likes.$inferInsert;
export type SelectLike = typeof likes.$inferSelect;
export type InsertFollow = typeof follows.$inferInsert;
export type SelectFollow = typeof follows.$inferSelect;
export type InsertProfileVote = typeof profileVotes.$inferInsert;
export type SelectProfileVote = typeof profileVotes.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;
export type SelectComment = typeof comments.$inferSelect;
export type InsertCommentRateLimit = typeof commentRateLimits.$inferInsert;
export type SelectCommentRateLimit = typeof commentRateLimits.$inferSelect;
export type InsertCommentVote = typeof commentVotes.$inferInsert;
export type SelectCommentVote = typeof commentVotes.$inferSelect;
