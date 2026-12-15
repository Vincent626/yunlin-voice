"use client";

import { useState } from "react";
import { CreateIssueModal } from "@/components/create-issue-modal";
import { Navbar } from "@/components/navbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onOpenCreate={() => setCreateOpen(true)} />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-stone-200 bg-white py-6 text-center text-xs text-stone-500">
        <p className="font-medium text-stone-700">
          雲林人講乎你聽｜咱的雲林，咱的聲音。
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
        <p className="mt-1 text-[11px] text-stone-400">
          目前為 UI / UX 體驗版（資料僅暫存於瀏覽器本地，不會寫入伺服器或資料庫）
        </p>
      </footer>
      <CreateIssueModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
