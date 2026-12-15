-- 雲林人講乎你聽 D1 初始化遷移檔 (v1.1)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user',       -- 'user' | 'admin'
  status TEXT NOT NULL DEFAULT 'active',   -- 'active' | 'suspended'
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS issues (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  township TEXT NOT NULL,
  location_detail TEXT,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',   -- 'active' | 'archived' | 'deleted'
  concerns_count INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_issues_status_created ON issues(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_issues_township_category ON issues(township, category);
CREATE INDEX IF NOT EXISTS idx_issues_concerns_count ON issues(concerns_count DESC);

CREATE TABLE IF NOT EXISTS concerns (
  id TEXT PRIMARY KEY,
  issue_id TEXT NOT NULL REFERENCES issues(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(issue_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_concerns_issue_created ON concerns(issue_id, created_at DESC);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  issue_id TEXT NOT NULL REFERENCES issues(id),
  r2_key TEXT NOT NULL,
  url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_photos_issue ON photos(issue_id, sort_order);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  issue_id TEXT NOT NULL REFERENCES issues(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'resolved' | 'dismissed'
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at DESC);
