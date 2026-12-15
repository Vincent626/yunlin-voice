# Yunlin Voice 專案記憶（Memory）

## 基本資訊
- **專案名稱**：雲林人講乎你聽（`yunlin-voice`）
- **GitHub Repo**：https://github.com/Vincent626/yunlin-voice （主分支：`main`）
- **線上正式網址**：https://yunlin-voice.pages.dev
- **作者署名**：MomoCai（Threads: `@momocai0626` → `https://www.threads.com/@momocai0626`），不放開源連結於前台 Modal。
- **致敬對象**：《市長，你給我聽好了》（`https://taipeispeaksup.org/`）

---

## 核心 UI / UX / DX 設計決策
1. **首頁版面順序**：頂部直接呈現「排隊發聲・民意卡片」單卡舞台與輕量篩選列 → 下方接「雲林民意溫度計」Hero → 再接「本週雲林熱議焦點（列出全部 10 大類別）」。**不顯示垂直長清單列表**。
2. **匿名與頭像規範**：
   - 所有發言與議題**固定使用「小堅果」SVG 頭像**（[crop-avatar.tsx](file:///D:/AI/yunlin-voice/src/components/crop-avatar.tsx)）。
   - 發言者名稱統一使用 **6 位數流水號**（`#000001`、`#000002`…，由 [utils.ts](file:///D:/AI/yunlin-voice/src/lib/utils.ts) `formatSerial` 格式化）。
3. **圖示規範**：全站 UI 使用 `lucide-react`（不裝 FontAwesome）；類別圖示集中於 [category-icon.tsx](file:///D:/AI/yunlin-voice/src/components/category-icon.tsx)；品牌 Logo 與小堅果維持自訂 inline SVG。
4. **體驗階段提醒**：[create-issue-modal.tsx](file:///D:/AI/yunlin-voice/src/components/create-issue-modal.tsx) 與 [legal-modal.tsx](file:///D:/AI/yunlin-voice/src/components/legal-modal.tsx) 皆明確提醒「體驗模式不寫入伺服器或資料庫，僅暫存個人瀏覽器 `localStorage`」。

---

## 技術架構與佈署踩坑紀錄
1. **Cloudflare Pages 靜態匯出（Phase 1）**：
   - [next.config.ts](file:///D:/AI/yunlin-voice/next.config.ts) 設定 `output: "export"` 與 `images: { unoptimized: true }`，建置產出至 `out/`。
   - [wrangler.jsonc](file:///D:/AI/yunlin-voice/wrangler.jsonc) 設定 `"pages_build_output_dir": "out"`。
   - **佈署指令**：`npm run typecheck; npm run build; npx wrangler pages deploy out --project-name=yunlin-voice --branch=main`。
2. **OG 縮圖與 App Icon 關鍵設定**：
   - [layout.tsx](file:///D:/AI/yunlin-voice/src/app/layout.tsx) 的 `metadataBase` 預設必須是 `https://yunlin-voice.pages.dev`（不可 fallback 到 `localhost:3000`，否則 `og:image` 會失效）。
   - `opengraph-image.tsx`、`issues/[id]/opengraph-image.tsx`、`apple-icon.tsx`、`manifest.ts` 在 `output: "export"` 模式下必須宣告 `export const dynamic = "force-static";`。
   - `next/og`（Satori）內**避免使用 Unicode 符號如 `♥`**（會嘗試向 `cdn.jsdelivr.net` 抓 Twemoji 導致離線建置失敗），改用 inline `<svg>`；也避免 `<linearGradient>` ID，以純色填滿為主。
   - [public/_headers](file:///D:/AI/yunlin-voice/public/_headers) 必須明確指定 `/opengraph-image`、`/apple-icon`、`/issues/*/opengraph-image` 的 `Content-Type: image/png`，因為靜態匯出檔名無 `.png` 副檔名。
3. **LINE 連結預覽快取**：若更新 OG 縮圖後 LINE 仍顯示舊預覽，可用 `?v=2` 測試或至 `https://poker.line.naver.jp/` 清除快取。

---

## 待接續工作（Phase 2）
- 執行 `wrangler d1 create yunlin-voice-db` 並套用 [migrations/0001_init.sql](file:///D:/AI/yunlin-voice/migrations/0001_init.sql)。
- 建立 R2 Bucket `yunlin-voice-photos` 並實作圖片上傳與公開讀取路徑。
- 新增 Pages Functions API（或切換回 Workers 模式）取代 `VoiceProvider` 的 `localStorage` 模擬邏輯。
- 整合 Google OAuth / LINE Login。
