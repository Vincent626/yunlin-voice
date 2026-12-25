interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta: Record<string, unknown> }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

interface Env {
  DB: D1Database;
  ADMIN_SECRET?: string;
  AUTH_SECRET?: string;
  AUTH_SALT?: string;
  LINE_CHANNEL_ID?: string;
  LINE_CHANNEL_SECRET?: string;
}

interface IssueRow {
  id: string;
  serial_number: number | null;
  title: string;
  content: string;
  township: string;
  location_detail: string | null;
  category: string;
  status: "active" | "archived" | "deleted";
  concerns_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface PhotoRow {
  id: string;
  issue_id: string;
  url: string;
  sort_order: number;
}

interface ReportRow {
  id: string;
  issue_id: string;
  issue_title: string | null;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  created_at: string;
}

const ALLOWED_TOWNSHIPS = new Set([
  "全縣性",
  "斗六市",
  "斗南鎮",
  "虎尾鎮",
  "西螺鎮",
  "土庫鎮",
  "北港鎮",
  "古坑鄉",
  "大埤鄉",
  "莿桐鄉",
  "林內鄉",
  "二崙鄉",
  "崙背鄉",
  "麥寮鄉",
  "東勢鄉",
  "褒忠鄉",
  "臺西鄉",
  "元長鄉",
  "四湖鄉",
  "口湖鄉",
  "水林鄉",
]);

const ALLOWED_CATEGORIES = new Set([
  "交通",
  "環境",
  "教育",
  "醫療",
  "農業",
  "青年",
  "觀光",
  "文化",
  "建設",
  "治安",
  "社福",
  "其他",
]);

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function isAuthorizedAdmin(request: Request, env: Env): boolean {
  const secret = env.ADMIN_SECRET?.trim();
  if (!secret) return false;
  const headerToken = request.headers.get("X-Admin-Token")?.trim() ?? "";
  return timingSafeEqual(headerToken, secret);
}

async function getClientIpHash(request: Request, env: Env): Promise<string> {
  const rawIp =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown";
  const salt = env.AUTH_SALT?.trim() || "yunlin-voice-beta";
  const data = new TextEncoder().encode(`${salt}:ip:${rawIp}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function authorizeAdminWithRateLimit(
  request: Request,
  env: Env,
  db: D1Database,
  unauthorizedMessage: string
): Promise<Response | null> {
  const ipHash = await getClientIpHash(request, env);
  const failRow = await db
    .prepare(
      "SELECT COUNT(*) AS cnt FROM security_events WHERE event_type = 'admin_auth_fail' AND ip_hash = ? AND created_at >= datetime('now', '-10 minutes')"
    )
    .bind(ipHash)
    .first<{ cnt: number }>();

  if (Number(failRow?.cnt ?? 0) >= 5) {
    return json(
      { error: "管理員驗證失敗次數過多，請於 10 分鐘後再試" },
      429
    );
  }

  if (isAuthorizedAdmin(request, env)) {
    return null;
  }

  await db
    .prepare(
      "INSERT INTO security_events (id, event_type, ip_hash, created_at) VALUES (?, 'admin_auth_fail', ?, ?)"
    )
    .bind(crypto.randomUUID(), ipHash, new Date().toISOString())
    .run();

  return json({ error: unauthorizedMessage }, 401);
}

async function ensureBetaUser(db: D1Database, clientId: string) {
  const safeId = clientId.slice(0, 80);
  await db
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, email, role, status, provider) VALUES (?, ?, ?, 'user', 'active', 'beta')"
    )
    .bind(safeId, "雲林縣民（封測）", `${safeId}@beta.yunlin-voice.local`)
    .run();
}

async function ensureBlindUser(
  db: D1Database,
  userId: string,
  provider: string
) {
  await db
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, email, role, status, provider) VALUES (?, ?, ?, 'user', 'active', ?)"
    )
    .bind(userId, "雲林縣民", `${userId}@blind.yunlin-voice.local`, provider)
    .run();
}

function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get("Cookie") || "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") +
    "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message)
  );
  return toBase64Url(new Uint8Array(sig));
}

async function createSessionCookie(
  userId: string,
  secret: string,
  isHttps: boolean
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ uid: userId, exp }))
  );
  const sig = await hmacSign(payload, secret);
  const secureAttr = isHttps ? "; Secure" : "";
  return `yl_session=${encodeURIComponent(`${payload}.${sig}`)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureAttr}`;
}

function clearSessionCookie(isHttps: boolean): string {
  const secureAttr = isHttps ? "; Secure" : "";
  return `yl_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureAttr}`;
}

async function getSessionUserId(
  request: Request,
  env: Env
): Promise<string | null> {
  const secret = env.AUTH_SECRET?.trim();
  if (!secret) return null;
  const cookies = parseCookies(request);
  const raw = cookies.yl_session;
  if (!raw) return null;
  const dotIdx = raw.indexOf(".");
  if (dotIdx === -1) return null;
  const payload = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!payload || !sig) return null;
  const expectedSig = await hmacSign(payload, secret);
  if (!timingSafeEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload))
    ) as { uid?: string; exp?: number };
    if (!parsed.uid || !parsed.exp) return null;
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

async function deriveBlindUserId(
  salt: string,
  provider: string,
  sub: string
): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${provider}:${sub}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `auth-${hex.slice(0, 24)}`;
}

function mapIssueRow(
  row: IssueRow,
  fallbackSerial: number,
  photos: { id: string; url: string; sortOrder: number }[]
) {
  const serial = row.serial_number ?? fallbackSerial;
  return {
    id: row.id,
    serialNumber: serial,
    title: row.title,
    content: row.content,
    township: row.township,
    locationDetail: row.location_detail ?? undefined,
    category: row.category,
    status: row.status,
    concernsCount: row.concerns_count,
    weeklyConcernsCount: row.concerns_count,
    monthlyConcernsCount: row.concerns_count,
    createdBy: "anonymous",
    createdByName: `#${String(serial).padStart(6, "0")}`,
    cropAvatarId: "nut",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    photos,
  };
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;
  const db = env.DB;

