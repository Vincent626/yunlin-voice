import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSerial(serialNumber?: number, fallback = 1): string {
  const n = serialNumber ?? fallback;
  return `#${String(n).padStart(6, "0")}`;
}

const STATIC_SEED_IDS = new Set([
  "issue-1",
  "issue-2",
  "issue-3",
  "issue-4",
  "issue-5",
  "issue-6",
  "issue-7",
]);

export function getIssueHref(id: string): string {
  if (STATIC_SEED_IDS.has(id)) {
    return `/issues/${id}`;
  }
  return `/issue?id=${encodeURIComponent(id)}`;
}
