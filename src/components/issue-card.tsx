"use client";

import Link from "next/link";
import { Calendar, Camera, Heart, MapPin } from "lucide-react";
import { CropAvatar } from "@/components/crop-avatar";
import { useVoice } from "@/components/voice-provider";
import { cn, formatSerial, getIssueHref } from "@/lib/utils";
import type { Issue } from "@/lib/types";

interface IssueCardProps {
  issue: Issue;
  rank?: number;
  concernCountOverride?: number;
}

export function formatShortDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function IssueCard({
  issue,
  rank,
  concernCountOverride,
}: IssueCardProps) {
  const { concernedIds, toggleConcern } = useVoice();
  const isConcerned = concernedIds.includes(issue.id);
  const displayCount = concernCountOverride ?? issue.concernsCount;

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleConcern(issue.id);
    if (!res.ok && res.message) {
      window.alert(res.message);
    }
  };

  return (
    <article className="group rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {typeof rank === "number" && (
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-bold",
                  rank === 1
                    ? "bg-amber-100 text-amber-800"
                    : rank === 2
                    ? "bg-stone-200 text-stone-700"
                    : rank === 3
                    ? "bg-orange-100 text-orange-800"
                    : "bg-stone-100 text-stone-500"
                )}
              >
                #{rank}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800">
              <MapPin className="h-3 w-3" />
              {issue.township}
            </span>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-700">
              {issue.category}
            </span>
            {issue.photos.length > 0 && (
              <span className="inline-flex items-center gap-1 text-stone-400">
                <Camera className="h-3 w-3" />
                {issue.photos.length}
              </span>
            )}
          </div>

          <Link href={getIssueHref(issue.id)} className="mt-2.5 block">
            <h3 className="text-base font-bold leading-snug text-stone-900 group-hover:text-emerald-800 sm:text-lg">
              {issue.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
              {issue.content}
            </p>
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-stone-500">
            <span className="font-mono text-[0.6875rem] font-semibold text-emerald-800">
              {formatSerial(issue.serialNumber)}
            </span>
            <CropAvatar
              cropId={issue.cropAvatarId}
              township={issue.township}
              seed={issue.id}
              size="sm"
              showLabel
            />
            <span className="inline-flex items-center gap-1 text-stone-400">
              <Calendar className="h-3 w-3" />
              {formatShortDate(issue.createdAt)}
            </span>
            {issue.locationDetail && (
              <span className="truncate text-stone-400">
                地點：{issue.locationDetail}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isConcerned}
          className={cn(
            "flex shrink-0 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition sm:min-w-[76px]",
            isConcerned
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-stone-200 bg-stone-50 text-stone-700 hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-700"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition",
              isConcerned ? "fill-rose-500 text-rose-500" : "text-stone-400"
            )}
          />
          <span className="mt-1 tabular-nums">{displayCount}</span>
          <span className="text-[0.625rem] font-normal text-stone-500">
            {isConcerned ? "已在乎" : "我也在乎"}
          </span>
        </button>
      </div>
    </article>
  );
}
