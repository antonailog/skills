// Source: https://motion-primitives.com/docs/transition-panel | License: MIT (ibelick/motion-primitives)
// Preserves the exact 48-line TransitionPanel primitive (AnimatePresence mode="popLayout") inside a 1500x560 multi-view mini-app frame with 3 official transition variant presets.

import { useState } from "react";
import type { Transition, Variant } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { TransitionPanel } from "./transition-panel";

type PresetKey = "blur" | "slide" | "scale";

const PRESETS: readonly { key: PresetKey; label: string }[] = [
  { key: "blur", label: "Blur Fade (Vertical)" },
  { key: "slide", label: "Directional Slide" },
  { key: "scale", label: "Depth Scale" },
];

const VARIANT_CONFIG: Record<
  PresetKey,
  {
    variants: { enter: Variant; center: Variant; exit: Variant };
    transition: Transition;
    description: string;
  }
> = {
  blur: {
    variants: {
      enter: { opacity: 0, y: -36, filter: "blur(4px)" },
      center: { opacity: 1, y: 0, filter: "blur(0px)" },
      exit: { opacity: 0, y: 36, filter: "blur(4px)" },
    },
    transition: { duration: 0.28, ease: "easeInOut" },
    description: "y: -36 → 0 → 36 · blur(4px) · popLayout",
  },
  slide: {
    variants: {
      enter: (direction: number) => ({
        x: direction > 0 ? 364 : -364,
        opacity: 0,
      }),
      center: {
        zIndex: 1,
        x: 0,
        opacity: 1,
      },
      exit: (direction: number) => ({
        zIndex: 0,
        x: direction < 0 ? 364 : -364,
        opacity: 0,
      }),
    },
    transition: {
      x: { type: "spring", stiffness: 300, damping: 30 },
      opacity: { duration: 0.2 },
    },
    description: "direction-aware x: ±364 · spring(300, 30)",
  },
  scale: {
    variants: {
      enter: { opacity: 0, scale: 0.96, filter: "blur(6px)" },
      center: { opacity: 1, scale: 1, filter: "blur(0px)" },
      exit: { opacity: 0, scale: 1.03, filter: "blur(6px)" },
    },
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
    description: "scale: 0.96 → 1 → 1.03 · blur(6px)",
  },
};

const PAGES = [
  {
    id: "aesthetics",
    navLabel: "Ambient Aesthetics",
    subtitle: "Refining Visual Craft",
    icon: Palette,
    badge: "Step 01 / 04",
    accent: "from-sky-500/15 via-indigo-500/10 to-transparent",
    body: "Explore the deep interplay between surface hierarchy, quiet borders, and purposeful negative space. TransitionPanel keeps exiting content in popLayout so containers never jump while views crossfade.",
    highlights: [
      { title: "Surface Contrast", value: "4.8:1 AA", detail: "Neutral light & dark pairs" },
      { title: "Motion Duration", value: "280 ms", detail: "Snappy editorial rhythm" },
      { title: "Layout Reflow", value: "0 px", detail: "popLayout removes exit jitter" },
    ],
  },
  {
    id: "motion",
    navLabel: "Motion Primitives",
    subtitle: "Fluid Micro-Interactions",
    icon: Sparkles,
    badge: "Step 02 / 04",
    accent: "from-violet-500/15 via-fuchsia-500/10 to-transparent",
    body: "Compose arbitrary Framer Motion variants directly on a single primitive. Pass custom direction data to flip horizontal trajectories automatically when users step forward or backward.",
    highlights: [
      { title: "Primitive Size", value: "48 LOC", detail: "Zero boilerplate wrapper" },
      { title: "Custom Prop", value: "dir ±1", detail: "Forwarded to AnimatePresence" },
      { title: "Interruptible", value: "Yes", detail: "Rapid clicking stays fluid" },
    ],
  },
  {
    id: "architecture",
    navLabel: "Composable Views",
    subtitle: "Multi-Route Workspaces",
    icon: Layers,
    badge: "Step 03 / 04",
    accent: "from-emerald-500/15 via-teal-500/10 to-transparent",
    body: "Drop TransitionPanel into settings panes, onboarding wizards, or sidebar-driven views. Each child slot mounts cleanly on activeIndex change without wiring manual exit state machines.",
    highlights: [
      { title: "Child Slots", value: "ReactNode[]", detail: "Indexed active view lookup" },
      { title: "Initial Mount", value: "initial={false}", detail: "No flash on first render" },
      { title: "Portal-Free", value: "Container", detail: "Clips naturally inside frames" },
    ],
  },
  {
    id: "navigation",
    navLabel: "Spatial Direction",
    subtitle: "Predictable Mental Models",
    icon: Compass,
    badge: "Step 04 / 04",
    accent: "from-amber-500/15 via-orange-500/10 to-transparent",
    body: "Switch presets above to feel how the exact same TransitionPanel component transforms from a vertical blur switcher into a spring-driven directional stepper or depth-scaled view container.",
    highlights: [
      { title: "Spring Physics", value: "300 / 30", detail: "Crisp deceleration curve" },
      { title: "Accessibility", value: "Tab List", detail: "Full keyboard button focus" },
      { title: "Dependencies", value: "motion", detail: "Standard motion/react import" },
    ],
  },
];

