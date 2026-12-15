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
        <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.563c-1.108-3.98-3.791-6.008-8.299-6.04-2.927.022-5.13.947-6.55 2.75-1.307 1.658-1.99 4.084-2.016 7.169.026 3.084.71 5.51 2.016 7.167 1.42 1.803 3.623 2.728 6.55 2.75 2.662-.019 4.65-.672 6.077-1.995 1.535-1.423 1.787-3.44 1.258-4.78-.342-.864-.978-1.518-1.84-1.92-.166 1.385-.625 2.534-1.367 3.413-1.01 1.196-2.426 1.832-4.104 1.843h-.05c-1.387 0-2.587-.488-3.382-1.374-.748-.834-1.11-1.958-1.02-3.164.172-2.297 1.988-3.927 4.628-4.155.97-.084 1.883-.036 2.724.138-.156-.882-.482-1.576-.972-2.063-.586-.583-1.427-.883-2.5-.893h-.03c-.96 0-1.97.284-2.677.968l-1.45-1.51c1.106-1.068 2.553-1.547 4.13-1.547h.045c1.66.015 3.01.515 4.01 1.487 1.073 1.044 1.682 2.55 1.812 4.485.838.395 1.555.94 2.118 1.63.84 1.032 1.24 2.38 1.12 3.803-.165 1.97-1.12 3.74-2.69 4.985-1.787 1.416-4.19 2.16-7.143 2.21zm.295-9.23c-.152 0-.308.006-.466.02-1.518.132-2.56.968-2.656 2.13-.047.628.135 1.19.512 1.584.4.417 1.012.647 1.724.647h.032c1.104-.007 1.984-.415 2.616-1.213.48-.607.787-1.404.916-2.376-.847-.523-1.78-.792-2.728-.792z" />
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
