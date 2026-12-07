// 来源：https://www.kibo-ui.com/components/dropzone | 许可证：MIT (haydenbleasel/kibo)
// 移植说明：完整保留原作基于 react-dropzone 的三槽位组合原语（Dropzone / DropzoneEmptyState / DropzoneContent）与自动约束文案拼装，仅将 Button 导入改为 @/ui/button；Demo 用 VariantTabs 覆盖单文件、多文件截断（and N more）、图片预览自定义槽位与禁用态。

import { useEffect, useState } from "react";
import { AlertCircle, FilePlus2, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Dropzone, DropzoneContent, DropzoneEmptyState } from "./dropzone";

const VARIANTS = [
  { key: "single", label: "单文件约束" },
  { key: "multi", label: "多文件截断" },
  { key: "preview", label: "图片预览槽" },
  { key: "disabled", label: "禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function makeSampleImageFile(name: string, accent: string): File {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accent}" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" rx="12" fill="url(#g)" />
    <circle cx="96" cy="70" r="24" fill="rgba(255,255,255,0.28)" />
    <path d="M40 150 L125 88 L190 132 L240 96 L290 150 Z" fill="rgba(255,255,255,0.22)" />
    <text x="20" y="162" fill="#ffffff" font-family="system-ui,sans-serif" font-size="13" font-weight="600">${name}</text>
  </svg>`;
  return new File([svg], name, { type: "image/svg+xml" });
}

export default function KiboDropzoneDemo() {
  const [variant, setVariant] = useState<Variant>("single");
  const [files, setFiles] = useState<File[] | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (variant !== "preview" || !files?.[0]) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [variant, files]);

  const handleSwitch = (next: Variant) => {
    setVariant(next);
    setFiles(undefined);
    setError(null);
  };

  const handleDrop = (accepted: File[]) => {
    setError(null);
    setFiles(accepted);
  };

  const loadSample = () => {
    setError(null);
    if (variant === "multi") {
      setFiles([
        new File(["a".repeat(24000)], "brand-hero.png", { type: "image/png" }),
        new File(["b".repeat(18000)], "pricing-sheet.pdf", { type: "application/pdf" }),
        new File(["c".repeat(31000)], "changelog-v2.md", { type: "text/markdown" }),
        new File(["d".repeat(12000)], "tokens.json", { type: "application/json" }),
      ]);
    } else if (variant === "preview") {
      setFiles([makeSampleImageFile("cover-artwork.svg", "#2563eb")]);
    } else {
      setFiles([makeSampleImageFile("avatar-2026.svg", "#0d9488")]);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleSwitch} />

      <div className="w-full max-w-md space-y-3">
        {variant === "single" && (
          <Dropzone
            accept={{ "image/*": [] }}
            maxFiles={1}
            maxSize={1024 * 1024 * 10}
            minSize={1024}
            onDrop={handleDrop}
            onError={(err) => setError(err.message)}
            src={files}
          >
            <DropzoneEmptyState />
            <DropzoneContent />
          </Dropzone>
        )}

        {variant === "multi" && (
          <Dropzone
            accept={{ "image/*": [], "application/pdf": [] }}
            maxFiles={5}
            maxSize={1024 * 1024 * 10}
            onDrop={handleDrop}
            onError={(err) => setError(err.message)}
            src={files}
          >
            <DropzoneEmptyState />
            <DropzoneContent />
          </Dropzone>
        )}

        {variant === "preview" && (
          <Dropzone
            accept={{ "image/*": [".png", ".jpg", ".jpeg", ".svg"] }}
            maxFiles={1}
            maxSize={1024 * 1024 * 5}
            onDrop={handleDrop}
            onError={(err) => setError(err.message)}
            src={files}
          >
            <DropzoneEmptyState />
            <DropzoneContent>
              {previewUrl && (
                <div className="flex w-full flex-col items-center gap-2">
                  <div className="h-[116px] w-full overflow-hidden rounded-md border bg-muted">
                    <img
                      alt={files?.[0]?.name ?? "Preview"}
                      className="size-full object-cover"
                      src={previewUrl}
                    />
                  </div>
                  <p className="w-full truncate text-xs font-medium text-foreground">
                    {files?.[0]?.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Drag and drop or click to replace
                  </p>
                </div>
              )}
            </DropzoneContent>
          </Dropzone>
        )}

        {variant === "disabled" && (
          <Dropzone
            accept={{ "image/*": [] }}
            maxFiles={1}
            maxSize={1024 * 1024 * 5}
            disabled
          >
            <DropzoneEmptyState />
            <DropzoneContent />
          </Dropzone>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {variant !== "disabled" && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={loadSample}
            >
              <FilePlus2 className="size-3.5" />
              {variant === "multi" ? "放入 4 个示例文件" : "放入示例图片"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                setError("File is larger than 10.00MB (10485760 bytes)")
              }
            >
              模拟校验报错
            </Button>
            {(files || error) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-xs"
                onClick={() => {
                  setFiles(undefined);
                  setError(null);
                }}
              >
                <RotateCcw className="size-3.5" />
                清空
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
