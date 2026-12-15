# 雲林人講乎你聽（Yunlin Voice）專案規劃書

> 咱的雲林，咱的聲音。每一個聲音都值得被聽見，每一個在乎都可能帶來改變。

## 一、專案定位與核心原則

- **定位**：屬於雲林縣民的公共議題與民意蒐集平台（「雲林民意溫度計」）。
- **核心理念**：不吵架、不貼標籤、不做即時對戰，透過「排隊發聲」與「我也在乎」，將零散的生活心聲彙整成雲林不能忽視的公共待辦事項。
- **靈感致敬**：台北公民參與專案《市長，你給我聽好了》（`taipeispeaksup.org`）。
- **發起與製作**：MomoCai（Threads: `@momocai0626`）。

---

## 二、分階段實作路線

### Phase 1：UI / UX / DX 體驗版（✅ 已完成並上線）
- **線上網址**：https://yunlin-voice.pages.dev
- **佈署架構**：Next.js 15 App Router 靜態匯出（`output: "export"` → `out/`）佈署至 Cloudflare Pages，資料暫存於瀏覽器 `localStorage`（不寫入遠端資料庫）。
- **已完成功能**：
  1. **排隊發聲・民意卡片舞台（首頁頂部）**：每次聚焦 1 張主卡片，後方錯層堆疊排隊中卡片；支援每 6 秒自動輪播（滑鼠懸停／手動暫停）、進度條、鍵盤 `←` `→` 切換與下方「接下來排隊等候列」快速跳轉。
  2. **我要發聲 Modal**：支援鄉鎮市（雲林 20 鄉鎮市＋全縣性）、10 大類別、選填具體地點、最多 3 張照片預覽（≤ 5MB，jpg/png/webp）、同鄉鎮相似議題防重複提醒、體驗版不寫入資料庫提示。
  3. **統一匿名識別**：所有發言統一使用 `#000001`（6 位數流水號）搭配「小堅果」SVG 頭像。
  4. **雲林民意溫度計 & 本週熱議焦點**：即時統計議題總數、參與縣民、近 30 天新增與累積在乎次數；列出全部 10 大類別熱度佔比與專屬圖示，點擊即可快速篩選。
  5. **議題詳情頁（`/issues/[id]`）**：支援「❤️ 我也在乎」Toggle（+1 / -1）、檢舉通報、社群分享列。
  6. **熱門排行（`/ranking`）**：本週／本月／全部累積排行切換與鄉鎮熱度摘要。
  7. **管理後台（`/admin`）與 DX 身分切換**：可切換訪客／雲林縣民／平台管理員，測試編輯、封存、軟刪除、審核檢舉與一鍵重設模擬資料。
  8. **分享與裝置體驗**：動態 OG 縮圖（`/opengraph-image`、`/issues/[id]/opengraph-image`）、iOS `apple-icon`（180×180 PNG）、PWA `manifest.webmanifest`、社群分享（LINE / Threads / FB / 原生分享 / 複製連結）、`ScrollToTop`、免責聲明／隱私權宣告／關於與開發者 Modal。

### Phase 2：真實資料與身分驗證串接（待進行）
- **Database**：建立 Cloudflare D1 並套用 [migrations/0001_init.sql](file:///D:/AI/yunlin-voice/migrations/0001_init.sql)（`users`、`issues`、`concerns`、`photos`、`reports`）。
- **File Storage**：建立 Cloudflare R2 Bucket 儲存現場照片（取代目前前端 base64 預覽）。
- **Backend API**：以 Cloudflare Pages Functions（`functions/api/[[route]].ts`）或 `@opennextjs/cloudflare` Workers 承接 API 路由。
- **Authentication**：串接 Google OAuth 與 LINE Login（優先考量雲林在地 LINE 群組分享開啟情境）。

### Phase 3：進階分析與擴充（V2 / V3）
- **V2**：地圖模式、熱點分析、AI 每日批次趨勢摘要、PDF 民意週報。
- **V3**：縣議員／鄉鎮長專區、縣府回應機制。
