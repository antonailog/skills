// 来源：https://smoothui.dev/docs/components/image-generation-panel（https://smoothui.dev/r/image-generation-panel.json），许可证：MIT（educlopez/smoothui）
// 移植说明：完整移植文生图控制台（提示词输入、预设标签、画幅比切换、Seed 读数、2×2 彩色马赛克逐格锐化与扫光带、下载/变体/选中动作条）；用本地前缀 CSS 变量定义 SmoothUI 品牌色并替换 ai-prompt-input 中未收录的 SmoothButton 为项目 @/ui/button，内联离线高清图及 20×20px 低清 preview 保障完整马赛克渐进显影体验。

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import ImageGenerationPanel, {
  type ImageGenerationChrome,
  type ImageGenerationComposerPlacement,
  type ImageGenerationImage,
  type ImageGenerationPreset,
  type ImageGenerationStatus,
} from "./image-generation-panel";
import { buildBatchImages } from "./artworks";

type PanelVariant = "full-top" | "full-bottom" | "minimal" | "error";

const VARIANTS: readonly { key: PanelVariant; label: string }[] = [
  { key: "full-top", label: "完整·顶栏" },
  { key: "full-bottom", label: "完整·底栏" },
  { key: "minimal", label: "极简 Minimal" },
  { key: "error", label: "报错重试" },
];

const PRESETS: ImageGenerationPreset[] = [
  { id: "film", label: "35mm film" },
  { id: "cinematic", label: "cinematic" },
  { id: "editorial", label: "editorial" },
];

export default function SmoothuiImageGenerationPanelDemo() {
  const [variant, setVariant] = useState<PanelVariant>("full-top");
  const [prompt, setPrompt] = useState(
    "A lighthouse at dusk, long exposure, 35mm film",
  );
  const [status, setStatus] = useState<ImageGenerationStatus>("generating");
  const [progress, setProgress] = useState(0.42);
  const [batchIndex, setBatchIndex] = useState(0);
  const [seed, setSeed] = useState("481029");
  const [selectedNote, setSelectedNote] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const queuedTimerRef = useRef<number | null>(null);

  const images = useMemo(() => buildBatchImages(batchIndex), [batchIndex]);

  const stopTimers = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (queuedTimerRef.current !== null) {
      window.clearTimeout(queuedTimerRef.current);
      queuedTimerRef.current = null;
    }
  };

  const startGeneration = (nextBatchIndex: number, initialProgress = 0) => {
    stopTimers();
    setSelectedNote(null);
    setBatchIndex(nextBatchIndex);
    setSeed(nextBatchIndex % 2 === 0 ? "481029" : "912441");
    setProgress(initialProgress);
    setStatus("queued");

    queuedTimerRef.current = window.setTimeout(() => {
      setStatus("generating");
      const start = performance.now();
      const duration = 3600;

      const step = (now: number) => {
        const ratio = Math.min(
          1,
          initialProgress + ((now - start) / duration) * (1 - initialProgress),
        );
        setProgress(ratio);
        if (ratio < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setStatus("done");
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    }, 520);
  };

  useEffect(() => {
    startGeneration(0, 0.15);
    return stopTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVariantChange = (next: PanelVariant) => {
    setVariant(next);
    if (next === "error") {
      stopTimers();
      setStatus("error");
      setProgress(0.35);
      return;
    }
    if (status === "error") {
      startGeneration(batchIndex, 0.1);
    }
  };

  const handleCancel = () => {
    stopTimers();
    setStatus("idle");
    setProgress(0);
    setSelectedNote("已取消当前批次生成，可修改提示词或重新发送");
  };

  const handleGenerate = () => {
    if (variant === "error") setVariant("full-top");
    startGeneration(batchIndex + 1, 0);
  };

  const handleVariations = (image: ImageGenerationImage) => {
    setSelectedNote(`正基于 Seed ${image.seed ?? "—"} 生成 4 张相似变体…`);
    startGeneration(batchIndex + 1, 0);
  };

  const handleSelect = (image: ImageGenerationImage) => {
    setSelectedNote(`已选中「${image.alt}」（Seed ${image.seed ?? "—"}）`);
  };

  const chrome: ImageGenerationChrome =
    variant === "minimal" ? "minimal" : "full";
  const composerPlacement: ImageGenerationComposerPlacement =
    variant === "full-bottom" ? "bottom" : "top";

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={() => {
            if (variant === "error") setVariant("full-top");
            startGeneration(batchIndex + 1, 0);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放生成
        </button>
      </div>

      <div className="w-full max-w-[560px]">
        <ImageGenerationPanel
          chrome={chrome}
          composerPlacement={composerPlacement}
          count={4}
          error="Rate limit reached on smoothui-diffusion v2. Please retry."
          images={status === "idle" ? [] : images}
          model="smoothui-diffusion v2"
          onCancel={handleCancel}
          onGenerate={handleGenerate}
          onPromptChange={setPrompt}
          onRetry={() => {
            setVariant("full-top");
            startGeneration(batchIndex + 1, 0);
          }}
          onSelect={handleSelect}
          onVariations={handleVariations}
          presets={PRESETS}
          progress={progress}
          prompt={prompt}
          seed={seed}
          status={status}
        />
      </div>

      {selectedNote ? (
        <p className="text-xs text-muted-foreground">{selectedNote}</p>
      ) : null}
    </div>
  );
}
