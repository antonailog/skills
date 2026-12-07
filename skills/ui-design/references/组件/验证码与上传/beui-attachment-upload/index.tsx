// https://beui.dev/components/blocks/file-upload | MIT (starc007/ui-components)
// 移植说明：完整移植 beUI AttachmentUpload（双层圆角落区、图片缩略图悬停卡片 + layoutId 共享布局点击放大预览、29 柱音频波形播放条、普通文档行、链接行、错峰入场与翡翠绿进度扫过动画、失败重试与删除加载态）；原作 tooltip 依赖未安装的 @floating-ui/dom，已使用工程已装的 radix-ui Tooltip 保持一致外观与悬停缩略图卡片替代，且图片预览采用内联 SVG Data URL 确保离线可见。

import { useEffect, useRef, useState } from "react";
import { FilePlus2, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  AttachmentUpload,
  type AttachmentRejectReason,
  type AttachmentUploadHandle,
  type AttachmentUploadItem,
} from "./attachment-upload";

const VARIANTS = [
  { key: "workspace", label: "混合附件工作台" },
  { key: "empty", label: "空落区（上限 4 个）" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

function makeArtworkDataUrl(title: string, c1: string, c2: string, c3: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="800" height="520" fill="url(#bg)"/><circle cx="620" cy="140" r="96" fill="white" fill-opacity="0.18"/><path d="M0 430 Q210 270 420 365 T800 320 L800 520 L0 520 Z" fill="black" fill-opacity="0.22"/><path d="M0 470 Q260 350 510 420 T800 390 L800 520 L0 520 Z" fill="white" fill-opacity="0.16"/><text x="48" y="88" fill="white" fill-opacity="0.92" font-family="system-ui,sans-serif" font-size="34" font-weight="600">${title}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_ITEMS: AttachmentUploadItem[] = [
  {
    id: "att-img-1",
    name: "editorial-hero-study.png",
    kind: "image",
    size: 2_840_000,
    previewUrl: makeArtworkDataUrl("Editorial Hero Study", "#0f172a", "#4f46e5", "#ec4899"),
    status: "idle",
  },
  {
    id: "att-audio-1",
    name: "design-critique-note.m4a",
    kind: "audio",
    size: 1_120_000,
    currentTime: 14,
    duration: 42,
    status: "idle",
  },
  {
    id: "att-doc-1",
    name: "q4-launch-specification.pdf",
    kind: "file",
    size: 3_460_000,
    status: "idle",
  },
  {
    id: "att-link-1",
    name: "beui.dev/components/blocks/file-upload",
    kind: "link",
    href: "https://beui.dev/components/blocks/file-upload",
    status: "idle",
  },
  {
    id: "att-fail-1",
    name: "motion-export-4k.mov",
    kind: "file",
    size: 18_400_000,
    status: "failed",
    error: "Connection dropped · click to retry",
  },
];

function makeSampleImageFile(name: string, size: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#14b8a6"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="480" cy="110" r="64" fill="white" fill-opacity="0.25"/><path d="M0 340 L210 210 L380 300 L500 230 L640 340 L640 420 L0 420 Z" fill="white" fill-opacity="0.28"/></svg>`;
  const f = new File([svg], name, { type: "image/svg+xml" });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

function makeSampleDocFile(name: string, size: number, type: string) {
  const f = new File([new Uint8Array(32)], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

export default function BeuiAttachmentUploadDemo() {
  const [variant, setVariant] = useState<DemoVariant>("workspace");
  const [items, setItems] = useState<AttachmentUploadItem[]>(INITIAL_ITEMS);
  const [playingId, setPlayingId] = useState<string | undefined>(undefined);
  const [rejectNotice, setRejectNotice] = useState<string | null>(null);
  const actionsRef = useRef<AttachmentUploadHandle>(null);
  const emptyActionsRef = useRef<AttachmentUploadHandle>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Advance audio progress while playing
  useEffect(() => {
    if (!playingId) return;
    const id = window.setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== playingId || item.kind !== "audio") return item;
          const dur = item.duration ?? 36;
          const next = (item.currentTime ?? 0) + 1;
          if (next >= dur) {
            setPlayingId(undefined);
            return { ...item, currentTime: 0 };
          }
          return { ...item, currentTime: next };
        }),
      );
    }, 650);
    return () => window.clearInterval(id);
  }, [playingId]);

  const handleRetry = (target: AttachmentUploadItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === target.id ? { ...item, status: "uploading", error: undefined } : item)),
    );
    const t1 = window.setTimeout(() => {
      setItems((prev) => prev.map((item) => (item.id === target.id ? { ...item, status: "complete" } : item)));
      const t2 = window.setTimeout(() => {
        setItems((prev) => prev.map((item) => (item.id === target.id ? { ...item, status: "idle" } : item)));
      }, 1000);
      timersRef.current.push(t2);
    }, 950);
    timersRef.current.push(t1);
  };

  const handleReject = (files: File[], reason: AttachmentRejectReason) => {
    setRejectNotice(
      reason === "too-large"
        ? `已拒收超限文件：${files.map((f) => f.name).join(", ")}`
        : `已达到附件数量上限，未加入：${files.map((f) => f.name).join(", ")}`,
    );
  };

  const injectNewFiles = () => {
    setRejectNotice(null);
    const targetRef = variant === "workspace" ? actionsRef : emptyActionsRef;
    targetRef.current?.addFiles([
      makeSampleImageFile(`canvas-render-${Math.floor(Math.random() * 90 + 10)}.svg`, 1_850_000),
      makeSampleDocFile("release-checklist.pdf", 640_000, "application/pdf"),
    ]);
  };

  const resetWorkspace = () => {
    setPlayingId(undefined);
    setRejectNotice(null);
    setItems(INITIAL_ITEMS);
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "workspace" ? (
        <div className="flex w-full flex-col gap-3">
          <div className="w-full rounded-3xl border border-border bg-card p-5 shadow-xs">
            <AttachmentUpload
              actionsRef={actionsRef}
              value={items}
              onValueChange={setItems}
              playingId={playingId}
              onAudioToggle={(item) => setPlayingId((cur) => (cur === item.id ? undefined : item.id))}
              onRetry={handleRetry}
              onFilesRejected={handleReject}
              maxFiles={8}
              maxFileSize={25 * 1024 * 1024}
            />
            {rejectNotice && (
              <p className="mt-3 text-center text-xs text-destructive" role="alert">
                {rejectNotice}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectNewFiles}>
              <FilePlus2 className="size-3.5" />
              模拟新增图片与文档
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={resetWorkspace}>
              <RotateCcw className="size-3.5" />
              重置示例
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-3">
          <div className="w-full rounded-3xl border border-border bg-card p-5 shadow-xs">
            <AttachmentUpload
              actionsRef={emptyActionsRef}
              maxFiles={4}
              maxFileSize={10 * 1024 * 1024}
              onFilesRejected={handleReject}
            />
            {rejectNotice && (
              <p className="mt-3 text-center text-xs text-destructive" role="alert">
                {rejectNotice}
              </p>
            )}
          </div>
          <div className="flex justify-center">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectNewFiles}>
              <FilePlus2 className="size-3.5" />
              注入 2 个附件测试上限
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
