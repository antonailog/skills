// 来源：https://smoothui.dev/docs/components/shader-reveal-transition （registry shader-reveal-transition.json），许可证 MIT（educlopez/smoothui）
// 移植：完整保留 8 种原生 WebGL 片段着色器转场预设（noise / zoom / circle / wipe / luma / planetary / stripes / push）与中点切换逻辑；
// 优化为持久化单一 WebGL 上下文（切换预设不重建 context，空闲自动停 rAF），并在 1500x560 迷你应用框内串联 4 个高对比度场景演示。

import { useCallback, useState } from "react";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  ShaderRevealTransition,
  type ShaderRevealVariant,
} from "./shader-reveal-transition";

const VARIANTS: readonly { key: ShaderRevealVariant; label: string }[] = [
  { key: "noise", label: "Noise Gate" },
  { key: "zoom", label: "Zoom Lens" },
  { key: "circle", label: "Circle" },
  { key: "wipe", label: "Wipe" },
  { key: "luma", label: "Luma" },
  { key: "planetary", label: "Planetary" },
  { key: "stripes", label: "Stripes" },
  { key: "push", label: "Push" },
];

const SCENES = [
  {
    id: "atmosphere",
    index: "01",
    label: "Atmosphere",
    eyebrow: "SHADER PIPELINE · GLSL ES 1.0",
    title: "Turbulent Noise & Chromatic Fronts",
    description:
      "A single persistent WebGL canvas overlays the active React tree, sweeps a procedural shader mask across the frame, swaps children at progress 0.5, and dissolves out cleanly.",
    bg: "bg-gradient-to-br from-slate-950 via-indigo-950 to-fuchsia-950 text-white",
    pill: "border-white/15 bg-white/10 text-fuchsia-200",
    card: "border-white/10 bg-white/5",
    muted: "text-slate-300",
    metrics: [
      { k: "Midpoint Swap", v: "0.50 t" },
      { k: "Max DPR", v: "2.0 ×" },
      { k: "Variants", v: "8 GLSL" },
    ],
  },
  {
    id: "optics",
    index: "02",
    label: "Optics",
    eyebrow: "REFRACTION · LENS & RADIAL FIELDS",
    title: "Polar Distance & Spiral Displacement",
    description:
      "Switch presets in the toolbar above to compare circular rings, central zoom lenses, planetary spiral vortices, and diagonal barcode shutters on live multi-section layouts.",
    bg: "bg-gradient-to-br from-amber-50 via-orange-50 to-rose-100 text-zinc-900 dark:from-amber-950 dark:via-orange-950 dark:to-rose-950 dark:text-amber-50",
    pill: "border-amber-900/15 bg-amber-500/15 text-amber-900 dark:border-amber-200/20 dark:text-amber-200",
    card: "border-amber-900/10 bg-white/70 dark:border-white/10 dark:bg-black/25",
    muted: "text-zinc-600 dark:text-amber-100/75",
    metrics: [
      { k: "Easing", v: "OutQuart" },
      { k: "Exit Fade", v: "90 ms" },
      { k: "3D Engine", v: "None" },
    ],
  },
  {
    id: "telemetry",
    index: "03",
    label: "Telemetry",
    eyebrow: "REALTIME · PREMULTIPLIED ALPHA",
    title: "Zero Three.js Runtime Overhead",
    description:
      "Compiled directly on a four-vertex triangle strip with premultiplied alpha blending. Falls back cleanly to instant swap under prefers-reduced-motion or software contexts.",
    bg: "bg-gradient-to-br from-emerald-950 via-teal-950 to-cyan-950 text-white",
    pill: "border-emerald-300/20 bg-emerald-400/15 text-emerald-200",
    card: "border-white/10 bg-white/5",
    muted: "text-emerald-100/75",
    metrics: [
      { k: "Geometry", v: "4 verts" },
      { k: "Duration", v: "1080 ms" },
      { k: "Blend", v: "Premult" },
    ],
  },
  {
    id: "editorial",
    index: "04",
    label: "Editorial",
    eyebrow: "VIEWPORT · FULL-FRAME TRANSITION",
    title: "Drop-In Wrapper for Any React View",
    description:
      "Pass a changing transitionKey alongside your route content. SmoothUI preserves the outgoing view until the shader hits peak coverage, preventing abrupt DOM flashes.",
    bg: "bg-gradient-to-br from-zinc-100 via-white to-sky-100 text-zinc-900 dark:from-zinc-950 dark:via-zinc-900 dark:to-sky-950 dark:text-zinc-50",
    pill: "border-sky-900/15 bg-sky-500/10 text-sky-900 dark:border-sky-300/20 dark:text-sky-200",
    card: "border-zinc-900/10 bg-white/80 dark:border-white/10 dark:bg-white/5",
    muted: "text-zinc-600 dark:text-zinc-300",
    metrics: [
      { k: "API", v: "transitionKey" },
      { k: "Reduced Motion", v: "Supported" },
      { k: "Overlay", v: "pointer-none" },
    ],
  },
];