export default function MpTransitionPanelDemo() {
  const [preset, setPreset] = useState<PresetKey>("blur");
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [replayNonce, setReplayNonce] = useState(0);

  const navigateTo = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, nextIndex));
    if (clamped === activeIndex) return;
    setDirection(clamped > activeIndex ? 1 : -1);
    setActiveIndex(clamped);
  };

  const replayCurrent = () => {
    const alt = (activeIndex + 1) % PAGES.length;
    setDirection(1);
    setActiveIndex(alt);
    setReplayNonce((n) => n + 1);
  };

  const config = VARIANT_CONFIG[preset];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
        <span className="font-mono text-xs text-muted-foreground">
          {config.description}
        </span>
      </div>

      {/* 1500x560 Mini-App Frame */}
      <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-sm">
        {/* Sidebar navigation */}
        <aside className="flex w-60 shrink-0 flex-col justify-between border-r bg-muted/25 p-4">
          <div>
            <div className="mb-4 flex items-center gap-2 px-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-foreground text-xs font-bold text-background">
                MP
              </div>
              <div>
                <div className="text-xs font-semibold leading-none">
                  Motion Primitives
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  TransitionPanel
                </div>
              </div>
            </div>

            <nav className="flex flex-col gap-1" aria-label="Workspace pages">
              {PAGES.map((page, idx) => {
                const Icon = page.icon;
                const active = idx === activeIndex;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => navigateTo(idx)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors",
                      active
                        ? "bg-foreground text-background shadow-xs"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{page.navLabel}</span>
                    <span
                      className={cn(
                        "ml-auto font-mono text-[10px]",
                        active ? "text-background/75" : "text-muted-foreground/70",
                      )}
                    >
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-lg border bg-card p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Step Navigation</span>
              <span className="font-mono font-medium text-foreground">
                {activeIndex + 1} / {PAGES.length}
              </span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => navigateTo(activeIndex - 1)}
                disabled={activeIndex === 0}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors",
                  activeIndex === 0
                    ? "cursor-not-allowed opacity-40"
                    : "cursor-pointer bg-background hover:bg-muted",
                )}
              >
                <ArrowLeft className="size-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => navigateTo(activeIndex + 1)}
                disabled={activeIndex === PAGES.length - 1}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors",
                  activeIndex === PAGES.length - 1
                    ? "cursor-not-allowed opacity-40"
                    : "cursor-pointer bg-foreground text-background hover:opacity-90",
                )}
              >
                Next
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Panel Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between border-b px-6 py-3.5">
            <div className="flex items-center gap-2">
              {PAGES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigateTo(idx)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    idx === activeIndex
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {p.navLabel.split(" ")[0]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={replayCurrent}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-3.5" />
              Step Next
            </button>
          </header>

          <div className="relative flex-1 overflow-hidden p-8">
            <TransitionPanel
              key={`${preset}-${replayNonce > 0 ? "r" : "i"}`}
              activeIndex={activeIndex}
              custom={direction}
              variants={config.variants}
              transition={config.transition}
              className="h-full w-full"
            >
              {PAGES.map((page, idx) => {
                const Icon = page.icon;
                return (
                  <div
                    key={page.id}
                    className="flex h-full w-full flex-col justify-between gap-6"
                  >
                    <div
                      className={cn(
                        "rounded-2xl border bg-gradient-to-br p-6",
                        page.accent,
                      )}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-2.5 py-0.5 text-[11px] font-medium">
                          <Icon className="size-3.5" />
                          {page.badge}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          mode=&quot;popLayout&quot;
                        </span>
                      </div>
                      <h2 className="text-2xl font-semibold tracking-tight">
                        {page.subtitle}
                      </h2>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {page.body}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      {page.highlights.map((h) => (
                        <div
                          key={h.title}
                          className="rounded-xl border bg-card p-4"
                        >
                          <div className="text-xs font-medium text-muted-foreground">
                            {h.title}
                          </div>
                          <div className="mt-2 font-mono text-xl font-semibold text-foreground">
                            {h.value}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {h.detail}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t pt-4">
                      <span className="text-xs text-muted-foreground">
                        Active view index:{" "}
                        <strong className="font-mono text-foreground">
                          {idx}
                        </strong>{" "}
                        · Direction:{" "}
                        <strong className="font-mono text-foreground">
                          {direction > 0 ? "Forward (+1)" : "Backward (-1)"}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo(idx < PAGES.length - 1 ? idx + 1 : 0)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
                      >
                        {idx < PAGES.length - 1
                          ? `Continue to ${PAGES[idx + 1].navLabel}`
                          : "Back to Start"}
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </TransitionPanel>
          </div>
        </div>
      </div>
    </div>
  );
}
