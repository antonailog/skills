// Source: https://magicui.design/docs/components/animated-theme-toggler | License: MIT (magicuidesign/magicui)
// Preserves all 7 geometric View Transition clip-path masks (circle, square, triangle, diamond, hexagon, rectangle, star) and fromCenter option, scoped to a 1500x560 mini-app stage via view-transition-name so toggling never repaints the host candidate page.

import { useRef, useState } from "react";
import {
  Activity,
  Crosshair,
  Layers,
  Moon,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  AnimatedThemeToggler,
  type TransitionVariant,
} from "./animated-theme-toggler";
import "./magicui-view-transition-mask.css";

const SHAPE_VARIANTS: readonly { key: TransitionVariant; label: string }[] = [
  { key: "circle", label: "circle" },
  { key: "square", label: "square" },
  { key: "triangle", label: "triangle" },
  { key: "diamond", label: "diamond" },
  { key: "hexagon", label: "hexagon" },
  { key: "rectangle", label: "rectangle" },
  { key: "star", label: "star" },
];

export default function MagicUiViewTransitionMaskDemo() {
  const [shape, setShape] = useState<TransitionVariant>("circle");
  const [fromCenter, setFromCenter] = useState(false);
  const [duration, setDuration] = useState<450 | 750>(450);
  const [localTheme, setLocalTheme] = useState<"light" | "dark">("light");
  const stageRef = useRef<HTMLDivElement>(null);

  const isDark = localTheme === "dark";

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Top variant & options bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={SHAPE_VARIANTS} value={shape} onChange={setShape} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFromCenter((v) => !v)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
              fromCenter
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Crosshair className="size-3.5" />
            {fromCenter ? "Origin: Center" : "Origin: Clicked Button"}
          </button>
          <button
            type="button"
            onClick={() => setDuration((d) => (d === 450 ? 750 : 450))}
            className="cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {duration}ms
          </button>
        </div>
      </div>

      {/* 1500x560 Mini-App Stage (scoped view-transition target) */}
      <div
        ref={stageRef}
        className={cn(
          "relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border shadow-sm transition-none",
          isDark
            ? "border-zinc-800 bg-zinc-950 text-zinc-50"
            : "border-neutral-200 bg-white text-neutral-950",
        )}
      >
        {/* Mini-app Header */}
        <header
          className={cn(
            "flex shrink-0 items-center justify-between border-b px-6 py-3.5",
            isDark
              ? "border-zinc-800 bg-zinc-900/70"
              : "border-neutral-200 bg-neutral-50/80",
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-8 items-center justify-center rounded-lg font-mono text-xs font-bold",
                isDark
                  ? "bg-indigo-500 text-white"
                  : "bg-neutral-900 text-white",
              )}
            >
              VT
            </div>
            <div>
              <div className="text-sm font-semibold leading-none">
                Chroma Studio
              </div>
              <div
                className={cn(
                  "mt-1 text-[11px]",
                  isDark ? "text-zinc-400" : "text-neutral-500",
                )}
              >
                Magic UI · View Transition Mask ({shape})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
                isDark
                  ? "border-zinc-700 bg-zinc-900 text-zinc-300"
                  : "border-neutral-200 bg-white text-neutral-600",
              )}
            >
              theme: {localTheme}
            </span>
            <AnimatedThemeToggler
              stageRef={stageRef}
              theme={localTheme}
              onThemeChange={setLocalTheme}
              variant={shape}
              fromCenter={fromCenter}
              duration={duration}
              aria-label="Toggle mini-app theme from top-right"
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-medium shadow-xs transition-colors",
                isDark
                  ? "border-zinc-700 bg-zinc-800 text-amber-300 hover:bg-zinc-700"
                  : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100",
              )}
            >
              {isDark ? (
                <>
                  <Sun className="size-4" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="size-4" />
                  Dark Mode
                </>
              )}
            </AnimatedThemeToggler>
          </div>
        </header>

        {/* Mini-app Content Body */}
        <div
          className={cn(
            "relative flex flex-1 flex-col justify-between p-8",
            isDark
              ? "bg-gradient-to-br from-indigo-950/50 via-zinc-950 to-emerald-950/30"
              : "bg-gradient-to-br from-sky-50/80 via-white to-amber-50/70",
          )}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                  isDark
                    ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
                    : "border-sky-200 bg-sky-50 text-sky-700",
                )}
              >
                <Sparkles className="size-3.5" />
                document.startViewTransition() · clip-path: {shape}
              </span>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                {isDark
                  ? "Obsidian Workspace Active"
                  : "Daylight Workspace Active"}
              </h2>
              <p
                className={cn(
                  "mt-2.5 max-w-xl text-sm leading-relaxed",
                  isDark ? "text-zinc-400" : "text-neutral-600",
                )}
              >
                Click any theme trigger button in this frame — top-right navbar,
                center CTA, or bottom-left quick switch — to watch the{" "}
                <strong className={isDark ? "text-white" : "text-neutral-900"}>
                  {shape}
                </strong>{" "}
                clip-path mask sweep across the entire container from that exact
                click point.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <AnimatedThemeToggler
                  stageRef={stageRef}
                  theme={localTheme}
                  onThemeChange={setLocalTheme}
                  variant={shape}
                  fromCenter={fromCenter}
                  duration={duration}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition-opacity hover:opacity-90",
                    isDark
                      ? "bg-white text-zinc-950"
                      : "bg-neutral-950 text-white",
                  )}
                >
                  {isDark ? (
                    <Sun className="size-4" />
                  ) : (
                    <Moon className="size-4" />
                  )}
                  Trigger {shape} mask from here
                </AnimatedThemeToggler>

                <span
                  className={cn(
                    "font-mono text-xs",
                    isDark ? "text-zinc-500" : "text-neutral-500",
                  )}
                >
                  {fromCenter
                    ? "Expanding from stage center (50% 50%)"
                    : "Expanding from button center"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:col-span-5">
              {[
                {
                  icon: Zap,
                  label: "Mask Geometry",
                  value: shape.toUpperCase(),
                  sub: "Percentage-scaled snapshot coords",
                },
                {
                  icon: Activity,
                  label: "Animation Timing",
                  value: `${duration} ms`,
                  sub: shape === "star" ? "linear (star anti-overshoot)" : "ease-in-out",
                },
                {
                  icon: Layers,
                  label: "Host Page Isolation",
                  value: "Scoped Stage",
                  sub: "view-transition-name applied per click",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={cn(
                      "flex items-center gap-3.5 rounded-xl border p-4",
                      isDark
                        ? "border-zinc-800 bg-zinc-900/80"
                        : "border-neutral-200 bg-white/90",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        isDark
                          ? "bg-zinc-800 text-indigo-400"
                          : "bg-neutral-100 text-neutral-800",
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "text-[11px] font-medium",
                          isDark ? "text-zinc-400" : "text-neutral-500",
                        )}
                      >
                        {stat.label}
                      </div>
                      <div className="font-mono text-sm font-semibold">
                        {stat.value}
                      </div>
                      <div
                        className={cn(
                          "truncate text-[11px]",
                          isDark ? "text-zinc-500" : "text-neutral-400",
                        )}
                      >
                        {stat.sub}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom bar with corner trigger to test asymmetric click origins */}
          <div
            className={cn(
              "flex items-center justify-between rounded-xl border px-4 py-3",
              isDark
                ? "border-zinc-800 bg-zinc-900/70"
                : "border-neutral-200 bg-white/80",
            )}
          >
            <AnimatedThemeToggler
              stageRef={stageRef}
              theme={localTheme}
              onThemeChange={setLocalTheme}
              variant={shape}
              fromCenter={fromCenter}
              duration={duration}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                isDark
                  ? "border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                  : "border-neutral-200 bg-neutral-100 text-neutral-900 hover:bg-neutral-200",
              )}
            >
              {isDark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              Corner Origin Trigger (Bottom-Left)
            </AnimatedThemeToggler>

            <span
              className={cn(
                "text-xs",
                isDark ? "text-zinc-400" : "text-neutral-500",
              )}
            >
              Native fallback: toggles immediately if View Transitions API is
              unavailable
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