  if (!db) {
    return json({ error: "D1 database binding (DB) is not configured" }, 500);
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "");
  const method = request.method.toUpperCase();

  try {
    // OPTIONS /api/v1/issues & /api/v1/stats（公開唯讀開放資料 CORS 預檢）
    if (
      method === "OPTIONS" &&
      (path === "/v1/issues" || path === "/v1/stats")
    ) {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    // GET /api/v1/stats（非官方民間公開唯讀統計 API：20 鄉鎮市 × 12 分類彙整）
    if (method === "GET" && path === "/v1/stats") {
      const rowsRes = await db
        .prepare(
          "SELECT township, category, concerns_count FROM issues WHERE status = 'active'"
        )
        .all<{ township: string; category: string; concerns_count: number }>();

      const townshipMap = new Map<
        string,
        { issueCount: number; concernsCount: number }
      >();
      const categoryMap = new Map<
        string,
        { issueCount: number; concernsCount: number }
      >();
      let totalConcerns = 0;

      for (const row of rowsRes.results) {
        totalConcerns += row.concerns_count;

        const tPrev = townshipMap.get(row.township) ?? {
          issueCount: 0,
          concernsCount: 0,
        };
        townshipMap.set(row.township, {
          issueCount: tPrev.issueCount + 1,
          concernsCount: tPrev.concernsCount + row.concerns_count,
        });

        const cPrev = categoryMap.get(row.category) ?? {
          issueCount: 0,
          concernsCount: 0,
        };
        categoryMap.set(row.category, {
          issueCount: cPrev.issueCount + 1,
          concernsCount: cPrev.concernsCount + row.concerns_count,
        });
      }

      const byTownship = Array.from(townshipMap.entries())
        .map(([township, data]) => ({ township, ...data }))
        .sort((a, b) => b.concernsCount - a.concernsCount);

      const byCategory = Array.from(categoryMap.entries())
        .map(([category, data]) => ({ category, ...data }))
        .sort((a, b) =>
          b.issueCount !== a.issueCount
            ? b.issueCount - a.issueCount
            : b.concernsCount - a.concernsCount
        );

      return new Response(
        JSON.stringify({
          ok: true,
          platform: {
            name: "雲林人講予你聽 (Yunlin Voice)",
            nature: "非官方民間公民參與平台（唯讀開放資料）",
            license: "CC BY 4.0（請註明資料來源：雲林人講予你聽）",
            url: url.origin,
          },
          generatedAt: new Date().toISOString(),
          summary: {
            totalIssues: rowsRes.results.length,
            totalConcerns,
          },
          byTownship,
          byCategory,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Cache-Control": "public, max-age=60",
          },
        }
      );
    }

    // GET /api/v1/issues（非官方民間公開唯讀 API：零個資、支援 township / category / sort / limit / page）
    if (method === "GET" && path === "/v1/issues") {
      const rawTownship = (url.searchParams.get("township") || "").trim();
      const rawCategory = (url.searchParams.get("category") || "").trim();
      const sort = url.searchParams.get("sort") === "latest" ? "latest" : "concerns";
      const parsedLimit = Number(url.searchParams.get("limit") || "50");
      const limit = Number.isFinite(parsedLimit)
        ? Math.min(100, Math.max(1, Math.floor(parsedLimit)))
        : 50;
      const parsedPage = Number(url.searchParams.get("page") || "1");
      const page = Number.isFinite(parsedPage)
        ? Math.max(1, Math.floor(parsedPage))
        : 1;
      const offset = (page - 1) * limit;

      const township = ALLOWED_TOWNSHIPS.has(rawTownship) ? rawTownship : null;
      const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : null;

      const whereClauses = ["status = 'active'"];
      const bindings: unknown[] = [];
      if (township) {
        whereClauses.push("township = ?");
        bindings.push(township);
      }
      if (category) {
        whereClauses.push("category = ?");
        bindings.push(category);
      }

      const whereSql = whereClauses.join(" AND ");
      const orderSql =
        sort === "latest"
          ? "created_at DESC"
          : "concerns_count DESC, created_at DESC";

      const countRow = await db
        .prepare(`SELECT COUNT(*) AS cnt FROM issues WHERE ${whereSql}`)
        .bind(...bindings)
        .first<{ cnt: number }>();
      const total = Number(countRow?.cnt ?? 0);

      const sql = `SELECT id, serial_number, title, content, township, location_detail, category, concerns_count, created_at, updated_at FROM issues WHERE ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`;

      const res = await db
        .prepare(sql)
        .bind(...bindings, limit, offset)
        .all<IssueRow>();

      const staticIds = new Set([
        "issue-1",
        "issue-2",
        "issue-3",
        "issue-4",
        "issue-5",
        "issue-6",
        "issue-7",
      ]);

      const issues = res.results.map((row, idx) => {
        const serial = row.serial_number ?? total - offset - idx;
        const issueUrl = staticIds.has(row.id)
          ? `${url.origin}/issues/${row.id}`
          : `${url.origin}/issue?id=${encodeURIComponent(row.id)}`;
        return {
          id: row.id,
          serial: `#${String(serial).padStart(6, "0")}`,
          title: row.title,
          content: row.content,
          township: row.township,
          locationDetail: row.location_detail ?? null,
          category: row.category,
          concernsCount: row.concerns_count,
          url: issueUrl,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      });

      const totalConcerns = issues.reduce((sum, i) => sum + i.concernsCount, 0);

      return new Response(
        JSON.stringify({
          ok: true,
          platform: {
            name: "雲林人講予你聽 (Yunlin Voice)",
            nature: "非官方民間公民參與平台（唯讀開放資料）",
            license: "CC BY 4.0（請註明資料來源：雲林人講予你聽）",
            url: url.origin,
          },
          generatedAt: new Date().toISOString(),
          filters: {
            township: township ?? "all",
            category: category ?? "all",
            sort,
            limit,
            page,
          },
          summary: {
            totalIssues: total,
            returnedIssues: issues.length,
            totalConcerns,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          },
          issues,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Cache-Control": "public, max-age=60",
          },
        }
      );
    }

    // GET /api/auth/me（僅回傳是否已登入與 LINE 登入是否啟用，絕不回傳任何個資或內部 ID）
    if (method === "GET" && path === "/auth/me") {
      const sessionUserId = await getSessionUserId(request, env);
      return json({
        authenticated: Boolean(sessionUserId),
        lineEnabled: Boolean(env.LINE_CHANNEL_ID?.trim()),
      });
    }

    // POST /api/auth/logout
    if (method === "POST" && path === "/auth/logout") {
      const isHttps = url.protocol === "https:";
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "Set-Cookie": clearSessionCookie(isHttps),
        },
      });
    }

