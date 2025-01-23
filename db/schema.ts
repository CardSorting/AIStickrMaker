import { pgTable, text, timestamp, customType, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

// Define a custom BYTEA type since Drizzle doesn't have a built-in one
const bytea = customType<{ data: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

export const stickers = pgTable("stickers", {
  id: uuid("id").defaultRandom().primaryKey(),
  prompt: text("prompt").notNull(),
  imageData: bytea("image_data").notNull(),
  contentType: text("content_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStickerSchema = createInsertSchema(stickers);
export const selectStickerSchema = createSelectSchema(stickers);
export type InsertSticker = typeof stickers.$inferInsert;
export type SelectSticker = typeof stickers.$inferSelect;