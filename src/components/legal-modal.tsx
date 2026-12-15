"use client";

import { useEffect } from "react";
import {
  Code2,
  ExternalLink,
  FileText,
  HeartHandshake,
  Info,
  Lightbulb,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type LegalTab = "about" | "disclaimer" | "privacy";

interface LegalModalProps {
  open: boolean;
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

const TAB_TITLES: Record<LegalTab, string> = {
  about: "關於與開發者資訊",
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
            {(["about", "disclaimer", "privacy"] as LegalTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  activeTab === tab
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                {tab === "about"
                  ? "關於與開發者"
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
                採用技術架構
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-medium">
                {[
                  "Next.js 15",
                  "TypeScript",
                  "Tailwind CSS",
                  "Lucide Icons",
                  "Cloudflare Pages",
                  "Cloudflare D1 / R2（規劃中）",
                ].map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-stone-700"
                  >
                    {tech}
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

            <div className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs">
              <div className="flex items-center justify-between">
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
            </div>
          </div>
        ) : activeTab === "disclaimer" ? (
          <div className="space-y-2.5 text-sm leading-relaxed text-stone-700">
            {[
              {
                num: "#1",
                title: "平台性質與非官方聲明",
                body: "「雲林人講乎你聽」為公民參與與公共議題彙整示範平台，並非雲林縣政府或任何公部門官方網站。",
              },
              {
                num: "#2",
                title: "封測階段說明",
                body: "本網站目前處於封測階段，已串接 Cloudflare D1 測試資料庫，您送出之議題與「我也在乎」次數會真實寫入並公開顯示；封測期間資料於正式版上線前可能重置，亦不構成正式市政陳情或法律效力。",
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
                  <span className="inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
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
                body: "封測階段已啟用 Cloudflare D1 資料庫儲存公共議題文字、壓縮後現場照片與在乎紀錄；瀏覽器僅儲存一組隨機匿名識別碼（localStorage）以防止重複點擊「我也在乎」，不會蒐集姓名、Email 等個人資料。",
              },
              {
                num: "#2",
                title: "匿名識別機制",
                body: "為保護發言者並讓討論聚焦於公共議題本身，前台統一以流水號（如 #000001）搭配「小堅果」頭像呈現，不對外公開個人真實姓名、Email 或聯絡方式。",
              },
              {
                num: "#3",
                title: "未來正式版資料使用原則",
                body: "未來串接 Google OAuth 或 LINE Login 時，僅將帳號識別碼用於防止重複點擊「我也在乎」與基本防濫用驗證，絕不將個人資料販售或提供予第三方行銷使用。",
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
                  <span className="inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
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
