// 来源：https://diceui.com/docs/components/radix/file-upload | 许可证：MIT (sadmann7/diceui)
// 移植说明：完整保留原作 Base UI 组合式 FileUpload 原语（拖拽、点击、剪贴板粘贴 onPaste、createObjectURL 缩略图与内存回收、linear / circular / fill 三种进度条、单项删除与清空）；将 IconPlaceholder 替换为 lucide-react 同名图标，useDirection 改从 @base-ui/react/direction-provider 引入，onProgress 改为按文件独立 rAF 防多文件并发丢帧。

import { useCallback, useRef, useState } from "react";
import { AlertCircle, FilePlus2, RotateCcw, Upload, X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  FileUpload,
  FileUploadClear,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadList,
  FileUploadTrigger,
  setInputFiles,
} from "./file-upload";

const VARIANTS = [
  { key: "linear", label: "线性进度 + 粘贴" },
  { key: "circular", label: "环形进度 (Circular)" },
  { key: "fill", label: "填充进度 (Fill)" },
] as const;

type ProgressVariant = (typeof VARIANTS)[number]["key"];

function createMockSvgImage(name: string, from: string, to: string): File {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <circle cx="52" cy="54" r="18" fill="rgba(255,255,255,0.35)"/>
    <path d="M16 140 L68 82 L106 116 L132 90 L152 140 Z" fill="rgba(255,255,255,0.28)"/>
  </svg>`;
  return new File([svg], name, { type: "image/svg+xml" });
}

export default function DiceUiFileUploadDemo() {
  const [variant, setVariant] = useState<ProgressVariant>("linear");
  const [files, setFiles] = useState<File[]>([]);
  const [rejection, setRejection] = useState<string | null>(null);
  const failNextRef = useRef(false);
  const rootWrapRef = useRef<HTMLDivElement>(null);

  const onUpload = useCallback(
    async (
      incoming: File[],
      {
        onProgress,
        onSuccess,
        onError,
      }: {
        onProgress: (file: File, progress: number) => void;
        onSuccess: (file: File) => void;
        onError: (file: File, error: Error) => void;
      },
    ) => {
      const shouldFail = failNextRef.current;
      failNextRef.current = false;

      await Promise.all(
        incoming.map(async (file, index) => {
          const totalChunks = 10;
          const failAt = shouldFail && index === incoming.length - 1 ? 6 : -1;
          for (let chunk = 1; chunk <= totalChunks; chunk++) {
            await new Promise((r) => setTimeout(r, 110 + index * 35));
            const pct = Math.min(chunk * 10, 100);
            onProgress(file, pct);
            if (chunk === failAt) {
              onError(file, new Error("Network interrupted — retry or remove"));
              return;
            }
          }
          onSuccess(file);
        }),
      );
    },
    [],
  );

  const dispatchDemoFiles = (mockFiles: File[], failLast = false) => {
    setRejection(null);
    failNextRef.current = failLast;
    const input = rootWrapRef.current?.querySelector<HTMLInputElement>('input[type="file"]');
    if (input) {
      setInputFiles(input, mockFiles);
    }
  };

  const simulateBatch = (failLast = false) => {
    if (variant === "linear") {
      dispatchDemoFiles(
        [
          createMockSvgImage("product-shot.svg", "#6366f1", "#0ea5e9"),
          new File([new Uint8Array(184_000)], "api-contract.pdf", { type: "application/pdf" }),
          new File([new Uint8Array(24_500)], "upload-store.tsx", { type: "text/plain" }),
        ],
        failLast,
      );
    } else {
      dispatchDemoFiles(
        [
          createMockSvgImage("aurora-01.svg", "#ec4899", "#8b5cf6"),
          createMockSvgImage("canyon-02.svg", "#f59e0b", "#ef4444"),
          createMockSvgImage("glacier-03.svg", "#10b981", "#0284c7"),
        ],
        failLast,
      );
    }
  };

  const simulateOversized = () => {
    const huge = new File([new Uint8Array(6 * 1024 * 1024)], "raw-capture-6mb.png", {
      type: "image/png",
    });
    dispatchDemoFiles([huge]);
  };

  const handleVariantChange = (next: ProgressVariant) => {
    setVariant(next);
    setFiles([]);
    setRejection(null);
  };

  return (
    <div ref={rootWrapRef} className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />

      <div className="w-full max-w-md space-y-3">
        <FileUpload
          key={variant}
          value={files}
          onValueChange={setFiles}
          onUpload={onUpload}
          onFileReject={(file, message) =>
            setRejection(`${file.name}: ${message}`)
          }
          maxFiles={5}
          maxSize={5 * 1024 * 1024}
          multiple
          className="w-full"
        >
          <FileUploadDropzone className="cursor-pointer bg-background py-6">
            <div className="flex flex-col items-center gap-1 text-center">
              <div className="flex items-center justify-center rounded-full border p-2.5">
                <Upload className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">Drag &amp; drop files here</p>
              <p className="text-xs text-muted-foreground">
                Or click, or focus &amp; paste (Ctrl/Cmd+V) · max 5 files, 5MB each
              </p>
            </div>
            <FileUploadTrigger
              render={
                <Button variant="outline" size="sm" className="mt-2 w-fit">
                  Browse files
                </Button>
              }
            />
          </FileUploadDropzone>

          {rejection && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <span className="flex items-center gap-1.5">
                <AlertCircle className="size-3.5 shrink-0" />
                {rejection}
              </span>
              <button
                type="button"
                onClick={() => setRejection(null)}
                aria-label="关闭提示"
                className="cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          {variant === "linear" ? (
            <FileUploadList className="mt-1">
              {files.map((file, index) => (
                <FileUploadItem
                  key={`${file.name}-${index}`}
                  value={file}
                  className="flex-col bg-background"
                >
                  <div className="flex w-full items-center gap-2.5">
                    <FileUploadItemPreview />
                    <FileUploadItemMetadata />
                    <FileUploadItemDelete
                      render={
                        <Button variant="ghost" size="icon" className="size-7">
                          <X className="size-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      }
                    />
                  </div>
                  <FileUploadItemProgress variant="linear" />
                </FileUploadItem>
              ))}
            </FileUploadList>
          ) : (
            <FileUploadList orientation="horizontal" className="mt-1 gap-3 px-1 pt-2.5 pb-1">
              {files.map((file, index) => (
                <FileUploadItem
                  key={`${file.name}-${index}`}
                  value={file}
                  className="bg-background p-0"
                >
                  <FileUploadItemPreview className="size-20 border-0 [&>svg]:size-8">
                    <FileUploadItemProgress
                      variant={variant}
                      size={variant === "circular" ? 42 : undefined}
                    />
                  </FileUploadItemPreview>
                  <FileUploadItemMetadata className="sr-only" />
                  <FileUploadItemDelete
                    render={
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute -top-1.5 -right-1.5 size-5 rounded-full shadow-xs"
                      >
                        <X className="size-3" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    }
                  />
                </FileUploadItem>
              ))}
            </FileUploadList>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1.5 text-xs"
                onClick={() => simulateBatch(false)}
              >
                <FilePlus2 className="size-3.5" />
                模拟上传 3 个文件
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => simulateBatch(true)}
              >
                含失败态
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={simulateOversized}
              >
                超限拒收
              </Button>
            </div>
            <FileUploadClear
              render={
                <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                  <RotateCcw className="size-3.5" />
                  清空
                </Button>
              }
            />
          </div>
        </FileUpload>
      </div>
    </div>
  );
}
