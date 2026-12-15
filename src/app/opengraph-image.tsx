import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "雲林人講乎你聽｜咱的雲林，咱的聲音。";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: "linear-gradient(135deg, #ecfdf5 0%, #fafaf9 55%, #fff1f2 100%)",
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "#047857",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            雲
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              background: "#d1fae5",
              color: "#065f46",
              fontSize: "22px",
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
            雲林人講乎你聽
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
          <span>我要發聲 ・ 我也在乎 ・ 20 鄉鎮市民意彙整</span>
          <span style={{ color: "#047857", fontWeight: 700 }}>
            yunlin-voice
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
