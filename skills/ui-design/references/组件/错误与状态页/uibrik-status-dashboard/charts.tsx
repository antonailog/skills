// Lightweight SVG sparklines, uptime bars, donut chart & editorial mini avatars for uibrik-status-dashboard.

import * as React from "react";
import { cn } from "@/lib/utils";
import type { DayStatus, RegionItem } from "./data";

export function Sparkline({
  data,
  color,
  height = 42,
  minOverride,
  maxOverride,
  idSuffix,
}: {
  data: number[];
  color: string;
  height?: number;
  minOverride?: number;
  maxOverride?: number;
  idSuffix: string;
}) {
  const width = 220;
  const padY = 5;
  const min = minOverride ?? Math.min(...data);
  const max = maxOverride ?? Math.max(...data);
  const span = max - min || 1;

  const pts = data.map((v, i) => {
    const x = (i / Math.max(data.length - 1, 1)) * (width - 6) + 2;
    const y = height - padY - ((v - min) / span) * (height - padY * 2);
    return { x, y };
  });

  // Smooth cubic bezier path
  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const last = pts[pts.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  const gradId = `uibrik-spark-${idSuffix}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full overflow-visible"
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="2.5" fill={color} />
    </svg>
  );
}

export function UptimeBarStrip({
  bars,
  serviceName,
  compact = false,
}: {
  bars: DayStatus[];
  serviceName: string;
  compact?: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const getDayLabel = (idx: number) => {
    const daysAgo = bars.length - 1 - idx;
    if (daysAgo === 0) return "Today";
    if (daysAgo === 1) return "Yesterday";
    return `${daysAgo} days ago`;
  };

  return (
    <div
      className="relative flex w-full items-center gap-[2px]"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {bars.map((st, idx) => {
        const isHovered = hoveredIdx === idx;
        return (
          <button
            key={idx}
            type="button"
            aria-label={`${serviceName} ${getDayLabel(idx)}: ${st}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onFocus={() => setHoveredIdx(idx)}
            onBlur={() => setHoveredIdx(null)}
            className={cn(
              "flex-1 cursor-pointer rounded-[2px] transition-transform duration-100",
              compact ? "h-5" : "h-[22px]",
              st === "operational" && "bg-[#22c55e] hover:bg-[#16a34a]",
              st === "degraded" && "bg-[#f59e0b] hover:bg-[#d97706]",
              st === "outage" && "bg-[#ef4444] hover:bg-[#dc2626]",
              isHovered && "scale-y-115",
            )}
          />
        );
      })}

      {hoveredIdx !== null && (
        <div
          className="pointer-events-none absolute -top-11 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-neutral-200/90 bg-neutral-950 px-2.5 py-1 text-[11px] text-white shadow-md dark:border-neutral-700 dark:bg-neutral-800"
          style={{
            left: `${Math.min(92, Math.max(8, ((hoveredIdx + 0.5) / bars.length) * 100))}%`,
          }}
        >
          <span className="font-medium">{getDayLabel(hoveredIdx)}</span>
          <span className="mx-1.5 opacity-45">·</span>
          <span
            className={cn(
              "capitalize",
              bars[hoveredIdx] === "operational" && "text-emerald-400",
              bars[hoveredIdx] === "degraded" && "text-amber-400",
              bars[hoveredIdx] === "outage" && "text-red-400",
            )}
          >
            {bars[hoveredIdx]}
          </span>
          <span className="ml-1.5 font-mono opacity-80">
            {bars[hoveredIdx] === "operational"
              ? "100%"
              : bars[hoveredIdx] === "degraded"
                ? "99.4%"
                : "97.2%"}
          </span>
        </div>
      )}
    </div>
  );
}

export function TrafficDonut({
  regions,
  highlightedCode,
  onHoverCode,
}: {
  regions: RegionItem[];
  highlightedCode: string | null;
  onHoverCode: (code: string | null) => void;
}) {
  const size = 132;
  const stroke = 13;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  const activeRegion = regions.find((reg) => reg.code === highlightedCode);

  return (
    <div className="relative flex size-[132px] shrink-0 items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90">
        {regions.map((reg) => {
          const frac = reg.trafficPct / 100;
          const dash = Math.max(0, frac * circ - 2.5);
          const offset = -acc * circ;
          acc += frac;
          const dim = highlightedCode !== null && highlightedCode !== reg.code;
          return (
            <circle
              key={reg.code}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={reg.color}
              strokeWidth={highlightedCode === reg.code ? stroke + 2 : stroke}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={offset}
              className="cursor-pointer transition-all duration-150"
              style={{ opacity: dim ? 0.35 : 1 }}
              onMouseEnter={() => onHoverCode(reg.code)}
              onMouseLeave={() => onHoverCode(null)}
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[18px] leading-none font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-neutral-50">
          {activeRegion ? `${activeRegion.trafficPct}%` : "100%"}
        </span>
        <span className="mt-1 text-[10.5px] text-neutral-500 dark:text-neutral-400">
          {activeRegion ? activeRegion.code : "Traffic"}
        </span>
      </div>
    </div>
  );
}

export function PersonAvatar({
  name,
  bg = "#dbeafe",
  size = "md",
}: {
  name: string;
  bg?: string;
  size?: "sm" | "md";
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/8 font-semibold text-neutral-800 select-none dark:border-white/10",
        size === "sm" ? "size-7 text-[10px]" : "size-8 text-[11px]",
      )}
      style={{ backgroundColor: bg }}
      title={name}
    >
      <svg viewBox="0 0 32 32" className="absolute inset-0 size-full opacity-90" aria-hidden="true">
        <circle cx="16" cy="12" r="4.5" fill="#18181b" opacity="0.85" />
        <path d="M8.5 27.5C9.5 21.8 12.6 19 16 19C19.4 19 22.5 21.8 23.5 27.5" fill="#18181b" opacity="0.85" />
      </svg>
      <span className="sr-only">{initials}</span>
    </div>
  );
}
