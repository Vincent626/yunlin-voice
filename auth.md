# 雲林人講乎你聽 — 身分驗證評估表與技術規格（auth.md）

> 設計原則：**「後端一人一票實名驗證、前台 100% 匿名呈現」**。驗證層只負責防堵洗票與機器人，前台永遠只顯示 `#000001` 流水號與「小堅果」頭像，不公開也不儲存任何個人真實姓名、Email 或大頭貼。

---

## 一、驗證與防洗票方案評估表

| 方案 | 雲林在地使用門檻 | LINE 內建瀏覽器相容性 | 防洗票強度 | 隱私風險 | 費用 | 推薦順序 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. 封測現況**（瀏覽器代碼＋IP 雜湊） | 零門檻，免登入即可按 | 完全相容 | 中（擋無痕／腳本，但換行動網路可重按） | 極低（不收帳號） | $0 | 現階段已啟用 |
| **2. LINE Login** | **極低**（雲林長輩／青年幾乎都有 LINE） | **原生順暢**（不會被擋） | **高**（需真實手機門號綁定之 LINE 帳號） | 低（只取 `sub` 雜湊，不存名稱與頭像） | $0（LINE Developers 免費） | **★★★★★ 首選（MVP 正式版必備）** |
| **3. Google OAuth** | 低～中（部分長輩忘記 Google 密碼） | **易被擋**（LINE 內建瀏覽器會遇 `403 disallowed_useragent`，需引導跳轉 Safari/Chrome） | **高** | 低（只取 `sub` 雜湊，不存 Email） | $0（Google Cloud 免費） | **★★★★☆ 第二順位（搭配引導跳轉）** |
| **4. Cloudflare Turnstile**（無感人機驗證） | 無感／低（不需記密碼、不需點九宮格） | 完全相容 | 中高（專擋自動化腳本，不擋真人換裝置） | 極低 | $0（Cloudflare 免費） | **★★★★☆ 搭配登入或免登入表單強化** |

### 建議組合
- **正式版最推薦**：**LINE Login（主力）＋ Google OAuth（輔助）**，並於「發聲／在乎」送出前可選配 **Cloudflare Turnstile** 擋機器人。
- **過渡期（若尚未申請 LINE Channel）**：先維持現有第一層（IP 雜湊＋速率限制），待 LINE Developers 審核通過後直接啟用。

---

## 二、核心隱私架構：「不存個資」的單向雜湊設計

為了讓雲林鄉親敢講真話、不擔心被肉搜或資料外洩，採用 **Blind Identity（盲化識別）** 設計：

1. 當使用者透過 LINE 或 Google 完成 OAuth 授權後，後端（Pages Functions）只向 OAuth 端取得該帳號的唯一不可變識別碼 `sub`（不請求或立即丟棄姓名、大頭貼、Email）。
2. 後端使用伺服器私密鹽值（`AUTH_SALT`）計算單向雜湊：
   ```text
   internalUserId = "auth-" + SHA256(AUTH_SALT + ":" + provider + ":" + providerSub).slice(0, 24)
   ```
3. 資料庫 `users` 表只寫入 `id = internalUserId` 與 `provider`（`'line'` | `'google'`），**不寫入真實姓名、不寫入 Email、不寫入大頭貼**。
4. **效果**：
   - 同一支 LINE / Google 帳號每次登入都會算出相同的 `internalUserId`，因此 D1 的 `UNIQUE(issue_id, user_id)` 依然精準確保**一人一票**。
   - 即使資料庫被讀取，也**無法反查** `#000008` 是哪一位真實縣民所寫。

---

## 三、技術規格（Cloudflare Pages Functions + D1）

### 1. 無狀態 Session 機制（免 Redis / 免 KV）
- 使用 Web Crypto API 簽發 **Signed Cookie**（`yl_session`）：
  - Payload：`{ uid: internalUserId, provider: "line" | "google", exp: timestamp }`
  - Signature：`HMAC-SHA256(AUTH_SECRET, base64url(payload))`
- Cookie 屬性：`HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`（30 天）。
- 優點：完全跑在 Cloudflare Pages Functions 邊緣節點，零外部狀態儲存成本（`$0`）。

