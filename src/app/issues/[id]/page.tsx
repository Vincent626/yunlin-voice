import type { Metadata } from "next";
import { IssueDetailClient } from "@/components/issue-detail-client";
import { INITIAL_ISSUES } from "@/lib/mock-data";

export function generateStaticParams() {
  return INITIAL_ISSUES.map((issue) => ({ id: issue.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const issue = INITIAL_ISSUES.find((i) => i.id === id);

  if (!issue) {
    return {
      title: "議題詳情｜雲林人講予你聽",
      description: "咱的雲林，咱的聲音。雲林縣民公共議題與民意蒐集平台。",
    };
  }

  const title = `${issue.title}（${issue.township}・${issue.category}）｜雲林人講予你聽`;
  const description =
    issue.content.length > 110
      ? `${issue.content.slice(0, 110)}…`
      : issue.content;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      locale: "zh_TW",
      siteName: "雲林人講予你聽",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IssueDetailClient id={id} />;
}
