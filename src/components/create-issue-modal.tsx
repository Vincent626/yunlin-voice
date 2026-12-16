"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  FileText,
  Heart,
  ImagePlus,
  LogIn,
  MapPin,
  Navigation,
  PenLine,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { CropAvatar, NUT_AVATAR } from "@/components/crop-avatar";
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
import { formatSerial } from "@/lib/utils";

interface CreateIssueModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateIssueModal({ open, onClose }: CreateIssueModalProps) {
  const {
    issues,
    createIssue,
    toggleConcern,
    concernedIds,
    role,
    isAuthenticated,
    isLineEnabled,
  } = useVoice();

  const [title, setTitle] = useState("");
  const [township, setTownship] = useState<YunlinTownship>("斗六市");
  const [locationDetail, setLocationDetail] = useState("");
  const [category, setCategory] = useState<IssueCategory>("交通");
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const nextSerial = useMemo(
    () =>
      issues.reduce((max, i) => Math.max(max, i.serialNumber ?? 0), 0) + 1,
    [issues]
  );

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
      setError(`最多只能附上 ${MAX_PHOTOS_PER_ISSUE} 張現場照片`);
      return;
    }

    const nextUrls: string[] = [];
    for (const file of files) {
      if (
        !ALLOWED_PHOTO_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number]
        )
      ) {
        setError("僅支援 JPG、PNG 或 WebP 格式圖片");
        return;
      }
      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        setError("單張照片大小請勿超過 5MB");
        return;
      }
      const compressedDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxW = 960;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(String(reader.result));
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.72));
          };
          img.onerror = () => resolve(String(reader.result));
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
      nextUrls.push(compressedDataUrl);
    }

    setPhotos((prev) => [...prev, ...nextUrls]);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 4) {
      setError("標題請至少輸入 4 個字，讓鄉親一眼看懂您關心的事。");
      return;
    }
    if (content.trim().length < 10) {
      setError("內容請至少輸入 10 個字，簡單說明現況或期待的改善方向。");
      return;
    }

    setSubmitting(true);
    const res = await createIssue({
      title,
      township,
      locationDetail,
      category,
      cropAvatarId: NUT_AVATAR.id,
      content,
      photos,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.message ?? "送出失敗，請稍後再試");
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
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-issue-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="create-issue-title"
              className="text-lg font-bold text-stone-900"
            >
              我要發聲
            </h2>
            <p className="text-xs text-stone-500">
              說出生活裡卡住的地方，讓更多雲林人一起按下「我也在乎」。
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

        {isLineEnabled && !isAuthenticated ? (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-6 sm:px-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#06C755]/15 text-[#059640]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-stone-900">
                  發聲前請先完成 LINE 匿名登入
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  為了防止惡意灌水與重複洗版，送出新議題前需先驗證為真實鄉親。
                  本平台採<strong>無痕紀錄</strong>設計，不留存您的 LINE 帳號、姓名、頭像或登入歷程，您的發聲依然會以流水號與小堅果完全匿名呈現。
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-stone-100 bg-white px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
              >
                先等等
              </button>
              <a
                href="/api/auth/line"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#06C755] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#05b34c]"
              >
                <LogIn className="h-4 w-4" />
                <span>前往 LINE 匿名登入</span>
              </a>
            </div>
          </>
        ) : (
          <>
        <form
          id="create-issue-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-5 py-4 [scrollbar-width:thin] sm:px-6"
        >
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>無痕匿名與公開說明：</strong>
              本平台採無痕紀錄設計，不留存您的 LINE 帳號、姓名或登入歷程；您送出的發聲內容與現場照片會公開顯示給所有鄉親，請勿上傳含個資之圖片。
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <CropAvatar size="md" />
              <div className="text-xs">
                <p className="font-semibold text-stone-800">
                  本次將以{" "}
                  <span className="font-mono text-emerald-800">
                    {formatSerial(nextSerial)}
                  </span>{" "}
                  ・{NUT_AVATAR.name} 匿名發聲
                </p>
                <p className="text-[0.6875rem] text-stone-500">
                  不公開個人姓名，讓焦點回到公共議題本身
                </p>
              </div>
            </div>
          </div>

          {role === "guest" && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                目前為「訪客」狀態，請先於右上角切換為「雲林縣民」即可模擬送出。
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                鄉鎮市 *
              </label>
              <select
                value={township}
                onChange={(e) => setTownship(e.target.value as YunlinTownship)}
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
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
                <Tag className="h-3.5 w-3.5 text-emerald-700" />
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
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
              <PenLine className="h-3.5 w-3.5 text-emerald-700" />
              一句話點出問題（標題）*
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：斗六火車站前後站機車停車位嚴重不足"
              maxLength={80}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
            <p className="mt-1 text-[0.6875rem] leading-relaxed text-stone-500">
              生活小事也能發聲：路燈不亮、公車班距、溝渠淤塞、農路破損、長照接駁、老街保存…
            </p>
          </div>

          {similarIssues.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                <Sparkles className="h-3.5 w-3.5" />
                已有相近的聲音，集中「我也在乎」力量更大：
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
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
              <Navigation className="h-3.5 w-3.5 text-stone-500" />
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
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-stone-700">
              <FileText className="h-3.5 w-3.5 text-emerald-700" />
              現況說明與改善建議 *
            </label>
            <div className="mb-2 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2 text-[0.6875rem] text-stone-600">
              <p className="font-semibold text-stone-700">
                不知道怎麼開頭？照著這 3 步寫就很清楚：
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="rounded-md bg-white px-2 py-0.5 text-stone-700 shadow-2xs">
                  1. 在哪裡（鄉鎮／路口）
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 text-stone-700 shadow-2xs">
                  2. 怎麼了（遇到什麼困擾）
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 text-stone-700 shadow-2xs">
                  3. 期待怎麼改善
                </span>
              </div>
            </div>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="請描述實際遇到的困擾、影響範圍，以及您希望如何改善…"
              maxLength={1500}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="flex items-center gap-1 text-xs font-semibold text-stone-700">
                <Camera className="h-3.5 w-3.5 text-stone-500" />
                現場照片（選填，最多 3 張、單張 ≤ 5MB）
              </label>
              <span className="text-[0.6875rem] text-stone-400">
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
                  <span className="mt-1 text-[0.6875rem]">新增照片</span>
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
        </form>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-stone-100 bg-white px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
          >
            先等等
          </button>
          <button
            type="submit"
            form="create-issue-form"
            disabled={submitting}
            className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting ? "送出寫入中…" : "送出發聲"}
          </button>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
