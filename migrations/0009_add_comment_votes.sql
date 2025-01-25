-- Enable uuid-ossp extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create comment votes table
CREATE TABLE IF NOT EXISTS "comment_votes" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "comment_id" uuid NOT NULL REFERENCES "comments"("id") ON DELETE CASCADE,
  "voter_id" uuid NOT NULL,
  "vote_type" text CHECK (vote_type IN ('upvote', 'downvote')) NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now(),
  UNIQUE("comment_id", "voter_id")
);

-- Add vote count to comments table
ALTER TABLE "comments"
ADD COLUMN IF NOT EXISTS "vote_count" integer NOT NULL DEFAULT 0;

-- Create trigger to update vote count
CREATE OR REPLACE FUNCTION update_comment_vote_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE comments
    SET vote_count = vote_count + CASE
      WHEN NEW.vote_type = 'upvote' THEN 1
      WHEN NEW.vote_type = 'downvote' THEN -1
      ELSE 0
    END
    WHERE id = NEW.comment_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE comments
    SET vote_count = vote_count - CASE
      WHEN OLD.vote_type = 'upvote' THEN 1
      WHEN OLD.vote_type = 'downvote' THEN -1
      ELSE 0
    END
    WHERE id = OLD.comment_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.vote_type != NEW.vote_type THEN
    UPDATE comments
    SET vote_count = vote_count + CASE
      WHEN OLD.vote_type = 'upvote' AND NEW.vote_type = 'downvote' THEN -2
      WHEN OLD.vote_type = 'downvote' AND NEW.vote_type = 'upvote' THEN 2
      ELSE 0
    END
    WHERE id = NEW.comment_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER comment_votes_trigger
AFTER INSERT OR UPDATE OR DELETE ON comment_votes
FOR EACH ROW
EXECUTE FUNCTION update_comment_vote_count();
