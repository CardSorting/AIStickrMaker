import { pgTable, text, timestamp, customType, uuid, boolean } from "drizzle-orm/pg-core";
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
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Define relationships
export const usersRelations = relations(users, ({ many }) => ({
  stickers: many(stickers),
}));

export const stickersRelations = relations(stickers, ({ one }) => ({
  user: one(users, {
    fields: [stickers.userId],
    references: [users.id],
  }),
}));

// Schema validation
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);
export const insertStickerSchema = createInsertSchema(stickers);
export const selectStickerSchema = createSelectSchema(stickers);

// Types
export type InsertUser = typeof users.$inferInsert;
export type SelectUser = typeof users.$inferSelect;
export type InsertSticker = typeof stickers.$inferInsert;
export type SelectSticker = typeof stickers.$inferSelect;
