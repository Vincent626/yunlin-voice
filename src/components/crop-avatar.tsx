import { cn } from "@/lib/utils";

export interface YunlinCrop {
  id: string;
  name: string;
  origin: string;
  bgClass: string;
}

export const NUT_AVATAR: YunlinCrop = {
  id: "nut",
  name: "小堅果",
  origin: "雲林縣民",
  bgClass: "bg-amber-100",
};

export const YUNLIN_CROPS: readonly YunlinCrop[] = [NUT_AVATAR] as const;

export function getCropByTownship(): YunlinCrop {
  return NUT_AVATAR;
}

export function getCropById(): YunlinCrop {
  return NUT_AVATAR;
}

function NutSvg() {
  return (
    <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
      <path
        d="M16 5.5V8"
        stroke="#78350f"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8.5 13C8.5 9.5 11.8 7.5 16 7.5C20.2 7.5 23.5 9.5 23.5 13H8.5Z"
        fill="#92400e"
      />
      <path
        d="M9.5 13H22.5C22.5 19.8 19.6 25.5 16 26C12.4 25.5 9.5 19.8 9.5 13Z"
        fill="#f59e0b"
      />
      <circle cx="13.8" cy="17.5" r="1.1" fill="#451a03" />
      <circle cx="18.2" cy="17.5" r="1.1" fill="#451a03" />
      <path
        d="M14.5 20.2C15.5 21 16.5 21 17.5 20.2"
        stroke="#451a03"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

interface CropAvatarProps {
  cropId?: string;
  township?: string;
  seed?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function CropAvatar({
  size = "sm",
  showLabel = false,
}: CropAvatarProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        title="雲林縣民・小堅果"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full border border-amber-200/90 p-0.5",
          NUT_AVATAR.bgClass,
          size === "sm" ? "h-6 w-6" : "h-8 w-8"
        )}
      >
        <NutSvg />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-stone-600">
          {NUT_AVATAR.name}
        </span>
      )}
    </span>
  );
}
