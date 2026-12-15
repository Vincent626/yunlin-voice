"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
} from "lucide-react";
import { CropAvatar, getCropById } from "@/components/crop-avatar";
import { formatShortDate } from "@/components/issue-card";
import { useVoice } from "@/components/voice-provider";
import { cn, formatSerial } from "@/lib/utils";
import type { Issue } from "@/lib/types";

interface IssueCarouselProps {
  title: string;
  subtitle?: string;
  issues: Issue[];
}

const CARD_THEMES = [
  "from-emerald-900 via-emerald-800 to-teal-900",
  "from-stone-900 via-stone-800 to-emerald-950",
  "from-teal-950 via-emerald-900 to-stone-900",
  "from-slate-900 via-stone-900 to-emerald-900",
] as const;

export function IssueCarousel({ title, subtitle, issues }: IssueCarouselProps) {
  const { concernedIds, toggleConcern } = useVoice();
  const [activeIndex, setActiveIndex] = useState(0);

  // 篩選條件改變時確保索引不超出範圍
  useEffect(() => {
    if (activeIndex >= issues.length) {
      setActiveIndex(0);
    }
  }, [issues.length, activeIndex]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + issues.length) % issues.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % issues.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (issues.length === 0) return null;

  const safeIndex = Math.min(activeIndex, issues.length - 1);
  const remainingQueue = Math.max(0, issues.length - 1 - safeIndex);

  // 最多顯示前景 1 張 + 後方排隊 2 張，做出錯層堆疊效果
  const visibleLayers = [2, 1, 0]
    .map((offset) => {
      const idx = safeIndex + offset;
      if (idx >= issues.length) return null;
      return { issue: issues[idx], idx, offset };
    })
    .filter((item): item is { issue: Issue; idx: number; offset: number } =>
      Boolean(item)
    );

  const currentIssue = issues[safeIndex];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
              {title}
            </h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-800">
              第 {safeIndex + 1} / {issues.length} 位
            </span>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            {remainingQueue > 0
              ? `後方還有 ${remainingQueue} 則民意排隊等待被看見`
              : subtitle ?? "已瀏覽至最後一則排隊民意"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={issues.length <= 1}
            aria-label="上一位發聲"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 shadow-2xs transition hover:bg-stone-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">上一位</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={issues.length <= 1}
            aria-label="下一位發聲"
            className="inline-flex h-9 items-center gap-1 rounded-full bg-stone-900 px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-stone-800 disabled:opacity-40"
          >
            <span>下一位發聲</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 排隊堆疊單卡舞台 */}
      <div className="relative pb-6">
        <div className="relative mx-auto min-h-[300px] sm:min-h-[320px]">
          {visibleLayers.map(({ issue, idx, offset }) => {
            const isFront = offset === 0;
            const isConcerned = concernedIds.includes(issue.id);
            const gradient = CARD_THEMES[idx % CARD_THEMES.length];

            return (
              <article
                key={issue.id}
                style={{
                  transform: `translateY(${offset * 14}px) scale(${
                    1 - offset * 0.04
                  })`,
                  zIndex: 30 - offset * 10,
                }}
                className={cn(
                  "flex flex-col justify-between rounded-3xl bg-gradient-to-br p-6 text-white shadow-xl transition-all duration-300 ease-out sm:p-8",
                  gradient,
                  isFront
                    ? "relative opacity-100"
                    : "pointer-events-none absolute inset-x-0 top-0 select-none opacity-65"
                )}
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold backdrop-blur-xs">
                        <MapPin className="h-3 w-3" />
                        {issue.township}
                      </span>
                      <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-stone-100">
                        {issue.category}
                      </span>
                      {issue.locationDetail && (
                        <span className="hidden rounded-full bg-black/20 px-2.5 py-1 text-[11px] text-stone-200 sm:inline">
                          {issue.locationDetail}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-white/70">
                      {formatShortDate(issue.createdAt)}
                    </span>
                  </div>

                  <Link href={`/issues/${issue.id}`} className="mt-5 block">
                    <h3 className="text-xl font-extrabold leading-snug tracking-tight text-white transition hover:text-emerald-200 sm:text-2xl">
                      {issue.title}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-200/95 sm:text-base">
                      {issue.content}
                    </p>
                  </Link>
                </div>

                <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CropAvatar
                      cropId={issue.cropAvatarId}
                      township={issue.township}
                      seed={issue.id}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white sm:text-sm">
                        {formatSerial(issue.serialNumber)}・
                        {
                          getCropById(
                            issue.cropAvatarId,
                            issue.township,
                            issue.id
                          ).name
                        }
                      </p>
                      <Link
                        href={`/issues/${issue.id}`}
                        className="inline-flex items-center gap-1 text-xs text-emerald-200 hover:underline"
                      >
                        查看完整內容
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const res = toggleConcern(issue.id);
                      if (!res.ok && res.message) window.alert(res.message);
                    }}
                    aria-pressed={isConcerned}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition sm:text-sm",
                      isConcerned
                        ? "bg-rose-500 text-white shadow-sm"
                        : "bg-white/15 text-white backdrop-blur-xs hover:bg-white/25"
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        isConcerned ? "fill-white text-white" : "text-rose-300"
                      )}
                    />
                    <span>{isConcerned ? "已在乎" : "我也在乎"}</span>
                    <span className="tabular-nums">{issue.concernsCount}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 排隊進度點 */}
      {issues.length > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {issues.map((issue, idx) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`切換到第 ${idx + 1} 則議題`}
              className={cn(
                "h-2 rounded-full transition-all",
                idx === safeIndex
                  ? "w-6 bg-emerald-700"
                  : "w-2 bg-stone-300 hover:bg-stone-400"
              )}
            />
          ))}
        </div>
      )}

      {/* 保留當前顯示中的議題連結提示（無障礙） */}
      <span className="sr-only">{currentIssue.title}</span>
    </section>
  );
}
