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
        className="inline-flex items-center gap-1 rounded-full bg-[#06C755] px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:brightness-95"
      >
        <span>LINE</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("threads")}
        className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:bg-stone-800"
      >
        <span>Threads</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("facebook")}
        className="inline-flex items-center gap-1 rounded-full bg-[#1877F2] px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:brightness-95"
      >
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
