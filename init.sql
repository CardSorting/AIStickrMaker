-- Add new columns to stickers table for job queue support
ALTER TABLE stickers 
  ALTER COLUMN image_data DROP NOT NULL,
  ALTER COLUMN content_type DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS job_id TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending';
