// 来源：https://cobe.vercel.app/ (shuding/cobe v2.0.1) | 许可证：MIT
// 移植改动：提取官网 Showcases 与 Playground 交互核心为无 props Demo；给所有 marker/arc id 加 cgv2- 前缀避免与同页其他 cobe 实例 CSS Anchor 冲突；补充点击城市坐标平滑飞跃定位与亮暗主题切换。

import createGlobe from "cobe";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useSpring } from "react-spring";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./cobe-globe-v2.css";

type ShowcaseKey = "default" | "cdn" | "interactive" | "live" | "pulse" | "flights";
type ThemePreset = "auto" | "light" | "dark" | "neon";

interface ShowcaseConfig {
  theta: number;
  dark: number;
  mapBrightness: number;
  markerColor: [number, number, number];
  baseColor: [number, number, number];
  arcColor: [number, number, number];
  glowColor: [number, number, number];
  markerSize: number;
  markerElevation: number;
}

const SHOWCASE_TABS: readonly { key: ShowcaseKey; label: string }[] = [
  { key: "default", label: "经典飞弧" },
  { key: "cdn", label: "▲ CDN" },
  { key: "interactive", label: "交互标签" },
  { key: "live", label: "Live 徽章" },
  { key: "pulse", label: "暗夜脉冲" },
  { key: "flights", label: "全球航线" },
];

const FOCUS_CITIES: { label: string; coords: [number, number] }[] = [
  { label: "旧金山", coords: [37.7595, -122.4367] },
  { label: "纽约", coords: [40.7128, -74.006] },
  { label: "伦敦", coords: [51.5074, -0.1278] },
  { label: "东京", coords: [35.6762, 139.6503] },
  { label: "悉尼", coords: [-33.8688, 151.2093] },
];

const defaultMarkers = [
  { id: "cgv2-sf", location: [37.7595, -122.4367] as [number, number], label: "San Francisco" },
  { id: "cgv2-nyc", location: [40.7128, -74.006] as [number, number], label: "New York" },
  { id: "cgv2-tokyo", location: [35.6762, 139.6503] as [number, number], label: "Tokyo" },
  { id: "cgv2-london", location: [51.5074, -0.1278] as [number, number], label: "London" },
  { id: "cgv2-sydney", location: [-33.8688, 151.2093] as [number, number], label: "Sydney" },
  { id: "cgv2-dubai", location: [25.2048, 55.2708] as [number, number], label: "Dubai" },
  { id: "cgv2-saopaulo", location: [-23.5505, -46.6333] as [number, number], label: "São Paulo" },
];

const defaultArcs = [
  {
    id: "cgv2-sf-tokyo",
    from: [37.7595, -122.4367] as [number, number],
    to: [35.6762, 139.6503] as [number, number],
    label: "SF → Tokyo",
  },
  {
    id: "cgv2-nyc-london",
    from: [40.7128, -74.006] as [number, number],
    to: [51.5074, -0.1278] as [number, number],
    label: "NYC → London",
  },
];

const cdnMarkers = [
  { id: "cgv2-cdn-iad", location: [38.95, -77.45] as [number, number], region: "iad1" },
  { id: "cgv2-cdn-sfo", location: [37.62, -122.38] as [number, number], region: "sfo1" },
  { id: "cgv2-cdn-cdg", location: [49.01, 2.55] as [number, number], region: "cdg1" },
  { id: "cgv2-cdn-hnd", location: [35.55, 139.78] as [number, number], region: "hnd1" },
  { id: "cgv2-cdn-syd", location: [-33.95, 151.18] as [number, number], region: "syd1" },
  { id: "cgv2-cdn-gru", location: [-23.43, -46.47] as [number, number], region: "gru1" },
  { id: "cgv2-cdn-sin", location: [1.36, 103.99] as [number, number], region: "sin1" },
];

const cdnArcs = [
  { id: "cgv2-cdn-arc-1", from: [38.95, -77.45] as [number, number], to: [49.01, 2.55] as [number, number], init: 420 },
  { id: "cgv2-cdn-arc-2", from: [37.62, -122.38] as [number, number], to: [35.55, 139.78] as [number, number], init: 380 },
  { id: "cgv2-cdn-arc-3", from: [49.01, 2.55] as [number, number], to: [1.36, 103.99] as [number, number], init: 290 },
  { id: "cgv2-cdn-arc-4", from: [38.95, -77.45] as [number, number], to: [-23.43, -46.47] as [number, number], init: 185 },
];

