// 来源：https://beui.dev/components/agents/voice-orb （MIT，starc007/ui-components）
// 移植说明：原样保留 VoiceOrb、零 Three.js 原生 WebGL 颗粒流体着色器（renderer.ts）与 MotionValue 零重渲染驱动；
// 演示区提供模拟说话波形、静息呼吸、手动音量滑块、暂停冻结与 4 套三色色盘切换。

import { useEffect, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useTransform } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { VoiceOrb } from "./voice-orb";

type DemoMode = "speaking" | "idle" | "manual" | "paused";

const MODE_TABS: readonly { key: DemoMode; label: string }[] = [
  { key: "speaking", label: "模拟语音" },
  { key: "idle", label: "静息呼吸" },
  { key: "manual", label: "手动音量" },
  { key: "paused", label: "暂停冻结" },
];

const PALETTES: { name: string; colors: readonly [string, string, string] }[] = [
  { name: "陶土绿（默认）", colors: ["#e8754d", "#ffe0ac", "#346b52"] },
  { name: "深海钴蓝", colors: ["#3b82f6", "#dbeafe", "#1e3a8a"] },
  { name: "暮光紫兰", colors: ["#a855f7", "#f3e8ff", "#4c1d95"] },
  { name: "青玉翡翠", colors: ["#10b981", "#d1fae5", "#064e3b"] },
];

export default function BeuiVoiceOrbDemo() {
  const [mode, setMode] = useState<DemoMode>("speaking");
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [manualLevel, setManualLevel] = useState(0.62);
  const activity = useMotionValue(0.45);
  const meterScaleX = useTransform(activity, [0, 1], [0.02, 1]);

  useEffect(() => {
    if (mode === "idle") {
      activity.set(0);
    } else if (mode === "manual") {
      activity.set(manualLevel);
    }
  }, [mode, manualLevel, activity]);

  // 60fps 模拟人声抑扬与句间停顿，直接写 MotionValue 不触发 React 重渲染
  useAnimationFrame((time) => {
    if (mode !== "speaking") return;
    const t = time / 1000;
    const phrase = 0.5 + 0.5 * Math.sin(t * 0.9);
    const syllable =
      0.42 +
      0.28 * Math.sin(t * 3.1) +
      0.18 * Math.sin(t * 6.7 + 1.1) +
      0.12 * Math.sin(t * 11.3 + 2.4);
    const val = Math.max(0.04, Math.min(1, syllable * (0.35 + 0.65 * phrase)));
    activity.set(val);
  });

  const palette = PALETTES[paletteIdx];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs
        ariaLabel="运行模式"
        items={MODE_TABS}
        value={mode}
        onChange={setMode}
      />

      <div className="flex items-center justify-center py-1">
        <VoiceOrb
          activity={activity}
          colors={palette.colors}
          active={mode !== "paused"}
          speed={1}
          aria-label="beUI 颗粒流体语音光球"
          className="w-52"
        />
      </div>

      {/* 三色自定义色盘 */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {PALETTES.map((p, idx) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setPaletteIdx(idx)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
              paletteIdx === idx
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            <span className="inline-flex -space-x-1">
              {p.colors.map((hex) => (
                <span
                  key={hex}
                  className="size-2.5 rounded-full ring-1 ring-white/70 dark:ring-black/50"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
            <span>{p.name.split("（")[0]}</span>
          </button>
        ))}
      </div>

      {/* 音量控制 / 实时活动条 */}
      {mode === "manual" ? (
        <label className="flex w-full flex-col gap-1.5 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>归一化音量（activity）</span>
            <span className="font-mono tabular-nums text-foreground">
              {manualLevel.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={manualLevel}
            onChange={(e) => setManualLevel(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-primary"
          />
        </label>
      ) : (
        <div className="flex w-full items-center gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
          <span className="shrink-0 text-muted-foreground">
            {mode === "speaking"
              ? "语音能量"
              : mode === "idle"
                ? "静息待机"
                : "表面已冻结"}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
            <motion.div
              className="h-full origin-left rounded-full bg-primary"
              style={{ scaleX: mode === "paused" ? 0.35 : meterScaleX }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
