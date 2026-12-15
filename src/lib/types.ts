import type { IssueCategory, YunlinTownship } from "./constants";

export type UserRole = "guest" | "user" | "admin";
export type IssueStatus = "active" | "archived" | "deleted";
export type ReportStatus = "pending" | "resolved" | "dismissed";

export interface IssuePhoto {
  id: string;
  url: string;
  sortOrder: number;
}

export interface Issue {
  id: string;
  serialNumber: number;
  title: string;
  content: string;
  township: YunlinTownship;
  locationDetail?: string;
  category: IssueCategory;
  status: IssueStatus;
  concernsCount: number;
  weeklyConcernsCount: number;
  monthlyConcernsCount: number;
  createdBy: string;
  createdByName: string;
  cropAvatarId?: string;
  createdAt: string;
  updatedAt: string;
  photos: IssuePhoto[];
}

export interface IssueReport {
  id: string;
  issueId: string;
  issueTitle: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
}

export interface CreateIssueInput {
  title: string;
  content: string;
  township: YunlinTownship;
  locationDetail?: string;
  category: IssueCategory;
  cropAvatarId?: string;
  photos: string[];
}
