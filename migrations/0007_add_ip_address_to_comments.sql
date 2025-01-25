-- Add ip_address column to comments table
ALTER TABLE comments
  ADD COLUMN ip_address TEXT;
