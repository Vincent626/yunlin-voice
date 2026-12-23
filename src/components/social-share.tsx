"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialShareProps {
  title: string;
  text?: string;
  path?: string;
  compact?: boolean;
}

export function SocialShare({
  title,
  text,
  path,
  compact = false,
}: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window === "undefined") {
      return `https://yunlin-voice.pages.dev${path ?? ""}`;
    }
    return path
      ? `${window.location.origin}${path}`
      : window.location.href;
  };

  const handleCopy = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.alert(`請複製網址分享：${url}`);
    }
  };

  const handleNativeShare = async () => {
    const url = getShareUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: text ?? title,
          url,
        });
        return;
      } catch {
        // 使用者取消或瀏覽器不支援時改為複製
      }
    }
    await handleCopy();
  };

  const openShareWindow = (platform: "line" | "threads" | "facebook") => {
    const url = getShareUrl();
    const encodedUrl = encodeURIComponent(url);
    const shareText = encodeURIComponent(
      text ? `${title}｜${text}` : title
    );

    let target = "";
    if (platform === "line") {
      target = `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`;
    } else if (platform === "threads") {
      target = `https://www.threads.net/intent/post?text=${shareText}%20${encodedUrl}`;
    } else {
      target = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    }

    window.open(target, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        compact ? "text-xs" : "text-xs sm:text-sm"
      )}
    >
      <button
        type="button"
        onClick={() => openShareWindow("line")}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#06C755] px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:brightness-95"
      >
        <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2C6.48 2 2 5.58 2 10c0 3.06 2.13 5.73 5.33 7.11-.19.7-.69 2.53-.79 2.93-.12.49.18.48.38.35.16-.1 2.49-1.69 3.5-2.38.52.08 1.05.12 1.58.12 5.52 0 10-3.58 10-8.13C22 5.58 17.52 2 12 2z" />
        </svg>
        <span>LINE</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("threads")}
        className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:bg-stone-800"
      >
        <svg
          className="h-3.5 w-3.5 fill-current"
          viewBox="0 0 192 192"
          aria-hidden="true"
        >
          <path d="M141.537 88.9883C140.71 88.5919 139.87 88.2104 139.019 87.8451C137.537 60.5382 122.616 44.905 97.5619 44.745C97.4484 44.7443 97.3355 44.7443 97.222 44.7443C82.2364 44.7443 69.7731 51.1409 62.102 62.7807L75.881 72.2328C81.6116 63.5383 90.6052 61.6848 97.2286 61.6848C97.3051 61.6848 97.3819 61.6848 97.4576 61.6855C105.707 61.7381 111.932 64.1366 115.961 68.814C118.893 72.2193 120.854 76.925 121.825 82.8638C114.511 81.6207 106.601 81.2385 98.145 81.7233C74.3247 83.0954 59.0111 96.9879 60.0396 116.292C60.5615 126.084 65.4397 134.508 73.775 140.011C80.8224 144.663 89.899 146.938 99.3323 146.423C111.79 145.74 121.563 140.987 128.381 132.296C133.559 125.696 136.834 117.143 138.28 106.366C144.217 109.949 148.617 114.664 151.047 120.332C155.179 129.967 155.42 145.8 142.501 158.708C131.182 170.016 117.576 174.908 97.0135 175.059C74.2042 174.89 56.9538 167.575 45.7381 153.317C35.2355 139.966 29.8077 120.682 29.6052 96C29.8077 71.3178 35.2355 52.0336 45.7381 38.6827C56.9538 24.4249 74.2039 17.11 97.0132 16.9405C119.988 17.1113 137.539 24.4614 149.184 38.788C154.894 45.8136 159.199 54.6488 162.037 64.9503L178.184 60.6422C174.744 47.9622 169.331 37.0357 161.965 27.974C147.036 9.60668 125.202 0.195148 97.0695 0H96.9569C68.8816 0.19447 47.2921 9.6418 32.7883 28.0793C19.8819 44.4864 13.2244 67.3157 13.0007 95.9325L13 96L13.0007 96.0675C13.2244 124.684 19.8819 147.514 32.7883 163.921C47.2921 182.358 68.8816 191.806 96.9569 192H97.0695C122.03 191.827 139.624 185.292 154.118 170.811C173.081 151.866 172.51 128.119 166.26 113.541C161.776 103.087 153.227 94.5962 141.537 88.9883ZM98.4405 129.507C88.0005 130.095 77.1544 125.409 76.6196 115.372C76.2232 107.93 81.9158 99.626 99.0812 98.6368C101.047 98.5234 102.976 98.468 104.871 98.468C111.106 98.468 116.939 99.0737 122.242 100.233C120.264 124.935 108.662 128.946 98.4405 129.507Z" />
        </svg>
        <span>Threads</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("facebook")}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:brightness-95"
      >
        <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
        <span>FB</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 font-medium text-stone-700 shadow-2xs transition hover:bg-stone-50"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-emerald-700">已複製</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>複製</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleNativeShare}
        aria-label="更多分享方式"
        title="更多分享方式"
        className="inline-flex items-center justify-center rounded-full border border-stone-200 bg-stone-50 p-1.5 text-stone-600 transition hover:bg-stone-100"
      >
        <Share2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
