import { pgTable, text, timestamp, customType, uuid, boolean, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";

// Define a custom BYTEA type since Drizzle doesn't have a built-in one
const bytea = customType<{ data: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

// Users table to store Supabase user data
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  supabaseId: text("supabase_id").notNull().unique(),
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
  isPublished: boolean("is_published").default(false).notNull(),
});

// Define relationships
// Profiles table to store user social info
export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id).unique(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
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

// Categories and Tags tables
export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  useCount: integer("use_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Junction tables
export const stickerCategories = pgTable("sticker_categories", {
  stickerId: uuid("sticker_id").notNull().references(() => stickers.id, { onDelete: 'cascade' }),
  categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  pk: unique().on(table.stickerId, table.categoryId),
}));

export const stickerTags = pgTable("sticker_tags", {
  stickerId: uuid("sticker_id").notNull().references(() => stickers.id, { onDelete: 'cascade' }),
  tagId: uuid("tag_id").notNull().references(() => tags.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  pk: unique().on(table.stickerId, table.tagId),
}));

// Add relations for categories and tags
export const categoriesRelations = relations(categories, ({ many }) => ({
  stickers: many(stickerCategories),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  stickers: many(stickerTags),
}));

export const stickerCategoriesRelations = relations(stickerCategories, ({ one }) => ({
  sticker: one(stickers, {
    fields: [stickerCategories.stickerId],
    references: [stickers.id],
  }),
  category: one(categories, {
    fields: [stickerCategories.categoryId],
    references: [categories.id],
  }),
}));

export const stickerTagsRelations = relations(stickerTags, ({ one }) => ({
  sticker: one(stickers, {
    fields: [stickerTags.stickerId],
    references: [stickers.id],
  }),
  tag: one(tags, {
    fields: [stickerTags.tagId],
    references: [tags.id],
  }),
}));

// Update stickers relations to include categories and tags
export const stickersRelations = relations(stickers, ({ one, many }) => ({
  user: one(users, {
    fields: [stickers.userId],
    references: [users.id],
  }),
  likes: many(likes),
  categories: many(stickerCategories),
  tags: many(stickerTags),
}));

// Schema validation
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
export type InsertCategory = typeof categories.$inferInsert;
export type SelectCategory = typeof categories.$inferSelect;
export type InsertTag = typeof tags.$inferInsert;
export type SelectTag = typeof tags.$inferSelect;
export type InsertStickerCategory = typeof stickerCategories.$inferInsert;
export type SelectStickerCategory = typeof stickerCategories.$inferSelect;
export type InsertStickerTag = typeof stickerTags.$inferInsert;
export type SelectStickerTag = typeof stickerTags.$inferSelect;
