"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Flame, Home, LogIn, LogOut, Megaphone, Type } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { FontSizeControl } from "@/components/font-size-control";
import { useVoice } from "@/components/voice-provider";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenCreate: () => void;
}

export function Navbar({ onOpenCreate }: NavbarProps) {
  const pathname = usePathname();
  const { isAuthenticated, isLineEnabled, logoutLine } = useVoice();

  const navItems = [
    { href: "/", label: "民意首頁", shortLabel: "首頁", icon: Home },
    { href: "/ranking", label: "熱門排行", shortLabel: "排行", icon: Flame },
    { href: "/townships", label: "鄉鎮簡介", shortLabel: "鄉鎮", icon: Compass },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9" />
            <div className="hidden sm:block">
              <p className="text-sm font-bold leading-tight text-stone-900">
                雲林人講予你聽
              </p>
              <p className="text-[0.6875rem] text-stone-500">咱的雲林，咱的聲音</p>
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

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void logoutLine()}
              title="已透過 LINE 匿名登入，點擊登出"
              className="hidden items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>已匿名登入・登出</span>
            </button>
          ) : isLineEnabled ? (
            <a
              href="/api/auth/line"
              className="hidden items-center gap-1 whitespace-nowrap rounded-xl border border-[#06C755]/40 bg-[#06C755]/10 px-2.5 py-2 text-xs font-semibold text-[#059640] transition hover:bg-[#06C755]/20 sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>LINE 匿名登入</span>
            </a>
          ) : null}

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

      {/* 手機版字體大小切換列與匿名登入 */}
      <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/80 px-3 py-1.5 text-[0.6875rem] text-stone-500 md:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <Type className="h-3 w-3 text-stone-400" />
            字體大小
          </span>
          <FontSizeControl />
        </div>
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => void logoutLine()}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800"
          >
            <LogOut className="h-3 w-3" />
            <span>已匿名登入</span>
          </button>
        ) : isLineEnabled ? (
          <a
            href="/api/auth/line"
            className="inline-flex items-center gap-1 rounded-lg border border-[#06C755]/40 bg-[#06C755]/10 px-2 py-0.5 font-semibold text-[#059640]"
          >
            <LogIn className="h-3 w-3" />
            <span>LINE 登入</span>
          </a>
        ) : null}
      </div>
    </header>
  );
}
