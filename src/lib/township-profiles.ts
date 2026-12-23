import { TOWNSHIP_TAILO } from "@/lib/constants";

export type YunlinRegion = "山線" | "平原" | "海線";

export interface TownshipProfile {
  id: number;
  name: string;
  tailo: string;
  region: YunlinRegion;
  group: "一市五鎮" | "山線與平原鄉" | "海線鄉";
  oldName: string;
  categories: string[];
  summary: string;
  origin: string;
}

export const TOWNSHIP_ORIGIN_META = {
  subtitle: "平埔族社名音譯、沙崙與湖泊地形、植物與開墾生活、方位與褒獎賜名",
  note: "許多名字是 1920 年日治地方制度改正時，把舊庄名簡化後定下來的。",
} as const;

export const TOWNSHIP_ORIGIN_THEMES = [
  {
    label: "平埔族留下來的聲音",
    towns: ["斗六市", "斗南鎮", "西螺鎮"],
  },
  {
    label: "跟沙崙有關",
    towns: ["二崙鄉", "崙背鄉", "褒忠鄉"],
  },
  {
    label: "跟水有關",
    towns: ["四湖鄉", "口湖鄉", "大埤鄉"],
  },
  {
    label: "植物與農作",
    towns: ["莿桐鄉", "水林鄉", "麥寮鄉", "古坑鄉"],
  },
  {
    label: "方位命名",
    towns: ["斗南鎮", "東勢鄉", "臺西鄉", "北港鎮"],
  },
  {
    label: "紀念人與褒獎",
    towns: ["褒忠鄉", "元長鄉"],
  },
] as const;

