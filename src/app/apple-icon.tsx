import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#047857",
        }}
      >
        <svg
          width="148"
          height="148"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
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
      </div>
    ),
    {
      ...size,
    }
  );
}
