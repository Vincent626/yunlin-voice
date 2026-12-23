-- Pending curation queue for scheduled/manual public news RSS ingestion
CREATE TABLE IF NOT EXISTS curated_drafts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  township TEXT NOT NULL,
  category TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT UNIQUE NOT NULL,
  published_at TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_curated_drafts_status_created
  ON curated_drafts (status, created_at DESC);
