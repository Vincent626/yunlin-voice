export interface CategoryTheme {
  cardGradient: string;
  iconColor: string;
  barColor: string;
  activeBorder: string;
  activeBg: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  交通: {
    cardGradient: "linear-gradient(135deg, #1e3a5f 0%, #0f2942 58%, #0c1f33 100%)",
    iconColor: "text-sky-700",
    barColor: "bg-sky-600",
    activeBorder: "border-sky-600",
    activeBg: "bg-sky-50/70",
  },
  環境: {
    cardGradient: "linear-gradient(135deg, #065f46 0%, #064e3b 58%, #115e59 100%)",
    iconColor: "text-emerald-700",
    barColor: "bg-emerald-600",
    activeBorder: "border-emerald-600",
    activeBg: "bg-emerald-50/70",
  },
  醫療: {
    cardGradient: "linear-gradient(135deg, #881337 0%, #9f1239 55%, #4c0519 100%)",
    iconColor: "text-rose-700",
    barColor: "bg-rose-600",
    activeBorder: "border-rose-600",
    activeBg: "bg-rose-50/70",
  },
  農業: {
    cardGradient: "linear-gradient(135deg, #78350f 0%, #92400e 55%, #451a03 100%)",
    iconColor: "text-amber-700",
    barColor: "bg-amber-600",
    activeBorder: "border-amber-600",
    activeBg: "bg-amber-50/70",
  },
  教育: {
    cardGradient: "linear-gradient(135deg, #312e81 0%, #3730a3 55%, #1e1b4b 100%)",
    iconColor: "text-indigo-700",
    barColor: "bg-indigo-600",
    activeBorder: "border-indigo-600",
    activeBg: "bg-indigo-50/70",
  },
  觀光: {
    cardGradient: "linear-gradient(135deg, #9a3412 0%, #7c2d12 58%, #431407 100%)",
    iconColor: "text-orange-700",
    barColor: "bg-orange-600",
    activeBorder: "border-orange-600",
    activeBg: "bg-orange-50/70",
  },
  文化: {
    cardGradient: "linear-gradient(135deg, #86198f 0%, #701a75 58%, #4a044e 100%)",
    iconColor: "text-fuchsia-700",
    barColor: "bg-fuchsia-600",
    activeBorder: "border-fuchsia-600",
    activeBg: "bg-fuchsia-50/70",
  },
  建設: {
    cardGradient: "linear-gradient(135deg, #334155 0%, #1e293b 58%, #0f172a 100%)",
    iconColor: "text-slate-700",
    barColor: "bg-slate-600",
    activeBorder: "border-slate-600",
    activeBg: "bg-slate-100/80",
  },
  社福: {
    cardGradient: "linear-gradient(135deg, #581c87 0%, #6b21a8 55%, #3b0764 100%)",
    iconColor: "text-purple-700",
    barColor: "bg-purple-600",
    activeBorder: "border-purple-600",
    activeBg: "bg-purple-50/70",
  },
  治安: {
    cardGradient: "linear-gradient(135deg, #27272a 0%, #3f3f46 55%, #18181b 100%)",
    iconColor: "text-zinc-700",
    barColor: "bg-zinc-600",
    activeBorder: "border-zinc-600",
    activeBg: "bg-zinc-100/80",
  },
  青年: {
    cardGradient: "linear-gradient(135deg, #155e75 0%, #0e7490 55%, #083344 100%)",
    iconColor: "text-cyan-700",
    barColor: "bg-cyan-600",
    activeBorder: "border-cyan-600",
    activeBg: "bg-cyan-50/70",
  },
  其他: {
    cardGradient: "linear-gradient(135deg, #44403c 0%, #292524 58%, #1c1917 100%)",
    iconColor: "text-stone-700",
    barColor: "bg-stone-600",
    activeBorder: "border-stone-600",
    activeBg: "bg-stone-100/80",
  },
};

export function getCategoryTheme(category: string): CategoryTheme {
  return CATEGORY_THEMES[category] ?? CATEGORY_THEMES["環境"];
}
