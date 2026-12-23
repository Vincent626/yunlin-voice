import { TOWNSHIP_TAILO } from "@/lib/constants";

export type YunlinRegion = "山線" | "平原" | "海線";

export interface TownshipProfile {
  name: string;
  tailo: string;
  region: YunlinRegion;
  oldName: string;
  summary: string;
  origin: string;
}

export const YUNLIN_TOWNSHIP_PROFILES: TownshipProfile[] = [
  {
    name: "斗六市",
    tailo: TOWNSHIP_TAILO["斗六市"],
    region: "山線",
    oldName: "斗六門",
    summary:
      "雲林縣治所在與政經文教中心，擁有太平老街、雲中街文創聚落及茂谷柑、文旦等知名農產。",
    origin:
      "原名「斗六門」，源自平埔族洪雅族「斗六社（Toulio）」音譯，因地處進入山區與防守之門戶而稱「斗六門」，1920 年簡化為「斗六」。",
  },
  {
    name: "斗南鎮",
    tailo: TOWNSHIP_TAILO["斗南鎮"],
    region: "山線",
    oldName: "他里霧",
    summary:
      "山線重要交通與農產集散重鎮，台鐵斗南站與後站文化綠廊串聯在地生活與絲瓜、馬鈴薯等物產。",
    origin:
      "原名「他里霧」，源自平埔族洪雅族「他里霧社」音譯；1920 年行政區改制時，因地處斗六南方而更名為「斗南」。",
  },
  {
    name: "虎尾鎮",
    tailo: TOWNSHIP_TAILO["虎尾鎮"],
    region: "平原",
    oldName: "五間厝・后尾",
    summary:
      "高鐵雲林站與雲林布袋戲館所在，保留糖廠鐵道、同心公園與毛巾產業等深厚地方記憶。",
    origin:
      "舊稱「五間厝」，早期開墾位於聚落後端而稱「后尾」；因台語「后」與「虎」音近，日治時期沿用轉化為「虎尾」。",
  },
  {
    name: "西螺鎮",
    tailo: TOWNSHIP_TAILO["西螺鎮"],
    region: "平原",
    oldName: "西螺社（螺陽）",
    summary:
      "濁水溪南岸百年商街，以西螺大橋、延平老街、醬油釀造與全台重要蔬菜批發市場聞名。",
    origin:
      "源自平埔族巴布薩族「西螺社」音譯，一說為與濁水溪對岸東螺相對而稱「西螺」，亦有先民追思福建故土「螺陽」之意。",
  },
  {
    name: "土庫鎮",
    tailo: TOWNSHIP_TAILO["土庫鎮"],
    region: "平原",
    oldName: "塗庫",
    summary:
      "位於雲林縣地理中心，以順天宮老街、巴洛克建築群、花生與蒜頭等雜糧產業為地方特色。",
    origin:
      "昔作「塗庫」，相傳早年為鹿港往返北港要道，雨季泥濘深及膝蓋如穿「土褲」而得名；另有平埔族社名譯音之說。",
  },
  {
    name: "北港鎮",
    tailo: TOWNSHIP_TAILO["北港鎮"],
    region: "海線",
    oldName: "笨港",
    summary:
      "台灣媽祖信仰重鎮「北港朝天宮」所在，保有傳統工藝、糕餅文化與北港溪畔歷史街區。",
    origin:
      "原稱「笨港」，清乾隆年間笨港溪（今北港溪）洪水改道將街市一分為二，位於溪流北岸的街區因而稱為「北港」。",
  },
  {
    name: "古坑鄉",
    tailo: TOWNSHIP_TAILO["古坑鄉"],
    region: "山線",
    oldName: "庵古坑",
    summary:
      "雲林面積最大之山區鄉鎮，涵蓋華山咖啡產區、草嶺地質景觀與綠色隧道休閒廊帶。",
    origin:
      "舊稱「庵古坑」，相傳早年入墾者在山谷坑內種植「菴瓜（葫蘆）」或因舊名音轉而來，1920 年簡化為「古坑」。",
  },
  {
    name: "大埤鄉",
    tailo: TOWNSHIP_TAILO["大埤鄉"],
    region: "平原",
    oldName: "大埤頭",
    summary:
      "全台知名的酸菜（鹹菜）故鄉與優質稻米產區，並保有三秀園等傳統園林文化資產。",
    origin:
      "原名「大埤頭」，因先民於此築造大型灌溉水埤蓄水耕作，聚落位於埤塘源頭而得名「大埤頭」，後簡稱為「大埤」。",
  },
  {
    name: "莿桐鄉",
    tailo: TOWNSHIP_TAILO["莿桐鄉"],
    region: "平原",
    oldName: "莿桐巷",
    summary:
      "緊鄰濁水溪與斗六之間，盛產濁水米、蒜頭與楊桃，是典型的平原富庶農業鄉鎮。",
    origin:
      "原名「莿桐巷」，清康熙年間漢人入墾時，聚落小徑兩側遍植茂密莿桐樹而得名，1920 年簡化為「莿桐」。",
  },
  {
    name: "林內鄉",
    tailo: TOWNSHIP_TAILO["林內鄉"],
    region: "山線",
    oldName: "林內庄",
    summary:
      "雲林東北角門戶與紫斑蝶過境生態重鎮，並擁有八田與一相關水利設施與木瓜、芋頭等特產。",
    origin:
      "清代以前此地為樹林茂密之林野，閩南先民入墾時於大片樹林之內建立聚落，因而直接命名為「林內」。",
  },
  {
    name: "二崙鄉",
    tailo: TOWNSHIP_TAILO["二崙鄉"],
    region: "平原",
    oldName: "義崙",
    summary:
      "詔安客家文化重要聚落，以七嵌武術、客家傳統美食及西瓜、蔬菜農業聞名。",
    origin:
      "地形上平原突起兩座天然沙丘（稱「崙」），早期客家移民稱「義崙」，因客語「義」與「二」音近且居第二座沙崙，遂稱「二崙」。",
  },
  {
    name: "崙背鄉",
    tailo: TOWNSHIP_TAILO["崙背鄉"],
    region: "平原",
    oldName: "崙背庄",
    summary:
      "酪農乳業重鎮與詔安客家文化核心區，保有詔安客家文化館及洋香瓜、牛奶等優質物產。",
    origin:
      "先民為避風沙與水患，依地勢較高的大型沙丘（崙）定居，聚落位於沙丘背後（北面），故稱「崙背」（相對於「崙前」）。",
  },
  {
    name: "麥寮鄉",
    tailo: TOWNSHIP_TAILO["麥寮鄉"],
    region: "海線",
    oldName: "麥仔簝",
    summary:
      "位於濁水溪出海口南側，兼具農漁養殖（美生菜、文蛤）與沿海工業區等多元產業面貌。",
    origin:
      "昔日為沿海渡船港口與麥作產區，農民與商旅在船頭旁搭設專門堆放麥包的草寮，人稱「麥仔簝」，後演變為「麥寮」。",
  },
  {
    name: "東勢鄉",
    tailo: TOWNSHIP_TAILO["東勢鄉"],
    region: "海線",
    oldName: "東勢厝",
    summary:
      "雲林胡蘿蔔與鵝肉重要產地，呈現純樸的農漁村生活風貌。",
    origin:
      "清乾隆年間先民入墾，因聚落位於當時主要大庄「海豐港」的東方，遂稱「東勢厝」，戰後簡稱為「東勢鄉」。",
  },
  {
    name: "褒忠鄉",
    tailo: TOWNSHIP_TAILO["褒忠鄉"],
    region: "平原",
    oldName: "埔姜崙",
    summary:
      "擁有馬鳴山鎮安宮五年千歲信仰與吃飯擔文化，以甘蔗、花生與傳統廟宇慶典聞名。",
    origin:
      "早年因沙崙遍生埔姜草而舊稱「埔姜崙」；清乾隆林爽文事件時鄉民組義勇守庄有功，清廷賜名褒獎忠義，遂改稱「褒忠」。",
  },
  {
    name: "臺西鄉",
    tailo: TOWNSHIP_TAILO["臺西鄉"],
    region: "海線",
    oldName: "海口厝（海口）",
    summary:
      "雲林重要養殖漁業與牡蠣（蚵仔）、文蛤產區，保有海口生活故事館與海岸防風林景觀。",
    origin:
      "早期位於舊虎尾溪出海口，舊稱「海口厝」或「海口」；1946 年因位於臺灣本島西岸中段，與臺北、臺東等相對稱而定名「臺西」。",
  },
  {
    name: "元長鄉",
    tailo: TOWNSHIP_TAILO["元長鄉"],
    region: "平原",
    oldName: "元掌",
    summary:
      "位於北港溪中游北岸，以黑金剛花生、蒜頭與傳統農村聚落為地方主力。",
    origin:
      "清乾隆年間先賢「傅元掌」率眾開墾並造福鄉里，後人感念其德取庄名「元掌」；後因音近雅化為「元長」，地方台語仍讀作「元掌」。",
  },
  {
    name: "四湖鄉",
    tailo: TOWNSHIP_TAILO["四湖鄉"],
    region: "海線",
    oldName: "四湖庄",
    summary:
      "擁有海清宮包公祖廟與三條崙海水浴場、風箏衝浪基地，結合宗教文化與海岸生態旅遊。",
    origin:
      "明清先民入墾時，聚落周邊環繞四座天然大型低窪水池（湖泊），先民依湖築居而得名「四湖」。",
  },
  {
    name: "口湖鄉",
    tailo: TOWNSHIP_TAILO["口湖鄉"],
    region: "海線",
    oldName: "烏麻園・湖口",
    summary:
      "雲林西南沿海漁業大鄉，以台灣鯛、烏魚子養殖、成龍溼地生態與國家級民俗「牽水狀」聞名。",
    origin:
      "原名「烏麻園」，因地處周邊諸多湖泊水澤與海口之出口處（或眾「湖」聚落群之入口），故稱「湖口」或「口湖」。",
  },
  {
    name: "水林鄉",
    tailo: TOWNSHIP_TAILO["水林鄉"],
    region: "海線",
    oldName: "水漆林（水燦林）",
    summary:
      "傳說顏思齊開台登陸重要據點，以黃金番薯（地瓜）、小黃瓜溫室農業與傳統文化著稱。",
    origin:
      "昔日為沼澤潟湖地帶，野生「水漆」茂密而稱「水漆林」（音轉為「水燦林」），日治時期簡化雅稱為「水林」。",
  },
];
