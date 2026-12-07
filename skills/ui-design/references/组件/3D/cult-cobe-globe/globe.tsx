import * as React from "react";
import createGlobe from "cobe";
import { motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import "./cult-cobe-globe.css";

export type ShowcaseConfig = {
  theta: number;
  dark: number;
  mapBrightness: number;
  markerColor: [number, number, number];
  baseColor: [number, number, number];
  arcColor: [number, number, number];
  markerSize: number;
  markerElevation: number;
};

export const showcaseDefaultMarkers = [
  { id: "ccg-default-sf", location: [37.7595, -122.4367] as [number, number], label: "San Francisco" },
  { id: "ccg-default-nyc", location: [40.7128, -74.006] as [number, number], label: "New York" },
  { id: "ccg-default-tokyo", location: [35.6762, 139.6503] as [number, number], label: "Tokyo" },
  { id: "ccg-default-london", location: [51.5074, -0.1278] as [number, number], label: "London" },
  { id: "ccg-default-sydney", location: [-33.8688, 151.2093] as [number, number], label: "Sydney" },
  { id: "ccg-default-capetown", location: [-33.9249, 18.4241] as [number, number], label: "Cape Town" },
  { id: "ccg-default-dubai", location: [25.2048, 55.2708] as [number, number], label: "Dubai" },
  { id: "ccg-default-saopaulo", location: [-23.5505, -46.6333] as [number, number], label: "São Paulo" },
];

export const showcaseDefaultArcs = [
  {
    id: "ccg-default-sf-tokyo",
    from: [37.7595, -122.4367] as [number, number],
    to: [35.6762, 139.6503] as [number, number],
    label: "SF → Tokyo",
  },
  {
    id: "ccg-default-nyc-london",
    from: [40.7128, -74.006] as [number, number],
    to: [51.5074, -0.1278] as [number, number],
    label: "NYC → London",
  },
];

export const cdnMarkers = [
  { id: "ccg-cdn-iad", location: [38.95, -77.45] as [number, number], label: "iad1" },
  { id: "ccg-cdn-sfo", location: [37.62, -122.38] as [number, number], label: "sfo1" },
  { id: "ccg-cdn-cdg", location: [49.01, 2.55] as [number, number], label: "cdg1" },
  { id: "ccg-cdn-hnd", location: [35.55, 139.78] as [number, number], label: "hnd1" },
  { id: "ccg-cdn-syd", location: [-33.95, 151.18] as [number, number], label: "syd1" },
  { id: "ccg-cdn-gru", location: [-23.43, -46.47] as [number, number], label: "gru1" },
  { id: "ccg-cdn-sin", location: [1.36, 103.99] as [number, number], label: "sin1" },
];

export const cdnArcs = [
  { id: "ccg-cdn-arc-1", from: [38.95, -77.45] as [number, number], to: [49.01, 2.55] as [number, number], label: "2.4 TB/s" },
  { id: "ccg-cdn-arc-2", from: [37.62, -122.38] as [number, number], to: [35.55, 139.78] as [number, number], label: "1.8 TB/s" },
  { id: "ccg-cdn-arc-3", from: [49.01, 2.55] as [number, number], to: [1.36, 103.99] as [number, number], label: "1.2 TB/s" },
];

export const analyticsMarkers = [
  { id: "ccg-vis-1", location: [40.71, -74.01] as [number, number], label: "NYC · 847 ↑12%" },
  { id: "ccg-vis-2", location: [51.51, -0.13] as [number, number], label: "LDN · 623 ↓3%" },
  { id: "ccg-vis-3", location: [35.68, 139.65] as [number, number], label: "TYO · 412 ↑8%" },
  { id: "ccg-vis-4", location: [-33.87, 151.21] as [number, number], label: "SYD · 201 ↑15%" },
];

export const showcaseConfigs: Record<"default" | "cdn" | "analytics" | "pulse", ShowcaseConfig> = {
  default: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.3, 0.45, 0.85],
    baseColor: [1, 1, 1],
    arcColor: [0.3, 0.45, 0.85],
    markerSize: 0.025,
    markerElevation: 0.01,
  },
  cdn: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.08, 0.08, 0.1],
    baseColor: [1, 1, 1],
    arcColor: [0.1, 0.1, 0.14],
    markerSize: 0.016,
    markerElevation: 0.02,
  },
  analytics: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.16, 0.72, 0.45],
    baseColor: [1, 1, 1],
    arcColor: [0.2, 0.78, 0.5],
    markerSize: 0.035,
    markerElevation: 0,
  },
  pulse: {
    theta: 0.2,
    dark: 1,
    mapBrightness: 10,
    markerColor: [0.2, 0.8, 0.9],
    baseColor: [0.42, 0.44, 0.5],
    arcColor: [0.3, 0.85, 0.95],
    markerSize: 0.025,
    markerElevation: 0,
  },
};

