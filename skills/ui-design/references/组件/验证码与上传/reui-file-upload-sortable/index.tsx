// https://reui.io/docs/file-upload | MIT (keenthemes/reui)
// 移植说明：完整移植 ReUI 的 SortableImageUpload（c-file-upload-8，@dnd-kit 网格拖拽重排 + 缩略图上传进度卡）、ProgressUpload（c-file-upload-5，useFileUpload Hook + 统计徽章 + 失败重试 Alert）及 Sortable 原语；将原作 picsum.photos 外链图替换为离线单色几何 SVG Data URL 以确保离线/单文件 HTML 无裂图，并在本目录内置 Card/Progress/Alert/ReuiBadge 配套样式。

import { useRef, useState } from "react";
import { FilePlus2, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { ProgressUpload, type ProgressUploadHandle } from "./c-file-upload-5";
import { SortableImageUpload, type SortableGalleryHandle } from "./c-file-upload-8";

const VARIANTS = [
  { key: "sortable", label: "缩略图拖拽排序画廊" },
  { key: "progress", label: "进度列表与失败重试" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

function createImageFile(name: string, size: number, c1: string, c2: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="192" viewBox="0 0 240 192"><defs><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="240" height="192" fill="url(#n)"/><circle cx="176" cy="54" r="24" fill="white" fill-opacity="0.3"/><path d="M18 160 L86 92 L138 134 L172 104 L224 160 Z" fill="white" fill-opacity="0.36"/></svg>`;
  const f = new File([svg], name, { type: "image/svg+xml" });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

function createDocFile(name: string, size: number, type: string) {
  const f = new File([new Uint8Array(32)], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

export default function ReuiFileUploadSortableDemo() {
  const [variant, setVariant] = useState<DemoVariant>("sortable");
  const [orderText, setOrderText] = useState<string | null>(null);
  const galleryRef = useRef<SortableGalleryHandle>(null);
  const progressRef = useRef<ProgressUploadHandle>(null);

  const injectGalleryImage = () => {
    const idx = Math.floor(Math.random() * 90 + 10);
    galleryRef.current?.addImages([createImageFile(`studio-shot-${idx}.svg`, 1_450_000, "#0f172a", "#334155")]);
  };

  const injectProgressBatch = () => {
    progressRef.current?.addFiles([
      createImageFile("lookbook-cover.svg", 1_240_000, "#0284c7", "#4f46e5"),
      createDocFile("annual-report-2026.pdf", 2_680_000, "application/pdf"),
      createDocFile("assets-archive.zip", 3_120_000, "application/zip"),
    ]);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "sortable" ? (
        <div className="flex w-full flex-col items-center gap-3">
          <div className="w-full rounded-2xl border border-border bg-card p-5 shadow-xs">
            <SortableImageUpload
              actionsRef={galleryRef}
              onOrderChange={(alts) => setOrderText(`当前顺序：${alts.join(" → ")}`)}
            />
            {orderText && <p className="mt-3 text-center text-xs text-muted-foreground">{orderText}</p>}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectGalleryImage}>
              <FilePlus2 className="size-3.5" />
              模拟上传新图
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => {
                setOrderText(null);
                galleryRef.current?.reset();
              }}
            >
              <RotateCcw className="size-3.5" />
              重置画廊
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-3">
          <div className="w-full rounded-2xl border border-border bg-card p-5 shadow-xs">
            <ProgressUpload actionsRef={progressRef} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectProgressBatch}>
              <FilePlus2 className="size-3.5" />
              模拟上传 3 份文件（含失败重试）
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => progressRef.current?.clearFiles()}
            >
              <RotateCcw className="size-3.5" />
              清空队列
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
