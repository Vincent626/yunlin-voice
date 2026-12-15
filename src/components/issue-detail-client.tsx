"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Flag,
  Heart,
  MapPin,
  Share2,
} from "lucide-react";
import { formatShortDate } from "@/components/issue-card";
import { CropAvatar } from "@/components/crop-avatar";
import { useVoice } from "@/components/voice-provider";
import { cn, formatSerial } from "@/lib/utils";

export function IssueDetailClient({ id }: { id: string }) {
  const { issues, concernedIds, toggleConcern, reportIssue } = useVoice();

  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  const issue = issues.find((i) => i.id === id && i.status !== "deleted");

  if (!issue) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-base font-semibold text-stone-800">
          找不到這筆議題，可能已被封存或移除。
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          回到首頁
        </Link>
      </main>
    );
  }

  const isConcerned = concernedIds.includes(issue.id);

  const handleConcern = () => {
    const res = toggleConcern(issue.id);
    if (!res.ok && res.message) {
      window.alert(res.message);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.alert("請複製瀏覽器網址列分享給雲林鄉親！");
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 4) {
      setReportMsg("請簡述檢舉原因（至少 4 個字）。");
      return;
    }
    const res = reportIssue(issue.id, reportReason);
    if (!res.ok) {
      setReportMsg(res.message ?? "檢舉失敗");
      return;
    }
    setReportReason("");
    setReportOpen(false);
    setReportMsg("已收到您的通報，管理員將於後台審核處理。");
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        返回議題列表
      </Link>

      <article className="mt-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800">
            <MapPin className="h-3.5 w-3.5" />
            {issue.township}
          </span>
          <span className="rounded-full bg-stone-100 px-3 py-1 font-medium text-stone-700">
            {issue.category}
          </span>
          {issue.status === "archived" && (
            <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">
              已封存
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-extrabold leading-snug text-stone-900 sm:text-3xl">
          {issue.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-500">
          <span className="inline-flex items-center gap-2">
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
              {formatSerial(issue.serialNumber)}
            </span>
            <CropAvatar
              cropId={issue.cropAvatarId}
              township={issue.township}
              seed={issue.id}
              size="md"
              showLabel
            />
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            發聲日期：{formatShortDate(issue.createdAt)}
          </span>
          {issue.locationDetail && (
            <span>具體地點：{issue.locationDetail}</span>
          )}
        </div>

        <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-stone-800">
          {issue.content}
        </div>

        {issue.photos.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {issue.photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={`${issue.title} 現場照片 ${idx + 1}`}
                  className="h-48 w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-6">
          <button
            type="button"
            onClick={handleConcern}
            aria-pressed={isConcerned}
            className={cn(
              "inline-flex items-center gap-2.5 rounded-xl border px-5 py-3 text-sm font-bold transition",
              isConcerned
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-stone-300 bg-white text-stone-800 hover:border-rose-300 hover:bg-rose-50/60 hover:text-rose-700"
            )}
          >
            <Heart
              className={cn(
                "h-5 w-5",
                isConcerned ? "fill-rose-500 text-rose-500" : "text-stone-400"
              )}
            />
            <span>{isConcerned ? "我也在乎（已表態）" : "我也在乎"}</span>
            <span className="rounded-lg bg-white/80 px-2 py-0.5 tabular-nums text-rose-700 shadow-2xs">
              {issue.concernsCount}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  已複製連結
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  分享議題
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-medium text-stone-500 hover:bg-stone-50 hover:text-stone-800"
            >
              <Flag className="h-3.5 w-3.5" />
              檢舉
            </button>
          </div>
        </div>

        {reportMsg && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {reportMsg}
          </p>
        )}

        {reportOpen && (
          <form
            onSubmit={handleReportSubmit}
            className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4"
          >
            <label className="block text-xs font-semibold text-stone-700">
              通報原因（廣告、個資外洩或人身攻擊）
            </label>
            <textarea
              rows={2}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="請簡述需要管理員協助的原因…"
              className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-lg px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-200"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-lg bg-stone-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-900"
              >
                送出通報
              </button>
            </div>
          </form>
        )}
      </article>
    </main>
  );
}
