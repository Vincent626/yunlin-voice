"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { IssueDetailClient } from "@/components/issue-detail-client";

function DynamicIssueInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  return <IssueDetailClient id={id} />;
}

export default function DynamicIssuePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-stone-500">
          載入議題內容中…
        </main>
      }
    >
      <DynamicIssueInner />
    </Suspense>
  );
}
