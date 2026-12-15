-- Add provider column for blind-identity OAuth users (zero PII stored)
ALTER TABLE users ADD COLUMN provider TEXT DEFAULT 'beta';
