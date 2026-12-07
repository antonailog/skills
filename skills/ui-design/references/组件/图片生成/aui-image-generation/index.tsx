// 来源：https://www.assistant-ui.com/elements/image-generation（https://r.assistant-ui.com/elements-image-generation.json），许可证：MIT（assistant-ui/assistant-ui）
// 移植说明：完整移植 8×8 交错脉冲点阵占位与模糊到清晰过渡；修复 Tailwind v4 中 blur-0 无效问题改为 [filter:blur(0)]，并用本地前缀动画 .aui-image-generation-shimmer 替代未安装的 tw-shimmer；支持自动生成演示、状态切换与点击卡片内重新生成按钮轮换渐变色板。

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ImageGeneration } from "./image-generation";
import "./aui-image-generation.css";

type DemoState = "auto" | "generating" | "completed";

const STATE_TABS: readonly { key: DemoState; label: string }[] = [
  { key: "auto", label: "完整过渡" },
  { key: "generating", label: "生成中" },
  { key: "completed", label: "已完成" },
];

const SAMPLES = [
  {
    prompt: "Dusk over a quiet alpine valley, soft pastel haze",
    background:
      "radial-gradient(120% 90% at 20% 100%, oklch(0.45 0.09 265) 0%, transparent 55%), radial-gradient(110% 80% at 85% 90%, oklch(0.62 0.1 300 / 0.8) 0%, transparent 60%), radial-gradient(130% 100% at 60% 0%, oklch(0.88 0.06 60) 0%, oklch(0.74 0.09 25 / 0.9) 45%, transparent 75%), linear-gradient(to top, oklch(0.35 0.06 275), oklch(0.82 0.07 50))",
  },
  {
    prompt: "Morning mist over coastal cedar forest, jade light",
    background:
      "radial-gradient(115% 85% at 15% 95%, oklch(0.42 0.08 195) 0%, transparent 58%), radial-gradient(100% 90% at 85% 20%, oklch(0.86 0.07 145 / 0.85) 0%, transparent 62%), radial-gradient(120% 100% at 50% 0%, oklch(0.9 0.05 95) 0%, transparent 70%), linear-gradient(to top, oklch(0.32 0.07 215), oklch(0.78 0.08 165))",
  },
  {
    prompt: "Terracotta horizon after summer storm, warm ochre",
    background:
      "radial-gradient(120% 90% at 25% 95%, oklch(0.46 0.11 35) 0%, transparent 55%), radial-gradient(110% 85% at 80% 80%, oklch(0.68 0.13 55 / 0.85) 0%, transparent 60%), radial-gradient(125% 100% at 55% 0%, oklch(0.89 0.06 85) 0%, transparent 70%), linear-gradient(to top, oklch(0.38 0.08 25), oklch(0.8 0.09 65))",
  },
];

export default function AuiImageGenerationDemo() {
  const [tab, setTab] = useState<DemoState>("auto");
  const [generating, setGenerating] = useState(true);
  const [sampleIndex, setSampleIndex] = useState(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const triggerCycle = (advanceSample: boolean) => {
    clearTimer();
    setTab("auto");
    setGenerating(true);
    if (advanceSample) {
      setSampleIndex((i) => (i + 1) % SAMPLES.length);
    }
    timerRef.current = window.setTimeout(() => {
      setGenerating(false);
    }, 2200);
  };

  useEffect(() => {
    timerRef.current = window.setTimeout(() => {
      setGenerating(false);
    }, 2200);
    return clearTimer;
  }, []);

  const handleTabChange = (next: DemoState) => {
    clearTimer();
    setTab(next);
    if (next === "generating") {
      setGenerating(true);
    } else if (next === "completed") {
      setGenerating(false);
    } else {
      triggerCycle(false);
    }
  };

  const sample = SAMPLES[sampleIndex];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={STATE_TABS} value={tab} onChange={handleTabChange} />
        <button
          type="button"
          onClick={() => triggerCycle(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放生成
        </button>
      </div>

      <div className="py-2">
        <ImageGeneration
          prompt={sample.prompt}
          generating={generating}
          backgroundStyle={sample.background}
          onRegenerate={() => triggerCycle(true)}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {generating
          ? "64 格（8×8）交错脉冲点阵占位 + 底部 Generating 微光提示"
          : "成图去模糊清晰显影，点击右下角刷新图标可原地重新生成"}
      </p>
    </div>
  );
}