    // GET /api/auth/line（導向 LINE Login 授權頁，僅請求 openid 最小權限）
    if (method === "GET" && path === "/auth/line") {
      const channelId = env.LINE_CHANNEL_ID?.trim();
      const channelSecret = env.LINE_CHANNEL_SECRET?.trim();
      const authSecret = env.AUTH_SECRET?.trim();
      const authSalt = env.AUTH_SALT?.trim();
      if (!channelId || !channelSecret || !authSecret || !authSalt) {
        return Response.redirect(`${url.origin}/?auth_error=not_configured`, 302);
      }

      const state = crypto.randomUUID();
      const callbackUrl = `${url.origin}/api/auth/line/callback`;
      const authorizeUrl = new URL("https://access.line.me/oauth2/v2.1/authorize");
      authorizeUrl.searchParams.set("response_type", "code");
      authorizeUrl.searchParams.set("client_id", channelId);
      authorizeUrl.searchParams.set("redirect_uri", callbackUrl);
      authorizeUrl.searchParams.set("state", state);
      authorizeUrl.searchParams.set("scope", "openid");

      const isHttps = url.protocol === "https:";
      const secureAttr = isHttps ? "; Secure" : "";
      return new Response(null, {
        status: 302,
        headers: {
          Location: authorizeUrl.toString(),
          "Set-Cookie": `yl_oauth_state=${encodeURIComponent(state)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=300${secureAttr}`,
        },
      });
    }

