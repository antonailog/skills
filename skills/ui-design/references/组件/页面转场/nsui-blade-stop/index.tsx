// 来源：https://design.helpmarq.com/components/blade-stop （registry blade-stop.json），许可证 MIT（nikolas-sapa/ns-ui）
// 移植：原样保留九叶机械光圈物理积分模型（单自由度传动环 phi、二阶弹簧阻尼 + 0.12 硬止挡反弹、逐叶间隙偏置、单灯金属渐变与接触影、onCovered/onRevealed 回调）；
// 适配 1500x560 迷你应用框与 Tailwind v4 oklch() 变量解析，提供三路由真实换页演示、叶片数切换与暂停/闭口定格检查。

import { useCallback, useEffect, useRef, useState } from "react";
import { Aperture, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { BladeStop } from "./blade-stop";
import "./blade-stop.css";

type LeafPreset = "9" | "6" | "12";

const LEAF_PRESETS: readonly { key: LeafPreset; label: string }[] = [
  { key: "9", label: "9 Leaves (Default)" },
  { key: "6", label: "6 Leaves" },
  { key: "12", label: "12 Leaves" },
];

const ROUTES = [
  {
    id: "optical",
    path: "/studio/optical-bench",
    tag: "01 · OPTICAL BENCH",
    title: "Single-Degree-of-Freedom Diaphragm",
    summary:
      "Every blade pivots on a 1.30R mount ring driven by one actuating ring angle phi. No easing curve is authored—closing slows and opening snaps purely from the cosine crank linkage.",
    specs: [
      { label: "Mount Ring", value: "1.30 R" },
      { label: "Crank Arm", value: "0.72 R" },
      { label: "Stop Restitution", value: "0.12 e" },
    ],
    surface: "from-zinc-900/5 via-transparent to-amber-500/10 dark:from-zinc-100/5 dark:to-amber-400/10",
  },
  {
    id: "darkroom",
    path: "/studio/darkroom-notes",
    tag: "02 · DARKROOM NOTES",
    title: "Route Swap at Exact Zero Aperture",
    summary:
      "onCovered fires the exact frame |C| - Rb crosses zero—before the actuating ring finishes bouncing against its pin—so the incoming DOM swaps invisibly behind overlapping sheet metal.",
    specs: [
      { label: "Plate Overlap", value: "1.90 ×" },
      { label: "Substep", value: "1 / 240 s" },
      { label: "Overclose", value: "-0.10 R" },
    ],
    surface: "from-sky-500/10 via-transparent to-indigo-500/10 dark:from-sky-400/10 dark:to-indigo-400/10",
  },
  {
    id: "archive",
    path: "/studio/lens-archive",
    tag: "03 · LENS ARCHIVE",
    title: "Hand-Shimmed Rosette Seams",
    summary:
      "Each leaf carries a fixed deterministic bearing clearance of a few tenths of a degree, illuminated by a single fixed upper-left lamp so adjacent blades shift luminance as they sweep.",
    specs: [
      { label: "Lamp Angle", value: "-2.2 rad" },
      { label: "Static Preview", value: "72% phi" },
      { label: "Dependencies", value: "0 pkgs" },
    ],
    surface: "from-emerald-500/10 via-transparent to-teal-500/10 dark:from-emerald-400/10 dark:to-teal-400/10",
  },
];

export default function NsuiBladeStopDemo() {
  const [leafPreset, setLeafPreset] = useState<LeafPreset>("9");
  const [routeIndex, setRouteIndex] = useState(0);
  const [shutterActive, setShutterActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [holdClosed, setHoldClosed] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState("Open · Idle");

  const pendingRouteRef = useRef<number | null>(null);
  const reopenTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (reopenTimerRef.current !== null) {
        window.clearTimeout(reopenTimerRef.current);
      }
    };
  }, []);

  const shutterActiveRef = useRef(shutterActive);
  shutterActiveRef.current = shutterActive;

  const triggerRouteSwap = useCallback(
    (nextIndex: number) => {
      if (reopenTimerRef.current !== null) {
        window.clearTimeout(reopenTimerRef.current);
        reopenTimerRef.current = null;
      }
      setPaused(false);
      setHoldClosed(false);
      if (shutterActiveRef.current) {
        pendingRouteRef.current = null;
        setRouteIndex(nextIndex);
        setPhaseLabel("Covered · Route swapped");
        reopenTimerRef.current = window.setTimeout(() => {
          setPhaseLabel("Opening iris…");
          setShutterActive(false);
        }, 180);
        return;
      }
      pendingRouteRef.current = nextIndex;
      setPhaseLabel("Closing iris…");
      setShutterActive(true);
    },
    [],
  );

  const handleCovered = useCallback(() => {
    if (pendingRouteRef.current !== null) {
      const target = pendingRouteRef.current;
      pendingRouteRef.current = null;
      setRouteIndex(target);
      setPhaseLabel("Covered · Route swapped");
      reopenTimerRef.current = window.setTimeout(() => {
        setPhaseLabel("Opening iris…");
        setShutterActive(false);
      }, 260);
    } else if (holdClosed) {
      setPhaseLabel("Closed · Hard stop");
    }
  }, [holdClosed]);

  const handleRevealed = useCallback(() => {
    setPhaseLabel("Open · Idle");
  }, []);

  const toggleHoldClosed = () => {
    if (reopenTimerRef.current !== null) {
      window.clearTimeout(reopenTimerRef.current);
      reopenTimerRef.current = null;
    }
    pendingRouteRef.current = null;
    setPaused(false);
    const next = !holdClosed;
    setHoldClosed(next);
    setShutterActive(next);
    setPhaseLabel(next ? "Closing to hold…" : "Opening iris…");
  };

  const togglePaused = () => {
    const next = !paused;
    setPaused(next);
    if (next) {
      setHoldClosed(false);
      setShutterActive(false);
      setPhaseLabel("Paused · 72% aperture frame");
    } else {
      setPhaseLabel("Open · Idle");
    }
  };

  const route = ROUTES[routeIndex];
  const nextRouteIndex = (routeIndex + 1) % ROUTES.length;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={LEAF_PRESETS}
          value={leafPreset}
          onChange={setLeafPreset}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => triggerRouteSwap(nextRouteIndex)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            <RotateCcw className="size-3.5" />
            Swap Route
          </button>
          <button
            type="button"
            onClick={toggleHoldClosed}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
              holdClosed
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-foreground hover:bg-muted",
            )}
          >
            <Aperture className="size-3.5" />
            {holdClosed ? "Release Shutter" : "Hold Closed"}
          </button>
          <button
            type="button"
            onClick={togglePaused}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
              paused
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-foreground hover:bg-muted",
            )}
          >
            {paused ? (
              <Play className="size-3.5" />
            ) : (
              <Pause className="size-3.5" />
            )}
            {paused ? "Resume" : "Inspect 72% Frame"}
          </button>
        </div>
      </div>

      {/* 1500x560 Mini-App Frame */}
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-sm">
        <BladeStop
          active={shutterActive}
          leaves={Number(leafPreset)}
          duration={880}
          paused={paused}
          onCovered={handleCovered}
          onRevealed={handleRevealed}
        >
          <div
            className={cn(
              "flex h-full w-full flex-col bg-gradient-to-br",
              route.surface,
            )}
          >
            {/* App header inside curtain */}
            <header className="flex shrink-0 items-center justify-between border-b bg-background/80 px-6 py-3.5 backdrop-blur-xs">
              <div className="flex items-center gap-3">
                <div className="flex size-7 items-center justify-center rounded-md border bg-card font-mono text-xs font-semibold">
                  f/8
                </div>
                <nav className="flex items-center gap-1" aria-label="Routes">
                  {ROUTES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => triggerRouteSwap(idx)}
                      className={cn(
                        "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                        idx === routeIndex
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {item.tag}
                    </button>
                  ))}
                </nav>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                <span className="hidden sm:inline">{route.path}</span>
                <span className="rounded-full border bg-card px-2.5 py-0.5 text-foreground">
                  {phaseLabel}
                </span>
              </div>
            </header>

            {/* Route body */}
            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-8 py-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 font-mono text-[11px] tracking-wider text-muted-foreground">
                  <Aperture className="size-3.5 text-foreground" />
                  {route.tag}
                </div>
                <h2 className="max-w-2xl text-3xl font-semibold tracking-tight">
                  {route.title}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {route.summary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {route.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border bg-card/85 p-5 shadow-2xs"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {spec.label}
                    </div>
                    <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t pt-5">
                <span className="font-mono text-xs text-muted-foreground">
                  Route {routeIndex + 1} of {ROUTES.length} · {leafPreset}-blade
                  iris diaphragm
                </span>
                <button
                  type="button"
                  onClick={() => triggerRouteSwap(nextRouteIndex)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  Next: {ROUTES[nextRouteIndex].tag}
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </main>
          </div>
        </BladeStop>
      </div>
    </div>
  );
}
