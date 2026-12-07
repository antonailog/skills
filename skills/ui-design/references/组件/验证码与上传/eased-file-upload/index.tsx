// https://eased.dev/components/file-upload | MIT (easedui/ui)
// 移植说明：完整移植 Eased FileUpload、useFileUpload、AutoHeight 弹簧高度与 TextSwap 文字交换原语，还原官方 Lease documents 演练（含 58% 断线重试、6.2 MB 超限报错、非法类型行内拒收）；将原全局 window drag 监听收束到组件 Demo 框内以避免干扰候选页，并将 Eased 颜色/间距 token 映射至局部作用域 CSS。

import { useCallback, useRef, useState } from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { FileUpload, useFileUpload, type FileUploadFn, type FileUploadItem } from "./file-upload";
import "./eased-file-upload.css";

const MB = 1_000_000;

const SEED: FileUploadItem[] = [
  { id: "seed-brand", name: "brand-guidelines-2026.pdf", size: 3.1 * MB, type: "application/pdf", status: "done" },
  { id: "seed-id", name: "photo-id-maya-okafor.jpg", size: 640_000, type: "image/jpeg", status: "done" },
];

const sample = (name: string, size: number, type: string) => new File([new Uint8Array(Math.min(size, 64))], name, { type });

function sizedSample(name: string, size: number, type: string): File {
  const f = sample(name, size, type);
  Object.defineProperty(f, "size", { value: size });
  return f;
}

const VARIANTS = [
  { key: "demo", label: "租约文档（原作）" },
  { key: "states", label: "单文件与禁用态" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function EasedFileUploadDemo() {
  const [variant, setVariant] = useState<DemoVariant>("demo");
  const frameRef = useRef<HTMLDivElement>(null);
  const failedOnceRef = useRef(new Set<string>());

  const simulateUpload: FileUploadFn = useCallback(
    (file, { onProgress, signal }) =>
      new Promise((resolve, reject) => {
        let done = 0;
        const rate = 0.9 * MB + Math.random() * 0.6 * MB;
        const flaky = file.name.includes("lease") && !failedOnceRef.current.has(file.name);
        const timer = window.setInterval(() => {
          done += (rate / 8) * (0.5 + Math.random());
          const fraction = Math.min(1, done / Math.max(1, file.size));
          if (flaky && fraction > 0.58) {
            window.clearInterval(timer);
            failedOnceRef.current.add(file.name);
            reject(new Error("Connection lost at 58%"));
            return;
          }
          onProgress(fraction);
          if (fraction >= 1) {
            window.clearInterval(timer);
            resolve(undefined);
          }
        }, 125);
        signal.addEventListener("abort", () => window.clearInterval(timer));
      }),
    [],
  );

  const upload = useFileUpload({
    upload: simulateUpload,
    accept: "application/pdf,image/*",
    maxSize: 5 * MB,
    maxFiles: 8,
    defaultValue: SEED,
  });

  const singleUpload = useFileUpload({
    upload: simulateUpload,
    accept: "image/*",
    maxSize: 2 * MB,
    maxFiles: 1,
  });

  const done = upload.items.filter((f) => f.status === "done").length;

  const injectSamples = () => {
    upload.add([
      sizedSample("signed-lease-agreement.pdf", 1.8 * MB, "application/pdf"),
      sizedSample("unit-4b-floorplan.png", 2.4 * MB, "image/png"),
      sizedSample("move-in-inspection.jpg", 0.9 * MB, "image/jpeg"),
      sizedSample("drone-survey-raw.png", 6.2 * MB, "image/png"),
    ]);
  };

  const injectInvalidType = () => {
    upload.add([sizedSample("payroll-export.zip", 420_000, "application/zip")]);
  };

  const resetDemo = () => {
    failedOnceRef.current.clear();
    upload.clear(SEED);
  };

  return (
    <div ref={frameRef} className="eased-file-upload-scope mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "demo" && (
        <div className="flex w-full flex-col gap-3">
          <div className="w-full overflow-hidden rounded-xl border border-(--eased-line) bg-(--eased-surface) shadow-xs">
            <div className="flex items-center justify-between border-b border-(--eased-line-subtle) px-4 py-2.5">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium text-(--eased-text)">Lease documents</span>
                <span className="text-xs text-(--eased-text-muted) tabular-nums">
                  {done} of {upload.items.length}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={upload.items.some((f) => f.name === "signed-lease-agreement.pdf")}
                onClick={injectSamples}
              >
                Try samples
              </Button>
            </div>
            <div className="max-h-[420px] overflow-y-auto overscroll-contain p-4">
              <FileUpload controller={upload} wakeTargetRef={frameRef} listLabel="Lease documents" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={injectInvalidType}>
              <ShieldAlert className="size-3.5" />
              测试类型拒收 (.zip)
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={resetDemo}>
              <RotateCcw className="size-3.5" />
              重放重置
            </Button>
          </div>
        </div>
      )}

      {variant === "states" && (
        <div className="flex w-full flex-col gap-4 rounded-xl border border-(--eased-line) bg-(--eased-surface) p-4 shadow-xs">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-(--eased-text-secondary)">单图上传（maxFiles=1）</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => singleUpload.add([sizedSample("avatar-portrait.png", 480_000, "image/png")])}
              >
                注入图片
              </Button>
            </div>
            <FileUpload controller={singleUpload} multiple={false} wakeTargetRef={frameRef} title="Drop an image" />
          </div>

          <div className="flex flex-col gap-1.5 border-t border-(--eased-line-subtle) pt-4">
            <span className="text-xs font-medium text-(--eased-text-secondary)">禁用态</span>
            <FileUpload disabled accept="application/pdf" maxSize={5 * MB} title="Uploads locked" />
          </div>
        </div>
      )}
    </div>
  );
}
