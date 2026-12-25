export interface CurationDbPreparedStatement {
  bind(...values: unknown[]): CurationDbPreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta: Record<string, unknown> }>;
}

export interface CurationDb {
  prepare(query: string): CurationDbPreparedStatement;
}

const YUNLIN_TOWNSHIP_MATCHERS: Array<{ township: string; tokens: string[] }> = [
  { township: "斗六市", tokens: ["斗六"] },
  { township: "斗南鎮", tokens: ["斗南"] },
  { township: "虎尾鎮", tokens: ["虎尾"] },
  { township: "西螺鎮", tokens: ["西螺"] },
  { township: "土庫鎮", tokens: ["土庫"] },
  { township: "北港鎮", tokens: ["北港"] },
  { township: "古坑鄉", tokens: ["古坑", "草嶺", "華山"] },
  { township: "大埤鄉", tokens: ["大埤"] },
  { township: "莿桐鄉", tokens: ["莿桐"] },
  { township: "林內鄉", tokens: ["林內"] },
  { township: "二崙鄉", tokens: ["二崙"] },
  { township: "崙背鄉", tokens: ["崙背"] },
  { township: "麥寮鄉", tokens: ["麥寮"] },
  { township: "東勢鄉", tokens: ["東勢"] },
  { township: "褒忠鄉", tokens: ["褒忠"] },
  { township: "臺西鄉", tokens: ["臺西", "台西"] },
  { township: "元長鄉", tokens: ["元長"] },
  { township: "四湖鄉", tokens: ["四湖", "三條崙"] },
  { township: "口湖鄉", tokens: ["口湖", "成龍濕地", "成龍溼地"] },
  { township: "水林鄉", tokens: ["水林"] },
];

const CATEGORY_KEYWORD_RULES: Array<{ category: string; tokens: string[] }> = [
  { category: "交通", tokens: ["公車", "高鐵", "台鐵", "火車", "道路", "拓寬", "路面", "人行道", "停車", "橋", "交通", "縣道", "鄉道", "路燈", "號誌"] },
  { category: "農業", tokens: ["農水路", "農路", "農業", "農民", "農損", "稻", "蒜頭", "花生", "蔬菜", "漁業", "養殖", "畜牧", "缺工", "灌溉"] },
  { category: "建設", tokens: ["排水", "大排", "淹水", "抽水", "防洪", "滯洪", "治水", "水閘門", "公園", "綠廊", "工程", "建設", "市場"] },
  { category: "環境", tokens: ["空品", "揚塵", "垃圾", "掩埋場", "異味", "環保", "廢棄物", "汙染", "污染", "淨零", "綠地"] },
  { category: "醫療", tokens: ["醫院", "醫療", "急診", "醫師", "門診", "復康", "診所", "健康"] },
  { category: "社福", tokens: ["長照", "長青食堂", "日照", "高齡", "老人", "弱勢", "社福", "托育", "身障"] },
  { category: "教育", tokens: ["學校", "國小", "國中", "高中", "教育", "通學", "校園", "學生", "圖書館"] },
  { category: "文化", tokens: ["文化", "老街", "歷史建築", "布袋戲", "媽祖", "民俗", "古蹟", "藝文", "客家"] },
  { category: "觀光", tokens: ["觀光", "旅遊", "遊客", "園區", "景點", "咖啡", "燈會", "活動"] },
  { category: "青年", tokens: ["青年", "創業", "就業", "返鄉", "創生", "租屋"] },
  { category: "治安", tokens: ["治安", "監視器", "詐騙", "防詐", "派出所", "警"] },
];

const RSS_FEEDS = [
  // 國發會公共政策網路參與平台（Join）雲林相關提案
  "https://news.google.com/rss/search?q=site:join.gov.tw+%E9%9B%B2%E6%9E%97&hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
  // PeoPo 公民新聞雲林地方報導
  "https://news.google.com/rss/search?q=site:peopo.org+%E9%9B%B2%E6%9E%97&hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
  // 嚴格限定民眾反映、陳情、會勘、待改善、困擾等民生訴求
  "https://news.google.com/rss/search?q=%E9%9B%B2%E6%9E%97+(%E6%B0%91%E7%9C%BE%E5%8F%8D%E6%98%A0+OR+%E9%99%B3%E6%83%85+OR+%E6%9C%83%E5%8B%98+OR+%E5%BE%85%E6%94%B9%E5%96%84+OR+%E5%9B%B0%E6%93%BE)&hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
];

// 必須具備真實民意／陳情／提案訊號（或來自 Join / PeoPo 公民平台）
const CIVIC_SIGNAL_KEYWORDS = [
  "民眾反映",
  "居民反映",
  "鄉親反映",
  "農民反映",
  "陳情",
  "請願",
  "連署",
  "提案",
  "會勘",
  "待改善",
  "困擾",
  "抱怨",
  "抗議",
  "爭取",
  "訴求",
  "不平",
  "安全疑慮",
  "積淹水",
  "淹水",
  "破損",
  "龜裂",
  "揚塵",
  "異味",
  "班距",
  "不足",
];

