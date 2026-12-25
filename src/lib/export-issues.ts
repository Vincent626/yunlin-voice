import { formatSerial } from "@/lib/utils";
import type { Issue } from "@/lib/types";

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  return `"${str.replace(/"/g, '""')}"`;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getDateStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

export function exportIssuesToCsv(issues: Issue[], label = "全雲林") {
  const sorted = [...issues]
    .filter((i) => i.status === "active")
    .sort((a, b) => b.concernsCount - a.concernsCount);

  const header = [
    "流水號",
    "鄉鎮市",
    "議題分類",
    "議題標題",
    "具體地點",
    "現況說明與改善建議",
    "在乎人數",
    "建立日期",
  ];

  const rows = sorted.map((issue) => [
    escapeCsvCell(formatSerial(issue.serialNumber)),
    escapeCsvCell(issue.township),
    escapeCsvCell(issue.category),
    escapeCsvCell(issue.title),
    escapeCsvCell(issue.locationDetail ?? ""),
    escapeCsvCell(issue.content),
    escapeCsvCell(issue.concernsCount),
    escapeCsvCell(issue.createdAt.slice(0, 10)),
  ]);

  const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
  triggerDownload(
    csv,
    `雲林人講予你聽-${label}民意清單-${getDateStamp()}.csv`,
    "text/csv;charset=utf-8;"
  );
}

export function exportIssuesToReport(
  issues: Issue[],
  stats: { totalIssues: number; participantsCount: number; totalConcerns: number }
) {
  const active = [...issues]
    .filter((i) => i.status === "active")
    .sort((a, b) => b.concernsCount - a.concernsCount);

  const byCategory = new Map<string, number>();
  const byTownship = new Map<string, number>();
  for (const item of active) {
    byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + 1);
    byTownship.set(item.township, (byTownship.get(item.township) ?? 0) + 1);
  }

  const lines: string[] = [
    "# 雲林人講予你聽｜雲林縣民公共議題民意彙整報告",
    "",
    `- 匯出日期：${new Date().toISOString().slice(0, 10)}`,
    `- 公開議題總數：${stats.totalIssues} 則`,
    `- 參與雲林鄉親：${stats.participantsCount.toLocaleString()} 人次`,
    `- 累積「我也在乎」次數：${stats.totalConcerns.toLocaleString()} 次`,
    "",
    "## 一、各分類議題分布",
    ...Array.from(byCategory.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => `- ${cat}：${count} 則`),
    "",
    "## 二、各鄉鎮市議題分布",
    ...Array.from(byTownship.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([town, count]) => `- ${town}：${count} 則`),
    "",
    "## 三、優先民意待辦清單（依在乎人數排序）",
    "",
    ...active.flatMap((item, idx) => [
      `### ${idx + 1}. ${item.title}`,
      `- 流水號：${formatSerial(item.serialNumber)}｜地區：${item.township}${
        item.locationDetail ? `（${item.locationDetail}）` : ""
      }｜類別：${item.category}｜在乎人數：${item.concernsCount} 人`,
      `- 內容說明：${item.content}`,
      "",
    ]),
  ];

  triggerDownload(
    lines.join("\n"),
    `雲林人講予你聽-公共議題彙整報告-${getDateStamp()}.md`,
    "text/markdown;charset=utf-8;"
  );
}