export type CultPresetKey = keyof typeof showcaseConfigs;

const CSS_RGB_RE = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i;

function probeCssColorToRgb01(color: string, scopeEl?: HTMLElement | null): [number, number, number] {
  if (typeof document === "undefined") return [0.5, 0.5, 0.5];
  const el = document.createElement("div");
  el.style.color = color;
  el.style.position = "absolute";
  el.style.opacity = "0";
  el.style.pointerEvents = "none";
  (scopeEl ?? document.body).appendChild(el);
  const rgb = getComputedStyle(el).color;
  el.remove();
  const m = rgb.match(CSS_RGB_RE);
  if (!m) return [0.5, 0.5, 0.5];
  return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function saturateRgb(rgb: [number, number, number], amount: number): [number, number, number] {
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return [
    clamp01(lum + (rgb[0] - lum) * amount),
    clamp01(lum + (rgb[1] - lum) * amount),
    clamp01(lum + (rgb[2] - lum) * amount),
  ];
}

export function useResolvedIsDark(override?: "light" | "dark"): boolean {
  const [docDark, setDocDark] = React.useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  React.useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDocDark(root.classList.contains("dark"));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  if (override) return override === "dark";
  return docDark;
}

type CobeGlobeHandle = {
  update: (state: Record<string, unknown>) => void;
  destroy: () => void;
};

function anchorLabelStyle(id: string, kind: "marker" | "arc"): React.CSSProperties {
  const visible = kind === "marker" ? `--cobe-visible-${id}` : `--cobe-visible-arc-${id}`;
  const anchor = kind === "marker" ? `--cobe-${id}` : `--cobe-arc-${id}`;
  return {
    position: "absolute",
    bottom: "anchor(top)",
    filter: `blur(calc((1 - var(${visible}, 0)) * 8px))`,
    left: "anchor(center)",
    opacity: `var(${visible}, 0)`,
    positionAnchor: anchor,
    transform: "translateX(-50%)",
    transition: "opacity 0.3s ease, filter 0.3s ease",
  } as React.CSSProperties;
}

const textGroupVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const textWordVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", duration: 0.65, bounce: 0.14 } },
};

const textBlockVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", duration: 0.65, bounce: 0.1, delay: 0.18 } },
};

const eyebrowVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", duration: 0.5, bounce: 0.1 } },
};

function AnimatedTextLine({ content, splitWords = false }: { content: React.ReactNode; splitWords?: boolean }) {
  const reduceMotion = useReducedMotion();
  if (!splitWords || typeof content !== "string") {
    return (
      <motion.span className="inline-block" variants={reduceMotion ? undefined : textWordVariants}>
        {content}
      </motion.span>
    );
  }
  const words = content.split(" ");
  return (
    <motion.span className="text-balance" variants={reduceMotion ? undefined : textGroupVariants}>
      {words.map((word, index) => (
        <motion.span
          className="mr-[0.25em] inline-block last:mr-0"
          key={`${word}-${index}`}
          variants={reduceMotion ? undefined : textWordVariants}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

function CobeScanlineTitle({ className, title, isDark }: { className?: string; title: string; isDark: boolean }) {
  return (
    <div className={cn("pointer-events-none flex items-center justify-center", className)}>
      <div className="relative inline-block">
        <h2
          className="relative z-0 text-center font-mono text-[clamp(2rem,6vw,3.1rem)] font-extrabold tracking-[-0.07em]"
          style={{
            color: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)",
            filter: isDark
              ? "drop-shadow(0 0 28px rgba(45, 212, 191, 0.35))"
              : "drop-shadow(0 0 28px rgba(37, 99, 235, 0.28))",
          }}
        >
          {title}
        </h2>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-[0.38] mix-blend-soft-light dark:opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.5) 3px, rgba(255,255,255,0.5) 4px)",
          }}
        />
      </div>
    </div>
  );
}

