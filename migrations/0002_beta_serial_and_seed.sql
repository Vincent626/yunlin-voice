-- 封測階段：補上流水號欄位與初始示範資料

ALTER TABLE issues ADD COLUMN serial_number INTEGER;

INSERT OR IGNORE INTO users (id, name, email, role, status)
VALUES ('beta-seed-user', '封測種子帳號', 'seed@yunlin-voice.local', 'user', 'active');

INSERT OR IGNORE INTO issues (id, serial_number, title, content, township, location_detail, category, status, concerns_count, created_by, created_at, updated_at)
VALUES
  ('issue-1', 1, '斗六火車站前後站機車停車位嚴重不足', '每天早上七點半過後，斗六火車站前站與後站周邊機車格幾乎全滿，許多通勤族與學生被迫停到巷弄內或紅線邊，不僅容易被開單，也影響行人通行。建議盤點站區周邊國有地或台鐵閒置空間增設平面或立體機車停車場，並搭配明確的導引標示。', '斗六市', '斗六火車站前站、後站周邊', '交通', 'active', 387, 'beta-seed-user', datetime('now', '-3 days'), datetime('now', '-3 days')),
  ('issue-2', 2, '高鐵雲林站往返虎尾市區與斗六公車班距過長', '目前高鐵聯外公車在非尖峰時段常常要等 40 到 60 分鐘，對沒有自備交通工具的返鄉青年、長輩與旅客相當不便。建議尖峰時段加密至 15-20 分鐘一班，並整合即時動態到站資訊與候車亭遮雨設施。', '虎尾鎮', '高鐵雲林站客運轉運區', '交通', 'active', 312, 'beta-seed-user', datetime('now', '-5 days'), datetime('now', '-5 days')),
  ('issue-3', 3, '麥寮與臺西沿海冬季東北季風揚塵與空品監測透明度', '每年秋冬東北季風起，濁水溪口與沿海地區經常出現揚塵與異味，希望縣府能提供更即時的鄉鎮微感測器公開數據，並針對學校與長照機構補助空氣清淨設備與防塵網維護。', '麥寮鄉', '濁水溪南岸及沿海村落', '環境', 'active', 274, 'beta-seed-user', datetime('now', '-8 days'), datetime('now', '-8 days')),
  ('issue-4', 4, '全縣偏鄉長照復康巴士預約難度高，建議擴大接送量能', '海線與山區（如口湖、水林、古坑）長輩就醫需要跨鄉鎮前往虎尾或斗六大型醫院，但復康巴士與長照交通車常需提前兩週搶預約，臨時回診非常困難。希望增加車輛配置並簡化線上／電話代預約流程。', '全縣性', '海線與山區跨鄉鎮就醫路線', '醫療', 'active', 249, 'beta-seed-user', datetime('now', '-11 days'), datetime('now', '-11 days')),
  ('issue-5', 5, '西螺延平老街假日人車爭道，建議規劃時段性徒步區', '週末假日西螺老街遊客增加，但汽機車仍直接駛入狹窄街道，親子與長輩行走相當危險。建議在周邊規劃清楚的停車場接駁與指標，並在假日特定時段試行行人徒步區，提升觀光品質。', '西螺鎮', '延平老街全段', '觀光', 'active', 186, 'beta-seed-user', datetime('now', '-14 days'), datetime('now', '-14 days')),
  ('issue-6', 6, '北港朝天宮周邊人行道高低差與無障礙斜坡改善', '北港鎮市區許多騎樓與人行道高低落差大，推輪椅或嬰兒車常常被迫走上車道，與機汽車並肩行駛非常危險。建議優先針對朝天宮至文化中心沿線進行人行道整平與無障礙斜坡改善。', '北港鎮', '中山路至文化路一帶', '社福', 'active', 163, 'beta-seed-user', datetime('now', '-19 days'), datetime('now', '-19 days')),
  ('issue-7', 7, '農業缺工與農廢資材（稻草、花生殼）集中清運補助', '二期稻作收割後，部分農民因清運成本高而仍有露天燃燒風險，建議縣府擴大農廢粉碎與集中清運補助據點，並媒合農業機械代耕團隊降低人力缺口。', '全縣性', NULL, '農業', 'active', 142, 'beta-seed-user', datetime('now', '-24 days'), datetime('now', '-24 days'));

INSERT OR IGNORE INTO reports (id, issue_id, user_id, reason, status, created_at)
VALUES ('report-1', 'issue-5', 'beta-seed-user', '建議補充確切實施路段範圍，避免影響周邊住戶進出。', 'pending', datetime('now', '-1 days'));