export default function SmoothuiShaderRevealDemo() {
  const [variant, setVariant] = useState<ShaderRevealVariant>("noise");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [transitionCount, setTransitionCount] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  const goToScene = useCallback((nextIdx: number) => {
    setSceneIdx(nextIdx);
    setTransitionCount((n) => n + 1);
    setTransitioning(true);
  }, []);

  const handleVariantChange = (nextVariant: ShaderRevealVariant) => {
    setVariant(nextVariant);
    setSceneIdx((prev) => (prev + 1) % SCENES.length);
    setTransitionCount((n) => n + 1);
    setTransitioning(true);
  };

  const handleRest = useCallback(() => {
    setTransitioning(false);
  }, []);

  const scene = SCENES[sceneIdx];
  const nextIdx = (sceneIdx + 1) % SCENES.length;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={() => goToScene(nextIdx)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          <RotateCcw className="size-3.5" />
          Trigger Shader
        </button>
      </div>

      {/* 1500x560 Mini-App Frame */}
      <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground shadow-sm">
        {/* Persistent mini-app navigation */}
        <header className="flex shrink-0 items-center justify-between border-b bg-background px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background">
              <Sparkles className="size-4" />
            </div>
            <nav className="flex items-center gap-1" aria-label="Scenes">
              {SCENES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToScene(idx)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                    idx === sceneIdx
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.index} · {item.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span>variant: {variant}</span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5",
                transitioning
                  ? "border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {transitioning ? "Rendering GLSL…" : "Ready"}
            </span>
          </div>
        </header>

        {/* Full-bleed WebGL shader transition stage */}
        <ShaderRevealTransition
          transitionKey={`${scene.id}-${transitionCount}`}
          variant={variant}
          duration={1080}
          onRest={handleRest}
          className="min-h-0 flex-1 rounded-none"
        >
          <div
            className={cn(
              "flex h-full w-full flex-col justify-between p-8 sm:p-10",
              scene.bg,
            )}
          >
            <div className="space-y-4">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider",
                  scene.pill,
                )}
              >
                {scene.eyebrow}
              </span>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                {scene.title}
              </h2>
              <p className={cn("max-w-2xl text-sm leading-relaxed", scene.muted)}>
                {scene.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {scene.metrics.map((m) => (
                <div
                  key={m.k}
                  className={cn("rounded-xl border p-5 backdrop-blur-xs", scene.card)}
                >
                  <div
                    className={cn(
                      "font-mono text-[11px] uppercase tracking-wider",
                      scene.muted,
                    )}
                  >
                    {m.k}
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold">
                    {m.v}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-current/10 pt-5">
              <span className={cn("font-mono text-xs", scene.muted)}>
                Scene {scene.index} / 0{SCENES.length} · Click any tab or preset
                to sweep shader
              </span>
              <button
                type="button"
                onClick={() => goToScene(nextIdx)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-current/15 px-4 py-2 text-xs font-medium backdrop-blur-xs transition-colors hover:bg-current/25"
              >
                Next: {SCENES[nextIdx].label}
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </ShaderRevealTransition>
      </div>
    </div>
  );
}
