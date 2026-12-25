"use client";

import { useEffect } from "react";
import {
  Code2,
  ExternalLink,
  FileText,
  HeartHandshake,
  History,
  Info,
  Lightbulb,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type LegalTab =
  | "about"
  | "changelog"
  | "opendata"
  | "disclaimer"
  | "privacy";

interface LegalModalProps {
  open: boolean;
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

const TAB_TITLES: Record<LegalTab, string> = {
  about: "關於與開發者資訊",
  changelog: "版本更新歷程",
  opendata: "開放資料說明",
  disclaimer: "免責聲明",
  privacy: "隱私權宣告",
};

export function LegalModal({
  open,
  activeTab,
  onTabChange,
  onClose,
}: LegalModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            {activeTab === "about" ? (
              <Info className="h-5 w-5 text-emerald-700" />
            ) : activeTab === "changelog" ? (
              <History className="h-5 w-5 text-emerald-700" />
            ) : activeTab === "opendata" ? (
              <Code2 className="h-5 w-5 text-emerald-700" />
            ) : activeTab === "disclaimer" ? (
              <FileText className="h-5 w-5 text-emerald-700" />
            ) : (
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
            )}
            <h2
              id="legal-modal-title"
              className="text-lg font-bold text-stone-900"
            >
              {TAB_TITLES[activeTab]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 分頁切換 */}
        <div className="shrink-0 px-5 pt-4 sm:px-6">
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1">
            {(
              ["about", "changelog", "opendata", "disclaimer", "privacy"] as LegalTab[]
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                  activeTab === tab
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                {tab === "about"
                  ? "關於與開發者"
                  : tab === "changelog"
                  ? "更新歷程"
                  : tab === "opendata"
                  ? "開放資料"
                  : tab === "disclaimer"
                  ? "免責聲明"
                  : "隱私權宣告"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 [scrollbar-width:thin] sm:px-6">

        {activeTab === "about" ? (
          <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-stone-700">
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                誰發想・誰製作
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                由關心雲林公共事務的在地發想者與開發者{" "}
                <a
                  href="https://www.threads.com/@momocai0626"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 underline underline-offset-2"
                >
                  MomoCai (Threads: @momocai0626)
                  <ExternalLink className="h-3 w-3" />
                </a>{" "}
                發起製作，期望用更溫柔、不製造對立的方式，把鄉親的生活心聲整理成看得見的公共待辦事項。
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                <Code2 className="h-4 w-4 text-emerald-700" />
                平台設計特色
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[0.6875rem] font-medium">
                {[
                  "手機優先介面",
                  "匿名流水號保護",
                  "小堅果在地代表",
                  "雲林 20 鄉鎮熱度地圖",
                  "排隊發聲舞台",
                  "即時民意統計",
                ].map((feature) => (
                  <span
                    key={feature}
                    className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-stone-700"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <HeartHandshake className="h-4 w-4 text-emerald-700" />
                靈感致敬
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-950/80">
                本專案體驗設計與排隊發聲理念致敬台北公民參與專案{" "}
                <a
                  href="https://taipeispeaksup.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-emerald-800 underline underline-offset-2"
                >
                  《市長，你給我聽好了》
                  <ExternalLink className="h-3 w-3" />
                </a>
                ，感謝其為台灣公民科技建立的簡潔示範。
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200 px-3.5 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-stone-600">作者 Threads（脆）</span>
                <a
                  href="https://www.threads.com/@momocai0626"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                >
                  MomoCai (@momocai0626)
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2">
                <span className="font-medium text-stone-600">
                  功能建議・聯絡我
                  <span className="ml-1 text-[0.6875rem] font-normal text-stone-400">
                    （留言經審查後公開）
                  </span>
                </span>
                <a
                  href="https://www.threads.com/@momocai0626/post/Dg9cpMykuMO"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>前往指定貼文留言</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center justify-between border-t border-stone-100 pt-2">
                <span className="font-medium text-stone-600">平台台語羅馬字</span>
                <span className="text-[0.6875rem] font-medium tracking-wide text-stone-500">
                  Hûn-lîm-lâng kóng hōo lí thiann
                </span>
              </div>
            </div>
          </div>
        ) : activeTab === "changelog" ? (
          <div className="space-y-3 text-xs leading-relaxed text-stone-700">
            {[
              {
                version: "v1.5",
                date: "2026/12/25",
                title: "開放資料 API、民意匯出與手機體驗升級",
                items: [
                  "回歸 100% 純粹鄉親「LINE 匿名登入發聲」機制，確保每則心聲皆來自真實生活現場",
                  "新增「匯出民意清單 (CSV)」與「公共議題彙整報告」，方便送交公部門或公開討論",
                  "開放非官方唯讀開放資料端點（/api/v1/issues、/api/v1/stats）並採 CC BY 4.0 授權",
                  "分類卡片改以迷你語音聲波呈現，修復手機觸控輪播並支援左右滑動換卡，補齊全站標籤圖示",
                ],
              },
              {
                version: "v1.4",
                date: "2026/12/24",
                title: "台語文正名與臺羅拼音標示",
                items: [
                  "依教育部《臺灣台語常用詞辭典》將站名正名為「雲林人講予你聽」",
                  "於首頁主標題、12 大焦點議題分類與「關於與開發者」加入標準臺羅拼音",
                  "雲林 20 鄉鎮熱度地圖加入各鄉鎮標準臺羅拼音標示",
                  "新增「雲林 20 鄉鎮市簡介與命名由來」專頁，並將管理後台移至頁尾",
                  "頁尾與關於視窗新增「留言建議・聯絡我」Threads 審查留言入口",
                ],
              },
              {
                version: "v1.3",
                date: "2026/12/16",
                title: "分類擴充、字體升級與填寫指引",
                items: [
                  "新增「文化」與「建設」分類，共 12 大議題類別",
                  "全站標題導入思源宋體，提升閱讀溫度與清晰度",
                  "「我要發聲」加入三步驟填寫指引與生活發聲靈感",
                  "新增公開版本更新歷程，方便鄉親了解平台演進",
                ],
              },
              {
                version: "v1.2",
                date: "2026/12/15",
                title: "LINE 匿名無痕登入與分享體驗強化",
                items: [
                  "「我要發聲」採 LINE 匿名驗證，全程無痕不留存個資與登入紀錄",
                  "修復社群分享縮圖字型，並讓新發聲的議題分享時能顯示專屬標題與摘要",
                  "強化整體連線安全標頭與異常頻率防護機制",
                ],
              },
              {
                version: "v1.1",
                date: "2026/12/15",
                title: "雲林 20 鄉鎮熱度地圖與舒適閱讀",
                items: [
                  "熱門排行加入雲林 20 鄉鎮市互動熱度地圖與排序切換",
                  "新增全站字體大小切換（標準／大字／特大）",
                  "優化排隊發聲卡片固定高度、主題配色與載入緩衝畫面",
                ],
              },
              {
                version: "v1.0",
                date: "2026/12/14",
                title: "雲林人講予你聽・公開封測上線",
                items: [
                  "推出排隊發聲單卡舞台、焦點議題分類與「我也在乎」統計",
                  "採用六位數流水號與小堅果形象，落實完全匿名參與",
                ],
              },
            ].map((entry) => (
              <div
                key={entry.version}
                className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-stone-900">
                    <span className="rounded-md bg-emerald-700 px-1.5 py-0.5 text-[0.6875rem] text-white">
                      {entry.version}
                    </span>
                    {entry.title}
                  </span>
                  <span className="shrink-0 tabular-nums text-[0.6875rem] text-stone-500">
                    {entry.date}
                  </span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-stone-600">
                  {entry.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : activeTab === "opendata" ? (
          <div className="space-y-3.5 text-xs leading-relaxed text-stone-700">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <p className="font-bold text-emerald-900">
                非官方開放資料聲明・CC BY 4.0 授權
              </p>
              <p className="mt-1 text-emerald-950/80">
                本平台為民間發起之雲林公共議題彙整平台，非縣府官方系統。為促進公共討論透明客觀，公開議題與統計數據採{" "}
                <strong>CC BY 4.0</strong>{" "}
                授權開放唯讀取用（引用請註明資料來源：雲林人講予你聽），內容全程去識別化、不含任何個人資料。
              </p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
              <p className="font-bold text-stone-900">公開唯讀資料端點</p>
              <div>
                <p className="font-semibold text-stone-800">
                  1. 公開議題清單（支援分頁與篩選）
                </p>
                <code className="mt-1 block overflow-x-auto rounded-lg bg-white px-2.5 py-1.5 text-[0.6875rem] text-emerald-800">
                  GET /api/v1/issues?township=斗六市&amp;category=交通&amp;sort=concerns&amp;limit=50&amp;page=1
                </code>
                <a
                  href="/api/v1/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                >
                  開啟 /api/v1/issues 即時資料
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="border-t border-stone-200 pt-2.5">
                <p className="font-semibold text-stone-800">
                  2. 雲林 20 鄉鎮市 × 12 類別彙整統計
                </p>
                <code className="mt-1 block overflow-x-auto rounded-lg bg-white px-2.5 py-1.5 text-[0.6875rem] text-emerald-800">
                  GET /api/v1/stats
                </code>
                <a
                  href="/api/v1/stats"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                >
                  開啟 /api/v1/stats 即時統計
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        ) : activeTab === "disclaimer" ? (
          <div className="space-y-2.5 text-sm leading-relaxed text-stone-700">
            {[
              {
                num: "#1",
                title: "平台性質與非官方聲明",
                body: "「雲林人講予你聽」為公民參與與公共議題彙整示範平台，並非雲林縣政府或任何公部門官方網站。",
              },
              {
                num: "#2",
                title: "封測階段說明",
                body: "本網站目前處於公開封測階段，您送出之議題與「我也在乎」次數皆會真實累積並公開顯示；封測期間資料於正式版上線前可能重置，亦不構成正式市政陳情或法律效力。",
              },
              {
                num: "#3",
                title: "內容責任與規範",
                body: "平台鼓勵理性陳述生活困擾與改善建議；禁止張貼人身攻擊、不實造謠、商業廣告、違法資訊或侵害他人權益之內容。平台管理員保留編輯、封存或移除違規內容之權利。",
              },
              {
                num: "#4",
                title: "外部連結與統計參考",
                body: "「我也在乎」統計數字僅反映平台內參與者之關注傾向，不代表正式民意調查或全體縣民立場。",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[0.6875rem] font-bold text-emerald-800">
                    {item.num}
                  </span>
                  <h3 className="text-xs font-bold text-stone-900">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5 text-sm leading-relaxed text-stone-700">
            {[
              {
                num: "#1",
                title: "封測階段資料說明",
                body: "封測階段僅保存您公開送出的議題內容、現場照片與「我也在乎」統計；瀏覽器端僅暫存一組隨機匿名識別碼，用來避免重複點擊「我也在乎」，不會蒐集您的姓名、Email 或聯絡方式。",
              },
              {
                num: "#2",
                title: "匿名識別機制",
                body: "為保護發言者並讓討論聚焦於公共議題本身，前台統一以流水號（如 #000001）搭配「小堅果」頭像呈現，不對外公開個人真實姓名、Email 或聯絡方式。",
              },
              {
                num: "#3",
                title: "未來正式版資料使用原則",
                body: "未來正式版開放 Google 或 LINE 帳號登入時，僅用於驗證一人一票與防止惡意洗版，絕不將個人資料販售或提供予第三方行銷使用。",
              },
              {
                num: "#4",
                title: "照片上傳提醒",
                body: "請避免於現場照片中拍攝到車牌號碼、門牌地址、他人清楚臉部或任何可識別個人身分的資訊。",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[0.6875rem] font-bold text-emerald-800">
                    {item.num}
                  </span>
                  <h3 className="text-xs font-bold text-stone-900">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}
        </div>

        <div className="flex shrink-0 justify-end border-t border-stone-100 bg-white px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            我了解了
          </button>
        </div>
      </div>
    </div>
  );
}
