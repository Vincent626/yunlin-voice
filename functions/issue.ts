interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface AssetFetcher {
  fetch(input: Request | string): Promise<Response>;
}

interface Env {
  DB?: D1Database;
  ASSETS: AssetFetcher;
}

interface IssueMetaRow {
  id: string;
  serial_number: number | null;
  title: string;
  content: string;
  township: string;
  category: string;
  concerns_count: number;
}

declare class HTMLRewriter {
  on(
    selector: string,
    handlers: {
      element?: (element: {
        setInnerContent(content: string): void;
        setAttribute(name: string, value: string): void;
      }) => void;
    }
  ): HTMLRewriter;
  transform(response: Response): Response;
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return env.ASSETS.fetch(request);
  }
  const assetResponse = await env.ASSETS.fetch(request);

  const url = new URL(request.url);
  const issueId = (url.searchParams.get("id") || "").trim().slice(0, 80);
  if (!issueId || !env.DB || !assetResponse.ok) {
    return assetResponse;
  }

  try {
    const row = await env.DB.prepare(
      "SELECT id, serial_number, title, content, township, category, concerns_count FROM issues WHERE id = ? AND status != 'deleted'"
    )
      .bind(issueId)
      .first<IssueMetaRow>();

    if (!row) {
      return assetResponse;
    }

    const ogTitle = `【${row.township}・${row.category}】${row.title}`;
    const cleanContent = row.content.replace(/\s+/g, " ").trim();
    const excerpt =
      cleanContent.length > 85
        ? `${cleanContent.slice(0, 85)}...`
        : cleanContent;
    const ogDesc = `${excerpt}（已有 ${row.concerns_count} 位雲林鄉親在乎）`;
    const ogUrl = `${url.origin}/issue?id=${encodeURIComponent(row.id)}`;

    const transformed = new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent(ogTitle);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute("content", ogDesc);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute("content", ogTitle);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute("content", ogDesc);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute("content", ogUrl);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute("content", ogTitle);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute("content", ogDesc);
        },
      })
      .transform(assetResponse);

    const headers = new Headers(transformed.headers);
    headers.set("Cache-Control", "public, max-age=60");
    headers.set("X-Issue-OG", "dynamic");
    return new Response(transformed.body, {
      status: transformed.status,
      headers,
    });
  } catch {
    return assetResponse;
  }
};
