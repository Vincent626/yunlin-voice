"use client";

import { useState } from "react";
import { AtSign, Check, Copy, Share2 } from "lucide-react";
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
        <AtSign className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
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
