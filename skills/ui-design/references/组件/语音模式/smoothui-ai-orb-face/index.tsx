// 来源：https://smoothui.dev/docs/components/ai-orb-face （MIT，educlopez/smoothui）
// 移植说明：完整移植 AIOrbFace、WebGL2 OkLab 大理石光球 Orb、ai-core 共享状态契约与模拟振幅 Hook；
// 演示区支持 6 种 AIState、直接表情覆写（wink / surprised / deadpan / content / cross）、4 套色盘、视线跟随开关与单次动效重播。

import { useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { type AIState, useSimulatedAmplitude } from "./ai-core";
import AIOrbFace, { type ExpressionName } from "./ai-orb-face";

const STATE_TABS: readonly { key: AIState; label: string }[] = [
  { key: "idle", label: "待机" },
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "streaming", label: "说话" },
  { key: "done", label: "完成" },
  { key: "error", label: "异常" },
];

const EXTRA_EXPRESSIONS: readonly { key: ExpressionName | "auto"; label: string }[] = [
  { key: "auto", label: "随状态" },
  { key: "wink", label: "眨眼" },
  { key: "surprised", label: "惊讶" },
  { key: "deadpan", label: "面无表情" },
  { key: "content", label: "弯月笑眼" },
  { key: "cross", label: "皱眉" },
];

const PALETTES = [
  {
    name: "紫粉",
    swatch: "oklch(72% 0.21 322)",
    colors: {
      body: "oklch(72% 0.21 322)",
      bodyEdge: "oklch(97% 0.02 322)",
      feature: "oklch(24% 0.03 280)",
    },
  },
  {
    name: "天蓝",
    swatch: "oklch(72% 0.16 235)",
    colors: {
      body: "oklch(72% 0.16 235)",
      bodyEdge: "oklch(97% 0.02 235)",
      feature: "oklch(23% 0.04 250)",
    },
  },
  {
    name: "薄荷",
    swatch: "oklch(76% 0.16 165)",
    colors: {
      body: "oklch(76% 0.16 165)",
      bodyEdge: "oklch(97% 0.02 165)",
      feature: "oklch(24% 0.04 170)",
    },
  },
  {
    name: "暖橘",
    swatch: "oklch(76% 0.17 45)",
    colors: {
      body: "oklch(76% 0.17 45)",
      bodyEdge: "oklch(97% 0.02 45)",
      feature: "oklch(25% 0.04 35)",
    },
  },
] as const;

export default function SmoothUiAiOrbFaceDemo() {
  const [state, setState] = useState<AIState>("listening");
  const [expr, setExpr] = useState<ExpressionName | "auto">("auto");
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [gaze, setGaze] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);

  const amplitude = useSimulatedAmplitude(state);
  const palette = PALETTES[paletteIdx];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs
        ariaLabel="AI 状态"
        items={STATE_TABS}
        value={state}
        onChange={(next) => {
          setState(next);
          setExpr("auto");
        }}
      />

      <div className="flex min-h-48 items-center justify-center py-2">
        <AIOrbFace
          key={replayNonce}
          aria-label={`SmoothUI AI Orb Face (${state})`}
          state={state}
          expression={expr === "auto" ? undefined : expr}
          amplitude={amplitude}
          colors={palette.colors}
          gaze={gaze}
          size={172}
        />
      </div>

      {/* 表情快捷覆写 */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {EXTRA_EXPRESSIONS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              if (state === "error" && item.key !== "auto") {
                setState("idle");
              }
              setExpr(item.key);
            }}
            className={cn(
              "cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors",
              expr === item.key
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 色盘 + 视线跟随 + 重播 */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1">
          {PALETTES.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              aria-label={`配色 ${p.name}`}
              title={p.name}
              onClick={() => setPaletteIdx(idx)}
              className={cn(
                "size-4 cursor-pointer rounded-full border transition-transform",
                paletteIdx === idx
                  ? "scale-115 border-foreground ring-2 ring-foreground/20"
                  : "border-black/10 opacity-80 hover:opacity-100",
              )}
              style={{ backgroundColor: p.swatch }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setGaze((v) => !v)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 font-medium transition-colors",
            gaze
              ? "border-border bg-card text-foreground"
              : "border-border bg-muted/60 text-muted-foreground",
          )}
        >
          {gaze ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {gaze ? "眼神跟随：开" : "眼神跟随：关"}
        </button>

        {(state === "done" || state === "error") && (
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重播动效
          </button>
        )}
      </div>
    </div>
  );
}
