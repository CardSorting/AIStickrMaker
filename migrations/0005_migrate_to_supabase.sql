DO $$ 
BEGIN
    -- Step 1: Add supabase_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'supabase_id'
    ) THEN
        ALTER TABLE "users" ADD COLUMN "supabase_id" text;
    END IF;

    -- Step 2: Copy data from clerk_id to supabase_id if clerk_id exists
    IF EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'clerk_id'
    ) THEN
        UPDATE "users" SET "supabase_id" = "clerk_id" WHERE "supabase_id" IS NULL;
    END IF;

    -- Step 3: Add constraints after data is copied
    ALTER TABLE "users" ALTER COLUMN "supabase_id" SET NOT NULL;
    
    -- Add unique constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'users_supabase_id_unique'
    ) THEN
        ALTER TABLE "users" ADD CONSTRAINT "users_supabase_id_unique" UNIQUE("supabase_id");
    END IF;

    -- Step 4: Drop old column and its constraint if they exist
    IF EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'clerk_id'
    ) THEN
        ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_clerk_id_unique";
        ALTER TABLE "users" DROP COLUMN "clerk_id";
    END IF;
END $$;
