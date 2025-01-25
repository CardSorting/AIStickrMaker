CREATE TABLE IF NOT EXISTS profile_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    voter_id UUID NOT NULL REFERENCES users(id),
    profile_id UUID NOT NULL REFERENCES profiles(id),
    vote_type TEXT NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE(voter_id, profile_id)
);

-- Add index for faster vote counting
CREATE INDEX profile_votes_profile_id_idx ON profile_votes(profile_id);

-- Remove score column from users table since we're using votes now
ALTER TABLE users DROP COLUMN IF EXISTS score;
