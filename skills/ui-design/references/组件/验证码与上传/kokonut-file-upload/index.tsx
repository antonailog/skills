// https://kokonutui.com/docs/components/file-upload | MIT (kokonut-labs/kokonutui)
// 移植说明：完整保留原作 1006 行单文件队列（3 并发调度、AbortController 取消、simulateFailure 失败重试、onPaste 粘贴上传、URL.createObjectURL 图片缩略图预览与细线进度条）；将全局 window drag 唤醒收束到 Demo 容器节点以避免在候选页干扰其它演示，并补充示例注入按钮以便一键试用全部状态。

import { useRef, useState } from "react";
import { ClipboardPaste, FilePlus2, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { FileUpload, type FileUploadHandle } from "./file-upload";

const VARIANTS = [
  { key: "queue", label: "多文件队列（含失败重试）" },
  { key: "single", label: "单图限制模式" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

function createSvgImageFile(name: string, size: number, from: string, to: string, label: string): File {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs><rect width="160" height="160" rx="16" fill="url(#g)"/><circle cx="116" cy="48" r="22" fill="white" fill-opacity="0.28"/><path d="M16 132 L62 84 L96 114 L118 94 L148 132 Z" fill="white" fill-opacity="0.38"/><text x="16" y="34" fill="white" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${label}</text></svg>`;
  const f = new File([svg], name, { type: "image/svg+xml" });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

function createDocFile(name: string, size: number, type: string): File {
  const f = new File([new Uint8Array(32)], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

export default function KokonutFileUploadDemo() {
  const [variant, setVariant] = useState<DemoVariant>("queue");
  const containerRef = useRef<HTMLDivElement>(null);
  const queueActionsRef = useRef<FileUploadHandle>(null);
  const singleActionsRef = useRef<FileUploadHandle>(null);

  const injectQueueBatch = () => {
    queueActionsRef.current?.addFiles([
      createSvgImageFile("hero-mockup.svg", 1_420_000, "#0ea5e9", "#6366f1", "HERO"),
      createDocFile("q3-billing-summary.pdf", 2_380_000, "application/pdf"),
      createDocFile("revenue-cohort.csv", 680_000, "text/csv"),
      createDocFile("raw-footage.pdf", 6_400_000, "application/pdf"),
    ]);
  };

  const injectPastedScreenshot = () => {
    const pasted = createSvgImageFile(
      `clipboard-shot-${Math.floor(Math.random() * 90 + 10)}.svg`,
      840_000,
      "#10b981",
      "#0f766e",
      "CLIP",
    );
    if (variant === "queue") {
      queueActionsRef.current?.addFiles([pasted]);
    } else {
      singleActionsRef.current?.addFiles([pasted]);
    }
  };

  return (
    <div ref={containerRef} className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "queue" ? (
        <div className="flex w-full flex-col items-center gap-3">
          <FileUpload
            actionsRef={queueActionsRef}
            wakeTargetRef={containerRef}
            acceptedFileTypes={["image/*", ".pdf", ".csv"]}
            maxFileSize={5 * 1024 * 1024}
            maxFiles={5}
            uploadDelay={1600}
            simulateFailure
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectQueueBatch}>
              <FilePlus2 className="size-3.5" />
              注入队列（含缩略图 · 失败重试 · 超限）
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectPastedScreenshot}>
              <ClipboardPaste className="size-3.5" />
              模拟粘贴图片
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => queueActionsRef.current?.clearAll()}
            >
              <RotateCcw className="size-3.5" />
              清空
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-3">
          <FileUpload
            actionsRef={singleActionsRef}
            wakeTargetRef={containerRef}
            multiple={false}
            acceptedFileTypes={["image/*"]}
            maxFileSize={2 * 1024 * 1024}
            uploadDelay={1400}
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectPastedScreenshot}>
              <FilePlus2 className="size-3.5" />
              注入单张图片
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => singleActionsRef.current?.clearAll()}
            >
              <RotateCcw className="size-3.5" />
              清空
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
