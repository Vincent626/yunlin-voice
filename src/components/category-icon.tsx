import {
  Building2,
  Bus,
  Compass,
  GraduationCap,
  HandHeart,
  Landmark,
  Layers,
  Leaf,
  Rocket,
  Shield,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  交通: Bus,
  環境: Leaf,
  教育: GraduationCap,
  醫療: Stethoscope,
  農業: Sprout,
  青年: Rocket,
  觀光: Compass,
  文化: Landmark,
  建設: Building2,
  治安: Shield,
  社福: HandHeart,
  其他: Layers,
};

export function CategoryIcon({
  category,
  className = "h-3.5 w-3.5",
}: {
  category: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICON_MAP[category] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
