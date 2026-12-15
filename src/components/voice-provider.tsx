"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { BASE_PARTICIPANTS_COUNT, INITIAL_ISSUES, INITIAL_REPORTS } from "@/lib/mock-data";
import { formatSerial } from "@/lib/utils";
import type {
  CreateIssueInput,
  Issue,
  IssueReport,
  IssueStatus,
  ReportStatus,
  UserRole,
} from "@/lib/types";

const STORAGE_KEY = "yunlin-voice-mock-v1";

interface StoredState {
  issues: Issue[];
  concernedIds: string[];
  reports: IssueReport[];
  role: UserRole;
}

interface VoiceContextValue {
  issues: Issue[];
  concernedIds: string[];
  reports: IssueReport[];
  role: UserRole;
  isHydrated: boolean;
  setRole: (role: UserRole) => void;
  toggleConcern: (issueId: string) => { ok: boolean; message?: string };
  createIssue: (input: CreateIssueInput) => { ok: boolean; issue?: Issue; message?: string };
  updateIssue: (
    issueId: string,
    patch: Partial<Pick<Issue, "title" | "content" | "township" | "category" | "locationDetail" | "status">>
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

const defaultState: StoredState = {
  issues: INITIAL_ISSUES,
  concernedIds: ["issue-1"],
  reports: INITIAL_REPORTS,
  role: "user",
};

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(defaultState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredState>;
        const rawIssues = Array.isArray(parsed.issues)
          ? parsed.issues
          : INITIAL_ISSUES;
        const normalizedIssues = rawIssues.map((issue, idx) => {
          const serial = issue.serialNumber ?? rawIssues.length - idx;
          return {
            ...issue,
            serialNumber: serial,
            createdByName: formatSerial(serial),
          };
        });
        setState({
          issues: normalizedIssues,
          concernedIds: Array.isArray(parsed.concernedIds) ? parsed.concernedIds : ["issue-1"],
          reports: Array.isArray(parsed.reports) ? parsed.reports : INITIAL_REPORTS,
          role: parsed.role ?? "user",
        });
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, isHydrated]);

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
  };

  const toggleConcern = (issueId: string) => {
    if (state.role === "guest") {
      return {
        ok: false,
        message: "請先切換為「雲林縣民」模擬登入狀態，即可點擊我也在乎。",
      };
    }

    setState((prev) => {
      const already = prev.concernedIds.includes(issueId);
      const delta = already ? -1 : 1;
      const concernedIds = already
        ? prev.concernedIds.filter((id) => id !== issueId)
        : [...prev.concernedIds, issueId];

      const issues = prev.issues.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          concernsCount: Math.max(0, issue.concernsCount + delta),
          weeklyConcernsCount: Math.max(0, issue.weeklyConcernsCount + delta),
          monthlyConcernsCount: Math.max(0, issue.monthlyConcernsCount + delta),
        };
      });

      return { ...prev, concernedIds, issues };
    });

    return { ok: true };
  };

  const createIssue = (input: CreateIssueInput) => {
    if (state.role === "guest") {
      return {
        ok: false,
        message: "請先登入（右上角切換為「雲林縣民」）再發表議題。",
      };
    }

    const nowIso = new Date().toISOString();
    const id = `issue-${Date.now()}`;
    const nextSerial =
      state.issues.reduce((max, i) => Math.max(max, i.serialNumber ?? 0), 0) +
      1;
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
      createdBy: "demo-user",
      createdByName: formatSerial(nextSerial),
      cropAvatarId: input.cropAvatarId,
      createdAt: nowIso,
      updatedAt: nowIso,
      photos: input.photos.map((url, idx) => ({
        id: `${id}-photo-${idx}`,
        url,
        sortOrder: idx,
      })),
    };

    setState((prev) => ({
      ...prev,
      issues: [newIssue, ...prev.issues],
      concernedIds: [...prev.concernedIds, id],
    }));

    return { ok: true, issue: newIssue };
  };

  const updateIssue = (
    issueId: string,
    patch: Partial<Pick<Issue, "title" | "content" | "township" | "category" | "locationDetail" | "status">>
  ) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) =>
        issue.id === issueId
          ? { ...issue, ...patch, updatedAt: new Date().toISOString() }
          : issue
      ),
    }));
  };

  const updateIssueStatus = (issueId: string, status: IssueStatus) => {
    updateIssue(issueId, { status });
  };

  const reportIssue = (issueId: string, reason: string) => {
    if (state.role === "guest") {
      return {
        ok: false,
        message: "請先登入後再進行檢舉。",
      };
    }
    const target = state.issues.find((i) => i.id === issueId);
    if (!target) return { ok: false, message: "找不到該議題" };

    const newReport: IssueReport = {
      id: `report-${Date.now()}`,
      issueId,
      issueTitle: target.title,
      reason: reason.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));
    return { ok: true };
  };

  const updateReportStatus = (reportId: string, status: ReportStatus) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
    }));
  };

  const resetDemoData = () => {
    setState(defaultState);
  };

  const activeIssues = state.issues.filter((i) => i.status === "active");
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const monthlyNewIssues = activeIssues.filter(
    (i) => new Date(i.createdAt).getTime() >= thirtyDaysAgo
  ).length;
  const totalConcerns = activeIssues.reduce((sum, i) => sum + i.concernsCount, 0);

  return (
    <VoiceContext.Provider
      value={{
        issues: state.issues,
        concernedIds: state.concernedIds,
        reports: state.reports,
        role: state.role,
        isHydrated,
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
            BASE_PARTICIPANTS_COUNT + Math.max(0, state.issues.length - INITIAL_ISSUES.length),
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
