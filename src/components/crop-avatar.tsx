import type { YunlinTownship } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface YunlinCrop {
  id: string;
  name: string;
  origin: YunlinTownship;
  bgClass: string;
}

export const YUNLIN_CROPS: readonly YunlinCrop[] = [
  { id: "nut", name: "小堅果", origin: "全縣性", bgClass: "bg-amber-100" },
  { id: "pomelo", name: "斗六文旦", origin: "斗六市", bgClass: "bg-lime-100" },
  { id: "potato", name: "斗南馬鈴薯", origin: "斗南鎮", bgClass: "bg-yellow-100" },
  { id: "sugarcane", name: "虎尾甘蔗", origin: "虎尾鎮", bgClass: "bg-emerald-100" },
  { id: "watermelon", name: "西螺西瓜", origin: "西螺鎮", bgClass: "bg-rose-100" },
  { id: "peanut", name: "土庫花生", origin: "土庫鎮", bgClass: "bg-amber-100" },
  { id: "sesame", name: "北港黑芝麻", origin: "北港鎮", bgClass: "bg-stone-200" },
  { id: "coffee", name: "古坑咖啡", origin: "古坑鄉", bgClass: "bg-orange-100" },
  { id: "mustard", name: "大埤芥菜", origin: "大埤鄉", bgClass: "bg-green-100" },
  { id: "garlic", name: "莿桐蒜頭", origin: "莿桐鄉", bgClass: "bg-stone-100" },
  { id: "papaya", name: "林內木瓜", origin: "林內鄉", bgClass: "bg-amber-50" },
  { id: "melon", name: "二崙洋香瓜", origin: "二崙鄉", bgClass: "bg-lime-50" },
  { id: "milk", name: "崙背鮮乳", origin: "崙背鄉", bgClass: "bg-sky-100" },
  { id: "lettuce", name: "麥寮生菜", origin: "麥寮鄉", bgClass: "bg-emerald-100" },
  { id: "carrot", name: "東勢胡蘿蔔", origin: "東勢鄉", bgClass: "bg-orange-100" },
  { id: "corn", name: "褒忠甜玉米", origin: "褒忠鄉", bgClass: "bg-yellow-100" },
  { id: "clam", name: "臺西文蛤", origin: "臺西鄉", bgClass: "bg-cyan-100" },
  { id: "black-peanut", name: "元長黑金剛", origin: "元長鄉", bgClass: "bg-purple-100" },
  { id: "pumpkin", name: "四湖南瓜", origin: "四湖鄉", bgClass: "bg-orange-100" },
  { id: "mullet-roe", name: "口湖烏魚子", origin: "口湖鄉", bgClass: "bg-amber-100" },
  { id: "sweet-potato", name: "水林地瓜", origin: "水林鄉", bgClass: "bg-purple-100" },
] as const;

export function getCropByTownship(township?: string): YunlinCrop {
  if (township) {
    const match = YUNLIN_CROPS.find((c) => c.origin === township);
    if (match) return match;
  }
  return YUNLIN_CROPS[0];
}

export function getCropById(
  cropId?: string,
  township?: string,
  fallbackSeed = "issue-1"
): YunlinCrop {
  if (cropId) {
    const found = YUNLIN_CROPS.find((c) => c.id === cropId);
    if (found) return found;
  }
  if (township) {
    return getCropByTownship(township);
  }
  let hash = 0;
  for (let i = 0; i < fallbackSeed.length; i++) {
    hash = (hash * 31 + fallbackSeed.charCodeAt(i)) >>> 0;
  }
  return YUNLIN_CROPS[hash % YUNLIN_CROPS.length];
}