// 嚴格排除政績宣傳、就職人事、氣象預報、娛樂活動與社會刑案
const EXCLUDED_NOISE_KEYWORDS = [
  "就職",
  "宣誓",
  "小內閣",
  "內閣",
  "首簽公文",
  "演唱會",
  "開唱",
  "卡司",
  "跨年",
  "聖誕",
  "天氣預報",
  "縣市預報",
  "氣象",
  "輕航機",
  "墜落",
  "車禍",
  "火警",
  "竊盜",
  "通緝",
  "候選人",
  "造勢",
  "剪綵",
  "表揚",
  "頒獎",
  "開幕",
  "周年慶",
  "促銷",
  "優惠",
  "旅遊攻略",
];

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripHtml(input: string): string {
  return decodeXmlEntities(input)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(re);
  return match ? match[1].trim() : "";
}

function detectTownship(text: string): string {
  for (const entry of YUNLIN_TOWNSHIP_MATCHERS) {
    if (entry.tokens.some((t) => text.includes(t))) {
      return entry.township;
    }
  }
  return "全縣性";
}

function detectCategory(text: string): string {
  for (const rule of CATEGORY_KEYWORD_RULES) {
    if (rule.tokens.some((t) => text.includes(t))) {
      return rule.category;
    }
  }
  return "其他";
}

async function verifyReachableUrl(url: string): Promise<string | null> {
  try {
    let res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; YunlinVoiceBot/1.0)",
      },
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(4000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; YunlinVoiceBot/1.0)",
        },
      });
    }
    if (!res.ok) return null;
    return res.url || url;
  } catch {
    return null;
  }
}

export async function runCurationFetch(
  db: CurationDb,
  limitPerRun = 10
): Promise<{ fetched: number; inserted: number }> {
  let fetched = 0;
  let inserted = 0;

  const existingTitleRows = await db
    .prepare(
      "SELECT title FROM issues WHERE status != 'deleted' UNION SELECT title FROM curated_drafts"
    )
    .all<{ title: string }>();
  const existingTitles = new Set(
    existingTitleRows.results.map((r) => r.title.trim())
  );

  for (const feedUrl of RSS_FEEDS) {
    if (inserted >= limitPerRun) break;

    let xml = "";
    try {
      const res = await fetch(feedUrl, {
        headers: {
          "User-Agent": "YunlinVoiceCurationBot/1.0 (+https://yunlin-voice.pages.dev)",
        },
      });
      if (!res.ok) continue;
      xml = await res.text();
    } catch {
      continue;
    }

    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
    for (const itemXml of itemMatches) {
      if (inserted >= limitPerRun) break;
      fetched++;

      const rawTitle = stripHtml(extractTag(itemXml, "title"));
      const rawLink = decodeXmlEntities(extractTag(itemXml, "link")).trim();
      const rawSource = stripHtml(extractTag(itemXml, "source")) || "公開新聞";
      const rawDesc = stripHtml(extractTag(itemXml, "description"));
      const pubDateRaw = stripHtml(extractTag(itemXml, "pubDate"));

      if (!rawTitle || !rawLink) continue;

      // 移除 Google News 標題尾端的「 - 媒體名稱」
      const cleanTitle = rawTitle
        .replace(/\s+[-–—|｜]\s+[^-–—|｜]{2,25}$/, "")
        .trim()
        .slice(0, 80);

      if (cleanTitle.length < 6) continue;
      if (existingTitles.has(cleanTitle)) continue;

      const combinedText = `${cleanTitle} ${rawDesc}`;
      const mentionsYunlin =
        combinedText.includes("雲林") ||
        YUNLIN_TOWNSHIP_MATCHERS.some((m) =>
          m.tokens.some((t) => combinedText.includes(t))
        );
      if (!mentionsYunlin) continue;

      if (EXCLUDED_NOISE_KEYWORDS.some((kw) => combinedText.includes(kw))) {
        continue;
      }

      const isCitizenPlatform =
        rawSource.includes("PeoPo") ||
        rawSource.includes("公共政策") ||
        rawLink.includes("peopo.org") ||
        rawLink.includes("join.gov.tw");
      const hasCivicSignal = CIVIC_SIGNAL_KEYWORDS.some((kw) =>
        combinedText.includes(kw)
      );
      if (!isCitizenPlatform && !hasCivicSignal) continue;

      const township = detectTownship(combinedText);
      const category = detectCategory(combinedText);

      // 驗證原文連結可正常開啟，若 error 或逾時則不納入
      const verifiedUrl = await verifyReachableUrl(rawLink);
      if (!verifiedUrl) continue;

      const summaryBase =
        rawDesc && rawDesc.length > 20 && !rawDesc.startsWith(cleanTitle)
          ? rawDesc.slice(0, 260)
          : cleanTitle;

      let publishedIso: string | null = null;
      if (pubDateRaw) {
        const parsed = new Date(pubDateRaw);
        if (!Number.isNaN(parsed.getTime())) {
          publishedIso = parsed.toISOString();
        }
      }

      const nowIso = new Date().toISOString();
      const result = await db
        .prepare(
          "INSERT OR IGNORE INTO curated_drafts (id, title, content, township, category, source_name, source_url, published_at, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)"
        )
        .bind(
          `draft-${crypto.randomUUID().slice(0, 8)}`,
          cleanTitle,
          summaryBase,
          township,
          category,
          rawSource.slice(0, 40),
          verifiedUrl.slice(0, 500),
          publishedIso,
          nowIso
        )
        .run();

      const changes = Number(
        (result.meta as { changes?: number } | undefined)?.changes ?? 0
      );
      if (changes > 0) {
        inserted++;
        existingTitles.add(cleanTitle);
      }
    }
  }

  return { fetched, inserted };
}