    // GET /api/auth/line/callback（交換 Token 並轉為單向雜湊匿名識別碼）
    if (method === "GET" && path === "/auth/line/callback") {
      const channelId = env.LINE_CHANNEL_ID?.trim();
      const channelSecret = env.LINE_CHANNEL_SECRET?.trim();
      const authSecret = env.AUTH_SECRET?.trim();
      const authSalt = env.AUTH_SALT?.trim();
      const isHttps = url.protocol === "https:";
      const secureAttr = isHttps ? "; Secure" : "";
      const clearStateCookie = `yl_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureAttr}`;

      if (!channelId || !channelSecret || !authSecret || !authSalt) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=not_configured`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const oauthError = url.searchParams.get("error");
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state") || "";
      const cookies = parseCookies(request);
      const expectedState = cookies.yl_oauth_state || "";

      if (oauthError || !code || !state || !expectedState || !timingSafeEqual(state, expectedState)) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=cancelled`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const callbackUrl = `${url.origin}/api/auth/line/callback`;
      const tokenRes = await fetch("https://api.line.me/oauth2/v2.1/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: callbackUrl,
          client_id: channelId,
          client_secret: channelSecret,
        }),
      });

      if (!tokenRes.ok) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=token_failed`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const tokenData = (await tokenRes.json()) as { id_token?: string };
      if (!tokenData.id_token) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=no_id_token`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const verifyRes = await fetch("https://api.line.me/oauth2/v2.1/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          id_token: tokenData.id_token,
          client_id: channelId,
        }),
      });

      if (!verifyRes.ok) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=verify_failed`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const verifyData = (await verifyRes.json()) as { sub?: string };
      const lineSub = verifyData.sub?.trim();
      if (!lineSub) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${url.origin}/?auth_error=missing_sub`,
            "Set-Cookie": clearStateCookie,
          },
        });
      }

      const blindUserId = await deriveBlindUserId(authSalt, "line", lineSub);
      await ensureBlindUser(db, blindUserId, "line");
      const sessionCookie = await createSessionCookie(
        blindUserId,
        authSecret,
        isHttps
      );

      const headers = new Headers();
      headers.set("Location", `${url.origin}/?auth=ok`);
      headers.append("Set-Cookie", clearStateCookie);
      headers.append("Set-Cookie", sessionCookie);
      return new Response(null, { status: 302, headers });
    }

    // GET /api/bootstrap?clientId=...（公開端點：不回傳 deleted 與 reports 與他人 clientId）
    if (method === "GET" && path === "/bootstrap") {
      const clientId = (url.searchParams.get("clientId") || "").slice(0, 80);
      const sessionUserId = await getSessionUserId(request, env);
      const effectiveUserId = sessionUserId || clientId;

      const [issuesRes, photosRes, concernsRes] = await Promise.all([
        db
          .prepare(
            "SELECT id, serial_number, title, content, township, location_detail, category, status, concerns_count, created_by, created_at, updated_at FROM issues WHERE status != 'deleted' ORDER BY created_at DESC"
          )
          .all<IssueRow>(),
        db
          .prepare(
            "SELECT p.id, p.issue_id, p.url, p.sort_order FROM photos p INNER JOIN issues i ON p.issue_id = i.id WHERE i.status != 'deleted' ORDER BY p.sort_order ASC"
          )
          .all<PhotoRow>(),
        effectiveUserId
          ? db
              .prepare("SELECT issue_id FROM concerns WHERE user_id = ?")
              .bind(effectiveUserId)
              .all<{ issue_id: string }>()
          : Promise.resolve({ results: [] as { issue_id: string }[] }),
      ]);

      const photosByIssue = new Map<
        string,
        { id: string; url: string; sortOrder: number }[]
      >();
      for (const p of photosRes.results) {
        const list = photosByIssue.get(p.issue_id) ?? [];
        list.push({ id: p.id, url: p.url, sortOrder: p.sort_order });
        photosByIssue.set(p.issue_id, list);
      }

      const issues = issuesRes.results.map((row, idx) =>
        mapIssueRow(
          row,
          issuesRes.results.length - idx,
          photosByIssue.get(row.id) ?? []
        )
      );

      return json({
        issues,
        concernedIds: concernsRes.results.map((c) => c.issue_id),
      });
    }

    // GET /api/admin/bootstrap（管理員端點：需 X-Admin-Token）
    if (method === "GET" && path === "/admin/bootstrap") {
      const authError = await authorizeAdminWithRateLimit(
        request,
        env,
        db,
        "管理員驗證失敗或未設定 ADMIN_SECRET"
      );
      if (authError) return authError;

      const [issuesRes, photosRes, reportsRes] = await Promise.all([
        db
          .prepare(
            "SELECT id, serial_number, title, content, township, location_detail, category, status, concerns_count, created_by, created_at, updated_at FROM issues ORDER BY created_at DESC"
          )
          .all<IssueRow>(),
        db
          .prepare(
            "SELECT id, issue_id, url, sort_order FROM photos ORDER BY sort_order ASC"
          )
          .all<PhotoRow>(),
        db
          .prepare(
            "SELECT r.id, r.issue_id, i.title AS issue_title, r.reason, r.status, r.created_at FROM reports r LEFT JOIN issues i ON r.issue_id = i.id ORDER BY r.created_at DESC"
          )
          .all<ReportRow>(),
      ]);

      const photosByIssue = new Map<
        string,
        { id: string; url: string; sortOrder: number }[]
      >();
      for (const p of photosRes.results) {
        const list = photosByIssue.get(p.issue_id) ?? [];
        list.push({ id: p.id, url: p.url, sortOrder: p.sort_order });
        photosByIssue.set(p.issue_id, list);
      }

      const issues = issuesRes.results.map((row, idx) =>
        mapIssueRow(
          row,
          issuesRes.results.length - idx,
          photosByIssue.get(row.id) ?? []
        )
      );

      const reports = reportsRes.results.map((r) => ({
        id: r.id,
        issueId: r.issue_id,
        issueTitle: r.issue_title ?? "（已移除議題）",
        reason: r.reason,
        status: r.status,
        createdAt: r.created_at,
      }));

      return json({ issues, reports });
    }

    // POST /api/issues
    if (method === "POST" && path === "/issues") {
      const body = (await request.json()) as {
        clientId?: string;
        title?: string;
        content?: string;
        township?: string;
        locationDetail?: string;
        category?: string;
        photos?: string[];
      };

      const clientId = (body.clientId || "beta-anon").trim().slice(0, 80);
      const title = (body.title || "").trim();
      const content = (body.content || "").trim();
      const township = (body.township || "").trim();
      const category = (body.category || "").trim();
      const locationDetail = body.locationDetail?.trim().slice(0, 80) || null;

      if (title.length < 4 || title.length > 80) {
        return json({ error: "標題長度需介於 4 至 80 字之間" }, 400);
      }
      if (content.length < 10 || content.length > 1500) {
        return json({ error: "內容長度需介於 10 至 1500 字之間" }, 400);
      }
      if (!ALLOWED_TOWNSHIPS.has(township)) {
        return json({ error: "請選擇有效的雲林鄉鎮市" }, 400);
      }
      if (!ALLOWED_CATEGORIES.has(category)) {
        return json({ error: "請選擇有效的議題類別" }, 400);
      }

      // 基本防洗版速率限制：同一識別碼或同一網路位置每小時最多 5 則
      const sessionUserId = await getSessionUserId(request, env);
      if (env.LINE_CHANNEL_ID?.trim() && !sessionUserId) {
        return json({ error: "請先透過 LINE 匿名登入後再發聲" }, 401);
      }
      const effectiveUserId = sessionUserId || clientId;
      const ipHash = await getClientIpHash(request, env);
      const recentCountRow = await db
        .prepare(
          "SELECT COUNT(*) AS cnt FROM issues WHERE (created_by = ? OR ip_hash = ?) AND created_at >= datetime('now', '-1 hour')"
        )
        .bind(effectiveUserId, ipHash)
        .first<{ cnt: number }>();

      if (Number(recentCountRow?.cnt ?? 0) >= 5) {
        return json({ error: "發聲頻率過高，請稍候再試（每小時上限 5 則）" }, 429);
      }

      const safePhotos = Array.isArray(body.photos)
        ? body.photos
            .filter(
              (u) =>
                typeof u === "string" &&
                u.length <= 350_000 &&
                SAFE_DATA_IMAGE_RE.test(u)
            )
            .slice(0, 3)
        : [];

      if (sessionUserId) {
        await ensureBlindUser(db, sessionUserId, "line");
      } else {
        await ensureBetaUser(db, clientId);
      }

      const maxRow = await db
        .prepare("SELECT COALESCE(MAX(serial_number), 0) AS max_serial FROM issues")
        .first<{ max_serial: number }>();
      const nextSerial = Number(maxRow?.max_serial ?? 0) + 1;
      const issueId = `issue-${crypto.randomUUID().slice(0, 8)}`;
      const nowIso = new Date().toISOString();

      const statements: D1PreparedStatement[] = [
        db
          .prepare(
            "INSERT INTO issues (id, serial_number, title, content, township, location_detail, category, status, concerns_count, created_by, ip_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1, ?, ?, ?, ?)"
          )
          .bind(
            issueId,
            nextSerial,
            title,
            content,
            township,
            locationDetail,
            category,
            effectiveUserId,
            ipHash,
            nowIso,
            nowIso
          ),
        db
          .prepare(
            "INSERT OR IGNORE INTO concerns (id, issue_id, user_id, ip_hash, created_at) VALUES (?, ?, ?, ?, ?)"
          )
          .bind(crypto.randomUUID(), issueId, effectiveUserId, ipHash, nowIso),
      ];

      safePhotos.forEach((photoUrl, idx) => {
        statements.push(
          db
            .prepare(
              "INSERT INTO photos (id, issue_id, r2_key, url, sort_order, created_at) VALUES (?, ?, 'beta-inline', ?, ?, ?)"
            )
            .bind(crypto.randomUUID(), issueId, photoUrl, idx, nowIso)
        );
      });

      await db.batch(statements);

      return json(
        {
          issue: {
            id: issueId,
            serialNumber: nextSerial,
            title,
            content,
            township,
            locationDetail: locationDetail ?? undefined,
            category,
            status: "active",
            concernsCount: 1,
            weeklyConcernsCount: 1,
            monthlyConcernsCount: 1,
            createdBy: "anonymous",
            createdByName: `#${String(nextSerial).padStart(6, "0")}`,
            cropAvatarId: "nut",
            createdAt: nowIso,
            updatedAt: nowIso,
            photos: safePhotos.map((u, idx) => ({
              id: `${issueId}-p-${idx}`,
              url: u,
              sortOrder: idx,
            })),
          },
        },
        201
      );
    }

    // POST /api/issues/:id/concern
    const concernMatch = path.match(/^\/issues\/([^/]+)\/concern$/);
    if (method === "POST" && concernMatch) {
      const issueId = decodeURIComponent(concernMatch[1]);
      const body = (await request.json()) as { clientId?: string };
      const clientId = (body.clientId || "").trim().slice(0, 80);
      if (!clientId) {
        return json({ error: "缺少 clientId" }, 400);
      }

      const targetIssue = await db
        .prepare("SELECT id FROM issues WHERE id = ? AND status = 'active'")
        .bind(issueId)
        .first<{ id: string }>();
      if (!targetIssue) {
        return json({ error: "找不到該公開議題" }, 404);
      }

      const sessionUserId = await getSessionUserId(request, env);
      const effectiveUserId = sessionUserId || clientId;
      const ipHash = await getClientIpHash(request, env);

      if (sessionUserId) {
        await ensureBlindUser(db, sessionUserId, "line");
      } else {
        await ensureBetaUser(db, clientId);
      }

      const existing = await db
        .prepare(
          "SELECT id FROM concerns WHERE issue_id = ? AND user_id = ?"
        )
        .bind(issueId, effectiveUserId)
        .first<{ id: string }>();

      if (existing) {
        await db.batch([
          db
            .prepare("DELETE FROM concerns WHERE id = ?")
            .bind(existing.id),
          db
            .prepare(
              "UPDATE issues SET concerns_count = MAX(0, concerns_count - 1) WHERE id = ?"
            )
            .bind(issueId),
        ]);
      } else {
        // 第一層防洗票：速率限制（每分鐘最多 12 次）+ 同網路位置單題上限 3 票
        const [rateRow, ipCapRow] = await Promise.all([
          db
            .prepare(
              "SELECT COUNT(*) AS cnt FROM concerns WHERE ip_hash = ? AND created_at >= datetime('now', '-1 minute')"
            )
            .bind(ipHash)
            .first<{ cnt: number }>(),
          db
            .prepare(
              "SELECT COUNT(*) AS cnt FROM concerns WHERE issue_id = ? AND ip_hash = ?"
            )
            .bind(issueId, ipHash)
            .first<{ cnt: number }>(),
        ]);

        if (Number(rateRow?.cnt ?? 0) >= 12) {
          return json({ error: "點擊過於頻繁，請稍候一分鐘再試" }, 429);
        }
        if (Number(ipCapRow?.cnt ?? 0) >= 3) {
          return json(
            { error: "同一網路位置對此議題的支持已達封測上限，感謝您的參與！" },
            429
          );
        }

        await db.batch([
          db
            .prepare(
              "INSERT INTO concerns (id, issue_id, user_id, ip_hash, created_at) VALUES (?, ?, ?, ?, ?)"
            )
            .bind(
              crypto.randomUUID(),
              issueId,
              effectiveUserId,
              ipHash,
              new Date().toISOString()
            ),
          db
            .prepare(
              "UPDATE issues SET concerns_count = concerns_count + 1 WHERE id = ?"
            )
            .bind(issueId),
        ]);
      }

      const updated = await db
        .prepare("SELECT concerns_count FROM issues WHERE id = ?")
        .bind(issueId)
        .first<{ concerns_count: number }>();

      return json({
        concerned: !existing,
        concernsCount: updated?.concerns_count ?? 0,
      });
    }

    // POST /api/issues/:id/report
    const reportMatch = path.match(/^\/issues\/([^/]+)\/report$/);
    if (method === "POST" && reportMatch) {
      const issueId = decodeURIComponent(reportMatch[1]);
      const body = (await request.json()) as {
        clientId?: string;
        reason?: string;
      };
      const clientId = (body.clientId || "beta-anon").trim().slice(0, 80);
      const reason = (body.reason || "").trim();
      if (reason.length < 4 || reason.length > 300) {
        return json({ error: "檢舉原因需介於 4 至 300 字之間" }, 400);
      }

      const targetIssue = await db
        .prepare("SELECT id FROM issues WHERE id = ? AND status != 'deleted'")
        .bind(issueId)
        .first<{ id: string }>();
      if (!targetIssue) {
        return json({ error: "找不到該議題" }, 404);
      }

      const ipHash = await getClientIpHash(request, env);
      const recentReportRow = await db
        .prepare(
          "SELECT COUNT(*) AS cnt FROM security_events WHERE event_type = 'report_submit' AND ip_hash = ? AND created_at >= datetime('now', '-10 minutes')"
        )
        .bind(ipHash)
        .first<{ cnt: number }>();

      if (Number(recentReportRow?.cnt ?? 0) >= 5) {
        return json({ error: "檢舉頻率過高，請稍後再試" }, 429);
      }

      const sessionUserId = await getSessionUserId(request, env);
      const effectiveUserId = sessionUserId || clientId;

      if (sessionUserId) {
        await ensureBlindUser(db, sessionUserId, "line");
      } else {
        await ensureBetaUser(db, clientId);
      }

      const reportId = `report-${crypto.randomUUID().slice(0, 8)}`;
      const nowIso = new Date().toISOString();
      await db.batch([
        db
          .prepare(
            "INSERT INTO reports (id, issue_id, user_id, reason, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)"
          )
          .bind(reportId, issueId, effectiveUserId, reason, nowIso),
        db
          .prepare(
            "INSERT INTO security_events (id, event_type, ip_hash, created_at) VALUES (?, 'report_submit', ?, ?)"
          )
          .bind(crypto.randomUUID(), ipHash, nowIso),
      ]);

      return json({ ok: true, id: reportId }, 201);
    }

    // PATCH /api/issues/:id（需管理員驗證）
    const issuePatchMatch = path.match(/^\/issues\/([^/]+)$/);
    if (method === "PATCH" && issuePatchMatch) {
      const authError = await authorizeAdminWithRateLimit(
        request,
        env,
        db,
        "未授權的管理操作"
      );
      if (authError) return authError;

      const issueId = decodeURIComponent(issuePatchMatch[1]);
      const body = (await request.json()) as {
        title?: string;
        content?: string;
        status?: "active" | "archived" | "deleted";
      };

      const existing = await db
        .prepare("SELECT id, title, content, status FROM issues WHERE id = ?")
        .bind(issueId)
        .first<IssueRow>();

      if (!existing) {
        return json({ error: "找不到議題" }, 404);
      }

      const nextStatus =
        body.status === "active" ||
        body.status === "archived" ||
        body.status === "deleted"
          ? body.status
          : existing.status;

      await db
        .prepare(
          "UPDATE issues SET title = ?, content = ?, status = ?, updated_at = ? WHERE id = ?"
        )
        .bind(
          body.title?.trim().slice(0, 80) || existing.title,
          body.content?.trim().slice(0, 1500) || existing.content,
          nextStatus,
          new Date().toISOString(),
          issueId
        )
        .run();

      return json({ ok: true });
    }

    // PATCH /api/reports/:id（需管理員驗證）
    const reportPatchMatch = path.match(/^\/reports\/([^/]+)$/);
    if (method === "PATCH" && reportPatchMatch) {
      const authError = await authorizeAdminWithRateLimit(
        request,
        env,
        db,
        "未授權的管理操作"
      );
      if (authError) return authError;

      const reportId = decodeURIComponent(reportPatchMatch[1]);
      const body = (await request.json()) as {
        status?: "pending" | "resolved" | "dismissed";
      };
      if (
        body.status !== "pending" &&
        body.status !== "resolved" &&
        body.status !== "dismissed"
      ) {
        return json({ error: "無效的檢舉狀態" }, 400);
      }

      await db
        .prepare("UPDATE reports SET status = ? WHERE id = ?")
        .bind(body.status, reportId)
        .run();

      return json({ ok: true });
    }

    return json({ error: "Not Found" }, 404);
  } catch {
    return json({ error: "系統暫時無法處理請求，請稍後再試" }, 500);
  }
};
