"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  CalendarPlus,
  Heart,
  MapPin,
  Megaphone,
  MessageSquareText,
  Search,
  Tag,
  Thermometer,
  TrendingUp,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CategoryIcon } from "@/components/category-icon";
import { CreateIssueModal } from "@/components/create-issue-modal";
import { IssueCarousel } from "@/components/issue-carousel";
import { SocialShare } from "@/components/social-share";
import { useVoice } from "@/components/voice-provider";
import { ISSUE_CATEGORIES, YUNLIN_TOWNSHIPS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { issues, stats } = useVoice();

  const [createOpen, setCreateOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [township, setTownship] = useState<string>("全部鄉鎮");
  const [category, setCategory] = useState<string>("全部類別");
  const [sortBy, setSortBy] = useState<"concerns" | "latest">("concerns");

  const activeIssues = useMemo(
    () => issues.filter((i) => i.status === "active"),
    [issues]
  );

  // 本週雲林熱議焦點（列出全部 10 大類別，依累積在乎數由高到低排序）
  const hotCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of ISSUE_CATEGORIES) {
      map.set(c, 0);
    }
    let total = 0;
    for (const issue of activeIssues) {
      map.set(
        issue.category,
        (map.get(issue.category) ?? 0) + issue.concernsCount
      );
      total += issue.concernsCount;
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }));
  }, [activeIssues]);

  const filteredIssues = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return activeIssues
      .filter((i) => (township === "全部鄉鎮" ? true : i.township === township))
      .filter((i) => (category === "全部類別" ? true : i.category === category))
      .filter((i) => {
        if (!q) return true;
        return (
          i.title.toLowerCase().includes(q) ||
          i.content.toLowerCase().includes(q) ||
          (i.locationDetail?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        if (sortBy === "concerns") return b.concernsCount - a.concernsCount;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [activeIssues, keyword, township, category, sortBy]);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* 頂部主舞台：排隊發聲・民意卡片 + 輕量篩選 + 本週熱議焦點 */}
      <section id="issues-feed" className="space-y-4">
        {filteredIssues.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-stone-700">
              找不到符合條件的議題
            </p>
            <p className="mt-1 text-xs text-stone-500">
              試試看放寬篩選條件，或直接點擊「我要發聲」提出這個議題！
            </p>
          </div>
        ) : (
          <IssueCarousel
            title="排隊發聲・民意卡片"
            subtitle={`共 ${filteredIssues.length} 則鄉親心聲・切換下一位或點 ❤️ 表達在乎`}
            issues={filteredIssues}
          />
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜尋關鍵字：停車、公車、空污、長照…"
              className="w-full rounded-full border border-stone-200 bg-white py-2 pl-10 pr-4 text-sm text-stone-900 shadow-2xs placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <div className="relative flex min-w-0 items-center">
              <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone-400" />
              <select
                aria-label="篩選鄉鎮市"
                value={township}
                onChange={(e) => setTownship(e.target.value)}
                className="w-full truncate rounded-full border border-stone-200 bg-white py-2 pl-7 pr-2 text-xs font-medium text-stone-800 shadow-2xs focus:border-emerald-600 focus:outline-none sm:w-auto sm:pl-8 sm:pr-3.5 sm:text-sm"
              >
                <option value="全部鄉鎮">全部鄉鎮市</option>
                {YUNLIN_TOWNSHIPS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex min-w-0 items-center">
              <Tag className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone-400" />
              <select
                aria-label="篩選類別"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full truncate rounded-full border border-stone-200 bg-white py-2 pl-7 pr-2 text-xs font-medium text-stone-800 shadow-2xs focus:border-emerald-600 focus:outline-none sm:w-auto sm:pl-8 sm:pr-3.5 sm:text-sm"
              >
                <option value="全部類別">全部類別</option>
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === "concerns" ? "latest" : "concerns"
                )
              }
              className="inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-2xs hover:bg-stone-50 sm:px-3.5 sm:text-sm"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-stone-500" />
              {sortBy === "concerns" ? "最在乎" : "最新"}
            </button>
          </div>
        </div>

        {/* 本週雲林熱議焦點（直接連動上方卡片） */}
        <div className="rounded-2xl border border-stone-200/80 bg-white px-5 py-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-stone-700">
              <TrendingUp className="h-4 w-4 text-emerald-700" />
              本週雲林熱議焦點（點擊快速篩選）
            </p>
            {category !== "全部類別" && (
              <button
                type="button"
                onClick={() => setCategory("全部類別")}
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                顯示全部類別
              </button>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {hotCategories.map((cat) => {
              const active = category === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setCategory(active ? "全部類別" : cat.name)}
                  className={cn(
                    "rounded-xl border p-2.5 text-left transition",
                    active
                      ? "border-emerald-600 bg-emerald-50/70"
                      : "border-stone-200 bg-stone-50/60 hover:border-stone-300"
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-stone-900">
                      <CategoryIcon
                        category={cat.name}
                        className={cn(
                          "h-3.5 w-3.5",
                          active ? "text-emerald-700" : "text-stone-500"
                        )}
                      />
                      {cat.name}
                    </span>
                    <span className="tabular-nums font-semibold text-emerald-700">
                      {cat.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{
                        width: `${cat.pct > 0 ? Math.max(8, cat.pct) : 0}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 雲林民意溫度計 Hero */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-2xl bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 sm:rounded-full">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Thermometer className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
            雲林民意溫度計
          </span>
          <span className="hidden text-emerald-400 sm:inline">•</span>
          <span className="whitespace-nowrap">排隊發聲・公共待辦</span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <BrandLogo className="h-11 w-11 shrink-0 sm:h-14 sm:w-14" />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              雲林人講乎你聽
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-base">
              咱的雲林，咱的聲音。不吵架、不貼標籤，讓每一個在乎都能被看見、被統計。
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:px-6 sm:text-sm"
            >
              <Megaphone className="h-4 w-4 shrink-0" />
              我要發聲
            </button>
            <a
              href="#issues-feed"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-50 sm:px-5 sm:text-sm"
            >
              <Heart className="h-4 w-4 shrink-0 text-rose-500" />
              看大家在乎什麼
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-stone-500">分享給鄉親：</span>
            <SocialShare
              title="雲林人講乎你聽｜咱的雲林，咱的聲音。"
              text="把生活心聲變成雲林公共待辦事項"
              compact
            />
          </div>
        </div>

        {/* 精簡四格民意溫度計 */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-stone-100 pt-5 sm:grid-cols-4">
          <div className="rounded-2xl bg-stone-50 px-4 py-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <MessageSquareText className="h-3 w-3" />
              議題總數
            </p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-stone-900">
              {stats.totalIssues.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-stone-50 px-4 py-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <Users className="h-3 w-3" />
              參與縣民
            </p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-stone-900">
              {stats.participantsCount.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-stone-50 px-4 py-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <CalendarPlus className="h-3 w-3" />
              近 30 天新增
            </p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-emerald-700">
              {stats.monthlyNewIssues.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50/80 px-4 py-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-rose-700">
              <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
              累積在乎次數
            </p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-rose-700">
              {stats.totalConcerns.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      <CreateIssueModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </main>
  );
}
