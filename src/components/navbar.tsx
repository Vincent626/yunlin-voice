"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Home, Megaphone, ShieldCheck, UserCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { FontSizeControl } from "@/components/font-size-control";
import { useVoice } from "@/components/voice-provider";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

interface NavbarProps {
  onOpenCreate: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  guest: "訪客（未登入）",
  user: "雲林縣民",
  admin: "平台管理員",
};

export function Navbar({ onOpenCreate }: NavbarProps) {
  const pathname = usePathname();
  const { role, setRole } = useVoice();

  const navItems = [
    { href: "/", label: "民意首頁", shortLabel: "首頁", icon: Home },
    { href: "/ranking", label: "熱門排行", shortLabel: "排行", icon: Flame },
    { href: "/admin", label: "管理後台", shortLabel: "後台", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9" />
            <div className="hidden sm:block">
              <p className="text-sm font-bold leading-tight text-stone-900">
                雲林人講乎你聽
              </p>
              <p className="text-[11px] text-stone-500">咱的雲林，咱的聲音</p>
            </div>
          </Link>

          <nav className="flex items-center gap-0.5 sm:gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition sm:gap-1.5 sm:px-2.5 sm:text-sm",
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden md:block">
            <FontSizeControl />
          </div>

          <div
            className="hidden items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 md:flex"
            title="切換瀏覽身分"
          >
            <UserCircle2 className="h-3.5 w-3.5 text-stone-500" />
            <select
              aria-label="切換瀏覽身分"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="bg-transparent text-xs font-medium text-stone-700 focus:outline-none"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 sm:px-3.5 sm:text-sm"
          >
            <Megaphone className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="sm:hidden">發聲</span>
            <span className="hidden sm:inline">我要發聲</span>
          </button>
        </div>
      </div>

      {/* 手機版字體與身分切換列 */}
      <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/80 px-3 py-1.5 text-[11px] text-stone-600 md:hidden">
        <FontSizeControl />
        <div className="flex items-center gap-1.5">
          <span>身分</span>
          <select
            aria-label="手機版瀏覽身分"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="rounded border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-800"
          >
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
