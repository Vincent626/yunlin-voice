"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  Flag,
  Heart,
  KeyRound,
  ListChecks,
  LogOut,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useVoice } from "@/components/voice-provider";
import { exportIssuesToCsv, exportIssuesToReport } from "@/lib/export-issues";
import { cn, getIssueHref } from "@/lib/utils";
import type { Issue } from "@/lib/types";

export default function AdminPage() {
  const {
    issues,
    reports,
    role,
    isD1Connected,
    isAdminVerified,
    verifyAdminToken,
    logoutAdmin,
    stats,
    updateIssue,
    updateIssueStatus,
    updateReportStatus,
    resetDemoData,
  } = useVoice();

  const [tokenInput, setTokenInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setVerifying(true);
    const res = await verifyAdminToken(tokenInput);
    setVerifying(false);
    if (!res.ok) {
      setAuthError(res.message ?? "驗證失敗");
      return;
    }
    setTokenInput("");
  };

  const startEdit = (issue: Issue) => {
    setEditingId(issue.id);
    setEditTitle(issue.title);
    setEditContent(issue.content);
  };

  const saveEdit = async (id: string) => {
    setActionError(null);
    const res = await updateIssue(id, { title: editTitle, content: editContent });
    if (!res.ok && res.message) {
      setActionError(res.message);
      return;
    }
    setEditingId(null);
  };

  const pendingReports = reports.filter((r) => r.status === "pending");

  // 連線至 D1 時必須驗證 ADMIN_SECRET 才開放後台
  if ((isD1Connected && !isAdminVerified) || (!isD1Connected && role !== "admin")) {
    return (
      <main className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-xs">
          <div className="text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
            <h1 className="mt-3 text-xl font-bold text-stone-900">
              管理後台安全驗證
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              為確保平台資料安全，管理員編輯、封存與刪除操作需先通過安全金鑰驗證。
            </p>
          </div>

          <form onSubmit={handleVerify} className="mt-5 space-y-3">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
                <KeyRound className="h-3.5 w-3.5 text-emerald-700" />
                管理員安全金鑰
              </label>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="請輸入管理員驗證金鑰…"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {verifying ? "驗證中…" : "驗證並進入管理後台"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-stone-900">
            <ShieldCheck className="h-6 w-6 text-emerald-700" />
            管理後台
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            管理公共議題狀態（編輯、封存、軟刪除）與審核檢舉通報。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportIssuesToCsv(issues)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            匯出 CSV (Excel)
          </button>
          <button
            type="button"
            onClick={() => exportIssuesToReport(issues, stats)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Download className="h-3.5 w-3.5" />
            匯出彙整報告
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重新整理資料
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            登出管理員
          </button>
        </div>
      </div>

      {actionError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {actionError}
        </p>
      )}

      {/* Dashboard */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="flex items-center gap-1 text-xs text-stone-500">
            <MessageSquareText className="h-3.5 w-3.5" />
            活躍議題數
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900">
            {stats.totalIssues}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="flex items-center gap-1 text-xs text-stone-500">
            <Users className="h-3.5 w-3.5" />
            參與縣民數
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900">
            {stats.participantsCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="flex items-center gap-1 text-xs text-stone-500">
            <Heart className="h-3.5 w-3.5 text-rose-500" />
            總在乎次數
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-600">
            {stats.totalConcerns.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="flex items-center gap-1 text-xs text-stone-500">
            <Flag className="h-3.5 w-3.5 text-amber-500" />
            待處理檢舉
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600">
            {pendingReports.length}
          </p>
        </div>
      </section>

      {/* 待處理檢舉 */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-1.5 text-base font-bold text-stone-900">
          <Flag className="h-4 w-4 text-amber-500" />
          檢舉通報審核（{pendingReports.length} 件待處理）
        </h2>
        {reports.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">目前沒有任何檢舉紀錄。</p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <Link
                    href={getIssueHref(rep.issueId)}
                    className="text-sm font-semibold text-stone-900 hover:text-emerald-700"
                  >
                    {rep.issueTitle}
                  </Link>
                  <p className="mt-1 text-xs text-stone-600">
                    原因：{rep.reason}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {rep.status === "pending" ? (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateReportStatus(rep.id, "resolved");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        標記已處理
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateReportStatus(rep.id, "dismissed");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                      >
                        忽略
                      </button>
                    </>
                  ) : (
                    <span className="rounded-full bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700">
                      {rep.status === "resolved" ? "已處理" : "已忽略"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 議題管理 */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-1.5 text-base font-bold text-stone-900">
          <ListChecks className="h-4 w-4 text-emerald-700" />
          議題管理
        </h2>
        <div className="mt-3 space-y-3">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="rounded-xl border border-stone-200 p-4"
            >
              {editingId === issue.id ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-100"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(issue.id)}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      儲存修改
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-semibold",
                          issue.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : issue.status === "archived"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {issue.status === "active"
                          ? "公開中"
                          : issue.status === "archived"
                          ? "已封存"
                          : "已軟刪除"}
                      </span>
                      <span className="text-stone-500">
                        {issue.township}・{issue.category}・❤️{" "}
                        {issue.concernsCount}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-stone-900">
                      {issue.title}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(issue)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      編輯
                    </button>
                    {issue.status !== "archived" ? (
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateIssueStatus(issue.id, "archived");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        封存
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateIssueStatus(issue.id, "active");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800"
                      >
                        恢復公開
                      </button>
                    )}
                    {issue.status !== "deleted" ? (
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateIssueStatus(issue.id, "deleted");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        刪除
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await updateIssueStatus(issue.id, "active");
                          if (!r.ok && r.message) setActionError(r.message);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700"
                      >
                        還原
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
