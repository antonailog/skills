// 来源：https://ui.elevenlabs.io/docs/components/orb （MIT，elevenlabs/ui）
// 移植说明：完整保留 Three.js + React Three Fiber 流体 GLSL 着色器与四态/双通道音量驱动；
// 用 THREE.TextureLoader 异步加载原站 perlin-noise.png 并以本地无缝 2D Perlin 噪声 DataTexture 作为首帧与离线兜底（避免 useTexture Suspense 挂起），并将 GLSL 1.00 兼容语法微调（texture2D / mod）。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Orb, type AgentState } from "./orb";

type StateKey = "idle" | "listening" | "thinking" | "talking";
type VolumeMode = "auto" | "manual";

const STATE_TABS: readonly { key: StateKey; label: string }[] = [
  { key: "idle", label: "待机" },
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "talking", label: "说话" },
];

const MODE_TABS: readonly { key: VolumeMode; label: string }[] = [
  { key: "auto", label: "自动模拟" },
  { key: "manual", label: "手动双音量" },
];

const PALETTES: { name: string; colors: [string, string] }[] = [
  { name: "冰蓝", colors: ["#CADCFC", "#A0B9D1"] },
  { name: "暖沙", colors: ["#F6E7D8", "#E0CFC2"] },
  { name: "翡翠", colors: ["#A7F3D0", "#34D399"] },
  { name: "薰衣草", colors: ["#DDD6FE", "#8B5CF6"] },
];

export default function ElevenLabsOrbDemo() {
  const [stateKey, setStateKey] = useState<StateKey>("talking");
  const [volumeMode, setVolumeMode] = useState<VolumeMode>("auto");
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [manualInput, setManualInput] = useState(0.55);
  const [manualOutput, setManualOutput] = useState(0.75);

  const agentState: AgentState = stateKey === "idle" ? null : stateKey;
  const palette = PALETTES[paletteIdx];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          ariaLabel="Agent 状态"
          items={STATE_TABS}
          value={stateKey}
          onChange={(next) => {
            setStateKey(next);
            if (volumeMode === "manual") setVolumeMode("auto");
          }}
        />
      </div>

      {/* 原作标志性双层微凹环形底座 */}
      <div className="relative flex items-center justify-center py-2">
        <div className="size-48 rounded-full bg-muted p-1.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]">
          <div className="size-full overflow-hidden rounded-full bg-background shadow-[inset_0_0_12px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_12px_rgba(0,0,0,0.3)]">
            <Orb
              colors={palette.colors}
              seed={1024}
              agentState={agentState}
              volumeMode={volumeMode}
              manualInput={manualInput}
              manualOutput={manualOutput}
            />
          </div>
        </div>
      </div>

      {/* 色盘 + 音量模式切换 */}
      <div className="flex w-full flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1">
            {PALETTES.map((p, idx) => (
              <button
                key={p.name}
                type="button"
                aria-label={`配色 ${p.name}`}
                title={p.name}
                onClick={() => setPaletteIdx(idx)}
                className={cn(
                  "size-5 cursor-pointer rounded-full border transition-transform",
                  paletteIdx === idx
                    ? "scale-110 border-foreground ring-2 ring-foreground/20"
                    : "border-black/10 opacity-80 hover:opacity-100 dark:border-white/20",
                )}
                style={{
                  background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})`,
                }}
              />
            ))}
          </div>

          <VariantTabs
            ariaLabel="音量模式"
            items={MODE_TABS}
            value={volumeMode}
            onChange={setVolumeMode}
          />
        </div>

        {volumeMode === "manual" ? (
          <div className="grid w-full grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3 text-xs">
            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>输入音量</span>
                <span className="font-mono tabular-nums text-foreground">
                  {Math.round(manualInput * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={manualInput}
                onChange={(e) => setManualInput(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>输出音量</span>
                <span className="font-mono tabular-nums text-foreground">
                  {Math.round(manualOutput * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={manualOutput}
                onChange={(e) => setManualOutput(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-primary"
              />
            </label>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            当前状态：
            <span className="font-medium text-foreground">
              {STATE_TABS.find((t) => t.key === stateKey)?.label}
            </span>
            （auto 自动音量驱动）
          </p>
        )}
      </div>
    </div>
  );
}
