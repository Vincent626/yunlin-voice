import { ImageResponse } from "next/og";
import { INITIAL_ISSUES } from "@/lib/mock-data";

export const alt = "雲林人講乎你聽 — 公共議題";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function IssueOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const issue = INITIAL_ISSUES.find((i) => i.id === id);

  const title = issue?.title ?? "雲林人講乎你聽｜公共議題";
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
          <span style={{ fontSize: "26px", fontWeight: 700, color: "#047857" }}>
            雲林人講乎你聽｜咱的雲林，咱的聲音
          </span>
          <div
            style={{
              padding: "10px 24px",
              borderRadius: "16px",
              background: "#ffe4e6",
              color: "#be123c",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            ♥ {concerns} 人也在乎
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
