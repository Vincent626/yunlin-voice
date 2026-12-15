"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Mic,
  Pause,
  Play,
  Users,
} from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CropAvatar, NUT_AVATAR } from "@/components/crop-avatar";
import { formatShortDate } from "@/components/issue-card";
import { useVoice } from "@/components/voice-provider";
import { getCategoryTheme } from "@/lib/category-themes";
import { cn, formatSerial, getIssueHref } from "@/lib/utils";
import type { Issue } from "@/lib/types";

interface IssueCarouselProps {
  title: string;
  subtitle?: string;
  issues: Issue[];
  isLoading?: boolean;
}

const AUTO_ADVANCE_MS = 6000;

const IDLE_RIPPLE_SPOTS = [
  { xPct: 84, yPct: 22 },
  { xPct: 18, yPct: 74 },
  { xPct: 78, yPct: 76 },
  { xPct: 24, yPct: 24 },
  { xPct: 54, yPct: 20 },
] as const;

export function IssueCarousel({
  title,
  subtitle,
  issues,
  isLoading = false,
}: IssueCarouselProps) {
  const { concernedIds, toggleConcern } = useVoice();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const rippleRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex >= issues.length) {
      setActiveIndex(0);
    }
  }, [issues.length, activeIndex]);

  const goPrev = useCallback(() => {
    if (issues.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + issues.length) % issues.length);
  }, [issues.length]);

  const goNext = useCallback(() => {
    if (issues.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % issues.length);
  }, [issues.length]);

  // 自動排隊輪播（滑鼠懸停或手動暫停時停止倒數）
  useEffect(() => {
    if (issues.length <= 1 || isPaused || isHovered) return;
    const timer = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [issues.length, isPaused, isHovered, goNext]);

  // 鍵盤左右鍵切換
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
  }, [goPrev, goNext]);

  // 切換卡片時將聲波重設到該卡片的柔和預設位置（不觸發多餘重繪）
  const resetRippleToIdle = useCallback(
    (cardEl?: HTMLElement | null) => {
      const ripple = rippleRef.current;
      if (!ripple) return;
      const spot = IDLE_RIPPLE_SPOTS[activeIndex % IDLE_RIPPLE_SPOTS.length];
      if (cardEl) {
        const x = (cardEl.clientWidth * spot.xPct) / 100;
        const y = (cardEl.clientHeight * spot.yPct) / 100;
        ripple.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      } else {
        ripple.style.transform = `translate3d(280px, 80px, 0) translate(-50%, -50%)`;
      }
    },
    [activeIndex]
  );

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const ripple = rippleRef.current;
    const cardEl = ripple?.parentElement ?? null;
    resetRippleToIdle(cardEl);
  }, [activeIndex, resetRippleToIdle]);

  const handleCardMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (rippleRef.current) {
          rippleRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        }
      });
    },
    []
  );

  const handleCardMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      resetRippleToIdle(e.currentTarget);
    },
    [resetRippleToIdle]
  );

  if (isLoading) {
    return (
      <section className="space-y-4" aria-busy="true" aria-label="載入發聲卡片中">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div className="space-y-1.5">
            <div className="h-7 w-48 animate-pulse rounded-full bg-stone-200" />
            <div className="h-4 w-60 animate-pulse rounded-full bg-stone-200/80" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-9 w-16 animate-pulse rounded-full bg-stone-200" />
            <div className="h-9 w-24 animate-pulse rounded-full bg-stone-300" />
          </div>
        </div>

        <div className="relative pb-7">
          <div className="relative mx-auto h-[340px] sm:h-[360px]">
            <div
              style={{ transform: "translateY(28px) scale(0.92)", zIndex: 10 }}
              className="pointer-events-none absolute inset-0 h-full rounded-3xl bg-emerald-950/35"
            />
            <div
              style={{ transform: "translateY(14px) scale(0.96)", zIndex: 20 }}
              className="pointer-events-none absolute inset-0 h-full rounded-3xl bg-emerald-900/55"
            />
            <div
              style={{ zIndex: 30 }}
              className="relative flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 shadow-xl sm:p-8"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-28 animate-pulse rounded-full bg-white/15" />
                  <div className="h-6 w-16 animate-pulse rounded-full bg-white/15" />
                  <div className="h-6 w-14 animate-pulse rounded-full bg-white/10" />
                </div>
                <div className="h-7 w-4/5 animate-pulse rounded-xl bg-white/20" />
                <div className="space-y-2">
                  <div className="h-4 w-full animate-pulse rounded-lg bg-white/15" />
                  <div className="h-4 w-11/12 animate-pulse rounded-lg bg-white/15" />
                  <div className="h-4 w-3/4 animate-pulse rounded-lg bg-white/15" />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 pt-4">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-28 animate-pulse rounded bg-white/20" />
                    <div className="h-3 w-20 animate-pulse rounded bg-white/15" />
                  </div>
                </div>
                <div className="h-10 w-28 animate-pulse rounded-full bg-white/20" />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3 shadow-2xs">
          <div className="h-3.5 w-40 animate-pulse rounded bg-stone-200" />
          <div className="mt-2 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-8 w-28 animate-pulse rounded-full bg-stone-100"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (issues.length === 0) return null;

  const safeIndex = Math.min(activeIndex, issues.length - 1);
  const remainingQueue = Math.max(0, issues.length - 1 - safeIndex);
  const currentIssue = issues[safeIndex];

  // 前景 1 張 + 後方排隊 2 張做錯層堆疊
  const visibleLayers = [2, 1, 0]
    .map((offset) => {
      const idx = safeIndex + offset;
      if (idx >= issues.length) return null;
      return { issue: issues[idx], idx, offset };
    })
    .filter((item): item is { issue: Issue; idx: number; offset: number } =>
      Boolean(item)
    );

  // 接下來排隊中的 4 位鄉親預覽
  const upcomingQueue = issues
    .map((issue, idx) => ({ issue, idx }))
    .filter(({ idx }) => idx !== safeIndex)
    .slice(0, 4);

  return (
    <section
      className="space-y-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
              <Mic className="h-5 w-5 text-emerald-700" />
              {title}
            </h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-800">
              第 {safeIndex + 1} / {issues.length} 位
            </span>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            {remainingQueue > 0
              ? `後方還有 ${remainingQueue} 則鄉親心聲排隊等待被看見`
              : subtitle ?? "已瀏覽至最後一則排隊民意"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {issues.length > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "繼續自動輪播" : "暫停自動輪播"}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-stone-200 bg-white px-3 text-xs font-medium text-stone-600 shadow-2xs transition hover:bg-stone-50"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">繼續</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-stone-500" />
                  <span className="hidden sm:inline">暫停</span>
                </>
              )}
            </button>
          )}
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

      {/* 排隊發聲舞台（固定高度確保切換與堆疊零錯位） */}
      <div className="relative pb-7">
        <div className="relative mx-auto h-[340px] sm:h-[360px]">
          {visibleLayers.map(({ issue, offset }) => {
            const isFront = offset === 0;
            const isConcerned = concernedIds.includes(issue.id);
            const theme = getCategoryTheme(issue.category);

            return (
              <article
                key={issue.id}
                onMouseMove={isFront ? handleCardMouseMove : undefined}
                onMouseLeave={isFront ? handleCardMouseLeave : undefined}
                style={{
                  background: theme.cardGradient,
                  transform: `translateY(${offset * 14}px) scale(${
                    1 - offset * 0.04
                  })`,
                  zIndex: 30 - offset * 10,
                }}
                className={cn(
                  "flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 text-white shadow-xl transition-all duration-300 ease-out sm:p-8",
                  isFront
                    ? "relative opacity-100"
                    : "pointer-events-none absolute inset-0 select-none opacity-65"
                )}
              >
                {/* 頂部自動輪播進度條 */}
                {isFront && issues.length > 1 && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-white/10">
                    <div
                      key={`${issue.id}-${isPaused || isHovered}`}
                      className={cn(
                        "h-full bg-emerald-400",
                        isPaused || isHovered
                          ? "w-0"
                          : "animate-queue-progress"
                      )}
                    />
                  </div>
                )}

                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

                {/* 音波擴散視覺效果（GPU translate3d 零重繪跟隨游標） */}
                {isFront && (
                  <div
                    ref={rippleRef}
                    aria-hidden="true"
                    style={{
                      left: 0,
                      top: 0,
                      transform: "translate3d(280px, 80px, 0) translate(-50%, -50%)",
                      willChange: "transform",
                    }}
                    className="pointer-events-none absolute flex h-44 w-44 items-center justify-center"
                  >
                    <span className="animate-soundwave-ring absolute h-20 w-20 rounded-full border border-emerald-300/35" />
                    <span
                      className="animate-soundwave-ring absolute h-20 w-20 rounded-full border border-emerald-200/25"
                      style={{ animationDelay: "1.1s" }}
                    />
                    <span
                      className="animate-soundwave-ring absolute h-20 w-20 rounded-full border border-white/20"
                      style={{ animationDelay: "2.2s" }}
                    />
                  </div>
                )}

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-200">
                        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                        </span>
                        正在發聲中・{formatSerial(issue.serialNumber)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-semibold backdrop-blur-xs">
                        <MapPin className="h-3 w-3" />
                        {issue.township}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-medium text-stone-100">
                        <CategoryIcon category={issue.category} className="h-3 w-3" />
                        {issue.category}
                      </span>
                    </div>
                    <span className="text-xs text-white/70">
                      {formatShortDate(issue.createdAt)}
                    </span>
                  </div>

                  <Link href={getIssueHref(issue.id)} className="mt-4 block">
                    <h3 className="line-clamp-2 text-xl font-extrabold leading-snug tracking-tight text-white transition hover:text-emerald-200 sm:text-2xl">
                      {issue.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-stone-200/95 sm:text-base">
                      {issue.content}
                    </p>
                  </Link>
                </div>

                <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CropAvatar size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white sm:text-sm">
                        {formatSerial(issue.serialNumber)}・{NUT_AVATAR.name}
                      </p>
                      <Link
                        href={getIssueHref(issue.id)}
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

      {/* 接下來排隊等候列 */}
      {upcomingQueue.length > 0 && (
        <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3 shadow-2xs">
          <p className="flex items-center gap-1.5 text-[0.6875rem] font-bold text-stone-500">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            接下來排隊中的鄉親（點擊切換觀看）
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {upcomingQueue.map(({ issue, idx }) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-emerald-600 hover:bg-emerald-50"
              >
                <CropAvatar size="sm" />
                <span className="font-mono font-semibold text-emerald-800">
                  {formatSerial(issue.serialNumber)}
                </span>
                <span className="text-stone-500">{issue.township}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <span className="sr-only">{currentIssue.title}</span>
    </section>
  );
}
