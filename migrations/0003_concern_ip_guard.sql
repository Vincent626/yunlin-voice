-- 第一層防洗票與速率限制：僅儲存單向 SHA-256 ip_hash，不存真實 IP

ALTER TABLE concerns ADD COLUMN ip_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_concerns_issue_ip ON concerns(issue_id, ip_hash);
CREATE INDEX IF NOT EXISTS idx_concerns_ip_created ON concerns(ip_hash, created_at DESC);

ALTER TABLE issues ADD COLUMN ip_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_issues_ip_created ON issues(ip_hash, created_at DESC);
