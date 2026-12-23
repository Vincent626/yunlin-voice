import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "雲林人講予你聽｜咱的雲林，咱的聲音。",
    short_name: "雲林人講予你聽",
    description:
      "雲林縣民公共議題與民意蒐集平台。不吵架、不貼標籤，讓每一個在乎都能被看見。",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#047857",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
