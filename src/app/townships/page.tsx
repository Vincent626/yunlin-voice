"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Compass, Flame, History, MapPin, Search, Tag } from "lucide-react";
import {
  TOWNSHIP_ORIGIN_META,
  TOWNSHIP_ORIGIN_THEMES,
  YUNLIN_TOWNSHIP_PROFILES,
  type YunlinRegion,
} from "@/lib/township-profiles";
import { cn } from "@/lib/utils";

const REGIONS: Array<"全部" | YunlinRegion> = ["全部", "山線", "平原", "海線"];

const REGION_BADGE: Record<YunlinRegion, string> = {
  山線: "bg-emerald-50 text-emerald-800 border-emerald-200",
  平原: "bg-amber-50 text-amber-800 border-amber-200",
  海線: "bg-sky-50 text-sky-800 border-sky-200",
};

export default function TownshipsPage() {
  const [region, setRegion] = useState<"全部" | YunlinRegion>("全部");
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");

  const activeThemeTowns = useMemo(() => {
    if (!selectedTheme) return null;
    const found = TOWNSHIP_ORIGIN_THEMES.find((t) => t.label === selectedTheme);
    return found ? new Set<string>(found.towns) : null;
  }, [selectedTheme]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return YUNLIN_TOWNSHIP_PROFILES.filter((item) => {
      if (region !== "全部" && item.region !== region) return false;
      if (activeThemeTowns && !activeThemeTowns.has(item.name)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.oldName.toLowerCase().includes(q) ||
        item.tailo.toLowerCase().includes(q) ||
        item.categories.some((c) => c.toLowerCase().includes(q)) ||
        item.summary.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q)
      );
    });
  }, [region, activeThemeTowns, keyword]);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Compass className="h-3.5 w-3.5" />
              雲林縣 1 市・5 鎮・14 鄉
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              雲林 20 鄉鎮市簡介與命名由來
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
              {TOWNSHIP_ORIGIN_META.subtitle}。{TOWNSHIP_ORIGIN_META.note}
            </p>
          </div>

          <Link
            href="/ranking"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            <Flame className="h-3.5 w-3.5 text-rose-500" />
            前往熱度地圖排行
          </Link>
        </div>

        {/* 地名脈絡快速主題 */}
        <div className="mt-4 rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
              <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
              依地名脈絡探索
            </p>
            {selectedTheme && (
              <button
                type="button"
                onClick={() => setSelectedTheme(null)}
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                清除主題篩選
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TOWNSHIP_ORIGIN_THEMES.map((theme) => {
              const active = selectedTheme === theme.label;
              return (
                <button
                  key={theme.label}
                  type="button"
                  onClick={() =>
                    setSelectedTheme(active ? null : theme.label)
                  }
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition",
                    active
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "border border-stone-200 bg-white text-stone-600 hover:border-stone-300"
                  )}
                >
                  {theme.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  region === r
                    ? "bg-emerald-700 text-white shadow-2xs"
                    : "border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜尋鄉鎮、舊地名或特色…"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-1.5 pl-8 pr-3 text-xs text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          找不到符合條件的鄉鎮市，試著清空關鍵字或主題篩選看看。
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition hover:border-emerald-300"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="flex items-center gap-1.5 text-lg font-bold text-stone-900">
                        <MapPin className="h-4 w-4 text-emerald-700" />
                        {item.name}
                      </h2>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[0.6875rem] font-semibold",
                          REGION_BADGE[item.region]
                        )}
                      >
                        {item.region}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium tracking-wide text-stone-400">
                      {item.tailo}
                    </p>
                  </div>

                  <span className="rounded-lg bg-stone-100 px-2 py-1 text-[0.6875rem] font-medium text-stone-600">
                    舊稱：{item.oldName}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-50/80 px-2 py-0.5 text-[0.6875rem] font-medium text-emerald-800"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {cat}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-stone-700 sm:text-sm">
                  {item.summary}
                </p>

                <div className="mt-3 rounded-xl border border-stone-100 bg-stone-50/80 p-3">
                  <p className="flex items-center gap-1 text-[0.6875rem] font-bold text-emerald-800">
                    <History className="h-3 w-3" />
                    命名由來
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {item.origin}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
