-- Security rate-limit buckets (hashed IP only, no PII)
CREATE TABLE IF NOT EXISTS security_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_security_events_lookup
  ON security_events (event_type, ip_hash, created_at);
