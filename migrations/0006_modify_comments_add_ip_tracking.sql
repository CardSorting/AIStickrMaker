-- Make author_id nullable in comments table
ALTER TABLE comments
  ALTER COLUMN author_id DROP NOT NULL;

-- Create table for IP-based rate limiting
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