### 2. API 端點設計（擴充 `functions/api/[[route]].ts`）

| 方法與路徑 | 說明 |
| :--- | :--- |
| `GET /api/auth/line` | 產生防 CSRF `state`（存短效 HttpOnly Cookie），導向 LINE Authorization Endpoint（`scope=openid`，只取 `sub`）。 |
| `GET /api/auth/line/callback` | 驗證 `state`、向 LINE Token Endpoint 換取 `id_token`、驗證簽章或呼叫 `/oauth2/v2.1/verify` 取得 `sub`、計算 `internalUserId`、寫入 `users` 表並簽發 `yl_session` Cookie 後導回首頁。 |
| `GET /api/auth/google` | 產生 `state` 與 PKCE `code_verifier`，導向 Google OAuth 2.0（`scope=openid`）。 |
| `GET /api/auth/google/callback` | 驗證 `state` 與 PKCE、換取 `id_token` 取得 `sub`、計算 `internalUserId`、簽發 `yl_session` Cookie 導回首頁。 |
| `GET /api/auth/me` | 讀取並驗證 `yl_session`，回傳 `{ authenticated: boolean, provider?: "line" | "google" }`（不回傳任何個資）。 |
| `POST /api/auth/logout` | 清除 `yl_session` Cookie。 |

### 3. 權限邊界與 LINE 內建瀏覽器處理
- **免登入即可使用**：瀏覽首頁、搜尋篩選、查看熱門排行與雲林 20 鄉鎮地圖。
- **需登入才可操作**（正式版切換後）：
  - `POST /api/issues`（我要發聲）
  - `POST /api/issues/:id/concern`（我也在乎）
  - `POST /api/issues/:id/report`（檢舉）
- **LINE In-App Browser 防呆**：
  - 前端點擊 Google 登入時，偵測 `navigator.userAgent` 若含 `Line/` 或 `FBAV/`，跳出友善提示：「因 Google 安全限制，請點右上角『⋯』選擇以系統預設瀏覽器（Safari / Chrome）開啟，或直接使用 LINE 登入。」

### 4. D1 資料表調整（預備遷移檔 `0004_auth_blind_users.sql`）
目前 `0001_init.sql` 中 `users.email` 為 `UNIQUE NOT NULL`，正式接上盲化匿名登入時：
- 新增 `provider TEXT` 欄位（`'line' | 'google' | 'beta'`）。
- 寫入 `users.email` 可填入去識別化佔位值 `${internalUserId}@anon.yunlin-voice.local`（維持現有 Schema 相容，不需重建表）。

### 5. 需設定之 Cloudflare Pages Secrets（機密環境變數）

```bash
# Session 簽章與單向雜湊鹽值（可用 openssl rand -hex 32 產生）
npx wrangler pages secret put AUTH_SECRET --project-name=yunlin-voice
npx wrangler pages secret put AUTH_SALT --project-name=yunlin-voice

# LINE Login（LINE Developers Console 建立 Web App Channel）
npx wrangler pages secret put LINE_CHANNEL_ID --project-name=yunlin-voice
npx wrangler pages secret put LINE_CHANNEL_SECRET --project-name=yunlin-voice

# Google OAuth（選用，Google Cloud Console 建立 Web Client）
npx wrangler pages secret put GOOGLE_CLIENT_ID --project-name=yunlin-voice
npx wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name=yunlin-voice
```

---

## 四、上線前準備清單（需您協助申請的部分）
1. **LINE Developers Console**：建立一個 Provider（例如「雲林人講乎你聽」）與 **LINE Login Channel（Web app）**，設定 Callback URL 為 `https://yunlin-voice.pages.dev/api/auth/line/callback`。
2. **Google Cloud Console（若要雙登入）**：建立 OAuth 2.0 用戶端 ID，設定授權重新導向 URI 為 `https://yunlin-voice.pages.dev/api/auth/google/callback`。
3. 取得 `Channel ID / Secret` 後交給我設定進 Cloudflare Pages Secrets，即可無痛切換上線。
