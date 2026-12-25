"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Code2,
  FileText,
  History,
  Info,
  Lock,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { CreateIssueModal } from "@/components/create-issue-modal";
import { LegalModal, type LegalTab } from "@/components/legal-modal";
import { Navbar } from "@/components/navbar";
import { ScrollToTop } from "@/components/scroll-to-top";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>("disclaimer");

  const openLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setLegalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onOpenCreate={() => setCreateOpen(true)} />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-stone-200 bg-white py-6 text-center text-xs text-stone-500">
        <p className="font-medium text-stone-700">
          雲林人講予你聽｜咱的雲林，咱的聲音。
        </p>
        <p className="mt-1.5">
          設計與公民參與理念致敬：
          <a
            href="https://taipeispeaksup.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-700 underline-offset-2 hover:underline"
          >
            《市長，你給我聽好了》taipeispeaksup.org
          </a>
        </p>
        <div className="mt-3 flex justify-center">
          <a
            href="https://www.threads.com/@momocai0626/post/Dg9cpMykuMO"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>留言建議・聯絡我</span>
            <span className="font-normal text-emerald-700/80">
              （Threads 審查後公開）
            </span>
          </a>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => openLegal("about")}
            className="inline-flex items-center gap-1 font-medium text-stone-600 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <Info className="h-3 w-3" />
            關於與開發者
          </button>
          <span className="text-stone-300">・</span>
          <button
            type="button"
            onClick={() => openLegal("changelog")}
            className="inline-flex items-center gap-1 font-medium text-stone-600 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <History className="h-3 w-3" />
            更新歷程
          </button>
          <span className="text-stone-300">・</span>
          <button
            type="button"
            onClick={() => openLegal("opendata")}
            className="inline-flex items-center gap-1 font-medium text-stone-600 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <Code2 className="h-3 w-3" />
            開放資料
          </button>
          <span className="text-stone-300">・</span>
          <button
            type="button"
            onClick={() => openLegal("disclaimer")}
            className="inline-flex items-center gap-1 font-medium text-stone-600 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <FileText className="h-3 w-3" />
            免責聲明
          </button>
          <span className="text-stone-300">・</span>
          <button
            type="button"
            onClick={() => openLegal("privacy")}
            className="inline-flex items-center gap-1 font-medium text-stone-600 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <ShieldCheck className="h-3 w-3" />
            隱私權宣告
          </button>
          <span className="text-stone-300">・</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 font-medium text-stone-500 underline-offset-2 hover:text-emerald-700 hover:underline"
          >
            <Lock className="h-3 w-3" />
            管理後台
          </Link>
        </div>
        <p className="mt-2 text-[0.6875rem] text-stone-400">
          目前為公開封測階段・您的每一則發聲與在乎都會真實累積呈現
        </p>
      </footer>
      <CreateIssueModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <LegalModal
        open={legalOpen}
        activeTab={legalTab}
        onTabChange={setLegalTab}
        onClose={() => setLegalOpen(false)}
      />
      <ScrollToTop />
    </div>
  );
}
