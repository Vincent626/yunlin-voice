import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "雲林人講予你聽｜咱的雲林，咱的聲音。";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const nutBase64 = readFileSync(
    path.join(process.cwd(), "public", "nut-avatar.png")
  ).toString("base64");
  const nutDataUri = `data:image/png;base64,${nutBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "linear-gradient(135deg, #ecfdf5 0%, #fafaf9 55%, #fff1f2 100%)",
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg
            width="64"
            height="64"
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
            <path
              d="M31.8 11.2C32.9 12.4 33.5 13.9 33.5 15.5"
              stroke="#a7f3d0"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "#d1fae5",
              color: "#065f46",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            雲林民意溫度計
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#1c1917",
            }}
          >
            雲林人講予你聽
          </div>
          <div style={{ fontSize: "34px", color: "#57534e" }}>
            咱的雲林，咱的聲音。每一個在乎都可能帶來改變。
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e7e5e4",
            paddingTop: "24px",
            fontSize: "24px",
            color: "#57534e",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span>排隊發聲</span>
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "999px",
                background: "#a8a29e",
              }}
            />
            <span>我也在乎</span>
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "999px",
                background: "#a8a29e",
              }}
            />
            <span>把日常心聲變成公共待辦</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "999px",
                background: "#ffffff",
                border: "2px solid #fde68a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={nutDataUri}
                alt="小堅果"
                width={34}
                height={34}
                style={{ objectFit: "contain" }}
              />
            </div>
            <span style={{ color: "#047857", fontWeight: 700 }}>
              yunlin-voice.pages.dev
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