export interface DefaultShowcaseGlobeProps {
  className?: string;
  globeSize?: number;
  title?: string;
  orbitPhrase?: string;
  hideCenterTitle?: boolean;
  preset?: CultPresetKey;
  themeOverride?: "light" | "dark";
}

export function DefaultShowcaseGlobe({
  className,
  globeSize = 360,
  title = "CULT PRO",
  orbitPhrase = "Ship-ready sections · ",
  hideCenterTitle = false,
  preset = "default",
  themeOverride,
}: DefaultShowcaseGlobeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(rootRef, { once: false, margin: "120px" });
  const shouldReduceMotion = useReducedMotion();
  const resolvedDark = useResolvedIsDark(themeOverride);
  const isDark = resolvedDark || preset === "pulse";

  const phiAutoRef = React.useRef(0);
  const pointerInteracting = React.useRef<{ x: number; y: number } | null>(null);
  const lastPointer = React.useRef<{ x: number; y: number; t: number } | null>(null);
  const dragOffset = React.useRef({ phi: 0, theta: 0 });
  const velocity = React.useRef({ phi: 0, theta: 0 });
  const phiOffsetRef = React.useRef(0);
  const thetaOffsetRef = React.useRef(0);
  const isPausedRef = React.useRef(false);
  const speedRef = React.useRef(1);
  const bufferSize = globeSize * 2;
  const reactId = React.useId();
  const orbitPathId = `ccg-orbit-${reactId.replace(/:/g, "")}`;

  const presetConfig = showcaseConfigs[preset];

  const activeMarkersData = React.useMemo(() => {
    if (preset === "cdn") return cdnMarkers;
    if (preset === "analytics") return analyticsMarkers;
    return showcaseDefaultMarkers;
  }, [preset]);

  const activeArcsData = React.useMemo(() => {
    if (preset === "cdn") return cdnArcs;
    if (preset === "default") return showcaseDefaultArcs;
    return [];
  }, [preset]);

  const cobeMarkers = React.useMemo(
    () => activeMarkersData.map((m) => ({ location: m.location, size: presetConfig.markerSize, id: m.id })),
    [activeMarkersData, presetConfig.markerSize],
  );
  const cobeArcs = React.useMemo(
    () => activeArcsData.map((a) => ({ from: a.from, to: a.to, id: a.id })),
    [activeArcsData],
  );

  const handlePointerDown = React.useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerInteracting.current = { x: e.clientX, y: e.clientY };
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
    isPausedRef.current = true;
  }, []);

  const handlePointerMove = React.useCallback((e: PointerEvent) => {
    if (pointerInteracting.current === null) return;
    const deltaX = e.clientX - pointerInteracting.current.x;
    const deltaY = e.clientY - pointerInteracting.current.y;
    dragOffset.current = { phi: deltaX / 300, theta: deltaY / 1000 };

    const now = Date.now();
    if (lastPointer.current) {
      const dt = Math.max(now - lastPointer.current.t, 1);
      const maxVelocity = 0.15;
      velocity.current = {
        phi: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientX - lastPointer.current.x) / dt) * 0.3)),
        theta: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientY - lastPointer.current.y) / dt) * 0.08)),
      };
    }
    lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
  }, []);

  const handlePointerUp = React.useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi;
      thetaOffsetRef.current += dragOffset.current.theta;
      dragOffset.current = { phi: 0, theta: 0 };
      lastPointer.current = null;
    }
    pointerInteracting.current = null;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
    isPausedRef.current = false;
  }, []);

  React.useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  React.useEffect(() => {
    if (!(canvasRef.current && isInView)) return;

    const canvas = canvasRef.current;
    const logicalSize = bufferSize;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let baseColor: [number, number, number];
    let markerColor: [number, number, number];
    let arcColor: [number, number, number];
    let glowColor: [number, number, number];
    let dark: number;
    let mapBrightness: number;
    let opacity: number;

    if (preset === "pulse") {
      baseColor = presetConfig.baseColor;
      markerColor = presetConfig.markerColor;
      arcColor = presetConfig.arcColor;
      glowColor = [0.12, 0.22, 0.3];
      dark = 1;
      mapBrightness = 9;
      opacity = 0.9;
    } else if (isDark) {
      baseColor = [0.16, 0.18, 0.24];
      markerColor = saturateRgb(probeCssColorToRgb01("var(--ccg-chart-3)", rootRef.current), 1.25);
      arcColor = saturateRgb(probeCssColorToRgb01("var(--ccg-chart-4)", rootRef.current), 1.18);
      glowColor = [0.14, 0.16, 0.22];
      dark = 1;
      mapBrightness = 6.8;
      opacity = 0.88;
    } else {
      baseColor = presetConfig.baseColor;
      markerColor = presetConfig.markerColor;
      arcColor = presetConfig.arcColor;
      glowColor = [0.94, 0.93, 0.91];
      dark = presetConfig.dark;
      mapBrightness = presetConfig.mapBrightness;
      opacity = 0.72;
    }

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: logicalSize,
      height: logicalSize,
      phi: phiAutoRef.current + phiOffsetRef.current,
      theta: presetConfig.theta + thetaOffsetRef.current,
      dark,
      diffuse: 1.5,
      mapSamples: 16_000,
      mapBrightness,
      baseColor,
      markerColor,
      glowColor,
      scale: 1,
      offset: [0, 0],
      opacity,
      markers: cobeMarkers,
      arcs: cobeArcs,
      arcColor,
      arcWidth: 0.5,
      arcHeight: 0.25,
      markerElevation: presetConfig.markerElevation,
    } as never) as unknown as CobeGlobeHandle;

    let raf = 0;
    const tick = () => {
      if (!isPausedRef.current) {
        if (!shouldReduceMotion) {
          phiAutoRef.current += 0.003 * speedRef.current;
        }
        if (Math.abs(velocity.current.phi) > 0.0001 || Math.abs(velocity.current.theta) > 0.0001) {
          phiOffsetRef.current += velocity.current.phi;
          thetaOffsetRef.current += velocity.current.theta;
          velocity.current.phi *= 0.95;
          velocity.current.theta *= 0.95;
        }
        const thetaMin = -0.4;
        const thetaMax = 0.4;
        if (thetaOffsetRef.current < thetaMin) {
          thetaOffsetRef.current += (thetaMin - thetaOffsetRef.current) * 0.1;
        } else if (thetaOffsetRef.current > thetaMax) {
          thetaOffsetRef.current += (thetaMax - thetaOffsetRef.current) * 0.1;
        }
      }
      globe.update({
        phi: phiAutoRef.current + phiOffsetRef.current + dragOffset.current.phi,
        theta: presetConfig.theta + thetaOffsetRef.current + dragOffset.current.theta,
        width: logicalSize,
        height: logicalSize,
        markers: cobeMarkers,
        arcs: cobeArcs,
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      globe.destroy();
    };
  }, [isInView, cobeMarkers, cobeArcs, bufferSize, shouldReduceMotion, isDark, preset, presetConfig]);

  const orbitText = React.useMemo(() => orbitPhrase.repeat(6), [orbitPhrase]);

  return (
    <div
      className={cn("ccg-root relative mx-auto w-full", isDark && "ccg-force-dark", className)}
      data-slot="default-showcase-globe"
      ref={rootRef}
    >
      <motion.div
        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0.85, scale: 0.98 }}
        className="relative mx-auto aspect-square w-full"
        initial={{ opacity: 0, scale: 0.96 }}
        style={{ maxWidth: globeSize, height: globeSize, width: "100%" }}
        transition={{ duration: 0.7, ease: [0.25, 0.4, 0.25, 1] }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
        >
          <svg
            className={cn("h-full max-h-[260px] w-full max-w-[260px]", !shouldReduceMotion && "ccg-orbit-spin")}
            style={{ color: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)" }}
            viewBox="0 0 300 300"
          >
            <defs>
              <path
                d="M 150,150 m -130,0 a 130,130 0 1,0 260,0 a 130,130 0 1,0 -260,0"
                id={orbitPathId}
              />
            </defs>
            <text
              className="fill-current font-mono font-medium uppercase tracking-[0.22em]"
              style={{ fontSize: 8.5 }}
            >
              <textPath href={`#${orbitPathId}`} startOffset="0%">
                {orbitText}
              </textPath>
            </text>
          </svg>
        </div>

        <canvas
          className="relative z-1 block size-full max-h-full max-w-full cursor-grab touch-none"
          height={bufferSize}
          onPointerDown={handlePointerDown}
          onPointerEnter={() => {
            speedRef.current = 0.8;
          }}
          onPointerLeave={() => {
            speedRef.current = 1;
          }}
          ref={canvasRef}
          style={{ contain: "layout paint size" }}
          width={bufferSize}
        />

        {hideCenterTitle ? null : <CobeScanlineTitle className="absolute inset-0 z-2" title={title} isDark={isDark} />}

        {activeMarkersData.map((m) => (
          <div
            className="pointer-events-none z-3 whitespace-nowrap rounded-sm px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide shadow-sm"
            key={m.id}
            style={{
              ...anchorLabelStyle(m.id, "marker"),
              backgroundColor: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)",
              color: isDark ? "#09090b" : "#ffffff",
              border: `1px solid ${isDark ? "rgba(45,212,191,0.7)" : "rgba(99,102,241,0.7)"}`,
            }}
          >
            {m.label}
          </div>
        ))}
        {activeArcsData.map((a) => (
          <div
            className="pointer-events-none z-3 whitespace-nowrap rounded-sm px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-wide shadow-sm"
            key={a.id}
            style={{
              ...anchorLabelStyle(a.id, "arc"),
              backgroundColor: isDark ? "#18181b" : "#ffffff",
              color: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)",
              border: `1.5px solid ${isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)"}`,
            }}
          >
            {a.label}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export interface MarketingHeroGlobeProps {
  className?: string;
  title?: string;
  headingSubtitle?: string;
  subtitle?: React.ReactNode;
  orbitPhrase?: string;
  globeSize?: number;
  themeOverride?: "light" | "dark";
}

export function MarketingHeroGlobe({
  className,
  title = "Cult Pro",
  headingSubtitle = "Sections you can ship today.",
  subtitle = "Theme-aware COBE v2 globe with CSS Anchor overlays, drag momentum, and animated arcs.",
  orbitPhrase,
  globeSize = 260,
  themeOverride,
}: MarketingHeroGlobeProps) {
  const reduceMotion = useReducedMotion();
  const isDark = useResolvedIsDark(themeOverride);

  return (
    <section
      className={cn(
        "ccg-root relative overflow-hidden rounded-xl border p-6 transition-colors",
        isDark
          ? "ccg-force-dark border-neutral-800 bg-neutral-950 text-neutral-50"
          : "border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-50",
        className,
      )}
      data-slot="marketing-hero-globe"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          background: `radial-gradient(ellipse 55% 50% at 85% 35%, ${
            isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)"
          } 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 grid items-center gap-6 sm:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col justify-center gap-3 text-left">
          <motion.p
            animate="visible"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.14em]"
            initial={reduceMotion ? "visible" : "hidden"}
            style={{ color: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-4)" }}
            variants={reduceMotion ? undefined : eyebrowVariants}
          >
            From the registry · globe hero
          </motion.p>

          <motion.div
            animate="visible"
            initial={reduceMotion ? "visible" : "hidden"}
            variants={reduceMotion ? undefined : textGroupVariants}
          >
            <h2 className="flex flex-col gap-1 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              <span className="leading-[1.1]" style={{ color: isDark ? "var(--ccg-chart-2)" : "var(--ccg-chart-3)" }}>
                <AnimatedTextLine content={title} splitWords />
              </span>
              <span className="leading-[1.15]">
                <AnimatedTextLine content={headingSubtitle} splitWords />
              </span>
            </h2>
          </motion.div>

          {subtitle ? (
            <motion.p
              animate="visible"
              className={cn("text-xs leading-relaxed sm:text-sm", isDark ? "text-neutral-400" : "text-neutral-600")}
              initial={reduceMotion ? "visible" : "hidden"}
              variants={reduceMotion ? undefined : textBlockVariants}
            >
              {subtitle}
            </motion.p>
          ) : null}
        </div>

        <div className="flex items-center justify-center">
          <DefaultShowcaseGlobe
            globeSize={globeSize}
            hideCenterTitle
            orbitPhrase={orbitPhrase}
            themeOverride={themeOverride}
            title={title}
          />
        </div>
      </div>
    </section>
  );
}
