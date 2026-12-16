export const YUNLIN_TOWNSHIPS = [
  "全縣性",
  "斗六市",
  "斗南鎮",
  "虎尾鎮",
  "西螺鎮",
  "土庫鎮",
  "北港鎮",
  "古坑鄉",
  "大埤鄉",
  "莿桐鄉",
  "林內鄉",
  "二崙鄉",
  "崙背鄉",
  "麥寮鄉",
  "東勢鄉",
  "褒忠鄉",
  "臺西鄉",
  "元長鄉",
  "四湖鄉",
  "口湖鄉",
  "水林鄉",
] as const;

export type YunlinTownship = (typeof YUNLIN_TOWNSHIPS)[number];

export const ISSUE_CATEGORIES = [
  "交通",
  "環境",
  "教育",
  "醫療",
  "農業",
  "青年",
  "觀光",
  "文化",
  "建設",
  "治安",
  "社福",
  "其他",
] as const;

export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const MAX_PHOTOS_PER_ISSUE = 3;
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
