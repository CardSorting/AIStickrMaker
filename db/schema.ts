import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const stickers = pgTable("stickers", {
  id: serial("id").primaryKey(),
  prompt: text("prompt").notNull(),
  url: text("url").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStickerSchema = createInsertSchema(stickers);
export const selectStickerSchema = createSelectSchema(stickers);
export type InsertSticker = typeof stickers.$inferInsert;
export type SelectSticker = typeof stickers.$inferSelect;
