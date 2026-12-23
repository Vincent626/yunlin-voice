"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, MessageSquareText, RotateCcw } from "lucide-react";
import { YUNLIN_MAP_PATHS, YUNLIN_MAP_VIEWBOX } from "@/lib/yunlin-map-paths";
import { cn, getIssueHref } from "@/lib/utils";
import { TOWNSHIP_TAILO } from "@/lib/constants";
import type { Issue } from "@/lib/types";

interface YunlinMapProps {
  issues: Issue[];
  selectedTownship: string | null;
  onSelectTownship: (township: string | null) => void;
  range: "week" | "month" | "all";
}

function getHeatColor(value: number, max: number): string {
  if (value <= 0 || max <= 0) return "#f5f5f4"; // stone-100
  const ratio = value / max;
  if (ratio >= 0.75) return "#047857"; // emerald-700
  if (ratio >= 0.5) return "#10b981"; // emerald-500
  if (ratio >= 0.25) return "#6ee7b7"; // emerald-300
  return "#d1fae5"; // emerald-100
}

function getTextColor(value: number, max: number): string {
  if (value <= 0 || max <= 0) return "#57534e";
  const ratio = value / max;
  return ratio >= 0.5 ? "#ffffff" : "#1c1917";
}

export function YunlinMap({
  issues,
  selectedTownship,
  onSelectTownship,
  range,
}: YunlinMapProps) {
  const [hoveredTownship, setHoveredTownship] = useState<string | null>(null);

  const getConcernValue = (issue: Issue) =>
    range === "week"
      ? issue.weeklyConcernsCount
      : range === "month"
      ? issue.monthlyConcernsCount
      : issue.concernsCount;

  const { statsByTownship, maxConcerns, countyWideStats } = useMemo(() => {
    const map = new Map<
      string,
      { count: number; concerns: number; topIssue?: Issue }
    >();

    for (const issue of issues) {
      const c = getConcernValue(issue);
      const prev = map.get(issue.township) ?? { count: 0, concerns: 0 };
      const nextTop =
        !prev.topIssue || c > getConcernValue(prev.topIssue)
          ? issue
          : prev.topIssue;
      map.set(issue.township, {
        count: prev.count + 1,
        concerns: prev.concerns + c,
        topIssue: nextTop,
      });
    }

    let max = 0;
    for (const t of YUNLIN_MAP_PATHS) {
      const val = map.get(t.name)?.concerns ?? 0;
      if (val > max) max = val;
    }

    return {
      statsByTownship: map,
      maxConcerns: max,
      countyWideStats: map.get("全縣性") ?? { count: 0, concerns: 0 },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issues, range]);

  const inspectedName = hoveredTownship ?? selectedTownship;
  const inspectedStats = inspectedName
    ? statsByTownship.get(inspectedName) ?? { count: 0, concerns: 0 }
    : null;

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 text-base font-bold text-stone-900 sm:text-lg">
            <MapPin className="h-4 w-4 text-emerald-700" />
            雲林縣 20 鄉鎮市民意熱度地圖
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            點擊地圖任一鄉鎮即可篩選下方排行，顏色越深代表累積在乎數越高
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onSelectTownship(
                selectedTownship === "全縣性" ? null : "全縣性"
              )
            }
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition",
              selectedTownship === "全縣性"
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            )}
          >
            全縣性議題（{countyWideStats.count}）
          </button>

          {selectedTownship && (
            <button
              type="button"
              onClick={() => onSelectTownship(null)}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 hover:bg-stone-50"
            >
              <RotateCcw className="h-3 w-3" />
              顯示全部
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        {/* SVG 地圖本體 */}
        <div className="relative rounded-2xl border border-stone-100 bg-stone-50/70 p-2 lg:col-span-8">
          <svg
            viewBox={YUNLIN_MAP_VIEWBOX}
            className="h-auto w-full select-none"
            role="img"
            aria-label="雲林縣 20 鄉鎮市民意熱度互動地圖"
          >
            {YUNLIN_MAP_PATHS.map((town) => {
              const stat = statsByTownship.get(town.name);
              const concerns = stat?.concerns ?? 0;
              const isSelected = selectedTownship === town.name;
              const isHovered = hoveredTownship === town.name;
              const fill = getHeatColor(concerns, maxConcerns);
              const textColor = getTextColor(concerns, maxConcerns);

              return (
                <g
                  key={town.name}
                  className="cursor-pointer transition-opacity"
                  onMouseEnter={() => setHoveredTownship(town.name)}
                  onMouseLeave={() => setHoveredTownship(null)}
                  onClick={() =>
                    onSelectTownship(isSelected ? null : town.name)
                  }
                >
                  <path
                    d={town.d}
                    fill={fill}
                    stroke={concerns > 0 ? "#ffffff" : "#cbd5e1"}
                    strokeWidth={1.4}
                    className="transition-colors duration-200"
                  />
                  <text
                    x={town.cx}
                    y={town.cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={textColor}
                    fontSize={town.name === "林內鄉" || town.name === "褒忠鄉" ? "11" : "12"}
                    fontWeight="700"
                    pointerEvents="none"
                  >
                    {town.name.replace(/[鄉鎮市]$/, "")}
                  </text>
                </g>
              );
            })}

            {/* 頂層高亮外框：避免被相鄰鄉鎮圖層遮蓋 */}
            {YUNLIN_MAP_PATHS.filter(
              (t) => t.name === hoveredTownship || t.name === selectedTownship
            ).map((town) => {
              const isSelected = selectedTownship === town.name;
              return (
                <path
                  key={`highlight-${town.name}`}
                  d={town.d}
                  fill="none"
                  stroke={isSelected ? "#be123c" : "#064e3b"}
                  strokeWidth={isSelected ? 3 : 2.2}
                  pointerEvents="none"
                />
              );
            })}
          </svg>

          {/* 圖例 */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-[0.6875rem] text-stone-500">
            <span>點擊鄉鎮可切換篩選</span>
            <div className="flex items-center gap-1.5">
              <span>低</span>
              <span className="h-3 w-4 rounded-xs border border-stone-200 bg-[#f5f5f4]" />
              <span className="h-3 w-4 rounded-xs bg-[#d1fae5]" />
              <span className="h-3 w-4 rounded-xs bg-[#6ee7b7]" />
              <span className="h-3 w-4 rounded-xs bg-[#10b981]" />
              <span className="h-3 w-4 rounded-xs bg-[#047857]" />
              <span>高</span>
            </div>
          </div>
        </div>

        {/* 右側鄉鎮即時資訊面板 */}
        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 lg:col-span-4">
          {inspectedName && inspectedStats ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                    <MapPin className="h-3.5 w-3.5" />
                    {inspectedName}
                  </span>
                  {TOWNSHIP_TAILO[inspectedName] && (
                    <span className="text-[0.6875rem] font-medium tracking-wide text-stone-500">
                      {TOWNSHIP_TAILO[inspectedName]}
                    </span>
                  )}
                </div>
                {selectedTownship === inspectedName && (
                  <span className="text-[0.6875rem] font-semibold text-rose-600">
                    已鎖定篩選
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white p-3">
                  <p className="flex items-center gap-1 text-[0.6875rem] text-stone-500">
                    <MessageSquareText className="h-3 w-3" />
                    議題數
                  </p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums text-stone-900">
                    {inspectedStats.count}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="flex items-center gap-1 text-[0.6875rem] text-rose-600">
                    <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
                    在乎總數
                  </p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums text-rose-600">
                    {inspectedStats.concerns.toLocaleString()}
                  </p>
                </div>
              </div>

              {inspectedStats.topIssue ? (
                <div className="rounded-xl border border-stone-200 bg-white p-3">
                  <p className="text-[0.6875rem] font-semibold text-stone-400">
                    本區最受關注議題
                  </p>
                  <Link
                    href={getIssueHref(inspectedStats.topIssue.id)}
                    className="mt-1 block text-xs font-bold leading-snug text-stone-800 hover:text-emerald-700"
                  >
                    {inspectedStats.topIssue.title}
                  </Link>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-stone-200 bg-white p-3 text-xs text-stone-500">
                  此鄉鎮目前尚無公開議題，歡迎回到首頁點擊「我要發聲」成為第一位發聲的鄉親！
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2 py-4 text-center">
              <MapPin className="mx-auto h-7 w-7 text-emerald-700/70" />
              <p className="text-sm font-bold text-stone-800">
                探索雲林各鄉鎮民意
              </p>
              <p className="text-xs leading-relaxed text-stone-500">
                將滑鼠移至或點擊左側地圖任一鄉鎮市，即可查看該區議題數量、在乎熱度與最受關注焦點。
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
