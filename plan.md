# 雲林人講予你聽（Yunlin Voice）專案規劃書

> 咱的雲林，咱的聲音。每一個聲音都值得被聽見，每一個在乎都可能帶來改變。

## 一、專案定位與核心原則

- **定位**：屬於雲林縣民的公共議題與民意蒐集平台（「雲林民意溫度計」）。
- **核心理念**：不吵架、不貼標籤、不做即時對戰，透過「排隊發聲」與「我也在乎」，將零散的生活心聲彙整成雲林不能忽視的公共待辦事項。
- **靈感致敬**：台北公民參與專案《市長，你給我聽好了》（`taipeispeaksup.org`）。
- **發起與製作**：MomoCai（Threads: `@momocai0626`）。
- **文案原則**：全站前台維持純繁體中文生活化語氣，不出現工程技術術語；台語用字依教育部《臺灣台語常用詞辭典》正名為「雲林人講予你聽」（`Hûn-lîm-lâng kóng hōo lí thiann`）。

---

## 二、分階段實作路線

### Phase 1：UI / UX / DX 體驗版（✅ 已完成）
- **線上網址**：https://yunlin-voice.pages.dev
- **已完成功能**：
  1. **排隊發聲・民意卡片舞台（首頁頂部）**：每次聚焦 1 張固定高度主卡片，載入時顯示平滑骨架緩衝；支援自動輪播、進度條、7 條有機語音聲波、「接下來排隊中的鄉親」循環連動、鍵盤 `←` `→` 切換、依 12 大議題類別配色與 DESC 排序。
  2. **焦點議題分類（桌面展開／手機 FAB 抽屜）**：列出全部 12 大類別（含「文化」與「建設」與標準臺羅拼音），以實際議題筆數排序顯示；輪播卡片切換時上方對應分類同步閃爍亮起主題底色；手機版改為左下角懸浮 FAB＋底部抽屜。
  3. **我要發聲填寫指引**：標題下方提供生活發聲靈感提示，內文上方提供「在哪裡／怎麼了／期待怎麼改善」三步驟指引。
  4. **統一匿名識別與字體**：所有發言統一使用 `#000001`（6 位數流水號）搭配「小堅果」人物圖像（`public/nut-avatar.png`）；全站標題（`h1`～`h3`）導入思源宋體（`Noto Serif TC`）搭配介面黑體與全局字級切換（標準／大字／特大）。
  5. **熱門排行（`/ranking`）與雲林 20 鄉鎮簡介（`/townships`）**：互動式 SVG 鄉鎮熱度地圖（含各鄉鎮標準臺羅拼音與排序切換）以及收錄 1 市 5 鎮 14 鄉舊地名與命名由來的鄉鎮簡介專頁。
  6. **議題詳情、分享與公開資訊**：OG 縮圖、iOS `apple-icon`、PWA `manifest.webmanifest`、Wikimedia 官方社群分享 SVG（LINE / Threads / FB）、`ScrollToTop`、頁尾管理後台與 Threads 審查留言入口、關於與開發者／**版本更新歷程**／免責聲明／隱私權宣告 Modal。

### Phase 2：真實資料、開放資料與資安防護（✅ 封測版已上線，2026-12-25 更新）
- **Database（Cloudflare D1）**：已建立 `yunlin-voice-db`（APAC）並套用資料庫遷移，收錄全雲林 20 鄉鎮市去識別化公共議題與鄉親真實發聲（共 24 則）。
- **純粹主動發聲機制**：已移除新聞 RSS 自動撈取管線，確保平台 100% 僅收錄鄉親透過 LINE 匿名登入親自發表的真實生活心聲。
- **民意匯出與非官方開放資料 API（CC BY 4.0）**：
  - [export-issues.ts](file:///D:/AI/yunlin-voice/src/lib/export-issues.ts)：管理後台（`/admin`）與熱門排行（`/ranking`）支援匯出 UTF-8 BOM CSV（Excel 相容）及結構化公共議題彙整報告（`.md`）。
  - [functions/api/[[route]].ts](file:///D:/AI/yunlin-voice/functions/api/[[route]].ts)：新增公開唯讀開放資料端點 `GET /api/v1/issues`（支援鄉鎮、分類、排序、分頁）與 `GET /api/v1/stats`（20 鄉鎮市 × 12 類別統計），含 60 秒邊緣快取與跨網域 `CORS: *`，供縣府數位團隊、議員、媒體與公民客觀取用。
  - [legal-modal.tsx](file:///D:/AI/yunlin-voice/src/components/legal-modal.tsx)：頁尾新增「開放資料」說明分頁。
- **Backend API（Cloudflare Pages Functions）**：
  - [functions/api/[[route]].ts](file:///D:/AI/yunlin-voice/functions/api/[[route]].ts)：完整實作 `/api/bootstrap`、`/api/admin/bootstrap`、`/api/issues`、`/api/issues/:id/concern`、`/api/issues/:id/report`、`/api/issues/:id`、`/api/reports/:id`。
  - [functions/issue.ts](file:///D:/AI/yunlin-voice/functions/issue.ts)：透過 `HTMLRewriter` 為 `/issue?id=...` 新議題動態注入專屬 `og:title`、`og:description`（含內文摘要與在乎人數）。
- **LINE 匿名登入（後端驗證、前台無痕）**：
  - 規格文件：[auth.md](file:///D:/AI/yunlin-voice/auth.md)。
  - 僅請求 `scope=openid`，將 LINE `sub` 經 `AUTH_SALT` + `SHA-256` 單向雜湊為盲化識別碼，簽發 `HttpOnly` 的 `yl_session` Cookie；不留存姓名、頭像、Email 或登入歷程（No-Log）。
  - 「我要發聲」強制需先完成 LINE 匿名登入，並於發聲視窗明確告知「無痕紀錄」承諾；「我也在乎」開放所有鄉親免登入參與（具備第一層速率與同網路上限防護）。
- **ISO/IEC 27001 安全性補強**：
  - [public/_headers](file:///D:/AI/yunlin-voice/public/_headers) 加入 `Strict-Transport-Security`、`Content-Security-Policy`、`X-Frame-Options: DENY`、`X-Content-Type-Options: nosniff`。
  - IP 雜湊改用 `AUTH_SALT` 加鹽、管理員驗證失敗 5 次鎖定 10 分鐘、檢舉端點速率限制、全域錯誤訊息去識別化。

### Phase 3：後續擴充（待進行）
- **媒體儲存**：開通 Cloudflare R2 Bucket 儲存高畫質現場照片原圖（目前先以壓縮 inline 資料安全儲存）。
- **可選登入與框架升級**：視需求評估補上 Google OAuth、定期執行 `wrangler d1 export` 備份，並排程升級 `next@16` 消除 `postcss` 建置期相依弱點。
- **V2 / V3 功能**：AI 每日批次趨勢摘要、PDF 民意週報、縣議員／鄉鎮長專區與縣府回應機制。
