// 来源：https://localmode.ai/blocks/image-studio/image-enhancer | 仓库：https://github.com/LocalMode-AI/LocalMode | 许可证：MIT
// 移植说明：剥离 @localmode/transformers 与 @localmode/react 本地 ONNX 模型推理依赖，改用 Canvas 超分/锐化与本地计时器模拟 2x/4x/Restore 推理与缓存；保留全部原版 UI、扫描线遮罩、原图对照与 PNG 下载；将动画 keyframes 迁至带 id 前缀的 styles.css，并以容器查询适配候选页卡片宽度。

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, RotateCcw, Sparkles, Upload, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { BeforeAfterImageViewer } from "./before-after-image-viewer";
import {
  downloadDataUrl,
  readFileAsDataUrl,
  validateFile,
} from "./browser-utils";
import { ImageProcessingOverlay } from "./image-processing-overlay";
import { MediaDropzone } from "./media-dropzone";
import {
  enhanceUploadedImage,
  getSampleAssets,
  type EnhancedResult,
  type EnhanceModeId,
} from "./sample-enhancer";
import "./styles.css";

interface EnhanceMode {
  id: EnhanceModeId;
  label: string;
  modelId: string;
  scale: number;
  badge: string;
  hint: string;
  size: string;
  durationMs: number;
}

const ENHANCE_MODES: readonly EnhanceMode[] = [
  {
    id: "upscale-2x",
    label: "2x Upscale",
    modelId: "Xenova/swin2SR-lightweight-x2-64",
    scale: 2,
    badge: "Swin2SR 2x",
    hint: "Fast lightweight 2x super-resolution (default).",
    size: "~50MB",
    durationMs: 1700,
  },
  {
    id: "upscale-4x",
    label: "4x Upscale",
    modelId: "Xenova/swin2SR-classical-sr-x4-64",
    scale: 4,
    badge: "Swin2SR 4x",
    hint: "Classical 4x super-resolution for a larger enlargement.",
    size: "~45MB",
    durationMs: 2100,
  },
  {
    id: "restore",
    label: "Restore",
    modelId: "Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr",
    scale: 4,
    badge: "Swin2SR Restore",
    hint: "Real-world restoration for old or degraded photos (4x).",
    size: "~50MB",
    durationMs: 2200,
  },
] as const;

const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];

type DemoPreset = "done" | "processing" | "idle" | "error";

const DEMO_PRESETS: readonly { key: DemoPreset; label: string }[] = [
  { key: "done", label: "成图对照" },
  { key: "processing", label: "增强中" },
  { key: "idle", label: "空态上传" },
  { key: "error", label: "报错重试" },
];

