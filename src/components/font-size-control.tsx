"use client";

import { useEffect, useState } from "react";
import { Type } from "lucide-react";
import { cn } from "@/lib/utils";

type FontSizeOption = "md" | "lg" | "xl";

const FONT_SIZE_KEY = "yunlin-voice-font-size";

const FONT_SIZE_MAP: Record<FontSizeOption, { label: string; px: string }> = {
  md: { label: "標準", px: "16px" },
  lg: { label: "大", px: "18px" },
  xl: { label: "特大", px: "20px" },
};

export function FontSizeControl() {
  const [size, setSize] = useState<FontSizeOption>("md");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        FONT_SIZE_KEY
      ) as FontSizeOption | null;
      if (saved && FONT_SIZE_MAP[saved]) {
        setSize(saved);
        document.documentElement.style.fontSize = FONT_SIZE_MAP[saved].px;
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSelect = (next: FontSizeOption) => {
    setSize(next);
    document.documentElement.style.fontSize = FONT_SIZE_MAP[next].px;
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
      role="group"
      aria-label="字體大小選擇"
      title="調整字體大小"
    >
      <Type className="ml-1 h-3 w-3 shrink-0 text-stone-500" aria-hidden="true" />
      {(Object.keys(FONT_SIZE_MAP) as FontSizeOption[]).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => handleSelect(opt)}
          aria-pressed={size === opt}
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[0.6875rem] font-semibold transition",
            size === opt
              ? "bg-emerald-700 text-white shadow-2xs"
              : "text-stone-600 hover:text-stone-900"
          )}
        >
          {FONT_SIZE_MAP[opt].label}
        </button>
      ))}
    </div>
  );
}
