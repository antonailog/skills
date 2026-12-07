// https://uipolish.com/components/file-upload | MIT (cortez/uipolish)
// 移植说明：完整保留原作零外部依赖 CSS Modules 定高面板（248px 零 CLS 跳动 + 上下渐隐 ScrollArea + clip-path 整行进度填充 + 失败重试与退场折叠动画）；所有 @property 与 @keyframes 加 uipolish-file-upload- 前缀，tokens.css 隔离在 .uipolish-file-upload-scope 并适配 html.dark，icons.tsx 保留本组件使用的 5 个图标路径。

import { useCallback, useRef, useState } from "react";
import { FilePlus2, RotateCcw, ShieldAlert } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { FileUpload, type UiPolishFileUploadHandle, type UploadFn } from "./file-upload";
import "./tokens.css";

const VARIANTS = [
  { key: "interactive", label: "定高队列与行内进度" },
  { key: "disabled", label: "禁用态" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

function fakeFile(name: string, size: number, type: string): File {
  const f = new File([new Uint8Array(32)], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

export default function UiPolishFileUploadDemo() {
  const [variant, setVariant] = useState<DemoVariant>("interactive");
  const actionsRef = useRef<UiPolishFileUploadHandle>(null);
  const failedOnceRef = useRef(new Set<string>());

  const simulateUpload: UploadFn = useCallback(
    (file, { signal, onProgress }) =>
      new Promise((resolve, reject) => {
        let fraction = 0;
        const shouldFail = file.name.includes("invoice") && !failedOnceRef.current.has(file.name);
        const timer = window.setInterval(() => {
          fraction = Math.min(1, fraction + 0.08 + Math.random() * 0.12);
          if (shouldFail && fraction >= 0.62) {
            window.clearInterval(timer);
            failedOnceRef.current.add(file.name);
            reject(new Error("Network interrupted. Retry."));
            return;
          }
          onProgress(fraction);
          if (fraction >= 1) {
            window.clearInterval(timer);
            resolve();
          }
        }, 120);
        signal.addEventListener("abort", () => window.clearInterval(timer), { once: true });
      }),
    [],
  );

  const injectBatch = () => {
    actionsRef.current?.add([
      fakeFile("quarterly-receipt-2026.pdf", 1_480_000, "application/pdf"),
      fakeFile("vendor-invoice-0419.pdf", 2_310_000, "application/pdf"),
      fakeFile("office-floorplan-v3.png", 920_000, "image/png"),
      fakeFile("signed-addendum-final-version-copy.jpg", 1_120_000, "image/jpeg"),
      fakeFile("packing-slip-april.pdf", 430_000, "application/pdf"),
    ]);
  };

  const injectRejected = () => {
    actionsRef.current?.add([
      fakeFile("raw-camera-dump.png", 14_200_000, "image/png"),
      fakeFile("archive-bundle.zip", 820_000, "application/zip"),
    ]);
  };

  const reset = () => {
    failedOnceRef.current.clear();
    actionsRef.current?.clear();
  };

  return (
    <div className="uipolish-file-upload-scope mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "interactive" ? (
        <div className="flex w-full flex-col gap-3">
          <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
            <FileUpload
              actionsRef={actionsRef}
              label="Receipts and statements"
              upload={simulateUpload}
              accept=".pdf,image/png,image/jpeg"
              acceptLabel="PDF, PNG or JPG"
              maxSize={10_000_000}
              maxFiles={8}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectBatch}>
              <FilePlus2 className="size-3.5" />
              注入 5 份文件（含滚动与失败重试）
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectRejected}>
              <ShieldAlert className="size-3.5" />
              测试超限 / 非法格式
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={reset}>
              <RotateCcw className="size-3.5" />
              清空
            </Button>
          </div>
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
          <FileUpload
            label="Supporting documents"
            upload={simulateUpload}
            accept=".pdf,image/*"
            acceptLabel="PDF or images"
            maxSize={5_000_000}
            disabled
          />
        </div>
      )}
    </div>
  );
}
