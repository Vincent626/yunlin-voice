import type { Metadata } from "next";
import { Noto_Serif_TC } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { VoiceProvider } from "@/components/voice-provider";
import "./globals.css";

const notoSerifTC = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  variable: "--font-serif-tc",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://yunlin-voice.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "雲林人講乎你聽｜咱的雲林，咱的聲音。",
  description:
    "雲林縣民公共議題與民意蒐集平台。每一個聲音都值得被聽見，每一個在乎都可能帶來改變。",
  openGraph: {
    title: "雲林人講乎你聽｜咱的雲林，咱的聲音。",
    description:
      "雲林縣民公共議題與民意蒐集平台。透過「我要發聲」與「我也在乎」，彙整雲林 20 鄉鎮市的真實民意。",
    type: "website",
    locale: "zh_TW",
    siteName: "雲林人講乎你聽",
  },
  twitter: {
    card: "summary_large_image",
    title: "雲林人講乎你聽｜咱的雲林，咱的聲音。",
    description:
      "雲林縣民公共議題與民意蒐集平台。每一個聲音都值得被聽見，每一個在乎都可能帶來改變。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant" className={notoSerifTC.variable}>
      <body className="min-h-screen antialiased">
        <VoiceProvider>
          <AppShell>{children}</AppShell>
        </VoiceProvider>
      </body>
    </html>
  );
}
