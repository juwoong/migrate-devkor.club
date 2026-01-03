-- ============================================
-- DevKor Blog Posts Table Migration
-- Migrated from devkor.club-back (MikroORM)
-- ============================================

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  "coverImageUrl" TEXT,
  "viewCount" INT NOT NULL DEFAULT 0,
  token VARCHAR(255),
  author VARCHAR(255) NOT NULL,
  position VARCHAR(255) NOT NULL CHECK (position IN ('BE', 'FE', 'PM', 'PD', 'DevOps')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "deletedAt" TIMESTAMPTZ
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS posts_created_at_index ON posts ("createdAt" DESC);
CREATE INDEX IF NOT EXISTS posts_view_count_index ON posts ("viewCount" DESC);
CREATE INDEX IF NOT EXISTS posts_position_index ON posts (position);
CREATE INDEX IF NOT EXISTS posts_deleted_at_null_index ON posts ("deletedAt") WHERE "deletedAt" IS NULL;

-- Enable Row Level Security
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Allow public read access for non-deleted posts
CREATE POLICY "Allow public read access"
  ON posts
  FOR SELECT
  USING ("deletedAt" IS NULL);

-- Allow service role to insert
CREATE POLICY "Allow service role insert"
  ON posts
  FOR INSERT
  WITH CHECK (true);

-- Allow service role to update
CREATE POLICY "Allow service role update"
  ON posts
  FOR UPDATE
  USING (true);

-- Allow service role to delete
CREATE POLICY "Allow service role delete"
  ON posts
  FOR DELETE
  USING (true);

-- Create function for auto-updating updatedAt
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for auto-updating updatedAt
DROP TRIGGER IF EXISTS update_posts_updated_at ON posts;
CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE posts IS 'Blog posts table - Weekly I Learned articles synced from Notion';
COMMENT ON COLUMN posts.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN posts.token IS 'Notion page ID for sync identification';
COMMENT ON COLUMN posts.position IS 'Author position: BE, FE, PM, PD, DevOps';
COMMENT ON COLUMN posts.tags IS 'Array of keyword tags';
COMMENT ON COLUMN posts."deletedAt" IS 'Soft delete timestamp - null means active';
