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
  bgClass: "bg-white",
};

export const YUNLIN_CROPS: readonly YunlinCrop[] = [NUT_AVATAR] as const;

export function getCropByTownship(): YunlinCrop {
  return NUT_AVATAR;
}

export function getCropById(): YunlinCrop {
  return NUT_AVATAR;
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
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-200/90 bg-white p-0.5 shadow-2xs",
          size === "sm" ? "h-6 w-6" : "h-9 w-9"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/nut-avatar.png"
          alt="小堅果"
          width={size === "sm" ? 20 : 32}
          height={size === "sm" ? 20 : 32}
          className="h-full w-full object-contain"
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-stone-600">
          {NUT_AVATAR.name}
        </span>
      )}
    </span>
  );
}
