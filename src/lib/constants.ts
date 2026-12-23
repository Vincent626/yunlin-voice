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

/** 雲林縣 20 鄉鎮市教育部《臺灣台語常用詞辭典》標準臺羅拼音 */
export const TOWNSHIP_TAILO: Record<string, string> = {
  全縣性: "Hûn-lîm-kuān",
  斗六市: "Táu-la̍k-tshī",
  斗南鎮: "Táu-lâm-tìn",
  虎尾鎮: "Hóo-bué-tìn",
  西螺鎮: "Sai-lê-tìn",
  土庫鎮: "Thôo-khòo-tìn",
  北港鎮: "Pak-káng-tìn",
  古坑鄉: "Kóo-khenn-hiong",
  大埤鄉: "Tuā-pi-hiong",
  莿桐鄉: "Tshì-tông-hiong",
  林內鄉: "Nâ-lāi-hiong",
  二崙鄉: "Jī-lūn-hiong",
  崙背鄉: "Lūn-puè-hiong",
  麥寮鄉: "Be̍h-liâu-hiong",
  東勢鄉: "Tang-sì-hiong",
  褒忠鄉: "Po-tiong-hiong",
  臺西鄉: "Tâi-se-hiong",
  元長鄉: "Guân-tsióng-hiong",
  四湖鄉: "Sì-ôo-hiong",
  口湖鄉: "Kháu-ôo-hiong",
  水林鄉: "Tsuí-nâ-hiong",
};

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

/** 12 大議題分類教育部《臺灣台語常用詞辭典》標準臺羅拼音 */
export const CATEGORY_TAILO: Record<string, string> = {
  交通: "kau-thong",
  環境: "khuân-kíng",
  教育: "kàu-io̍k",
  醫療: "i-liâu",
  農業: "lông-gia̍p",
  青年: "tshing-liân",
  觀光: "kuan-kong",
  文化: "bûn-huà",
  建設: "kiàn-siat",
  治安: "tī-an",
  社福: "siā-hok",
  其他: "kî-thann",
};

export const MAX_PHOTOS_PER_ISSUE = 3;
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
