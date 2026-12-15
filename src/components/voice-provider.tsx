"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BASE_PARTICIPANTS_COUNT,
  INITIAL_ISSUES,
  INITIAL_REPORTS,
} from "@/lib/mock-data";
import { formatSerial } from "@/lib/utils";
import type {
  CreateIssueInput,
  Issue,
  IssueReport,
  IssueStatus,
  ReportStatus,
  UserRole,
} from "@/lib/types";

const CLIENT_ID_KEY = "yunlin-voice-beta-client-id";
const ROLE_KEY = "yunlin-voice-beta-role";

interface VoiceContextValue {
  issues: Issue[];
  concernedIds: string[];
  reports: IssueReport[];
  role: UserRole;
  isHydrated: boolean;
  isD1Connected: boolean;
  setRole: (role: UserRole) => void;
  toggleConcern: (issueId: string) => { ok: boolean; message?: string };
  createIssue: (
    input: CreateIssueInput
  ) => Promise<{ ok: boolean; issue?: Issue; message?: string }>;
  updateIssue: (
    issueId: string,
    patch: Partial<
      Pick<
        Issue,
        "title" | "content" | "township" | "category" | "locationDetail" | "status"
      >
    >
  ) => void;
  updateIssueStatus: (issueId: string, status: IssueStatus) => void;
  reportIssue: (issueId: string, reason: string) => { ok: boolean; message?: string };
  updateReportStatus: (reportId: string, status: ReportStatus) => void;
  resetDemoData: () => void;
  stats: {
    totalIssues: number;
    participantsCount: number;
    monthlyNewIssues: number;
    totalConcerns: number;
  };
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

function getOrCreateClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing) return existing;
    const created = `beta-${crypto.randomUUID().slice(0, 12)}`;
    window.localStorage.setItem(CLIENT_ID_KEY, created);
    return created;
  } catch {
    return "beta-anon";
  }
}

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>(INITIAL_ISSUES);
  const [concernedIds, setConcernedIds] = useState<string[]>([]);
  const [reports, setReports] = useState<IssueReport[]>(INITIAL_REPORTS);
  const [role, setRoleState] = useState<UserRole>("user");
  const [clientId, setClientId] = useState<string>("beta-anon");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isD1Connected, setIsD1Connected] = useState(false);

  const loadFromD1 = async (cid: string) => {
    try {
      const res = await fetch(
        `/api/bootstrap?clientId=${encodeURIComponent(cid)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return false;
      const data = (await res.json()) as {
        issues?: Issue[];
        concernedIds?: string[];
        reports?: IssueReport[];
      };
      if (Array.isArray(data.issues)) {
        setIssues(data.issues);
      }
      if (Array.isArray(data.concernedIds)) {
        setConcernedIds(data.concernedIds);
      }
      if (Array.isArray(data.reports)) {
        setReports(data.reports);
      }
      setIsD1Connected(true);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const cid = getOrCreateClientId();
    setClientId(cid);
    try {
      const savedRole = window.localStorage.getItem(ROLE_KEY) as UserRole | null;
      if (savedRole === "guest" || savedRole === "user" || savedRole === "admin") {
        setRoleState(savedRole);
      }
    } catch {
      // ignore
    }

    loadFromD1(cid).finally(() => {
      setIsHydrated(true);
    });
  }, []);

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    try {
      window.localStorage.setItem(ROLE_KEY, nextRole);
    } catch {
      // ignore
    }
  };

  const toggleConcern = (issueId: string) => {
    if (role === "guest") {
      return {
        ok: false,
        message: "請先於上方切換為「雲林縣民」身分，即可點擊我也在乎。",
      };
    }

    const already = concernedIds.includes(issueId);
    const delta = already ? -1 : 1;

    setConcernedIds((prev) =>
      already ? prev.filter((id) => id !== issueId) : [...prev, issueId]
    );
    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === issueId
          ? {
              ...issue,
              concernsCount: Math.max(0, issue.concernsCount + delta),
              weeklyConcernsCount: Math.max(0, issue.weeklyConcernsCount + delta),
              monthlyConcernsCount: Math.max(
                0,
                issue.monthlyConcernsCount + delta
              ),
            }
          : issue
      )
    );

    if (isD1Connected) {
      fetch(`/api/issues/${encodeURIComponent(issueId)}/concern`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { concerned?: boolean; concernsCount?: number } | null) => {
          if (!data || typeof data.concernsCount !== "number") return;
          setIssues((prev) =>
            prev.map((i) =>
              i.id === issueId
                ? {
                    ...i,
                    concernsCount: data.concernsCount!,
                    weeklyConcernsCount: data.concernsCount!,
                    monthlyConcernsCount: data.concernsCount!,
                  }
                : i
            )
          );
        })
        .catch(() => {
          // keep optimistic state
        });
    }

    return { ok: true };
  };

  const createIssue = async (input: CreateIssueInput) => {
    if (role === "guest") {
      return {
        ok: false,
        message: "請先於上方切換為「雲林縣民」再發表議題。",
      };
    }

    if (isD1Connected) {
      try {
        const res = await fetch("/api/issues", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientId,
            title: input.title.trim(),
            content: input.content.trim(),
            township: input.township,
            locationDetail: input.locationDetail?.trim(),
            category: input.category,
            photos: input.photos,
          }),
        });
        if (!res.ok) {
          const err = (await res.json()) as { error?: string };
          return { ok: false, message: err.error ?? "送出失敗，請稍後再試" };
        }
        const data = (await res.json()) as { issue: Issue };
        setIssues((prev) => [data.issue, ...prev]);
        setConcernedIds((prev) => [...prev, data.issue.id]);
        return { ok: true, issue: data.issue };
      } catch {
        return { ok: false, message: "網路連線失敗，無法寫入 D1 資料庫" };
      }
    }

    // Fallback when running pure `next dev` locally without Pages Functions
    const nowIso = new Date().toISOString();
    const id = `issue-${Date.now()}`;
    const nextSerial =
      issues.reduce((max, i) => Math.max(max, i.serialNumber ?? 0), 0) + 1;
    const newIssue: Issue = {
      id,
      serialNumber: nextSerial,
      title: input.title.trim(),
      content: input.content.trim(),
      township: input.township,
      locationDetail: input.locationDetail?.trim() || undefined,
      category: input.category,
      status: "active",
      concernsCount: 1,
      weeklyConcernsCount: 1,
      monthlyConcernsCount: 1,
      createdBy: clientId,
      createdByName: formatSerial(nextSerial),
      cropAvatarId: "nut",
      createdAt: nowIso,
      updatedAt: nowIso,
      photos: input.photos.map((url, idx) => ({
        id: `${id}-photo-${idx}`,
        url,
        sortOrder: idx,
      })),
    };
    setIssues((prev) => [newIssue, ...prev]);
    setConcernedIds((prev) => [...prev, id]);
    return { ok: true, issue: newIssue };
  };

  const updateIssue = (
    issueId: string,
    patch: Partial<
      Pick<
        Issue,
        "title" | "content" | "township" | "category" | "locationDetail" | "status"
      >
    >
  ) => {
    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === issueId
          ? { ...issue, ...patch, updatedAt: new Date().toISOString() }
          : issue
      )
    );

    if (isD1Connected) {
      fetch(`/api/issues/${encodeURIComponent(issueId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }).catch(() => {});
    }
  };

  const updateIssueStatus = (issueId: string, status: IssueStatus) => {
    updateIssue(issueId, { status });
  };

  const reportIssue = (issueId: string, reason: string) => {
    if (role === "guest") {
      return { ok: false, message: "請先切換為「雲林縣民」再進行檢舉。" };
    }
    const target = issues.find((i) => i.id === issueId);
    if (!target) return { ok: false, message: "找不到該議題" };

    const newReport: IssueReport = {
      id: `report-${Date.now()}`,
      issueId,
      issueTitle: target.title,
      reason: reason.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);

    if (isD1Connected) {
      fetch(`/api/issues/${encodeURIComponent(issueId)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, reason: reason.trim() }),
      }).catch(() => {});
    }

    return { ok: true };
  };

  const updateReportStatus = (reportId: string, status: ReportStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
    if (isD1Connected) {
      fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
  };

  const resetDemoData = () => {
    loadFromD1(clientId);
  };

  const activeIssues = issues.filter((i) => i.status === "active");
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const monthlyNewIssues = activeIssues.filter(
    (i) => new Date(i.createdAt).getTime() >= thirtyDaysAgo
  ).length;
  const totalConcerns = activeIssues.reduce((sum, i) => sum + i.concernsCount, 0);

  return (
    <VoiceContext.Provider
      value={{
        issues,
        concernedIds,
        reports,
        role,
        isHydrated,
        isD1Connected,
        setRole,
        toggleConcern,
        createIssue,
        updateIssue,
        updateIssueStatus,
        reportIssue,
        updateReportStatus,
        resetDemoData,
        stats: {
          totalIssues: activeIssues.length,
          participantsCount:
            BASE_PARTICIPANTS_COUNT +
            Math.max(0, issues.length - INITIAL_ISSUES.length),
          monthlyNewIssues,
          totalConcerns,
        },
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoice must be used within VoiceProvider");
  }
  return ctx;
}