const interactiveMarkers = [
  { id: "cgv2-hq", location: [37.78, -122.44] as [number, number], name: "HQ", users: 1420 },
  { id: "cgv2-eu", location: [52.52, 13.41] as [number, number], name: "EU", users: 892 },
  { id: "cgv2-asia", location: [35.68, 139.65] as [number, number], name: "Asia", users: 2103 },
  { id: "cgv2-latam", location: [-23.55, -46.63] as [number, number], name: "LATAM", users: 567 },
  { id: "cgv2-mena", location: [25.2, 55.27] as [number, number], name: "MENA", users: 734 },
  { id: "cgv2-apac", location: [-33.87, 151.21] as [number, number], name: "APAC", users: 445 },
];

const liveMarkers = [
  { id: "cgv2-live-sf", location: [37.78, -122.44] as [number, number] },
  { id: "cgv2-live-london", location: [51.51, -0.13] as [number, number] },
  { id: "cgv2-live-tokyo", location: [35.68, 139.65] as [number, number] },
  { id: "cgv2-live-sydney", location: [-33.87, 151.21] as [number, number] },
  { id: "cgv2-live-nyc", location: [40.71, -74.01] as [number, number] },
];

const pulseMarkers = [
  { id: "cgv2-pulse-1", location: [51.51, -0.13] as [number, number], delay: 0 },
  { id: "cgv2-pulse-2", location: [40.71, -74.01] as [number, number], delay: 0.45 },
  { id: "cgv2-pulse-3", location: [35.68, 139.65] as [number, number], delay: 0.9 },
  { id: "cgv2-pulse-4", location: [-33.87, 151.21] as [number, number], delay: 1.35 },
];

const flightMarkers = [
  { id: "cgv2-apt-jfk", location: [40.64, -73.78] as [number, number] },
  { id: "cgv2-apt-lhr", location: [51.47, -0.46] as [number, number] },
  { id: "cgv2-apt-dxb", location: [25.25, 55.36] as [number, number] },
  { id: "cgv2-apt-nrt", location: [35.55, 139.78] as [number, number] },
  { id: "cgv2-apt-sfo", location: [37.62, -122.38] as [number, number] },
  { id: "cgv2-apt-sin", location: [1.36, 103.99] as [number, number] },
  { id: "cgv2-apt-syd", location: [-33.95, 151.18] as [number, number] },
];

const flightArcs = [
  { id: "cgv2-flight-1", from: [40.64, -73.78] as [number, number], to: [51.47, -0.46] as [number, number] },
  { id: "cgv2-flight-2", from: [51.47, -0.46] as [number, number], to: [25.25, 55.36] as [number, number] },
  { id: "cgv2-flight-3", from: [35.55, 139.78] as [number, number], to: [37.62, -122.38] as [number, number] },
  { id: "cgv2-flight-4", from: [1.36, 103.99] as [number, number], to: [-33.95, 151.18] as [number, number] },
];

const SHOWCASE_CONFIGS: Record<ShowcaseKey, ShowcaseConfig> = {
  default: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.25, 0.45, 0.9],
    baseColor: [1, 1, 1],
    arcColor: [0.3, 0.5, 0.95],
    glowColor: [0.94, 0.94, 0.96],
    markerSize: 0.028,
    markerElevation: 0.01,
  },
  cdn: {
    theta: 0.22,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.05, 0.05, 0.08],
    baseColor: [1, 1, 1],
    arcColor: [0.08, 0.08, 0.1],
    glowColor: [0.94, 0.94, 0.96],
    markerSize: 0.018,
    markerElevation: 0.02,
  },
  interactive: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.1, 0.25, 0.65],
    baseColor: [1, 1, 1],
    arcColor: [0.2, 0.35, 0.75],
    glowColor: [0.94, 0.94, 0.96],
    markerSize: 0.028,
    markerElevation: 0,
  },
  live: {
    theta: 0.2,
    dark: 0,
    mapBrightness: 10,
    markerColor: [0.9, 0.2, 0.2],
    baseColor: [0.97, 0.97, 0.98],
    arcColor: [0.9, 0.3, 0.3],
    glowColor: [0.95, 0.94, 0.94],
    markerSize: 0.024,
    markerElevation: 0.01,
  },
  pulse: {
    theta: 0.2,
    dark: 1,
    mapBrightness: 9,
    markerColor: [0.2, 0.85, 0.95],
    baseColor: [0.32, 0.36, 0.44],
    arcColor: [0.3, 0.85, 0.95],
    glowColor: [0.12, 0.18, 0.28],
    markerSize: 0.025,
    markerElevation: 0,
  },
  flights: {
    theta: 0.22,
    dark: 0.05,
    mapBrightness: 8,
    markerColor: [0.25, 0.55, 0.95],
    baseColor: [0.98, 0.98, 1],
    arcColor: [0.3, 0.6, 1],
    glowColor: [0.92, 0.94, 0.98],
    markerSize: 0.022,
    markerElevation: 0,
  },
};

