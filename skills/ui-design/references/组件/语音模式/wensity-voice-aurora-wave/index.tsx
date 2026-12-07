// 来源：https://ui.wensity.com/blocks/voice-aurora-wave （MIT，wensity/registry）
// 移植说明：framer-motion 改为 motion/react，完整保留三层 SVG feTurbulence + feDisplacementMap 液态水银滤镜、弹簧低通滤波、amp>0.4 大声光环爆发与真实麦克风/模拟双模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { VoiceAuroraWave } from "./voice-aurora-wave";

type ModeKey = "demo" | "manual" | "mic";

const MODE_TABS: readonly { key: ModeKey; label: string }[] = [
  { key: "demo", label: "模拟波纹" },
  { key: "manual", label: "手动音量" },
  { key: "mic", label: "真实麦克风" },
];

const LEVEL_PRESETS = [
  { label: "静息", value: 0.05 },
  { label: "对话", value: 0.36 },
  { label: "高音量光环", value: 0.92 },
] as const;

export default function WensityVoiceAuroraWaveDemo() {
  const [mode, setMode] = useState<ModeKey>("demo");
  const [demoListening, setDemoListening] = useState(true);
  const [micListening, setMicListening] = useState(false);
  const [manualLevel, setManualLevel] = useState(0.55);

  const caption =
    mode === "demo"
      ? demoListening
        ? "演示波纹运行中（点击中心按钮暂停 / 恢复）"
        : "已暂停，点击麦克风按钮继续模拟"
      : mode === "manual"
        ? manualLevel > 0.4
          ? "音量 > 0.4：已触发外圈「大声说话」光环绽放"
          : "轻声呼吸态（拖动滑块超过 40% 查看光环绽放）"
        : micListening
          ? "正在监听麦克风..."
          : "点击麦克风请求权限（拒权或无设备时展示错误态）";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs
        ariaLabel="驱动模式"
        items={MODE_TABS}
        value={mode}
        onChange={setMode}
      />

      <div className="flex items-center justify-center py-4">
        {mode === "demo" && (
          <VoiceAuroraWave
            key="demo"
            size={210}
            demo
            defaultListening
            onListeningChange={setDemoListening}
            label={caption}
          />
        )}
        {mode === "manual" && (
          <VoiceAuroraWave
            key="manual"
            size={210}
            level={manualLevel}
            defaultListening
            label={caption}
          />
        )}
        {mode === "mic" && (
          <VoiceAuroraWave
            key="mic"
            size={210}
            demo={false}
            defaultListening={false}
            onListeningChange={setMicListening}
            label={caption}
          />
        )}
      </div>

      {mode === "manual" && (
        <div className="flex w-full flex-col gap-2.5 rounded-xl border border-border bg-muted/40 p-3 text-xs">
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>受控音量（level）</span>
              <span className="font-mono tabular-nums text-foreground">
                {Math.round(manualLevel * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={manualLevel}
              onChange={(e) => setManualLevel(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-sky-500"
            />
          </label>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {LEVEL_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setManualLevel(preset.value)}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  Math.abs(manualLevel - preset.value) < 0.04
                    ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
