# Yunlin Voice 專案記憶（Memory）

## 基本資訊
- **專案名稱**：雲林人講予你聽（`yunlin-voice`）
- **GitHub Repo**：https://github.com/Vincent626/yunlin-voice （主分支：`main`）
- **線上正式網址**：https://yunlin-voice.pages.dev
- **Cloudflare D1**：`yunlin-voice-db`（ID: `b1b766e5-ef60-40af-ae14-8acd0c7fe259`，區域：APAC）
- **作者署名**：MomoCai（Threads: `@momocai0626` → `https://www.threads.com/@momocai0626`），不放開源連結於前台 Modal。
- **致敬對象**：《市長，你給我聽好了》（`https://taipeispeaksup.org/`）

---

## 核心 UI / UX / DX 設計決策
1. **首頁版面順序**：頂部「排隊發聲・民意卡片」單卡固定高度舞台（含載入骨架與 12 類別主題配色）→ 焦點議題分類（全部 12 類別，含「文化」與「建設」，桌面 6×2 對稱排版，選中反轉高對比）→ 搜尋列 → 下方接「雲林民意溫度計」Hero。**不顯示垂直長清單列表**。
2. **匿名與頭像規範**：
   - 所有發言與議題**固定使用小堅果人物圖**（[public/nut-avatar.png](file:///D:/AI/yunlin-voice/public/nut-avatar.png)）。
   - 發言者名稱統一使用 **6 位數流水號**（`#000001`、`#000002`…，由 [utils.ts](file:///D:/AI/yunlin-voice/src/lib/utils.ts) `formatSerial` 格式化）。
   - 前台文案**嚴禁出現工程技術術語**（不提 Cloudflare D1、R2、API、OAuth、localStorage 等）。
   - 台語文規範：依教育部《臺灣台語常用詞辭典》統一使用標準漢字「**雲林人講予你聽**」（`Hûn-lîm-lâng kóng hōo lí thiann`）與「咱的」，避免借音錯別字「乎」。
3. **字型、全局字級與圖示**：
   - 全站標題（`h1`～`h3`）透過 `next/font/google` 打包同源 `Noto Serif TC`（思源宋體）靜態切片，按鈕、標籤與數據維持俐落黑體，兼具人文溫度與可讀性。
   - 採 `rem` 基準實作全站同步字級縮放；全站 UI 使用 `lucide-react`。
4. **無痕匿名登入、填寫指引與更新歷程**：
   - 「我要發聲」強制先透過 LINE 匿名登入，並明確告知「無痕紀錄」承諾（零個資留存、無登入歷程表），同時提供生活靈感提示與三步驟填寫指引；「我也在乎」開放免登入點擊並具備防洗票限制。
   - [legal-modal.tsx](file:///D:/AI/yunlin-voice/src/components/legal-modal.tsx) 提供純白話「更新歷程」分頁供民眾瀏覽平台演進。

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
   - LINE 連結預覽快取可用 `?v=2` 測試或至 `https://poker.line.naver.jp/` 清除。

---

## 待辦與後續方向
- 開通 Cloudflare R2 儲存高畫質現場照片。
- 定期透過 `npx wrangler d1 export yunlin-voice-db --remote --output=backup.sql` 備份公開議題資料。
- 排程升級 `next@16` 以消除 `postcss` 建置期相依弱點（`npm audit --omit=dev`）。