function locationToAngles(lat: number, lon: number): [number, number] {
  return [Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180];
}

function useDocumentDark(): boolean {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

export default function CobeGlobeV2Demo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeShowcase, setActiveShowcase] = useState<ShowcaseKey>("default");
  const [themePreset, setThemePreset] = useState<ThemePreset>("auto");
  const [expanded, setExpanded] = useState<string | null>("cgv2-hq");
  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [liveViewers, setLiveViewers] = useState(2847);
  const [cdnTraffic, setCdnTraffic] = useState(() => cdnArcs.map((a) => ({ id: a.id, value: a.init })));

  const docDark = useDocumentDark();
  const isDarkSurface =
    activeShowcase === "pulse" || themePreset === "dark" || themePreset === "neon" || (themePreset === "auto" && docDark);

  const showcaseRef = useRef<ShowcaseKey>(activeShowcase);
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null);
  const lastPointer = useRef<{ x: number; y: number; t: number } | null>(null);
  const dragOffset = useRef({ phi: 0, theta: 0 });
  const velocity = useRef({ phi: 0, theta: 0 });
  const phiOffsetRef = useRef(0);
  const thetaOffsetRef = useRef(0);
  const focusTargetRef = useRef<{ phi: number; theta: number } | null>(null);
  const currentPhiRef = useRef(0);
  const isPausedRef = useRef(false);
  const speedRef = useRef(1);

  const resolveConfig = useCallback(
    (key: ShowcaseKey, preset: ThemePreset, pageDark: boolean): ShowcaseConfig => {
      const base = SHOWCASE_CONFIGS[key];
      if (key === "pulse") return base;
      if (preset === "neon") {
        return {
          ...base,
          dark: 1,
          mapBrightness: 11,
          baseColor: [0.06, 0.1, 0.24],
          markerColor: [0, 1, 0.8],
          arcColor: [0.1, 0.85, 1],
          glowColor: [0.05, 0.35, 0.65],
        };
      }
      if (preset === "dark" || (preset === "auto" && pageDark)) {
        return {
          ...base,
          dark: 1,
          mapBrightness: 7.5,
          baseColor: [0.22, 0.24, 0.3],
          markerColor: key === "live" ? [0.95, 0.35, 0.35] : [0.45, 0.72, 1],
          arcColor: key === "live" ? [0.95, 0.4, 0.4] : [0.5, 0.78, 1],
          glowColor: [0.12, 0.15, 0.22],
        };
      }
      return base;
    },
    [],
  );

  const initialCfg = resolveConfig(activeShowcase, themePreset, docDark);

  const [spring, api] = useSpring(() => ({
    theta: initialCfg.theta,
    dark: initialCfg.dark,
    mapBrightness: initialCfg.mapBrightness,
    mr: initialCfg.markerColor[0],
    mg: initialCfg.markerColor[1],
    mb: initialCfg.markerColor[2],
    br: initialCfg.baseColor[0],
    bg: initialCfg.baseColor[1],
    bb: initialCfg.baseColor[2],
    ar: initialCfg.arcColor[0],
    ag: initialCfg.arcColor[1],
    ab: initialCfg.arcColor[2],
    gr: initialCfg.glowColor[0],
    gg: initialCfg.glowColor[1],
    gb: initialCfg.glowColor[2],
    markerSize: initialCfg.markerSize,
    markerElevation: initialCfg.markerElevation,
    config: { mass: 1, tension: 120, friction: 20 },
  }));

  const springRef = useRef(spring);
  useEffect(() => {
    springRef.current = spring;
  }, [spring]);

  useEffect(() => {
    showcaseRef.current = activeShowcase;
    const cfg = resolveConfig(activeShowcase, themePreset, docDark);
    api.start({
      theta: cfg.theta,
      dark: cfg.dark,
      mapBrightness: cfg.mapBrightness,
      mr: cfg.markerColor[0],
      mg: cfg.markerColor[1],
      mb: cfg.markerColor[2],
      br: cfg.baseColor[0],
      bg: cfg.baseColor[1],
      bb: cfg.baseColor[2],
      ar: cfg.arcColor[0],
      ag: cfg.arcColor[1],
      ab: cfg.arcColor[2],
      gr: cfg.glowColor[0],
      gg: cfg.glowColor[1],
      gb: cfg.glowColor[2],
      markerSize: cfg.markerSize,
      markerElevation: cfg.markerElevation,
    });
  }, [activeShowcase, themePreset, docDark, api, resolveConfig]);

  useEffect(() => {
    if (activeShowcase !== "live") return;
    const t = setInterval(() => {
      setLiveViewers((v) => Math.max(100, v + Math.floor(Math.random() * 21) - 8));
    }, 450);
    return () => clearInterval(t);
  }, [activeShowcase]);

  useEffect(() => {
    if (activeShowcase !== "cdn") return;
    const t = setInterval(() => {
      setCdnTraffic((prev) =>
        prev.map((item) => ({ ...item, value: Math.max(60, item.value + Math.floor(Math.random() * 21) - 10) })),
      );
    }, 350);
    return () => clearInterval(t);
  }, [activeShowcase]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerInteracting.current = { x: e.clientX, y: e.clientY };
    focusTargetRef.current = null;
    setActiveCity(null);
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
    isPausedRef.current = true;
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (pointerInteracting.current === null) return;
    const deltaX = e.clientX - pointerInteracting.current.x;
    const deltaY = e.clientY - pointerInteracting.current.y;
    dragOffset.current = { phi: deltaX / 260, theta: deltaY / 900 };

    const now = Date.now();
    if (lastPointer.current) {
      const dt = Math.max(now - lastPointer.current.t, 1);
      const maxVelocity = 0.14;
      velocity.current = {
        phi: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientX - lastPointer.current.x) / dt) * 0.28)),
        theta: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientY - lastPointer.current.y) / dt) * 0.08)),
      };
    }
    lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
  }, []);

  const handlePointerUp = useCallback(() => {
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

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const handleFocusCity = (city: { label: string; coords: [number, number] }) => {
    const [targetPhi, targetTheta] = locationToAngles(city.coords[0], city.coords[1]);
    setActiveCity(city.label);
    velocity.current = { phi: 0, theta: 0 };
    focusTargetRef.current = {
      phi: targetPhi,
      theta: Math.max(-0.45, Math.min(0.65, targetTheta * 0.55)),
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let phi = 0;
    const width = Math.max(320, canvas.offsetWidth || 420);

    const markerMap: Record<ShowcaseKey, { id: string; location: [number, number] }[]> = {
      default: defaultMarkers,
      cdn: cdnMarkers,
      interactive: interactiveMarkers,
      live: liveMarkers,
      pulse: pulseMarkers,
      flights: flightMarkers,
    };

    const defaultArcPayload = defaultArcs.map((a) => ({ from: a.from, to: a.to, id: a.id }));
    const cdnArcPayload = cdnArcs.map((a) => ({ from: a.from, to: a.to, id: a.id }));
    const flightArcPayload = flightArcs.map((a) => ({ from: a.from, to: a.to, id: a.id }));

    let cachedKey: ShowcaseKey | null = null;
    let cachedSize = -1;
    let cachedMarkers: { location: [number, number]; size: number; id: string }[] = [];

    const getMarkers = () => {
      const key = showcaseRef.current;
      const size = springRef.current.markerSize.get();
      if (key === cachedKey && Math.abs(size - cachedSize) < 0.001) return cachedMarkers;
      cachedKey = key;
      cachedSize = size;
      cachedMarkers = markerMap[key].map((m) => ({ location: m.location, size, id: m.id }));
      return cachedMarkers;
    };

    const getArcs = () => {
      const key = showcaseRef.current;
      if (key === "default") return defaultArcPayload;
      if (key === "cdn") return cdnArcPayload;
      if (key === "flights") return flightArcPayload;
      return [];
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width,
      height: width,
      phi: 0,
      theta: 0.2,
      dark: 0,
      diffuse: 1.5,
      mapSamples: 16000,
      mapBrightness: 10,
      baseColor: [1, 1, 1],
      markerColor: [0.25, 0.45, 0.9],
      glowColor: [0.94, 0.94, 0.96],
      markerElevation: 0.01,
      markers: getMarkers(),
      arcs: getArcs(),
      arcColor: [0.3, 0.5, 0.95],
      arcWidth: 0.5,
      arcHeight: 0.25,
      opacity: 0.78,
    });

    let rafId = 0;
    const animate = () => {
      const s = springRef.current;
      if (!isPausedRef.current) {
        if (focusTargetRef.current) {
          const curTotal = phi + phiOffsetRef.current;
          const distPositive = (focusTargetRef.current.phi - curTotal + Math.PI * 4) % (Math.PI * 2);
          const distNegative = distPositive - Math.PI * 2;
          const step = Math.abs(distPositive) < Math.abs(distNegative) ? distPositive : distNegative;
          phiOffsetRef.current += step * 0.08;
          const desiredThetaOffset = focusTargetRef.current.theta - s.theta.get();
          thetaOffsetRef.current += (desiredThetaOffset - thetaOffsetRef.current) * 0.08;
          if (Math.abs(step) < 0.008) {
            focusTargetRef.current = null;
          }
        } else {
          phi += 0.0035 * speedRef.current;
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
      }

      const nextPhi = phi + phiOffsetRef.current + dragOffset.current.phi;
      currentPhiRef.current = nextPhi;

      globe.update({
        phi: nextPhi,
        theta: s.theta.get() + thetaOffsetRef.current + dragOffset.current.theta,
        dark: s.dark.get(),
        mapBrightness: s.mapBrightness.get(),
        markerColor: [s.mr.get(), s.mg.get(), s.mb.get()],
        baseColor: [s.br.get(), s.bg.get(), s.bb.get()],
        arcColor: [s.ar.get(), s.ag.get(), s.ab.get()],
        glowColor: [s.gr.get(), s.gg.get(), s.gb.get()],
        markerElevation: s.markerElevation.get(),
        markers: getMarkers(),
        arcs: getArcs(),
      });

      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const fadeTimer = setTimeout(() => {
      if (canvasRef.current) canvasRef.current.style.opacity = "1";
    }, 30);

    return () => {
      clearTimeout(fadeTimer);
      cancelAnimationFrame(rafId);
      globe.destroy();
    };
  }, []);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={SHOWCASE_TABS}
          value={activeShowcase}
          onChange={(k) => {
            setActiveShowcase(k);
            focusTargetRef.current = null;
            setActiveCity(null);
          }}
        />
        <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white p-0.5 text-xs dark:border-neutral-700 dark:bg-neutral-900">
          {(
            [
              ["auto", "跟随"],
              ["light", "浅色"],
              ["dark", "深色"],
              ["neon", "霓虹"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setThemePreset(key)}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                themePreset === key
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border p-4 transition-colors duration-300",
          isDarkSurface
            ? "cgv2-dark-surface border-neutral-800 bg-neutral-950"
            : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950",
        )}
      >
        <div className="cgv2-stage">
          <canvas
            ref={canvasRef}
            className="cgv2-canvas"
            onPointerDown={handlePointerDown}
            onPointerEnter={() => {
              speedRef.current = 0.75;
            }}
            onPointerLeave={() => {
              speedRef.current = 1;
            }}
          />

          {activeShowcase === "default" && (
            <>
              <div className="cgv2-center-title">
                <h2>COBE</h2>
              </div>
              <div className="cgv2-orbit-ring" aria-hidden="true">
                <svg className="cgv2-orbit-svg" viewBox="0 0 300 300">
                  <defs>
                    <path
                      id="cgv2-orbit-path"
                      d="M 150,150 m -130,0 a 130,130 0 1,0 260,0 a 130,130 0 1,0 -260,0"
                    />
                  </defs>
                  <text className="cgv2-orbit-text">
                    <textPath href="#cgv2-orbit-path">{"The 5KB Globe Lib · ".repeat(7)}</textPath>
                  </text>
                </svg>
              </div>
              {defaultMarkers.map((m) => (
                <div
                  key={m.id}
                  className="cgv2-anchor-item cgv2-default-label"
                  style={
                    {
                      positionAnchor: `--cobe-${m.id}`,
                      opacity: `var(--cobe-visible-${m.id}, 0)`,
                      filter: `blur(var(--cobe-visible-${m.id}, 10px))`,
                    } as CSSProperties
                  }
                >
                  {m.label}
                </div>
              ))}
              {defaultArcs.map((a) => (
                <div
                  key={a.id}
                  className="cgv2-anchor-item cgv2-arc-label"
                  style={
                    {
                      positionAnchor: `--cobe-arc-${a.id}`,
                      opacity: `var(--cobe-visible-arc-${a.id}, 0)`,
                      filter: `blur(var(--cobe-visible-arc-${a.id}, 10px))`,
                    } as CSSProperties
                  }
                >
                  {a.label}
                </div>
              ))}
            </>
          )}

          {activeShowcase === "cdn" && (
            <>
              {cdnMarkers.map((m) => (
                <div
                  key={m.id}
                  className="cgv2-anchor-item cgv2-cdn-node"
                  style={
                    {
                      positionAnchor: `--cobe-${m.id}`,
                      opacity: `var(--cobe-visible-${m.id}, 0)`,
                      filter: `blur(calc((1 - var(--cobe-visible-${m.id}, 0)) * 8px))`,
                    } as CSSProperties
                  }
                >
                  <span>▲</span>
                  <span>{m.region}</span>
                </div>
              ))}
              {cdnTraffic.map((t) => (
                <div
                  key={t.id}
                  className="cgv2-anchor-item cgv2-cdn-arc"
                  style={
                    {
                      positionAnchor: `--cobe-arc-${t.id}`,
                      opacity: `var(--cobe-visible-arc-${t.id}, 0)`,
                      filter: `blur(calc((1 - var(--cobe-visible-arc-${t.id}, 0)) * 8px))`,
                    } as CSSProperties
                  }
                >
                  {t.value}k req/s
                </div>
              ))}
            </>
          )}

          {activeShowcase === "interactive" &&
            interactiveMarkers.map((m) => (
              <button
                key={m.id}
                type="button"
                className={cn("cgv2-anchor-item cgv2-interactive-pill", expanded === m.id && "cgv2-expanded")}
                style={
                  {
                    positionAnchor: `--cobe-${m.id}`,
                    opacity: `var(--cobe-visible-${m.id}, 0)`,
                    filter: `blur(calc((1 - var(--cobe-visible-${m.id}, 0)) * 8px))`,
                  } as CSSProperties
                }
                onClick={() => setExpanded(expanded === m.id ? null : m.id)}
              >
                <span>{m.name}</span>
                {expanded === m.id && (
                  <span className="cgv2-interactive-detail">{m.users.toLocaleString()} users</span>
                )}
              </button>
            ))}

          {activeShowcase === "live" &&
            liveMarkers.map((m, i) => (
              <div
                key={m.id}
                className="cgv2-anchor-item cgv2-live-badge"
                style={
                  {
                    positionAnchor: `--cobe-${m.id}`,
                    opacity: `var(--cobe-visible-${m.id}, 0)`,
                    filter: `blur(calc((1 - var(--cobe-visible-${m.id}, 0)) * 8px))`,
                  } as CSSProperties
                }
              >
                <span className="cgv2-live-dot" />
                <span className="cgv2-live-tag">LIVE</span>
                <span className="cgv2-live-viewers">
                  {Math.floor(liveViewers * (0.3 + 0.7 * Math.pow(0.6, i))).toLocaleString()}
                </span>
              </div>
            ))}

          {activeShowcase === "pulse" &&
            pulseMarkers.map((m) => (
              <div
                key={m.id}
                className="cgv2-pulse-wrap"
                style={
                  {
                    positionAnchor: `--cobe-${m.id}`,
                    opacity: `var(--cobe-visible-${m.id}, 0)`,
                    "--cgv2-delay": `${m.delay}s`,
                  } as CSSProperties
                }
              >
                <span className="cgv2-pulse-ring" />
                <span className="cgv2-pulse-ring cgv2-pulse-ring-2" />
                <span className="cgv2-pulse-dot" />
              </div>
            ))}

          {activeShowcase === "flights" &&
            flightArcs.map((a) => (
              <div
                key={a.id}
                className="cgv2-anchor-item cgv2-flight-icon"
                style={
                  {
                    positionAnchor: `--cobe-arc-${a.id}`,
                    opacity: `var(--cobe-visible-arc-${a.id}, 0)`,
                  } as CSSProperties
                }
              >
                ✈️
              </div>
            ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          <span className="mr-1 text-[11px] text-neutral-500 dark:text-neutral-400">拖拽旋转或飞跃定位：</span>
          {FOCUS_CITIES.map((city) => (
            <button
              key={city.label}
              type="button"
              onClick={() => handleFocusCity(city)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                activeCity === city.label
                  ? "border-blue-600 bg-blue-600 text-white"
                  : isDarkSurface
                    ? "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
              )}
            >
              {city.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
