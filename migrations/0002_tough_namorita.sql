ALTER TABLE "stickers" ADD COLUMN "error" text;
--> statement-breakpoint
ALTER TABLE "stickers" ADD COLUMN "progress" integer;
--> statement-breakpoint
ALTER TABLE "stickers" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;
--> statement-breakpoint
ALTER TABLE "stickers" ADD COLUMN "completed_at" timestamp;
--> statement-breakpoint

-- Migrate existing data
UPDATE "stickers" 
SET progress = CASE 
    WHEN status = 'completed' THEN 100
    WHEN status = 'failed' THEN 0
    ELSE 0
  END,
  updated_at = created_at,
  completed_at = CASE 
    WHEN status = 'completed' THEN created_at
    ELSE NULL
  END
WHERE progress IS NULL;
