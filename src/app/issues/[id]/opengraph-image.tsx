import { ImageResponse } from "next/og";
import { INITIAL_ISSUES } from "@/lib/mock-data";

export const dynamic = "force-static";
export const alt = "雲林人講予你聽 — 公共議題";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return INITIAL_ISSUES.map((issue) => ({ id: issue.id }));
}

export default async function IssueOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const issue = INITIAL_ISSUES.find((i) => i.id === id);

  const title = issue?.title ?? "雲林人講予你聽｜公共議題";
  const township = issue?.township ?? "雲林縣";
  const category = issue?.category ?? "公共議題";
  const excerpt = issue
    ? issue.content.slice(0, 72) + (issue.content.length > 72 ? "…" : "")
    : "咱的雲林，咱的聲音。點擊查看詳情並按下我也在乎。";
  const concerns = issue?.concernsCount ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px",
          background: "linear-gradient(135deg, #fafaf9 0%, #ecfdf5 100%)",
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span
            style={{
              padding: "8px 20px",
              borderRadius: "999px",
              background: "#047857",
              color: "#ffffff",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            {township}
          </span>
          <span
            style={{
              padding: "8px 20px",
              borderRadius: "999px",
              background: "#e7e5e4",
              color: "#44403c",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            {category}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 800,
              lineHeight: 1.25,
              color: "#1c1917",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "28px", lineHeight: 1.45, color: "#57534e" }}>
            {excerpt}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #d6d3d1",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <svg
              width="42"
              height="42"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="40" height="40" rx="11" fill="#047857" />
              <path
                d="M11 13.5C11 11.567 12.567 10 14.5 10H25.5C27.433 10 29 11.567 29 13.5V22.5C29 24.433 27.433 26 25.5 26H18.2L13.5 29.8C12.85 30.32 11.9 29.86 11.9 29.02V26H14.5"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 13.5V23C11 24.657 12.343 26 14 26"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M20 22.3C20 22.3 15.6 19.45 15.6 16.55C15.6 15.2 16.65 14.2 17.95 14.2C18.8 14.2 19.55 14.68 20 15.38C20.45 14.68 21.2 14.2 22.05 14.2C23.35 14.2 24.4 15.2 24.4 16.55C24.4 19.45 20 22.3 20 22.3Z"
                fill="#fda4af"
              />
            </svg>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontSize: "26px",
                fontWeight: 700,
                color: "#047857",
              }}
            >
              <span>雲林人講予你聽</span>
              <span
                style={{
                  width: "2px",
                  height: "22px",
                  background: "#6ee7b7",
                }}
              />
              <span>咱的雲林，咱的聲音</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 24px",
              borderRadius: "16px",
              background: "#ffe4e6",
              color: "#be123c",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#be123c">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span>{concerns} 人也在乎</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
