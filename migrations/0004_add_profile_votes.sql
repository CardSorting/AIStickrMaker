CREATE TYPE vote_type AS ENUM ('upvote', 'downvote');

CREATE TABLE profile_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  voter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vote_type vote_type NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id, voter_id)
);

CREATE INDEX profile_votes_profile_id_idx ON profile_votes(profile_id);
CREATE INDEX profile_votes_voter_id_idx ON profile_votes(voter_id);
