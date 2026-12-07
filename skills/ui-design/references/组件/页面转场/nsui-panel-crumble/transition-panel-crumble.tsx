// https://design.helpmarq.com/components/transition-panel-crumble | License: MIT (nikolas-sapa/ns-ui)
// Port note: extended parseColor with a 1x1 canvas probe so Tailwind v4 oklch() theme tokens resolve cleanly in both light and dark modes, scoped --nsui-panel-crumble-* variables, and added preventScroll to post-swap heading focus.

import {
  type MutableRefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type ViewId = "overview" | "detail";
type Tone = "foreground" | "muted" | "border" | "accent";

interface RegionRect {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
}

interface Grain {
  x: number;
  y: number;
  ox: number;
  oy: number;
  tx: number;
  ty: number;
  rgb: string;
  baseAlpha: number;
  size: number;
  delay: number;
  matched: boolean;
  driftX: number;
  localSpan: number;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

const DURATION = 900;
const REDUCED_FADE = 150;
const GRAVITY_MATCHED = 1500;
const GRAVITY_FALL = 2100;
const K_START = 4;
const K_END = 150;
const DAMP_MATCHED = 0.9;
const DAMP_FALL = 0.995;
const MAX_GRAINS = 4000;
const LOW_POWER_THRESHOLD_MS = 45;
const EDGE_FADE_PX = 24;

function smoothstep(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

let probeCtx: CanvasRenderingContext2D | null = null;
function getColorProbe() {
  if (typeof document === "undefined") return null;
  if (!probeCtx) {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    probeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  return probeCtx;
}

function parseColor(raw: string): RGB | null {
  const v = raw.trim();
  if (!v) return null;
  if (v.startsWith("#")) {
    const hex = v.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      if ([r, g, b].some(Number.isNaN)) return null;
      return { r, g, b };
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if ([r, g, b].some(Number.isNaN)) return null;
      return { r, g, b };
    }
    return null;
  }
  const m = v.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (m) return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  const probe = getColorProbe();
  if (probe) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = "#000000";
    probe.fillStyle = v;
    probe.fillRect(0, 0, 1, 1);
    const data = probe.getImageData(0, 0, 1, 1).data;
    return { r: data[0], g: data[1], b: data[2] };
  }
  return null;
}

function rgbString(rgb: RGB | null, fallback: string) {
  if (!rgb) return fallback;
  return `${rgb.r},${rgb.g},${rgb.b}`;
}

function detectLowPower(): boolean {
  if (typeof performance === "undefined") return false;
  const t0 = performance.now();
  let acc = 0;
  for (let i = 0; i < 200_000; i++) {
    acc += Math.sqrt(i) * Math.sin(i);
  }
  const elapsed = performance.now() - t0;
  return elapsed > LOW_POWER_THRESHOLD_MS || !Number.isFinite(acc);
}

function captureRects(container: HTMLElement): Map<string, RegionRect> {
  const cRect = container.getBoundingClientRect();
  const map = new Map<string, RegionRect>();
  container.querySelectorAll<HTMLElement>("[data-scree-id]").forEach((el) => {
    const id = el.dataset.screeId;
    if (!id) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const tone = (el.dataset.screeTone as Tone) || "foreground";
    map.set(id, {
      x: r.left - cRect.left,
      y: r.top - cRect.top,
      w: r.width,
      h: r.height,
      tone,
    });
  });
  return map;
}

function buildGrains(
  oldRects: Map<string, RegionRect>,
  newRects: Map<string, RegionRect>,
  rgbTable: Record<Tone, string>,
  budget: number,
): Grain[] {
  const entries: { rect: RegionRect; match?: RegionRect }[] = [];
  let totalArea = 0;
  oldRects.forEach((rect, id) => {
    entries.push({ rect, match: newRects.get(id) });
    totalArea += Math.max(rect.w * rect.h, 1);
  });
  if (entries.length === 0) return [];

  const grains: Grain[] = [];
  for (const { rect, match } of entries) {
    const area = Math.max(rect.w * rect.h, 40);
    const count = Math.max(14, Math.round((budget * area) / totalArea));
    const rgb = rgbTable[rect.tone];
    for (let i = 0; i < count; i++) {
      const gx = rect.x + Math.random() * rect.w;
      const gy = rect.y + Math.random() * rect.h;
      const size = 2 + Math.random();
      const delay = Math.random() * 140;
      const baseAlpha = 0.62 + Math.random() * 0.32;
      if (match) {
        const tx = match.x + Math.random() * match.w;
        const ty = match.y + Math.random() * match.h;
        grains.push({
          x: gx,
          y: gy,
          ox: gx,
          oy: gy,
          tx,
          ty,
          rgb,
          baseAlpha,
          size,
          delay,
          matched: true,
          driftX: 0,
          localSpan: Math.max(120, DURATION - delay),
        });
      } else {
        grains.push({
          x: gx,
          y: gy,
          ox: gx,
          oy: gy,
          tx: gx,
          ty: rect.y + rect.h + 400,
          rgb,
          baseAlpha,
          size,
          delay,
          matched: false,
          driftX: (Math.random() - 0.5) * 70,
          localSpan: Math.max(120, DURATION - delay),
        });
      }
      if (grains.length >= MAX_GRAINS) return grains;
    }
  }
  return grains;
}

const LABELS: Record<ViewId, string> = {
  overview: "Overview",
  detail: "Sessions detail",
};

export function ScreePour({
  className = "",
  grainBudget = 2400,
  toggleRef,
  onViewChange,
}: {
  className?: string;
  grainBudget?: number;
  toggleRef?: MutableRefObject<(() => void) | null>;
  onViewChange?: (view: ViewId, phase: "idle" | "pouring") => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headingOverviewRef = useRef<HTMLHeadingElement>(null);
  const headingDetailRef = useRef<HTMLHeadingElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  const [active, setActive] = useState<ViewId>("overview");
  const [phase, setPhase] = useState<"idle" | "pouring">("idle");
  const [lastUpdated, setLastUpdated] = useState("just now");

  const phaseRef = useRef<"idle" | "pouring">("idle");
  const pendingRef = useRef<{
    oldRects: Map<string, RegionRect>;
    next: ViewId;
  } | null>(null);
  const rafRef = useRef(0);
  const colorsRef = useRef<Record<Tone, string>>({
    foreground: "23,23,23",
    muted: "77,77,77",
    border: "235,235,235",
    accent: "0,107,255",
  });
  const reducedMotionRef = useRef(false);
  const lowPowerRef = useRef(false);

  useEffect(() => {
    onViewChange?.(active, phase);
  }, [active, phase, onViewChange]);

  useEffect(() => {
    const read = () => {
      const rootCs = getComputedStyle(document.documentElement);
      const localCs = containerRef.current
        ? getComputedStyle(containerRef.current)
        : rootCs;
      colorsRef.current = {
        foreground: rgbString(
          parseColor(rootCs.getPropertyValue("--foreground")),
          colorsRef.current.foreground,
        ),
        muted: rgbString(
          parseColor(localCs.getPropertyValue("--nsui-panel-crumble-muted")) ??
            parseColor(rootCs.getPropertyValue("--ns-muted")),
          colorsRef.current.muted,
        ),
        border: rgbString(
          parseColor(rootCs.getPropertyValue("--border")),
          colorsRef.current.border,
        ),
        accent: rgbString(
          parseColor(localCs.getPropertyValue("--nsui-panel-crumble-accent")) ??
            parseColor(rootCs.getPropertyValue("--ns-accent")),
          colorsRef.current.accent,
        ),
      };
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    lowPowerRef.current = detectLowPower();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  const runPour = (
    oldRects: Map<string, RegionRect>,
    newRects: Map<string, RegionRect>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      phaseRef.current = "idle";
      setPhase("idle");
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      phaseRef.current = "idle";
      setPhase("idle");
      return;
    }
    const grains = buildGrains(
      oldRects,
      newRects,
      colorsRef.current,
      grainBudget,
    );
    if (grains.length === 0) {
      phaseRef.current = "idle";
      setPhase("idle");
      return;
    }

    const start = performance.now();
    let lastT = start;

    const frame = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (const g of grains) {
        const gElapsed = elapsed - g.delay;
        if (gElapsed < 0) {
          const spawnEdge = smoothstep(
            clamp01(Math.min(g.x, w - g.x, g.y, h - g.y) / EDGE_FADE_PX),
          );
          const spawnAlpha = g.baseAlpha * spawnEdge;
          if (spawnAlpha > 0.01) {
            ctx.fillStyle = `rgba(${g.rgb},${spawnAlpha.toFixed(3)})`;
            ctx.fillRect(g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
          }
          continue;
        }
        const localT = clamp01(gElapsed / g.localSpan);
        let alpha: number;
        if (g.matched) {
          const k = K_START + (K_END - K_START) * smoothstep(localT);
          const gravity = GRAVITY_MATCHED * (1 - smoothstep(localT));
          const ax = (g.tx - g.x) * k;
          const ay = (g.ty - g.y) * k + gravity;
          const vx = (g.x - g.ox) * DAMP_MATCHED;
          const vy = (g.y - g.oy) * DAMP_MATCHED;
          g.ox = g.x;
          g.oy = g.y;
          g.x += vx + ax * dt * dt;
          g.y += vy + ay * dt * dt;
          const fadeT = clamp01((localT - 0.6) / 0.4);
          alpha = g.baseAlpha * (1 - smoothstep(fadeT));
        } else {
          const ax = g.driftX;
          const ay = GRAVITY_FALL;
          const vx = (g.x - g.ox) * DAMP_FALL;
          const vy = (g.y - g.oy) * DAMP_FALL;
          g.ox = g.x;
          g.oy = g.y;
          g.x += vx + ax * dt * dt;
          g.y += vy + ay * dt * dt;
          const fadeT = clamp01((localT - 0.5) / 0.5);
          alpha = g.baseAlpha * (1 - smoothstep(fadeT));
        }
        const distToEdge = Math.min(g.x, w - g.x, g.y, h - g.y);
        alpha *= smoothstep(clamp01(distToEdge / EDGE_FADE_PX));
        if (alpha <= 0.01) continue;
        ctx.fillStyle = `rgba(${g.rgb},${alpha.toFixed(3)})`;
        ctx.fillRect(g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
      }

      if (elapsed < DURATION) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = 0;
        phaseRef.current = "idle";
        setPhase("idle");
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  useLayoutEffect(() => {
    const pending = pendingRef.current;
    if (!pending || pending.next !== active) return;
    pendingRef.current = null;

    const headingEl =
      active === "detail"
        ? headingDetailRef.current
        : headingOverviewRef.current;
    headingEl?.focus({ preventScroll: true });

    if (reducedMotionRef.current || lowPowerRef.current) {
      const panelEl = panelRef.current;
      if (panelEl) {
        panelEl.style.opacity = "0.6";
        panelEl.style.transition = `opacity ${REDUCED_FADE}ms cubic-bezier(0.16,1,0.3,1)`;
        requestAnimationFrame(() => {
          panelEl.style.opacity = "1";
        });
        window.setTimeout(() => {
          panelEl.style.transition = "";
        }, REDUCED_FADE + 40);
      }
      phaseRef.current = "idle";
      setPhase("idle");
      return;
    }

    const container = containerRef.current;
    if (!container) {
      phaseRef.current = "idle";
      setPhase("idle");
      return;
    }
    const newRects = captureRects(container);
    runPour(pending.oldRects, newRects);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const trigger = (next: ViewId) => {
    if (phaseRef.current === "pouring") return;
    if (liveRef.current)
      liveRef.current.textContent = `Now showing: ${LABELS[next]}`;
    const container = containerRef.current;
    if (!container) {
      setActive(next);
      return;
    }
    const oldRects = captureRects(container);
    pendingRef.current = { oldRects, next };
    phaseRef.current = "pouring";
    setPhase("pouring");
    setActive(next);
  };

  if (toggleRef) {
    toggleRef.current = () =>
      trigger(active === "overview" ? "detail" : "overview");
  }

  const refresh = () => setLastUpdated(new Date().toLocaleTimeString());

  const triggerClass =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-(--nsui-panel-crumble-accent) px-3 py-1.5 text-xs font-medium text-(--nsui-panel-crumble-accent) transition-colors hover:text-(--nsui-panel-crumble-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-panel-crumble-accent) disabled:opacity-60 disabled:pointer-events-none";

  return (
    <div
      ref={containerRef}
      className={`nsui-panel-crumble-root relative overflow-hidden rounded-lg border border-border bg-background ${className}`}
    >
      <p ref={liveRef} aria-live="polite" className="sr-only" />

      {active === "overview" ? (
        <div
          ref={panelRef}
          data-scree-view="overview"
          className="flex h-full flex-col gap-6 p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              ref={headingOverviewRef}
              tabIndex={-1}
              data-scree-id="heading"
              data-scree-tone="foreground"
              className="text-sm font-medium text-foreground outline-none"
            >
              Overview
            </h2>
            <div
              data-scree-id="meta"
              data-scree-tone="muted"
              className="flex items-center gap-2"
            >
              <span className="font-mono text-[11px] text-(--nsui-panel-crumble-muted)">
                Updated {lastUpdated}
              </span>
              <button
                type="button"
                onClick={refresh}
                aria-label="Refresh data"
                className="cursor-pointer rounded-sm border border-border p-1 text-(--nsui-panel-crumble-muted) transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-panel-crumble-accent)"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="12"
                  height="12"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-3 gap-3">
            <div
              data-scree-id="focus-metric"
              data-scree-tone="foreground"
              className="flex flex-col justify-between rounded-md border border-border p-4"
            >
              <span className="font-mono text-[11px] text-(--nsui-panel-crumble-muted)">
                Sessions
              </span>
              <span className="text-2xl font-medium tabular-nums text-foreground">
                12,482
              </span>
            </div>
            <div
              data-scree-id="metric-b"
              data-scree-tone="foreground"
              className="flex flex-col justify-between rounded-md border border-border p-4"
            >
              <span className="font-mono text-[11px] text-(--nsui-panel-crumble-muted)">
                Revenue
              </span>
              <span className="text-2xl font-medium tabular-nums text-foreground">
                $8.2k
              </span>
            </div>
            <div
              data-scree-id="metric-c"
              data-scree-tone="foreground"
              className="flex flex-col justify-between rounded-md border border-border p-4"
            >
              <span className="font-mono text-[11px] text-(--nsui-panel-crumble-muted)">
                Users
              </span>
              <span className="text-2xl font-medium tabular-nums text-foreground">
                3,014
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              data-scree-id="action"
              data-scree-tone="accent"
              data-scree-toggle="to-detail"
              disabled={phase === "pouring"}
              onClick={() => trigger("detail")}
              className={triggerClass}
            >
              View details
              <svg
                viewBox="0 0 16 16"
                width="11"
                height="11"
                fill="none"
                aria-hidden
              >
                <path
                  d="M6 3.5 10.5 8 6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={panelRef}
          data-scree-view="detail"
          className="flex h-full flex-col gap-6 p-6"
        >
          <button
            type="button"
            data-scree-id="action"
            data-scree-tone="accent"
            data-scree-toggle="to-overview"
            disabled={phase === "pouring"}
            onClick={() => trigger("overview")}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm px-1 py-1 text-xs font-medium text-(--nsui-panel-crumble-accent) transition-colors hover:text-(--nsui-panel-crumble-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-panel-crumble-accent) disabled:opacity-60 disabled:pointer-events-none"
          >
            <svg
              viewBox="0 0 16 16"
              width="11"
              height="11"
              fill="none"
              aria-hidden
            >
              <path
                d="M10 3.5 5.5 8l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to overview
          </button>

          <h2
            ref={headingDetailRef}
            tabIndex={-1}
            data-scree-id="heading"
            data-scree-tone="foreground"
            className="text-sm font-medium text-foreground outline-none"
          >
            Sessions detail
          </h2>

          <div className="flex flex-1 flex-col justify-center gap-3">
            <span
              data-scree-id="focus-metric"
              data-scree-tone="foreground"
              className="text-5xl font-medium tabular-nums text-foreground"
            >
              12,482
            </span>
            <p
              data-scree-id="description"
              data-scree-tone="muted"
              className="max-w-sm text-xs leading-relaxed text-(--nsui-panel-crumble-muted)"
            >
              Sessions across all surfaces, last 24 hours. Up 6.4% from the
              previous day, driven mostly by returning users on mobile.
            </p>
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
