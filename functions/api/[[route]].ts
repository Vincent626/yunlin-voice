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

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function ensureBetaUser(db: D1Database, clientId: string) {
  const safeId = clientId.slice(0, 80);
  await db
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, email, role, status) VALUES (?, ?, ?, 'user', 'active')"
    )
    .bind(safeId, "雲林縣民（封測）", `${safeId}@beta.yunlin-voice.local`)
    .run();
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
    // GET /api/bootstrap?clientId=...
    if (method === "GET" && path === "/bootstrap") {
      const clientId = url.searchParams.get("clientId") || "";

      const [issuesRes, photosRes, reportsRes, concernsRes] = await Promise.all([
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
        clientId
          ? db
              .prepare("SELECT issue_id FROM concerns WHERE user_id = ?")
              .bind(clientId)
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

      const issues = issuesRes.results.map((row, idx) => {
        const serial =
          row.serial_number ?? issuesRes.results.length - idx;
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
          createdBy: row.created_by,
          createdByName: `#${String(serial).padStart(6, "0")}`,
          cropAvatarId: "nut",
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          photos: photosByIssue.get(row.id) ?? [],
        };
      });

      const reports = reportsRes.results.map((r) => ({
        id: r.id,
        issueId: r.issue_id,
        issueTitle: r.issue_title ?? "（已移除議題）",
        reason: r.reason,
        status: r.status,
        createdAt: r.created_at,
      }));

      return json({
        issues,
        concernedIds: concernsRes.results.map((c) => c.issue_id),
        reports,
      });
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

      const clientId = (body.clientId || "beta-anon").trim();
      const title = (body.title || "").trim();
      const content = (body.content || "").trim();
      const township = (body.township || "").trim();
      const category = (body.category || "").trim();
      const locationDetail = body.locationDetail?.trim() || null;

      if (title.length < 4 || content.length < 10 || !township || !category) {
        return json({ error: "請完整填寫標題、內容、鄉鎮市與類別" }, 400);
      }

      await ensureBetaUser(db, clientId);

      const maxRow = await db
        .prepare("SELECT COALESCE(MAX(serial_number), 0) AS max_serial FROM issues")
        .first<{ max_serial: number }>();
      const nextSerial = Number(maxRow?.max_serial ?? 0) + 1;
      const issueId = `issue-${crypto.randomUUID().slice(0, 8)}`;
      const nowIso = new Date().toISOString();

      const statements: D1PreparedStatement[] = [
        db
          .prepare(
            "INSERT INTO issues (id, serial_number, title, content, township, location_detail, category, status, concerns_count, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1, ?, ?, ?)"
          )
          .bind(
            issueId,
            nextSerial,
            title,
            content,
            township,
            locationDetail,
            category,
            clientId,
            nowIso,
            nowIso
          ),
        db
          .prepare(
            "INSERT OR IGNORE INTO concerns (id, issue_id, user_id, created_at) VALUES (?, ?, ?, ?)"
          )
          .bind(crypto.randomUUID(), issueId, clientId, nowIso),
      ];

      const safePhotos = Array.isArray(body.photos)
        ? body.photos
            .filter((u) => typeof u === "string" && u.length <= 350_000)
            .slice(0, 3)
        : [];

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
            createdBy: clientId,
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
      const clientId = (body.clientId || "").trim();
      if (!clientId) {
        return json({ error: "缺少 clientId" }, 400);
      }

      await ensureBetaUser(db, clientId);

      const existing = await db
        .prepare(
          "SELECT id FROM concerns WHERE issue_id = ? AND user_id = ?"
        )
        .bind(issueId, clientId)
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
        await db.batch([
          db
            .prepare(
              "INSERT INTO concerns (id, issue_id, user_id, created_at) VALUES (?, ?, ?, ?)"
            )
            .bind(
              crypto.randomUUID(),
              issueId,
              clientId,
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
      const clientId = (body.clientId || "beta-anon").trim();
      const reason = (body.reason || "").trim();
      if (reason.length < 4) {
        return json({ error: "請簡述檢舉原因" }, 400);
      }

      await ensureBetaUser(db, clientId);

      const reportId = `report-${crypto.randomUUID().slice(0, 8)}`;
      const nowIso = new Date().toISOString();
      await db
        .prepare(
          "INSERT INTO reports (id, issue_id, user_id, reason, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)"
        )
        .bind(reportId, issueId, clientId, reason, nowIso)
        .run();

      return json({ ok: true, id: reportId }, 201);
    }

    // PATCH /api/issues/:id
    const issuePatchMatch = path.match(/^\/issues\/([^/]+)$/);
    if (method === "PATCH" && issuePatchMatch) {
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

      await db
        .prepare(
          "UPDATE issues SET title = ?, content = ?, status = ?, updated_at = ? WHERE id = ?"
        )
        .bind(
          body.title?.trim() || existing.title,
          body.content?.trim() || existing.content,
          body.status || existing.status,
          new Date().toISOString(),
          issueId
        )
        .run();

      return json({ ok: true });
    }

    // PATCH /api/reports/:id
    const reportPatchMatch = path.match(/^\/reports\/([^/]+)$/);
    if (method === "PATCH" && reportPatchMatch) {
      const reportId = decodeURIComponent(reportPatchMatch[1]);
      const body = (await request.json()) as {
        status?: "pending" | "resolved" | "dismissed";
      };
      if (!body.status) {
        return json({ error: "缺少 status" }, 400);
      }

      await db
        .prepare("UPDATE reports SET status = ? WHERE id = ?")
        .bind(body.status, reportId)
        .run();

      return json({ ok: true });
    }

    return json({ error: "Not Found" }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal Error";
    return json({ error: message }, 500);
  }
};