export const YUNLIN_TOWNSHIP_PROFILES: TownshipProfile[] = [
  {
    id: 1,
    name: "斗六市",
    tailo: TOWNSHIP_TAILO["斗六市"],
    region: "山線",
    group: "一市五鎮",
    oldName: "斗六門",
    categories: ["平埔族社名音譯"],
    summary:
      "雲林縣治所在與政經文教中心，擁有太平老街、雲中街文創聚落及茂谷柑、文旦等知名農產。",
    origin:
      "平埔族洪雅族柴裡社，又稱斗六社 Talack / Tawrag，漢字近音譯作「斗六」；因位在山區與平地出入口，加「門」稱斗六門。",
  },
  {
    id: 2,
    name: "斗南鎮",
    tailo: TOWNSHIP_TAILO["斗南鎮"],
    region: "山線",
    group: "一市五鎮",
    oldName: "他里霧",
    categories: ["平埔族社名音譯", "方位"],
    summary:
      "山線重要交通與農產集散重鎮，台鐵斗南站與後站文化綠廊串聯在地生活與絲瓜、馬鈴薯等物產。",
    origin:
      "原為平埔族他里霧社 Tarubu 音譯，1920 年因位於斗六西南方，改名「斗南」。",
  },
  {
    id: 3,
    name: "虎尾鎮",
    tailo: TOWNSHIP_TAILO["虎尾鎮"],
    region: "平原",
    group: "一市五鎮",
    oldName: "五間厝、後尾",
    categories: ["開墾生活", "音近誤寫"],
    summary:
      "高鐵雲林站與雲林布袋戲館所在，保留糖廠鐵道、同心公園與毛巾產業等深厚地方記憶。",
    origin:
      "一說最初只有五戶、五棟房稱五間厝，1920 年因在虎尾溪北岸改稱虎尾；另一說原稱「後尾」，台語「後」與「虎」音近，誤寫成虎尾。鄭成功斬虎尾是民間傳說，不是地名學主流說法。",
  },
  {
    id: 4,
    name: "西螺鎮",
    tailo: TOWNSHIP_TAILO["西螺鎮"],
    region: "平原",
    group: "一市五鎮",
    oldName: "西螺社",
    categories: ["平埔族社名音譯"],
    summary:
      "濁水溪南岸百年商街，以西螺大橋、延平老街、醬油釀造與全台重要蔬菜批發市場聞名。",
    origin:
      "巴布薩族西螺社 Sairei / Soeran 音譯，荷蘭文獻記作 sorean，與濁水溪北岸彰化北斗舊稱「東螺社」相對。",
  },
  {
    id: 5,
    name: "土庫鎮",
    tailo: TOWNSHIP_TAILO["土庫鎮"],
    region: "平原",
    group: "一市五鎮",
    oldName: "大坵田堡",
    categories: ["開墾生活"],
    summary:
      "位於雲林縣地理中心，以順天宮老街、巴洛克建築群、花生與蒜頭等雜糧產業為地方特色。",
    origin:
      "「土庫」指以泥土搭建的穀倉，也有土城之意，1831 年左右形成街肆後以此為名。",
  },
  {
    id: 6,
    name: "北港鎮",
    tailo: TOWNSHIP_TAILO["北港鎮"],
    region: "海線",
    group: "一市五鎮",
    oldName: "笨港、莽港",
    categories: ["港口", "方位"],
    summary:
      "台灣媽祖信仰重鎮「北港朝天宮」所在，保有傳統工藝、糕餅文化與北港溪畔歷史街區。",
    origin:
      "原稱笨港 Ponkan，為北港溪畔港口。1750 年洪水改道，溪流把市街分成南笨港、北笨港，北岸這一邊遂稱「北港」。",
  },
  {
    id: 7,
    name: "古坑鄉",
    tailo: TOWNSHIP_TAILO["古坑鄉"],
    region: "山線",
    group: "山線與平原鄉",
    oldName: "庵古坑、瓜坑",
    categories: ["農作", "音轉"],
    summary:
      "雲林面積最大之山區鄉鎮，涵蓋華山咖啡產區、草嶺地質景觀與綠色隧道休閒廊帶。",
    origin:
      "開墾初期在溪床沙丘谷地種瓜，稱「瓜坑」，音轉為庵古坑，1920 年簡化為古坑。",
  },
  {
    id: 8,
    name: "大埤鄉",
    tailo: TOWNSHIP_TAILO["大埤鄉"],
    region: "平原",
    group: "山線與平原鄉",
    oldName: "大埤頭",
    categories: ["湖泊埤塘地形"],
    summary:
      "全台知名的酸菜（鹹菜）故鄉與優質稻米產區，並保有三秀園等傳統園林文化資產。",
    origin:
      "位於虎尾溪與孔山溪出山處大型埤塘上方，稱大埤頭，1920 年簡稱大埤。",
  },
  {
    id: 9,
    name: "莿桐鄉",
    tailo: TOWNSHIP_TAILO["莿桐鄉"],
    region: "平原",
    group: "山線與平原鄉",
    oldName: "莿桐巷",
    categories: ["植物"],
    summary:
      "緊鄰濁水溪與斗六之間，盛產濁水米、蒜頭與楊桃，是典型的平原富庶農業鄉鎮。",
    origin:
      "濁水溪南岸沖積平原昔日長滿莿桐樹，聚落建在莿桐林蔭巷內，稱莿桐巷，1920 年去「巷」。",
  },
  {
    id: 10,
    name: "林內鄉",
    tailo: TOWNSHIP_TAILO["林內鄉"],
    region: "山線",
    group: "山線與平原鄉",
    oldName: "九芎林內底",
    categories: ["植物", "地形"],
    summary:
      "雲林東北角門戶與紫斑蝶過境生態重鎮，並擁有八田與一相關水利設施與木瓜、芋頭等特產。",
    origin:
      "一說清代以前是林蔭濃密的大林野，漢人在森林內建村故名林內；另一說是九芎林庄「內底」的新興聚落，戰後才從斗六分出設鄉。",
  },
  {
    id: 11,
    name: "二崙鄉",
    tailo: TOWNSHIP_TAILO["二崙鄉"],
    region: "平原",
    group: "山線與平原鄉",
    oldName: "二崙仔、義崙",
    categories: ["沙崙地形"],
    summary:
      "詔安客家文化重要聚落，以七嵌武術、客家傳統美食及西瓜、蔬菜農業聞名。",
    origin:
      "聚落建在大沙丘兩側，分崙東、崙西，故稱二崙仔，1920 年簡稱二崙。客家移民曾寫作「義崙」，因客語義、二同音。",
  },
  {
    id: 12,
    name: "崙背鄉",
    tailo: TOWNSHIP_TAILO["崙背鄉"],
    region: "平原",
    group: "山線與平原鄉",
    oldName: "布嶼",
    categories: ["沙崙地形"],
    summary:
      "酪農乳業重鎮與詔安客家文化核心區，保有詔安客家文化館及洋香瓜、牛奶等優質物產。",
    origin:
      "「崙」是風成沙丘，聚落在沙丘後方、北面，故稱崙背；南面相對的聚落就叫崙前。",
  },
  {
    id: 13,
    name: "麥寮鄉",
    tailo: TOWNSHIP_TAILO["麥寮鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "麥藔",
    categories: ["農作", "開墾生活"],
    summary:
      "位於濁水溪出海口南側，兼具農漁養殖（美生菜、文蛤）與沿海工業區等多元產業面貌。",
    origin:
      "沖積平原盛產大麥、小麥，早期漢人開墾時搭草寮居住，故名麥寮。",
  },
  {
    id: 14,
    name: "東勢鄉",
    tailo: TOWNSHIP_TAILO["東勢鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "東勢厝",
    categories: ["方位", "地勢"],
    summary: "雲林胡蘿蔔與鵝肉重要產地，呈現純樸的農漁村生活風貌。",
    origin:
      "移民由海豐港登陸，聚落位在海口東側、地勢較高處，稱東勢；「勢」在台語也有方位之意。",
  },
  {
    id: 15,
    name: "臺西鄉",
    tailo: TOWNSHIP_TAILO["臺西鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "海口庄一部分",
    categories: ["方位"],
    summary:
      "雲林重要養殖漁業與牡蠣（蚵仔）、文蛤產區，保有海口生活故事館與海岸防風林景觀。",
    origin:
      "戰後海口庄分拆為東勢、臺西，因鄉治濱海、位居臺灣西端而取名臺西，是 20 鄉鎮中少數純粹以方位新創的名字。",
  },
  {
    id: 16,
    name: "褒忠鄉",
    tailo: TOWNSHIP_TAILO["褒忠鄉"],
    region: "平原",
    group: "海線鄉",
    oldName: "埔姜崙",
    categories: ["褒獎賜名", "沙崙地形"],
    summary:
      "擁有馬鳴山鎮安宮五年千歲信仰與吃飯擔文化，以甘蔗、花生與傳統廟宇慶典聞名。",
    origin:
      "原因埔姜茂生的沙丘建庄稱埔姜崙。1786 年林爽文事件，秀才張源懃率鄉勇守庄數月，事後清廷賜名「褒忠」，意為褒獎忠義。",
  },
  {
    id: 17,
    name: "元長鄉",
    tailo: TOWNSHIP_TAILO["元長鄉"],
    region: "平原",
    group: "海線鄉",
    oldName: "元掌",
    categories: ["紀念人物"],
    summary:
      "位於北港溪中游北岸，以黑金剛花生、蒜頭與傳統農村聚落為地方主力。",
    origin:
      "墾首傅元掌率人開墾建庄，鄉民以其名「元掌」為庄名，後訛傳或因平亂受賜改為同音的「元長」。",
  },
  {
    id: 18,
    name: "四湖鄉",
    tailo: TOWNSHIP_TAILO["四湖鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "四湖庄",
    categories: ["湖泊地形"],
    summary:
      "擁有海清宮包公祖廟與三條崙海水浴場、風箏衝浪基地，結合宗教文化與海岸生態旅遊。",
    origin:
      "湖西村到四湖村之間昔日有四個湖沼，村民沿湖而居，故稱四湖。",
  },
  {
    id: 19,
    name: "口湖鄉",
    tailo: TOWNSHIP_TAILO["口湖鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "口湖庄",
    categories: ["出海口", "湖泊地形"],
    summary:
      "雲林西南沿海漁業大鄉，以台灣鯛、烏魚子養殖、成龍溼地生態與國家級民俗「牽水狀」聞名。",
    origin:
      "昔日為出海口，內側有海湖，故稱口湖；後因海岸淤積，海湖變陸地。",
  },
  {
    id: 20,
    name: "水林鄉",
    tailo: TOWNSHIP_TAILO["水林鄉"],
    region: "海線",
    group: "海線鄉",
    oldName: "水燦林",
    categories: ["植物"],
    summary:
      "傳說顏思齊開台登陸重要據點，以黃金番薯（地瓜）、小黃瓜溫室農業與傳統文化著稱。",
    origin:
      "北港溪下游沿海土壤含海泥，水燦林（咬人狗）叢生，清代稱水燦林，1920 年簡稱水林。",
  },
];
