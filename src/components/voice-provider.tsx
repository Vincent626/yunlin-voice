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
  CuratedDraft,
  Issue,
  IssueReport,
  IssueStatus,
  ReportStatus,
  UserRole,
} from "@/lib/types";

const CLIENT_ID_KEY = "yunlin-voice-beta-client-id";
const ROLE_KEY = "yunlin-voice-beta-role";
const ADMIN_TOKEN_KEY = "yunlin-voice-admin-token";

interface VoiceContextValue {
  issues: Issue[];
  concernedIds: string[];
  reports: IssueReport[];
  drafts: CuratedDraft[];
  role: UserRole;
  isHydrated: boolean;
  isD1Connected: boolean;
  isAdminVerified: boolean;
  isAuthenticated: boolean;
  isLineEnabled: boolean;
  setRole: (role: UserRole) => void;
  verifyAdminToken: (token: string) => Promise<{ ok: boolean; message?: string }>;
  logoutAdmin: () => void;
  logoutLine: () => Promise<void>;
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
  ) => Promise<{ ok: boolean; message?: string }>;
  updateIssueStatus: (
    issueId: string,
    status: IssueStatus
  ) => Promise<{ ok: boolean; message?: string }>;
  reportIssue: (
    issueId: string,
    reason: string
  ) => Promise<{ ok: boolean; message?: string }>;
  updateReportStatus: (
    reportId: string,
    status: ReportStatus
  ) => Promise<{ ok: boolean; message?: string }>;
  fetchCurationDrafts: () => Promise<{
    ok: boolean;
    fetched?: number;
    inserted?: number;
    message?: string;
  }>;
  approveCurationDraft: (draftId: string) => Promise<{ ok: boolean; message?: string }>;
  rejectCurationDraft: (draftId: string) => Promise<{ ok: boolean; message?: string }>;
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
  const [drafts, setDrafts] = useState<CuratedDraft[]>([]);
  const [role, setRoleState] = useState<UserRole>("user");
  const [clientId, setClientId] = useState<string>("beta-anon");
  const [adminToken, setAdminToken] = useState<string>("");
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLineEnabled, setIsLineEnabled] = useState(false);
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
      };
      if (Array.isArray(data.issues)) {
        setIssues(data.issues);
      }
      if (Array.isArray(data.concernedIds)) {
        setConcernedIds(data.concernedIds);
      }
      setIsD1Connected(true);
      return true;
    } catch {
      return false;
    }
  };

  const verifyAdminToken = async (token: string) => {
    const trimmed = token.trim();
    if (!trimmed) {
      return { ok: false, message: "請輸入管理員驗證金鑰" };
    }

    try {
      const res = await fetch("/api/admin/bootstrap", {
        headers: { "X-Admin-Token": trimmed },
        cache: "no-store",
      });
      if (!res.ok) {
        return { ok: false, message: "金鑰錯誤或未授權" };
      }
      const data = (await res.json()) as {
        issues?: Issue[];
        reports?: IssueReport[];
        drafts?: CuratedDraft[];
      };
      if (Array.isArray(data.issues)) setIssues(data.issues);
      if (Array.isArray(data.reports)) setReports(data.reports);
      if (Array.isArray(data.drafts)) setDrafts(data.drafts);
      setAdminToken(trimmed);
      setIsAdminVerified(true);
      setRoleState("admin");
      try {
        window.sessionStorage.setItem(ADMIN_TOKEN_KEY, trimmed);
      } catch {
        // ignore
      }
      return { ok: true };
    } catch {
      return { ok: false, message: "無法連線至管理員驗證服務" };
    }
  };

  const logoutAdmin = () => {
    setAdminToken("");
    setIsAdminVerified(false);
    setDrafts([]);
    setRoleState("user");
    try {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // ignore
    }
  };

  const fetchCurationDrafts = async () => {
    if (!adminToken) {
      return { ok: false, message: "請先完成管理員驗證" };
    }
    try {
      const res = await fetch("/api/admin/curation/fetch", {
        method: "POST",
        headers: { "X-Admin-Token": adminToken },
      });
      const data = (await res.json()) as {
        fetched?: number;
        inserted?: number;
        drafts?: CuratedDraft[];
        error?: string;
      };
      if (!res.ok) {
        return { ok: false, message: data.error ?? "撈取失敗" };
      }
      if (Array.isArray(data.drafts)) setDrafts(data.drafts);
      return { ok: true, fetched: data.fetched ?? 0, inserted: data.inserted ?? 0 };
    } catch {
      return { ok: false, message: "無法連線至撈取服務" };
    }
  };

  const approveCurationDraft = async (draftId: string) => {
    if (!adminToken) {
      return { ok: false, message: "請先完成管理員驗證" };
    }
    try {
      const res = await fetch(
        `/api/admin/curation/${encodeURIComponent(draftId)}/approve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": adminToken,
          },
          body: JSON.stringify({}),
        }
      );
      const data = (await res.json()) as { issue?: Issue; error?: string };
      if (!res.ok) {
        return { ok: false, message: data.error ?? "核准失敗" };
      }
      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      if (data.issue) {
        setIssues((prev) => [data.issue!, ...prev]);
      }
      return { ok: true };
    } catch {
      return { ok: false, message: "核准操作失敗" };
    }
  };

  const rejectCurationDraft = async (draftId: string) => {
    if (!adminToken) {
      return { ok: false, message: "請先完成管理員驗證" };
    }
    try {
      const res = await fetch(
        `/api/admin/curation/${encodeURIComponent(draftId)}/reject`,
        {
          method: "POST",
          headers: { "X-Admin-Token": adminToken },
        }
      );
      if (!res.ok) {
        return { ok: false, message: "略過失敗" };
      }
      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      return { ok: true };
    } catch {
      return { ok: false, message: "略過操作失敗" };
    }
  };

  const logoutLine = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
    await loadFromD1(clientId);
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

    loadFromD1(cid).finally(async () => {
      try {
        const authRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (authRes.ok) {
          const authData = (await authRes.json()) as {
            authenticated?: boolean;
            lineEnabled?: boolean;
          };
          setIsAuthenticated(Boolean(authData.authenticated));
          setIsLineEnabled(Boolean(authData.lineEnabled));
        }
      } catch {
        // ignore
      }
      try {
        const savedToken = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
        if (savedToken) {
          await verifyAdminToken(savedToken);
        }
      } catch {
        // ignore
      }
      setIsHydrated(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        .then(async (r) => {
          const data = (await r.json()) as {
            concerned?: boolean;
            concernsCount?: number;
            error?: string;
          };
          if (!r.ok) {
            await loadFromD1(clientId);
            if (data.error) window.alert(data.error);
            return;
          }
          if (typeof data.concernsCount === "number") {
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
          }
        })
        .catch(() => {
          // revert optimistic update on network error
          loadFromD1(clientId);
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
        return { ok: false, message: "網路連線失敗，請稍後再試" };
      }
    }

    // Local `next dev` fallback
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

  const updateIssue = async (
    issueId: string,
    patch: Partial<
      Pick<
        Issue,
        "title" | "content" | "township" | "category" | "locationDetail" | "status"
      >
    >
  ) => {
    if (isD1Connected) {
      try {
        const res = await fetch(`/api/issues/${encodeURIComponent(issueId)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": adminToken,
          },
          body: JSON.stringify(patch),
        });
        if (!res.ok) {
          const err = (await res.json()) as { error?: string };
          return { ok: false, message: err.error ?? "更新失敗，請重新驗證管理員" };
        }
      } catch {
        return { ok: false, message: "網路連線失敗" };
      }
    }

    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === issueId
          ? { ...issue, ...patch, updatedAt: new Date().toISOString() }
          : issue
      )
    );
    return { ok: true };
  };

  const updateIssueStatus = (issueId: string, status: IssueStatus) => {
    return updateIssue(issueId, { status });
  };

  const reportIssue = async (issueId: string, reason: string) => {
    if (role === "guest") {
      return { ok: false, message: "請先切換為「雲林縣民」再進行檢舉。" };
    }
    const target = issues.find((i) => i.id === issueId);
    if (!target) return { ok: false, message: "找不到該議題" };

    if (isD1Connected) {
      try {
        const res = await fetch(
          `/api/issues/${encodeURIComponent(issueId)}/report`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ clientId, reason: reason.trim() }),
          }
        );
        if (!res.ok) {
          const err = (await res.json()) as { error?: string };
          return { ok: false, message: err.error ?? "通報失敗" };
        }
      } catch {
        return { ok: false, message: "網路連線失敗" };
      }
    }

    const newReport: IssueReport = {
      id: `report-${Date.now()}`,
      issueId,
      issueTitle: target.title,
      reason: reason.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);

    return { ok: true };
  };

  const updateReportStatus = async (reportId: string, status: ReportStatus) => {
    if (isD1Connected) {
      try {
        const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": adminToken,
          },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) {
          const err = (await res.json()) as { error?: string };
          return { ok: false, message: err.error ?? "操作失敗" };
        }
      } catch {
        return { ok: false, message: "網路連線失敗" };
      }
    }

    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
    return { ok: true };
  };

  const resetDemoData = () => {
    if (isAdminVerified && adminToken) {
      verifyAdminToken(adminToken);
    } else {
      loadFromD1(clientId);
    }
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
        drafts,
        role,
        isHydrated,
        isD1Connected,
        isAdminVerified,
        isAuthenticated,
        isLineEnabled,
        setRole,
        verifyAdminToken,
        logoutAdmin,
        logoutLine,
        toggleConcern,
        createIssue,
        updateIssue,
        updateIssueStatus,
        reportIssue,
        updateReportStatus,
        fetchCurationDrafts,
        approveCurationDraft,
        rejectCurationDraft,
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