export default function LocalModeImageEnhancerDemo() {
  const sample = useMemo(() => getSampleAssets(), []);

  const [modeId, setModeId] = useState<EnhanceModeId>("upscale-2x");
  const [original, setOriginal] = useState<string | null>(sample.original.url);
  const [isSampleSource, setIsSampleSource] = useState(true);
  const [results, setResults] = useState<
    Partial<Record<EnhanceModeId, EnhancedResult>>
  >({
    "upscale-2x": sample.results["upscale-2x"],
  });
  const [loadingMode, setLoadingMode] = useState<EnhanceModeId | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [inferenceError, setInferenceError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const runSeqRef = useRef(0);

  const clearPending = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    runSeqRef.current += 1;
  }, []);

  useEffect(() => clearPending, [clearPending]);

  const mode = ENHANCE_MODES.find((m) => m.id === modeId)!;
  const isLoading = loadingMode === modeId;
  const result = results[modeId] ?? null;
  const error = validationError ?? inferenceError ?? null;
  const state = isLoading
    ? "processing"
    : error
      ? "error"
      : result
        ? "done"
        : "idle";

  const runEnhance = useCallback(
    (
      id: EnhanceModeId,
      src: string,
      useSample: boolean,
      durationOverride?: number,
    ) => {
      clearPending();
      const targetMode = ENHANCE_MODES.find((m) => m.id === id)!;
      const seq = runSeqRef.current;

      setValidationError(null);
      setInferenceError(null);
      setLoadingMode(id);

      timerRef.current = window.setTimeout(async () => {
        if (runSeqRef.current !== seq) return;
        try {
          const out = useSample
            ? sample.results[id]
            : await enhanceUploadedImage(src, id, targetMode.scale);
          if (runSeqRef.current !== seq) return;
          setResults((prev) => ({ ...prev, [id]: out }));
          setLoadingMode(null);
        } catch (err) {
          if (runSeqRef.current !== seq) return;
          setInferenceError(
            err instanceof Error ? err.message : "Enhancement failed.",
          );
          setLoadingMode(null);
        }
      }, durationOverride ?? targetMode.durationMs);
    },
    [clearPending, sample],
  );

  const processImage = async (file: File) => {
    const err = validateFile({ file, accept: ACCEPTED });
    if (err) {
      setValidationError(err.message);
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setOriginal(dataUrl);
    setIsSampleSource(false);
    setResults({});
    runEnhance(modeId, dataUrl, false);
  };

  const changeMode = (id: EnhanceModeId) => {
    setModeId(id);
    setValidationError(null);
    setInferenceError(null);
    if (original && !results[id]) {
      runEnhance(id, original, isSampleSource);
    } else {
      clearPending();
      setLoadingMode(null);
    }
  };

  const cancel = () => {
    clearPending();
    setLoadingMode(null);
  };

  const reset = () => {
    clearPending();
    setLoadingMode(null);
    setOriginal(null);
    setIsSampleSource(false);
    setResults({});
    setValidationError(null);
    setInferenceError(null);
  };

  const download = () => {
    if (result) {
      void downloadDataUrl(
        result.url,
        `enhanced-${mode.scale}x-${Date.now()}.png`,
      );
    }
  };

  const handlePresetChange = (preset: DemoPreset) => {
    clearPending();
    setLoadingMode(null);
    setValidationError(null);
    setInferenceError(null);

    if (preset === "idle") {
      setOriginal(null);
      setIsSampleSource(false);
      setResults({});
      return;
    }

    const src = original ?? sample.original.url;
    const useSample = original ? isSampleSource : true;
    if (!original) {
      setOriginal(src);
      setIsSampleSource(true);
    }

    if (preset === "done") {
      if (!results[modeId]) {
        if (useSample) {
          setResults((prev) => ({ ...prev, [modeId]: sample.results[modeId] }));
        } else {
          void enhanceUploadedImage(src, modeId, mode.scale).then((out) => {
            setResults((prev) => ({ ...prev, [modeId]: out }));
          });
        }
      }
      return;
    }

    if (preset === "processing") {
      setResults((prev) => {
        const next = { ...prev };
        delete next[modeId];
        return next;
      });
      runEnhance(modeId, src, useSample, 2600);
      return;
    }

    if (preset === "error") {
      setResults((prev) => {
        const next = { ...prev };
        delete next[modeId];
        return next;
      });
      setInferenceError(
        `Model initialization failed for ${mode.modelId}: WebAssembly memory allocation interrupted. Check connection and retry.`,
      );
    }
  };

  const replayCurrent = () => {
    const src = original ?? sample.original.url;
    const useSample = original ? isSampleSource : true;
    if (!original) {
      setOriginal(src);
      setIsSampleSource(true);
    }
    setResults((prev) => {
      const next = { ...prev };
      delete next[modeId];
      return next;
    });
    runEnhance(modeId, src, useSample);
  };

  const activePreset: DemoPreset = isLoading
    ? "processing"
    : error
      ? "error"
      : !original
        ? "idle"
        : "done";

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={DEMO_PRESETS}
          value={activePreset}
          onChange={handlePresetChange}
          ariaLabel="演示状态"
        />
        <button
          type="button"
          onClick={replayCurrent}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          重放
        </button>
      </div>

      {/* Original LocalMode ImageEnhancerBlock */}
      <div className="@container rounded-xl border border-border bg-background">
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-muted-foreground"
            >
              {state === "processing"
                ? `Enhancing (${mode.label})…`
                : state === "done"
                  ? `Enhanced ${mode.scale}x`
                  : state === "error"
                    ? "Error"
                    : "On-device super-resolution - nothing leaves your browser"}
            </p>
            <div className="flex items-center gap-2">
              {result && !isLoading && (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  <Sparkles className="size-3" aria-hidden />
                  Enhanced {mode.scale}x
                </span>
              )}
              {original && (
                <button
                  type="button"
                  onClick={reset}
                  disabled={isLoading}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Upload className="size-3.5" aria-hidden />
                  Upload new
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div
              role="group"
              aria-label="Enhancement mode"
              className="inline-flex w-fit rounded-lg border border-border bg-muted p-1"
            >
              {ENHANCE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={m.id === modeId}
                  onClick={() => changeMode(m.id)}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9",
                    m.id === modeId
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{mode.hint}</p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2"
            >
              <p className="text-xs text-destructive">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setValidationError(null);
                  setInferenceError(null);
                  if (original) {
                    runEnhance(modeId, original, isSampleSource);
                  }
                }}
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border px-2 text-xs font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden />
                Dismiss &amp; retry
              </button>
            </div>
          )}

          {!original && (
            <div className="max-w-xl space-y-2.5">
              <MediaDropzone
                accept={ACCEPTED}
                multiple={false}
                processing={isLoading}
                processingLabel="Enhancing…"
                title="Drop an image to enhance"
                subtitle="or click to browse"
                onFiles={(files) => files[0] && void processImage(files[0])}
                onReject={(r) =>
                  setValidationError(
                    r[0]?.reason ?? "That file type is not supported.",
                  )
                }
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>本地演示支持真实传图（PNG / JPEG / WebP）或一键载入示例图</span>
                <button
                  type="button"
                  onClick={() => {
                    setOriginal(sample.original.url);
                    setIsSampleSource(true);
                    setResults({});
                    runEnhance(modeId, sample.original.url, true);
                  }}
                  className="shrink-0 cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  用示例图试跑
                </button>
              </div>
            </div>
          )}

          {original && !result && (
            <div className="relative max-w-xl overflow-hidden rounded-lg border border-border">
              <img
                src={original}
                alt="Uploaded image"
                className={isLoading ? "w-full opacity-50" : "w-full"}
              />
              <ImageProcessingOverlay
                processing={isLoading}
                variant="scan"
                icon={<Wand2 className="size-5" aria-hidden />}
                status={`Enhancing (${mode.label})…`}
                detail={`${mode.modelId} · first run downloads ${mode.size} - this may take a moment`}
                onCancel={cancel}
              />
            </div>
          )}

          {original && result && (
            <div className="grid gap-4 @[520px]:grid-cols-[1fr_248px] @[640px]:grid-cols-[1fr_260px]">
              <div
                role="group"
                aria-label="Enhanced result"
                data-width={result.width}
                data-height={result.height}
                data-scale={mode.scale}
              >
                <BeforeAfterImageViewer
                  originalSrc={original}
                  processedSrc={result.url}
                  mode="toggle"
                  originalLabel="Original"
                  processedLabel="Enhanced"
                  checkerboard={false}
                  originalAlt="Original image"
                  resultAlt={`Enhanced ${mode.scale}x`}
                />
              </div>

              <div className="flex h-fit flex-col gap-3 rounded-lg border border-border p-3.5 @[640px]:p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Info
                </p>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Model</span>
                  <span className="font-mono text-xs">{mode.badge}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Scale</span>
                  <span data-scale={mode.scale}>{mode.scale}x</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Output</span>
                  <span className="tabular-nums">
                    {result.width}×{result.height}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="flex items-center gap-1.5 text-primary">
                    <span
                      className="size-1.5 rounded-full bg-primary"
                      aria-hidden
                    />
                    Complete
                  </span>
                </div>
                <button
                  type="button"
                  onClick={download}
                  className="mt-1 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-2.5 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background @[640px]:px-3 @[640px]:text-sm"
                >
                  <Download className="size-4 shrink-0" aria-hidden />
                  Download Enhanced PNG
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