function CropSvg({ id }: { id: string }) {
  switch (id) {
    case "nut":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 5.5V8" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8.5 13C8.5 9.5 11.8 7.5 16 7.5C20.2 7.5 23.5 9.5 23.5 13H8.5Z" fill="#92400e" />
          <path d="M9.5 13H22.5C22.5 19.8 19.6 25.5 16 26C12.4 25.5 9.5 19.8 9.5 13Z" fill="#f59e0b" />
          <circle cx="13.8" cy="17.5" r="1.1" fill="#451a03" />
          <circle cx="18.2" cy="17.5" r="1.1" fill="#451a03" />
          <path d="M14.5 20.2C15.5 21 16.5 21 17.5 20.2" stroke="#451a03" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "rice":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 26C16 19 16 12 20 7" stroke="#b45309" strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="14" cy="11" rx="2.3" ry="3.4" transform="rotate(-25 14 11)" fill="#f59e0b" />
          <ellipse cx="19" cy="12" rx="2.3" ry="3.4" transform="rotate(20 19 12)" fill="#fbbf24" />
          <ellipse cx="13.5" cy="16" rx="2.3" ry="3.4" transform="rotate(-25 13.5 16)" fill="#fbbf24" />
          <ellipse cx="18.5" cy="17" rx="2.3" ry="3.4" transform="rotate(20 18.5 17)" fill="#f59e0b" />
          <ellipse cx="14" cy="21" rx="2.2" ry="3.2" transform="rotate(-20 14 21)" fill="#f59e0b" />
        </svg>
      );
    case "pomelo":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 5C18 4 21 5 21 7C19 8 17 7 16 5Z" fill="#15803d" />
          <path d="M16 7C11 7 7.5 12 7.5 18C7.5 23.2 11 26.5 16 26.5C21 26.5 24.5 23.2 24.5 18C24.5 12 21 7 16 7Z" fill="#84cc16" />
          <circle cx="13.5" cy="17.5" r="1.1" fill="#365314" />
          <circle cx="18.5" cy="17.5" r="1.1" fill="#365314" />
          <path d="M14 20.5C15 21.5 17 21.5 18 20.5" stroke="#365314" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "potato":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="16" cy="16.5" rx="9.5" ry="7.5" transform="rotate(-12 16 16.5)" fill="#ca8a04" />
          <circle cx="11.5" cy="13" r="0.8" fill="#854d0e" />
          <circle cx="20.5" cy="19.5" r="0.8" fill="#854d0e" />
          <circle cx="14" cy="16" r="1.1" fill="#422006" />
          <circle cx="18.2" cy="16" r="1.1" fill="#422006" />
          <path d="M14.8 18.8C15.7 19.6 16.6 19.6 17.5 18.8" stroke="#422006" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "sugarcane":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="12.5" y="6.5" width="7" height="19" rx="3" fill="#16a34a" />
          <line x1="12.5" y1="12.5" x2="19.5" y2="12.5" stroke="#14532d" strokeWidth="1.4" />
          <line x1="12.5" y1="19.5" x2="19.5" y2="19.5" stroke="#14532d" strokeWidth="1.4" />
          <circle cx="14.5" cy="15.5" r="1" fill="#052e16" />
          <circle cx="17.5" cy="15.5" r="1" fill="#052e16" />
          <path d="M14.8 17.8C15.6 18.5 16.4 18.5 17.2 17.8" stroke="#052e16" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "watermelon":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="16" cy="17" r="9.5" fill="#16a34a" />
          <path d="M12 8.5C13.5 13 13.5 21 12 25.5" stroke="#14532d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M20 8.5C18.5 13 18.5 21 20 25.5" stroke="#14532d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="14" cy="16.5" r="1" fill="#ffffff" />
          <circle cx="18" cy="16.5" r="1" fill="#ffffff" />
          <path d="M14.5 19.5C15.5 20.3 16.5 20.3 17.5 19.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "peanut":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path
            d="M16 6.5C12.5 6.5 10.5 9.2 11 12.2C11.3 13.8 11.8 14.8 11.4 16C10.4 17.8 9.8 19.6 10.3 22C11 25 13.4 26.5 16 26.5C18.6 26.5 21 25 21.7 22C22.2 19.6 21.6 17.8 20.6 16C20.2 14.8 20.7 13.8 21 12.2C21.5 9.2 19.5 6.5 16 6.5Z"
            fill="#d97706"
          />
          <circle cx="14" cy="12" r="1" fill="#451a03" />
          <circle cx="18" cy="12" r="1" fill="#451a03" />
          <path d="M14.5 14.2C15.4 15 16.6 15 17.5 14.2" stroke="#451a03" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "sesame":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 6C11.5 10 10 15 10 19.5C10 23.5 12.5 26 16 26C19.5 26 22 23.5 22 19.5C22 15 20.5 10 16 6Z" fill="#292524" />
          <circle cx="14" cy="17" r="1.1" fill="#fafaf9" />
          <circle cx="18" cy="17" r="1.1" fill="#fafaf9" />
          <path d="M14.5 20C15.5 20.8 16.5 20.8 17.5 20" stroke="#fafaf9" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "coffee":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="16" cy="16.5" rx="8" ry="10" fill="#78350f" />
          <path d="M16 7.5C14.2 12 17.8 21 16 25.5" stroke="#451a03" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="13" cy="15.5" r="1.1" fill="#fef3c7" />
          <circle cx="19" cy="15.5" r="1.1" fill="#fef3c7" />
          <path d="M14.2 19C15.3 19.9 16.7 19.9 17.8 19" stroke="#fef3c7" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "mustard":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M9 12C9 8.5 12 7 16 7C20 7 23 8.5 23 12C23 18 20.5 25.5 16 25.5C11.5 25.5 9 18 9 12Z" fill="#22c55e" />
          <path d="M16 11V24" stroke="#dcfce7" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="13.5" cy="15.5" r="1.1" fill="#052e16" />
          <circle cx="18.5" cy="15.5" r="1.1" fill="#052e16" />
        </svg>
      );
    case "garlic":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path
            d="M16 6C15.2 9.2 12 11 10 14.5C8.5 17.2 8.8 21.5 11.5 24C13.5 25.8 18.5 25.8 20.5 24C23.2 21.5 23.5 17.2 22 14.5C20 11 16.8 9.2 16 6Z"
            fill="#f5f5f4"
            stroke="#a8a29e"
            strokeWidth="1.4"
          />
          <circle cx="13.8" cy="17.5" r="1.1" fill="#44403c" />
          <circle cx="18.2" cy="17.5" r="1.1" fill="#44403c" />
          <path d="M14.6 20.2C15.5 21 16.5 21 17.4 20.2" stroke="#44403c" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "papaya":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 6.5C12.2 6.5 9.5 11.5 9.5 17.5C9.5 22.8 12.2 26 16 26C19.8 26 22.5 22.8 22.5 17.5C22.5 11.5 19.8 6.5 16 6.5Z" fill="#f59e0b" />
          <circle cx="13.8" cy="16.5" r="1.1" fill="#451a03" />
          <circle cx="18.2" cy="16.5" r="1.1" fill="#451a03" />
          <path d="M14.5 19.5C15.5 20.4 16.5 20.4 17.5 19.5" stroke="#451a03" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "melon":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 5V8M16 5L19 6" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="17.5" r="9" fill="#bef264" stroke="#65a30d" strokeWidth="1.2" />
          <circle cx="13.8" cy="17" r="1.1" fill="#365314" />
          <circle cx="18.2" cy="17" r="1.1" fill="#365314" />
          <path d="M14.5 20C15.5 20.8 16.5 20.8 17.5 20" stroke="#365314" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "milk":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="12.5" y="6" width="7" height="3" rx="1" fill="#0284c7" />
          <path d="M13 9H19L21 13V24.5C21 25.3 20.3 26 19.5 26H12.5C11.7 26 11 25.3 11 24.5V13L13 9Z" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="14.2" cy="17" r="1" fill="#0369a1" />
          <circle cx="17.8" cy="17" r="1" fill="#0369a1" />
          <path d="M14.8 19.6C15.6 20.3 16.4 20.3 17.2 19.6" stroke="#0369a1" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "carrot":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M14 8L16 5L18 8" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M11 10.5C11 9 13 8 16 8C19 8 21 9 21 10.5L17.2 25.5C16.9 26.5 15.1 26.5 14.8 25.5L11 10.5Z" fill="#ea580c" />
          <circle cx="14.2" cy="14" r="1" fill="#431407" />
          <circle cx="17.8" cy="14" r="1" fill="#431407" />
          <path d="M14.8 16.5C15.6 17.2 16.4 17.2 17.2 16.5" stroke="#431407" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "corn":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="16" cy="15" rx="5.5" ry="9" fill="#facc15" />
          <path d="M10.5 17C10.5 22 13 26 16 26C19 26 21.5 22 21.5 17C19.5 19.5 17.5 21 16 21C14.5 21 12.5 19.5 10.5 17Z" fill="#16a34a" />
          <circle cx="14.2" cy="13.5" r="1" fill="#713f12" />
          <circle cx="17.8" cy="13.5" r="1" fill="#713f12" />
          <path d="M14.8 16C15.6 16.7 16.4 16.7 17.2 16" stroke="#713f12" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "clam":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M7 18C7 11.5 11 8 16 8C21 8 25 11.5 25 18C25 22 21 24.5 16 24.5C11 24.5 7 22 7 18Z" fill="#38bdf8" />
          <path d="M16 9V24M11.5 10.5L14 24M20.5 10.5L18 24" stroke="#e0f2fe" strokeWidth="1.2" />
          <circle cx="13.8" cy="16.5" r="1.1" fill="#0c4a6e" />
          <circle cx="18.2" cy="16.5" r="1.1" fill="#0c4a6e" />
        </svg>
      );
    case "black-peanut":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path
            d="M16 6.5C12.5 6.5 10.5 9.2 11 12.2C11.3 13.8 11.8 14.8 11.4 16C10.4 17.8 9.8 19.6 10.3 22C11 25 13.4 26.5 16 26.5C18.6 26.5 21 25 21.7 22C22.2 19.6 21.6 17.8 20.6 16C20.2 14.8 20.7 13.8 21 12.2C21.5 9.2 19.5 6.5 16 6.5Z"
            fill="#581c87"
          />
          <circle cx="14" cy="12" r="1" fill="#faf5ff" />
          <circle cx="18" cy="12" r="1" fill="#faf5ff" />
          <path d="M14.5 14.2C15.4 15 16.6 15 17.5 14.2" stroke="#faf5ff" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "pumpkin":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 6V9" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="16" cy="17.5" rx="10" ry="8" fill="#f97316" />
          <ellipse cx="16" cy="17.5" rx="5" ry="8" fill="#fb923c" />
          <circle cx="13.8" cy="17" r="1.1" fill="#431407" />
          <circle cx="18.2" cy="17" r="1.1" fill="#431407" />
          <path d="M14.5 19.8C15.5 20.6 16.5 20.6 17.5 19.8" stroke="#431407" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "mullet-roe":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="13" cy="16.5" rx="4.2" ry="9" transform="rotate(-10 13 16.5)" fill="#d97706" />
          <ellipse cx="19" cy="16.5" rx="4.2" ry="9" transform="rotate(10 19 16.5)" fill="#f59e0b" />
          <circle cx="13" cy="15" r="1" fill="#451a03" />
          <circle cx="19" cy="15" r="1" fill="#451a03" />
          <path d="M14.5 18.5C15.5 19.3 16.5 19.3 17.5 18.5" stroke="#451a03" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "sweet-potato":
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M23.5 9.5C20 7.5 14 9.5 10.5 13.5C7 17.5 7 22 9.5 24C12 26 17.5 24.5 21.5 20.5C25 17 26.5 11.2 23.5 9.5Z" fill="#9333ea" />
          <circle cx="14" cy="16.5" r="1.1" fill="#fef08a" />
          <circle cx="18.2" cy="15.2" r="1.1" fill="#fef08a" />
          <path d="M15.2 18.8C16.3 19.4 17.5 19 18.2 18.1" stroke="#fef08a" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="16" cy="17" r="9" fill="#22c55e" />
          <path d="M10.5 14C12 11 16 10.5 19 12" stroke="#bbf7d0" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="13.8" cy="16.8" r="1.1" fill="#052e16" />
          <circle cx="18.2" cy="16.8" r="1.1" fill="#052e16" />
          <path d="M14.5 19.5C15.5 20.3 16.5 20.3 17.5 19.5" stroke="#052e16" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}

interface CropAvatarProps {
  cropId?: string;
  township?: string;
  seed?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function CropAvatar({
  cropId,
  township,
  seed,
  size = "sm",
  showLabel = false,
}: CropAvatarProps) {
  const crop = getCropById(cropId, township, seed);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        title={`${crop.origin}・${crop.name}`}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full border border-stone-200/80 p-0.5",
          crop.bgClass,
          size === "sm" ? "h-6 w-6" : "h-8 w-8"
        )}
      >
        <CropSvg id={crop.id} />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-stone-600">{crop.name}</span>
      )}
    </span>
  );
}
