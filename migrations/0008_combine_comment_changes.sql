-- Drop and recreate comments table with ip_address column
DROP TABLE IF EXISTS comments CASCADE;

CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id),
  author_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id),
  ip_address TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Create comment_rate_limits table
CREATE TABLE comment_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT NOT NULL,
  last_comment_at TIMESTAMP NOT NULL DEFAULT now(),
  comment_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Add indexes
CREATE INDEX comment_rate_limits_ip_address_idx ON comment_rate_limits(ip_address);
CREATE INDEX comment_rate_limits_last_comment_at_idx ON comment_rate_limits(last_comment_at);
