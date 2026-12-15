"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  Sparkles,
  X,
} from "lucide-react";
import {
  CropAvatar,
  getCropByTownship,
  YUNLIN_CROPS,
} from "@/components/crop-avatar";
import {
  ALLOWED_PHOTO_MIME_TYPES,
  ISSUE_CATEGORIES,
  MAX_PHOTOS_PER_ISSUE,
  MAX_PHOTO_SIZE_BYTES,
  YUNLIN_TOWNSHIPS,
  type IssueCategory,
  type YunlinTownship,
} from "@/lib/constants";
import { useVoice } from "@/components/voice-provider";

interface CreateIssueModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateIssueModal({ open, onClose }: CreateIssueModalProps) {
  const { issues, createIssue, toggleConcern, concernedIds, role } = useVoice();

  const [title, setTitle] = useState("");
  const [township, setTownship] = useState<YunlinTownship>("斗六市");
  const [locationDetail, setLocationDetail] = useState("");
  const [category, setCategory] = useState<IssueCategory>("交通");
  const [cropAvatarId, setCropAvatarId] = useState<string>(
    getCropByTownship("斗六市").id
  );
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scrollCrops = (direction: "prev" | "next") => {
    const el = carouselRef.current;
    if (!el) return;
    const offset = direction === "next" ? 220 : -220;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  // 即時偵測同鄉鎮相似議題，避免分散在乎數
  const similarIssues = useMemo(() => {
    const q = title.trim();
    if (q.length < 2) return [];
    const tokens = q
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    return issues
      .filter((i) => i.status === "active")
      .filter((i) => i.township === township || i.township === "全縣性")
      .filter((i) => {
        if (i.title.includes(q)) return true;
        return tokens.some((t) => i.title.includes(t));
      })
      .slice(0, 2);
  }, [issues, title, township]);

  if (!open) return null;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    if (photos.length + files.length > MAX_PHOTOS_PER_ISSUE) {
      setError(`最多只能上傳 ${MAX_PHOTOS_PER_ISSUE} 張照片`);
      return;
    }

    const nextUrls: string[] = [];
    for (const file of files) {
      if (
        !ALLOWED_PHOTO_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number]
        )
      ) {
        setError("僅支援 JPG、PNG、WebP 格式圖片");
        return;
      }
      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        setError("單張照片大小不可超過 5MB");
        return;
      }
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      nextUrls.push(dataUrl);
    }

    setPhotos((prev) => [...prev, ...nextUrls]);
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 4) {
      setError("標題請至少輸入 4 個字，讓大家一眼看懂問題核心。");
      return;
    }
    if (content.trim().length < 10) {
      setError("內容請至少輸入 10 個字，說明現況或改善建議。");
      return;
    }

    const res = createIssue({
      title,
      township,
      locationDetail,
      category,
      cropAvatarId,
      content,
      photos,
    });

    if (!res.ok) {
      setError(res.message ?? "發表失敗");
      return;
    }

    setTitle("");
    setLocationDetail("");
    setContent("");
    setPhotos([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-issue-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2
              id="create-issue-title"
              className="text-lg font-bold text-stone-900"
            >
              我要發聲
            </h2>
            <p className="text-xs text-stone-500">
              理性描述問題與改善建議，讓更多雲林鄉親一起「在乎」。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <span>
            <strong>體驗模式提醒：</strong>
            本專案目前為 UI / UX 體驗階段，您送出的內容與照片僅暫存於個人瀏覽器本地，<strong>不會寫入任何伺服器或資料庫</strong>。
          </span>
        </div>

        {role === "guest" && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              目前為「訪客」狀態，請先於右上角切換為「雲林縣民」即可模擬發聲送出。
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                鄉鎮市 *
              </label>
              <select
                value={township}
                onChange={(e) => {
                  const next = e.target.value as YunlinTownship;
                  setTownship(next);
                  setCropAvatarId(getCropByTownship(next).id);
                }}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                {YUNLIN_TOWNSHIPS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                議題類別 *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              議題標題 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：斗六火車站停車位不足"
              maxLength={80}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {similarIssues.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                <Sparkles className="h-3.5 w-3.5" />
                已有相似議題，集中「在乎」力量更大：
              </p>
              <div className="mt-2 space-y-2">
                {similarIssues.map((sim) => {
                  const liked = concernedIds.includes(sim.id);
                  return (
                    <div
                      key={sim.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs shadow-xs"
                    >
                      <Link
                        href={`/issues/${sim.id}`}
                        onClick={onClose}
                        className="truncate font-medium text-stone-800 hover:text-emerald-700"
                      >
                        {sim.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleConcern(sim.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 font-semibold text-rose-700"
                      >
                        <Heart
                          className={`h-3 w-3 ${liked ? "fill-rose-500" : ""}`}
                        />
                        {sim.concernsCount}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              具體地點／路段（選填）
            </label>
            <input
              type="text"
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              placeholder="例如：斗六火車站前站、文化路與大學路口"
              maxLength={80}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-700">
                選擇代表農產頭像（匿名發聲角色）
              </label>
              <span className="text-[11px] font-medium text-emerald-700">
                目前選擇：{YUNLIN_CROPS.find((c) => c.id === cropAvatarId)?.name}
              </span>
            </div>

            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCrops("prev")}
                aria-label="上一批農產頭像"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 shadow-2xs transition hover:bg-stone-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                ref={carouselRef}
                className="flex flex-1 snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {YUNLIN_CROPS.map((crop) => {
                  const selected = cropAvatarId === crop.id;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => setCropAvatarId(crop.id)}
                      className={`flex w-[86px] shrink-0 snap-start flex-col items-center gap-1 rounded-xl border p-2 text-[11px] font-medium transition ${
                        selected
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-2xs"
                          : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      <CropAvatar cropId={crop.id} size="md" />
                      <span className="truncate">{crop.name}</span>
                      <span className="text-[10px] text-stone-400">
                        {crop.origin}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollCrops("next")}
                aria-label="下一批農產頭像"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 shadow-2xs transition hover:bg-stone-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              問題說明與改善建議 *
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="請具體描述遭遇的問題、影響範圍，以及您期待的改善方式…"
              maxLength={1500}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-700">
                現場照片（最多 3 張，單張 ≤ 5MB）
              </label>
              <span className="text-[11px] text-stone-400">
                {photos.length} / {MAX_PHOTOS_PER_ISSUE}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {photos.map((src, idx) => (
                <div
                  key={idx}
                  className="relative h-20 w-20 overflow-hidden rounded-xl border border-stone-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`預覽照片 ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1 top-1 rounded-full bg-stone-900/70 p-0.5 text-white"
                    aria-label="移除照片"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTOS_PER_ISSUE && (
                <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50 text-xs text-stone-500 hover:border-emerald-600 hover:text-emerald-700">
                  <ImagePlus className="h-5 w-5" />
                  <span className="mt-1 text-[11px]">新增照片</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              送出發聲
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
