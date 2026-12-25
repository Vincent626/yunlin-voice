# Yunlin Voice 專案記憶（Memory）

## 基本資訊
- **專案名稱**：雲林人講予你聽（`yunlin-voice`）
- **GitHub Repo**：https://github.com/Vincent626/yunlin-voice （主分支：`main`）
- **線上正式網址**：https://yunlin-voice.pages.dev
- **開放資料 API（CC BY 4.0，唯讀零個資）**：`GET /api/v1/issues`（支援分頁與篩選）、`GET /api/v1/stats`（20 鄉鎮市 × 12 分類彙整）
- **Cloudflare D1**：`yunlin-voice-db`（ID: `b1b766e5-ef60-40af-ae14-8acd0c7fe259`，區域：APAC）
- **作者署名**：MomoCai（Threads: `@momocai0626` → `https://www.threads.com/@momocai0626`；審查留言建議貼文 → `https://www.threads.com/@momocai0626/post/Dg9cpMykuMO`），不放開源連結於前台 Modal。
- **致敬對象**：《市長，你給我聽好了》（`https://taipeispeaksup.org/`）

---

## 核心 UI / UX / DX 設計決策
1. **首頁與導覽版面**：
   - 導覽列維持「民意首頁｜熱門排行｜鄉鎮簡介（`/townships`）」，「管理後台（`/admin`）」置於頁尾（Footer）。
   - 首頁頂部：桌面版呈現 12 大焦點議題分類（顯示實際筆數與臺羅拼音，隨輪播中卡片以迷你語音聲波標示對應主題底色），手機版收合為左下角懸浮 FAB＋底部抽屜 → 排隊發聲單卡舞台（7 條有機語音聲波＋循環連動排隊預覽＋手機左右滑動手勢）→ 搜尋列 → 「雲林民意溫度計」Hero。**不顯示垂直長清單列表**。
2. **匿名與頭像規範**：
   - 所有發言與議題**固定使用小堅果人物圖**（[public/nut-avatar.png](file:///D:/AI/yunlin-voice/public/nut-avatar.png)）。
   - 發言者名稱統一使用 **6 位數流水號**（`#000001`、`#000002`…，由 [utils.ts](file:///D:/AI/yunlin-voice/src/lib/utils.ts) `formatSerial` 格式化）。
   - 前台文案**嚴禁出現工程技術術語**（不提 Cloudflare D1、R2、API、OAuth、localStorage 等）。
   - 台語文規範：依教育部《臺灣台語常用詞辭典》統一使用標準漢字「**雲林人講予你聽**」（`Hûn-lîm-lâng kóng hōo lí thiann`）與「咱的」，避免借音錯別字「乎」；20 鄉鎮市與 12 大分類臺羅拼音集中於 [constants.ts](file:///D:/AI/yunlin-voice/src/lib/constants.ts)。
3. **字型、圖示與社群品牌**：
   - 全站標題（`h1`～`h3`）透過 `next/font/google` 打包同源 `Noto Serif TC`（思源宋體）靜態切片，按鈕、標籤與數據維持俐落黑體，兼具人文溫度與可讀性。
   - 採 `rem` 基準實作全站同步字級縮放；介面使用 `lucide-react`；[social-share.tsx](file:///D:/AI/yunlin-voice/src/components/social-share.tsx) 內的 LINE、Threads、FB 均採用 Wikimedia Commons 官方標準幾何 SVG。
4. **無痕匿名登入、填寫指引與更新歷程**：
   - 「我要發聲」強制先透過 LINE 匿名登入，並明確告知「無痕紀錄」承諾（零個資留存、無登入歷程表），同時提供生活靈感提示與三步驟填寫指引；「我也在乎」開放免登入點擊並具備防洗票限制。
   - 匯出與開放資料：[export-issues.ts](file:///D:/AI/yunlin-voice/src/lib/export-issues.ts) 提供 UTF-8 BOM CSV 與結構化 `.md` 民意報告匯出；平台已移除外部新聞 RSS 撈取（保持 100% 純粹鄉親主動發聲），改由公開唯讀 API 對外提供客觀取用。
   - 手機輪播防凍結：輪播懸停暫停僅限 `pointerType === "mouse"`，避免手機觸控送出模擬 `mouseenter` 導致自動輪播停止。

---

## 技術架構與佈署踩坑紀錄
1. **Cloudflare Pages 靜態匯出 + Functions**：
   - [next.config.ts](file:///D:/AI/yunlin-voice/next.config.ts) 設定 `output: "export"` 與 `images: { unoptimized: true }`，建置產出至 `out/`。
   - 後端路由位於 [functions/api/[[route]].ts](file:///D:/AI/yunlin-voice/functions/api/[[route]].ts)，動態 `/issue?id=...` 分享標籤注入位於 [functions/issue.ts](file:///D:/AI/yunlin-voice/functions/issue.ts)（需匯出 `onRequest` 處理 `GET`/`HEAD`）。
   - **建置與佈署指令**：`npm run typecheck; npm run build; npx wrangler pages deploy out --project-name=yunlin-voice --branch=main`。
2. **Cloudflare Secrets（不入 Git）**：
   - 已於 Cloudflare Pages 設定 `LINE_CHANNEL_ID`（`2013203005`）、`LINE_CHANNEL_SECRET`、`AUTH_SECRET`、`AUTH_SALT`、`ADMIN_SECRET`。
   - 注意：更新 Pages Secret 後需重新執行一次 `wrangler pages deploy` 才會立即生效於生產環境 Worker。
3. **OG 縮圖與字型避坑**：
   - `next/og`（Satori）內**不可使用全形特殊符號**（如 `｜`、`・` 會渲染成缺字豆腐塊 `▯`）或 Unicode 愛心 `♥`，一律改用 CSS 分隔線／圓點與 inline `<svg>`。
   - [public/_headers](file:///D:/AI/yunlin-voice/public/_headers) 必須指定 `/opengraph-image`、`/apple-icon`、`/issues/*/opengraph-image` 的 `Content-Type: image/png`，並同時維護 `HSTS` 與 `CSP`（`script-src` / `style-src` 需保留 `'unsafe-inline'` 以相容 Next.js 靜態匯出）。
   - LINE 預覽快取提醒：官方 `poker.line.naver.jp` 已停用關閉，測試新版預覽可直接於網址加上 `?v=4` 或至 Meta Sharing Debugger 重新抓取。

---

## 待辦與後續方向
- 開通 Cloudflare R2 儲存高畫質現場照片。
- 定期透過 `npx wrangler d1 export yunlin-voice-db --remote --output=backup.sql` 備份公開議題資料。
- 排程升級 `next@16` 以消除 `postcss` 建置期相依弱點（`npm audit --omit=dev`）。
