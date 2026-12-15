"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, Flame, MapPin, Trophy } from "lucide-react";
import { IssueCard } from "@/components/issue-card";
import { useVoice } from "@/components/voice-provider";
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

  const activeIssues = useMemo(
    () => issues.filter((i) => i.status === "active"),
    [issues]
  );

  const rankedIssues = useMemo(() => {
    return [...activeIssues].sort((a, b) => {
      if (range === "week") return b.weeklyConcernsCount - a.weeklyConcernsCount;
      if (range === "month")
        return b.monthlyConcernsCount - a.monthlyConcernsCount;
      return b.concernsCount - a.concernsCount;
    });
  }, [activeIssues, range]);

  const townshipStats = useMemo(() => {
    const map = new Map<string, { count: number; concerns: number }>();
    for (const issue of activeIssues) {
      const prev = map.get(issue.township) ?? { count: 0, concerns: 0 };
      map.set(issue.township, {
        count: prev.count + 1,
        concerns: prev.concerns + issue.concernsCount,
      });
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1].concerns - a[1].concerns)
      .slice(0, 6);
  }, [activeIssues]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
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

        {/* 地區熱度統計摘要 */}
        <div className="mt-5 border-t border-stone-100 pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-stone-500">
            <MapPin className="h-3.5 w-3.5" />
            各鄉鎮累積關注熱度（前 6 區）
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {townshipStats.map(([name, stat]) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-stone-800">{name}</span>
                <span className="tabular-nums text-stone-500">
                  {stat.count} 題・❤️ {stat.concerns}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {rankedIssues.map((issue, idx) => {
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
        })}
      </div>
    </main>
  );
}
