// 自建仿制：参考 https://ui.aceternity.com/components/world-map，不是原作代码
// 布局类迷你应用框（1500x560）：居中标题区（Remote Connectivity 逐字入场）+ 零瓦片纯 SVG 点阵世界地图 + 6 条跨洲渐变贝塞尔弧线绘制动画与起止城市脉冲涟漪。

import { useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { createMap } from "svg-dotted-map";
import { cn } from "@/lib/utils";

interface GeoEndpoint {
  lat: number;
  lng: number;
  label: string;
}

interface ArcConnection {
  id: string;
  start: GeoEndpoint;
  end: GeoEndpoint;
}

// 6 iconic intercontinental connections mirroring Aceternity World Map demo
const CONNECTIONS: ArcConnection[] = [
  {
    id: "ak-la",
    start: { lat: 64.2008, lng: -149.4937, label: "Alaska (Fairbanks)" },
    end: { lat: 34.0522, lng: -118.2437, label: "Los Angeles" },
  },
  {
    id: "ak-br",
    start: { lat: 64.2008, lng: -149.4937, label: "Alaska (Fairbanks)" },
    end: { lat: -15.7975, lng: -47.8919, label: "Brasília" },
  },
  {
    id: "br-pt",
    start: { lat: -15.7975, lng: -47.8919, label: "Brasília" },
    end: { lat: 38.7223, lng: -9.1393, label: "Lisbon" },
  },
  {
    id: "uk-in",
    start: { lat: 51.5074, lng: -0.1278, label: "London" },
    end: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
  },
  {
    id: "in-ea",
    start: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
    end: { lat: 43.1332, lng: 131.9113, label: "Vladivostok" },
  },
  {
    id: "in-ke",
    start: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
    end: { lat: -1.2921, lng: 36.8219, label: "Nairobi" },
  },
];

const LINE_THEMES = [
  { key: "sky", label: "Sky", color: "#0ea5e9" },
  { key: "emerald", label: "Emerald", color: "#10b981" },
  { key: "violet", label: "Violet", color: "#8b5cf6" },
] as const;

const MAP_WIDTH = 800;
const MAP_HEIGHT = 400;

function buildCurvedPath(
  start: { x: number; y: number },
  end: { x: number; y: number },
): string {
  const midX = (start.x + end.x) / 2;
  const dist = Math.hypot(end.x - start.x, end.y - start.y);
  const lift = Math.min(72, Math.max(26, dist * 0.28));
  const midY = Math.min(start.y, end.y) - lift;
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

export default function AceternityWorldMapDemo() {
  const gradId = useId().replace(/:/g, "");
  const [animKey, setAnimKey] = useState(0);
  const [lineColor, setLineColor] = useState<string>(LINE_THEMES[0].color);
  const [hoveredArcId, setHoveredArcId] = useState<string | null>(null);

  const { points, projectedConnections } = useMemo(() => {
    const map = createMap({
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
      mapSamples: 8600,
    });

    const flatEndpoints = CONNECTIONS.flatMap((c) => [
      { lat: c.start.lat, lng: c.start.lng, arcId: c.id, role: "start" as const, label: c.start.label },
      { lat: c.end.lat, lng: c.end.lng, arcId: c.id, role: "end" as const, label: c.end.label },
    ]);

    const mapped = map.addMarkers(flatEndpoints);

    const byArc = CONNECTIONS.map((conn, idx) => {
      const startPt = mapped[idx * 2];
      const endPt = mapped[idx * 2 + 1];
      return {
        id: conn.id,
        start: { x: startPt.x, y: startPt.y, label: conn.start.label },
        end: { x: endPt.x, y: endPt.y, label: conn.end.label },
        path: buildCurvedPath(startPt, endPt),
      };
    });

    return { points: map.points, projectedConnections: byArc };
  }, []);

  const hoveredArc = projectedConnections.find((c) => c.id === hoveredArcId) ?? null;

  return (
    <div className="relative flex h-[560px] w-full flex-col items-center overflow-hidden rounded-xl border bg-white px-6 pt-7 pb-3 select-none dark:bg-neutral-950">
      {/* Subtle Top-Right Controls: Color & Replay */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
        <div className="bg-background/90 flex items-center gap-1.5 rounded-full border px-2 py-1 shadow-xs backdrop-blur-sm">
          {LINE_THEMES.map((theme) => (
            <button
              key={theme.key}
              type="button"
              onClick={() => setLineColor(theme.color)}
              title={`Arc color: ${theme.label}`}
              aria-label={`Set arc color to ${theme.label}`}
              className={cn(
                "size-3.5 rounded-full transition-transform",
                lineColor === theme.color
                  ? "ring-foreground scale-110 ring-1 ring-offset-1 ring-offset-background"
                  : "opacity-65 hover:opacity-100",
              )}
              style={{ backgroundColor: theme.color }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAnimKey((k) => k + 1)}
          className="bg-background/90 hover:bg-accent text-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-xs backdrop-blur-sm transition-colors"
        >
          <RotateCcw className="size-3" />
          <span>重播</span>
        </button>
      </div>

      {/* Header Copy matching Aceternity World Map Demo */}
      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
          Remote{" "}
          <span className="text-neutral-400">
            {"Connectivity".split("").map((char, idx) => (
              <motion.span
                key={`${animKey}-${idx}`}
                className="inline-block"
                initial={{ x: -8, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.45, delay: idx * 0.035 }}
              >
                {char}
              </motion.span>
            ))}
          </span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-neutral-500 sm:text-sm dark:text-neutral-400">
          Break free from traditional boundaries. Work from anywhere, at the
          comfort of your own studio apartment. Perfect for Nomads and
          Travellers.
        </p>
      </div>

      {/* Dotted World Map + Animated Arcs */}
      <div className="relative mt-2 flex w-full max-w-[920px] flex-1 items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 10%, black 92%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 10%, black 92%, transparent 100%)",
          }}
        >
          <defs>
            <linearGradient
              id={`aceternity-world-map-grad-${gradId}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.15" />
              <stop offset="10%" stopColor={lineColor} stopOpacity="1" />
              <stop offset="90%" stopColor={lineColor} stopOpacity="1" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* Base dotted continents */}
          <g className="fill-neutral-900/25 dark:fill-white/30">
            {points.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r={1.0} />
            ))}
          </g>

          {/* Animated Intercontinental Arcs */}
          <g key={animKey}>
            {projectedConnections.map((arc, i) => {
              const isHighlighted = hoveredArcId === arc.id;
              const isDimmed = hoveredArcId !== null && !isHighlighted;
              return (
                <g
                  key={arc.id}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.25 : 1 }}
                  onMouseEnter={() => setHoveredArcId(arc.id)}
                  onMouseLeave={() => setHoveredArcId(null)}
                >
                  {/* Wider invisible hit path for easy hovering */}
                  <path
                    d={arc.path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="12"
                  />
                  {/* Visible animated arc */}
                  <motion.path
                    d={arc.path}
                    fill="none"
                    stroke={`url(#aceternity-world-map-grad-${gradId})`}
                    strokeWidth={isHighlighted ? 2.1 : 1.35}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.22 * i,
                      ease: "easeOut",
                    }}
                  />
                </g>
              );
            })}

            {/* Pulsing Start & End City Nodes */}
            {projectedConnections.map((arc, i) => {
              const isHighlighted = hoveredArcId === arc.id;
              const isDimmed = hoveredArcId !== null && !isHighlighted;
              return (
                <g
                  key={`pts-${arc.id}`}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.3 : 1 }}
                  onMouseEnter={() => setHoveredArcId(arc.id)}
                  onMouseLeave={() => setHoveredArcId(null)}
                >
                  {[arc.start, arc.end].map((pt, ptIdx) => (
                    <g key={`${arc.id}-${ptIdx}`}>
                      {/* Soft outer halo */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHighlighted ? 5.5 : 4.2}
                        fill={lineColor}
                        fillOpacity={0.22}
                      />
                      {/* Animated expanding pulse ring */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={2.5}
                        fill={lineColor}
                        fillOpacity={0.55}
                      >
                        <animate
                          attributeName="r"
                          from="2.5"
                          to="9"
                          dur="1.8s"
                          begin={`${(i * 0.25 + ptIdx * 0.4).toFixed(2)}s`}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          from="0.55"
                          to="0"
                          dur="1.8s"
                          begin={`${(i * 0.25 + ptIdx * 0.4).toFixed(2)}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                      {/* Crisp center dot */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHighlighted ? 3.2 : 2.5}
                        fill={lineColor}
                      />
                    </g>
                  ))}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Subtle hovered route pill */}
        {hoveredArc && (
          <div className="bg-background/95 text-foreground pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border px-3 py-1 text-xs font-medium shadow-sm backdrop-blur-sm">
            <span
              className="mr-1.5 inline-block size-2 rounded-full"
              style={{ backgroundColor: lineColor }}
            />
            {hoveredArc.start.label} → {hoveredArc.end.label}
          </div>
        )}
      </div>
    </div>
  );
}
