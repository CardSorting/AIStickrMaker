-- Add isPublished column to stickers table
ALTER TABLE stickers ADD COLUMN is_published BOOLEAN NOT NULL DEFAULT FALSE;
