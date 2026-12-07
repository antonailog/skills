// 来源: https://eased.dev/components/attachment | 许可证: MIT (easedui/ui)
// 移植说明: 保留 AttachmentChip / AttachmentList / ProgressRing / useShake / TextSwap 完整动效与 OKLCH 令牌；内联补齐 chat-core 与 DemoFrame。

import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/ui/button";

import { AttachmentList } from "./attachment-chip";
import { useAttachments, type Attachment, type UploadFn } from "./chat-core";
import "./eased-attachment.css";

function scene(sky: string, sun: string, far: string, near: string, sunX = 64) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${sun}" stop-opacity=".55"/></linearGradient></defs><rect width="120" height="120" fill="url(#s)"/><circle cx="${sunX}" cy="52" r="15" fill="${sun}"/><path d="M0 78 Q30 58 58 74 T120 66 V120 H0Z" fill="${far}"/><path d="M0 96 Q40 76 76 92 T120 88 V120 H0Z" fill="${near}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const fakeUpload: UploadFn = (file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let p = 0;
    const id = window.setInterval(() => {
      p = Math.min(1, p + 0.06 + Math.random() * 0.14);
      onProgress(p);
      if (/fail/i.test(file.name) && p > 0.55) {
        clearInterval(id);
        reject(new Error("Connection lost"));
      } else if (p >= 1) {
        clearInterval(id);
        resolve({ url: URL.createObjectURL(file) });
      }
    }, 220);
    signal.addEventListener("abort", () => clearInterval(id));
  });

const makeSeed = (): Attachment[] => [
  {
    id: "a1",
    name: "harbour-dawn.png",
    kind: "image",
    mediaType: "image/png",
    previewUrl: scene("#f6d6b8", "#f08a5d", "#7a8fb0", "#3e4f6e", 70),
    status: "done",
  },
  {
    id: "a2",
    name: "Q3 board deck.pdf",
    kind: "file",
    mediaType: "application/pdf",
    size: 4_812_000,
    status: "done",
  },
  {
    id: "a3",
    name: "dunes.jpg",
    kind: "image",
    mediaType: "image/jpeg",
    previewUrl: scene("#fbe7c6", "#e9a15a", "#d8a46c", "#a7683a", 40),
    status: "uploading",
    progress: 0.42,
  },
  {
    id: "a4",
    name: "churn-by-cohort.csv",
    kind: "file",
    mediaType: "text/csv",
    size: 218_400,
    status: "error",
    error: "Connection lost",
  },
];

export default function EasedAttachmentDemo() {
  const input = useRef<HTMLInputElement>(null);
  const { attachments, add, addCustom, remove, retry, update, reset } = useAttachments({
    upload: fakeUpload,
    defaultValue: makeSeed(),
    maxSize: 20_000_000,
  });

  const timers = useRef<number[]>([]);
  const seq = useRef(1);

  const clearAllTimers = () => {
    timers.current.forEach((t) => window.clearInterval(t));
    timers.current = [];
  };

  const drive = (id: string, from: number, failAt?: number) => {
    update(id, { status: "uploading", progress: from, error: undefined });
    let p = from;
    const t = window.setInterval(() => {
      p = Math.min(1, p + 0.08 + Math.random() * 0.1);
      if (failAt !== undefined && p >= failAt) {
        window.clearInterval(t);
        update(id, { status: "error", error: "Connection lost" });
        return;
      }
      update(id, p >= 1 ? { status: "done", progress: 1 } : { progress: p });
      if (p >= 1) window.clearInterval(t);
    }, 240);
    timers.current.push(t);
  };

  useEffect(() => {
    const start = window.setTimeout(() => drive("a3", 0.42), 800);
    return () => {
      window.clearTimeout(start);
      clearAllTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReplay = () => {
    clearAllTimers();
    reset(makeSeed());
    const start = window.setTimeout(() => drive("a3", 0.42), 500);
    timers.current.push(start);
  };

  const addMockImageUpload = () => {
    const id = `sim-img-${seq.current++}`;
    addCustom({
      id,
      name: `alpine-${seq.current}.png`,
      kind: "image",
      mediaType: "image/png",
      previewUrl: scene("#cde4f7", "#6ca6e8", "#5b7ba6", "#2c4161", 48),
      status: "uploading",
      progress: 0.08,
    });
    drive(id, 0.08);
  };

  const addMockFailFile = () => {
    const id = `sim-fail-${seq.current++}`;
    addCustom({
      id,
      name: `export-batch-${seq.current}.json`,
      kind: "file",
      mediaType: "application/json",
      size: 642_000,
      status: "uploading",
      progress: 0.12,
    });
    drive(id, 0.12, 0.56);
  };

  const addIndeterminateUpload = () => {
    const id = `sim-stream-${seq.current++}`;
    addCustom({
      id,
      name: `stream-log-${seq.current}.txt`,
      kind: "file",
      mediaType: "text/plain",
      size: 94_200,
      status: "uploading",
      progress: undefined,
    });
    const t = window.setTimeout(() => {
      update(id, { status: "done", progress: 1 });
    }, 2200);
    timers.current.push(t);
  };

  return (
    <div className="eased-attachment-root mx-auto flex w-full max-w-[580px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="xs" variant="outline" onClick={addMockImageUpload}>
            模拟图片上传
          </Button>
          <Button size="xs" variant="outline" onClick={addIndeterminateUpload}>
            未知大小(旋转环)
          </Button>
          <Button size="xs" variant="outline" onClick={addMockFailFile}>
            触发失败抖动
          </Button>
        </div>
        <Button size="xs" variant="outline" onClick={handleReplay}>
          <RotateCcw className="size-3" />
          重放
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-(--eased-line-subtle) bg-(--eased-surface) shadow-(--eased-shadow-resting)">
        <div className="flex items-center justify-between border-b border-(--eased-line-subtle) bg-(--eased-surface-sunken) px-4 py-2.5">
          <span className="text-[13px] font-medium text-(--eased-text)">New message</span>
          <span className="text-[12px] tabular-nums text-(--eased-text-muted)">
            {attachments.length} {attachments.length === 1 ? "file" : "files"}
          </span>
        </div>

        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-0.5">
            <p className="text-[12px] text-(--eased-text-muted)">To</p>
            <p className="text-[14px] text-(--eased-text)">Finance team</p>
          </div>

          <div className="min-h-[76px] pt-1.5">
            <AttachmentList
              attachments={attachments}
              onRemove={remove}
              onRetry={(id) =>
                attachments.find((a) => a.id === id)?.file ? retry(id) : drive(id, 0.05)
              }
            />
          </div>

          <div className="flex items-center gap-2 border-t border-(--eased-line-subtle) pt-3.5">
            <p className="min-w-0 flex-1 truncate text-[12px] text-(--eased-text-muted)">
              Up to 20&nbsp;MB per file · 点击失败项的 Retry 重试
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => input.current?.click()}
            >
              Add files
            </Button>
            <input
              ref={input}
              type="file"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                add(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
