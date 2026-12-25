"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  CalendarDays,
  Clock,
  Download,
  FileJson,
  Flame,
  MapPin,
  Trophy,
} from "lucide-react";
import { IssueCard } from "@/components/issue-card";
import { useVoice } from "@/components/voice-provider";
import { YunlinMap } from "@/components/yunlin-map";
import { exportIssuesToCsv } from "@/lib/export-issues";
import { cn } from "@/lib/utils";

type RankingRange = "week" | "month" | "all";

const RANGE_LABELS: Record<RankingRange, string> = {
  week: "本週熱門",
  month: "本月熱門",
  all: "全部累積",
};

export default function RankingPage() {
  const { issues } = useVoice();
  const [range, setRange] = useState<RankingRange>("week");
  const [selectedTownship, setSelectedTownship] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"concerns" | "latest">("concerns");

  const activeIssues = useMemo(
    () => issues.filter((i) => i.status === "active"),
    [issues]
  );

  const rankedIssues = useMemo(() => {
    return activeIssues
      .filter((i) =>
        selectedTownship ? i.township === selectedTownship : true
      )
      .sort((a, b) => {
        if (sortBy === "latest") {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
        if (range === "week")
          return b.weeklyConcernsCount - a.weeklyConcernsCount;
        if (range === "month")
          return b.monthlyConcernsCount - a.monthlyConcernsCount;
        return b.concernsCount - a.concernsCount;
      });
  }, [activeIssues, range, selectedTownship, sortBy]);

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-stone-900">
              <Flame className="h-6 w-6 text-amber-500" />
              雲林熱門排行
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              用「我也在乎」的累積數字，排雲林人此刻最想解決的公共待辦事項。
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-stone-100 p-1">
            {(Object.keys(RANGE_LABELS) as RankingRange[]).map((r) => {
              const Icon =
                r === "week" ? Clock : r === "month" ? CalendarDays : Trophy;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
                    range === r
                      ? "bg-white text-emerald-800 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {RANGE_LABELS[r]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 雲林縣 20 鄉鎮市互動熱度地圖 */}
      <YunlinMap
        issues={activeIssues}
        selectedTownship={selectedTownship}
        onSelectTownship={setSelectedTownship}
        range={range}
      />

      {/* 排行列表 */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1 font-medium text-stone-700">
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            {selectedTownship
              ? `${selectedTownship} 議題排行（共 ${rankedIssues.length} 筆）`
              : `全雲林議題排行（共 ${rankedIssues.length} 筆）`}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportIssuesToCsv(
                  rankedIssues,
                  selectedTownship ?? "全雲林"
                )
              }
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-2xs transition hover:bg-emerald-100"
            >
              <Download className="h-3.5 w-3.5" />
              匯出民意清單 (CSV)
            </button>
            <a
              href="/api/v1/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 shadow-2xs transition hover:bg-stone-50"
            >
              <FileJson className="h-3.5 w-3.5 text-stone-500" />
              開放資料 JSON
            </a>
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === "concerns" ? "latest" : "concerns"
                )
              }
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 shadow-2xs transition hover:bg-stone-50"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-stone-500" />
              {sortBy === "concerns" ? "依在乎數" : "依最新時間"}
            </button>

            {selectedTownship && (
              <button
                type="button"
                onClick={() => setSelectedTownship(null)}
                className="font-semibold text-emerald-700 hover:underline"
              >
                查看全縣排行
              </button>
            )}
          </div>
        </div>

        {rankedIssues.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">
            {selectedTownship} 目前尚無公開議題，歡迎回到首頁提出第一個聲音！
          </div>
        ) : (
          rankedIssues.map((issue, idx) => {
            const displayCount =
              range === "week"
                ? issue.weeklyConcernsCount
                : range === "month"
                ? issue.monthlyConcernsCount
                : issue.concernsCount;

            return (
              <IssueCard
                key={issue.id}
                issue={issue}
                rank={idx + 1}
                concernCountOverride={displayCount}
              />
            );
          })
        )}
      </div>
    </main>
  );
}
