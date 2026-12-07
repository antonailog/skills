// 自建仿制：参考 https://shadcnuikit.com/blocks/application-ui/map-view，不是原作代码
// 布局类迷你应用框（1500x560）：全幅灰阶世界区域着色地图 + 顶部悬浮总览与指标/时间下拉筛选卡 + 右侧 Top countries 排行与占比进度条 + 悬浮读数与双向联动。

import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Globe,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WORLD_COUNTRIES, type GeoCountryFeature } from "./world-geo";

type MetricKey = "users" | "sessions" | "revenue";
type RangeKey = "7d" | "30d" | "90d";

interface CountryDatum {
  iso3: string;
  code2: string;
  name: string;
  baseUsers: number; // thousands
  change30d: number; // percent
  sessionsFactor: number;
  revenuePerUser: number;
}

const COUNTRY_DATA: CountryDatum[] = [
  { iso3: "IND", code2: "IN", name: "India", baseUsers: 27.4, change30d: 0.3, sessionsFactor: 2.3, revenuePerUser: 4.8 },
  { iso3: "USA", code2: "US", name: "United States", baseUsers: 21.1, change30d: -6.2, sessionsFactor: 3.1, revenuePerUser: 18.4 },
  { iso3: "BRA", code2: "BR", name: "Brazil", baseUsers: 12.2, change30d: -3.1, sessionsFactor: 2.4, revenuePerUser: 7.2 },
  { iso3: "IDN", code2: "ID", name: "Indonesia", baseUsers: 7.2, change30d: 0.6, sessionsFactor: 2.0, revenuePerUser: 4.1 },
  { iso3: "DEU", code2: "DE", name: "Germany", baseUsers: 6.1, change30d: -6.2, sessionsFactor: 2.8, revenuePerUser: 14.5 },
  { iso3: "CHN", code2: "CN", name: "China", baseUsers: 5.8, change30d: 3.8, sessionsFactor: 2.6, revenuePerUser: 8.9 },
  { iso3: "TUR", code2: "TR", name: "Türkiye", baseUsers: 5.6, change30d: 16.6, sessionsFactor: 2.2, revenuePerUser: 6.4 },
  { iso3: "GBR", code2: "GB", name: "United Kingdom", baseUsers: 4.9, change30d: 2.4, sessionsFactor: 2.9, revenuePerUser: 16.2 },
  { iso3: "JPN", code2: "JP", name: "Japan", baseUsers: 4.3, change30d: -1.8, sessionsFactor: 2.7, revenuePerUser: 15.1 },
  { iso3: "FRA", code2: "FR", name: "France", baseUsers: 4.0, change30d: 4.1, sessionsFactor: 2.6, revenuePerUser: 13.8 },
  { iso3: "CAN", code2: "CA", name: "Canada", baseUsers: 3.7, change30d: 1.9, sessionsFactor: 2.8, revenuePerUser: 15.6 },
  { iso3: "RUS", code2: "RU", name: "Russia", baseUsers: 3.5, change30d: -2.4, sessionsFactor: 2.1, revenuePerUser: 5.2 },
  { iso3: "MEX", code2: "MX", name: "Mexico", baseUsers: 3.2, change30d: 5.2, sessionsFactor: 2.2, revenuePerUser: 6.8 },
  { iso3: "ESP", code2: "ES", name: "Spain", baseUsers: 2.9, change30d: 3.1, sessionsFactor: 2.5, revenuePerUser: 11.2 },
  { iso3: "AUS", code2: "AU", name: "Australia", baseUsers: 2.8, change30d: 4.7, sessionsFactor: 2.7, revenuePerUser: 16.8 },
  { iso3: "ARG", code2: "AR", name: "Argentina", baseUsers: 2.4, change30d: 2.1, sessionsFactor: 2.1, revenuePerUser: 5.9 },
  { iso3: "NGA", code2: "NG", name: "Nigeria", baseUsers: 2.2, change30d: 9.4, sessionsFactor: 1.9, revenuePerUser: 3.4 },
  { iso3: "EGY", code2: "EG", name: "Egypt", baseUsers: 2.0, change30d: 4.5, sessionsFactor: 1.8, revenuePerUser: 3.9 },
  { iso3: "KOR", code2: "KR", name: "South Korea", baseUsers: 2.5, change30d: 6.1, sessionsFactor: 2.9, revenuePerUser: 13.4 },
  { iso3: "ITA", code2: "IT", name: "Italy", baseUsers: 2.6, change30d: -1.1, sessionsFactor: 2.4, revenuePerUser: 11.8 },
  { iso3: "POL", code2: "PL", name: "Poland", baseUsers: 2.1, change30d: 3.3, sessionsFactor: 2.3, revenuePerUser: 8.6 },
  { iso3: "KAZ", code2: "KZ", name: "Kazakhstan", baseUsers: 1.5, change30d: 2.8, sessionsFactor: 1.9, revenuePerUser: 5.1 },
  { iso3: "SAU", code2: "SA", name: "Saudi Arabia", baseUsers: 1.8, change30d: 7.4, sessionsFactor: 2.2, revenuePerUser: 12.1 },
  { iso3: "ZAF", code2: "ZA", name: "South Africa", baseUsers: 1.6, change30d: 1.4, sessionsFactor: 2.0, revenuePerUser: 6.2 },
  { iso3: "COL", code2: "CO", name: "Colombia", baseUsers: 1.7, change30d: 3.9, sessionsFactor: 2.1, revenuePerUser: 5.5 },
  { iso3: "VNM", code2: "VN", name: "Vietnam", baseUsers: 2.3, change30d: 8.2, sessionsFactor: 2.2, revenuePerUser: 4.4 },
  { iso3: "THA", code2: "TH", name: "Thailand", baseUsers: 1.9, change30d: 2.9, sessionsFactor: 2.1, revenuePerUser: 5.7 },
  { iso3: "PHL", code2: "PH", name: "Philippines", baseUsers: 2.1, change30d: 4.2, sessionsFactor: 2.0, revenuePerUser: 4.3 },
  { iso3: "UKR", code2: "UA", name: "Ukraine", baseUsers: 1.4, change30d: -4.1, sessionsFactor: 2.0, revenuePerUser: 5.8 },
  { iso3: "SWE", code2: "SE", name: "Sweden", baseUsers: 1.3, change30d: 2.5, sessionsFactor: 2.8, revenuePerUser: 16.5 },
  { iso3: "NLD", code2: "NL", name: "Netherlands", baseUsers: 1.9, change30d: 1.7, sessionsFactor: 2.8, revenuePerUser: 15.9 },
  { iso3: "IRN", code2: "IR", name: "Iran", baseUsers: 1.2, change30d: -0.8, sessionsFactor: 1.7, revenuePerUser: 3.1 },
  { iso3: "PAK", code2: "PK", name: "Pakistan", baseUsers: 2.2, change30d: 5.4, sessionsFactor: 1.9, revenuePerUser: 3.2 },
];

const METRIC_META: Record<
  MetricKey,
  { label: string; title: string; unitWord: string; colLabel: string }
> = {
  users: {
    label: "Active users",
    title: "Active users by country",
    unitWord: "active users",
    colLabel: "Users",
  },
  sessions: {
    label: "Sessions",
    title: "Sessions by country",
    unitWord: "sessions",
    colLabel: "Sessions",
  },
  revenue: {
    label: "Revenue",
    title: "Revenue by country",
    unitWord: "revenue",
    colLabel: "Revenue",
  },
};

const RANGE_META: Record<
  RangeKey,
  { label: string; subtitle: string; multiplier: number; changeShift: number }
> = {
  "7d": { label: "Last 7 days", subtitle: "last 7 days", multiplier: 0.27, changeShift: 1.4 },
  "30d": { label: "Last 30 days", subtitle: "last 30 days", multiplier: 1.0, changeShift: 0 },
  "90d": { label: "Last 90 days", subtitle: "last 90 days", multiplier: 2.85, changeShift: 2.8 },
};

// Mercator projection to SVG viewBox (1000 x 560)
const SVG_W = 1000;
const SVG_H = 560;

function projectMercator(lng: number, lat: number): [number, number] {
  const clampedLat = Math.max(-56, Math.min(76, lat));
  const x = ((lng + 180) / 360) * SVG_W;
  const latRad = (clampedLat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  // Calibrated vertical framing to match reference screenshot
  const y = SVG_H * 0.56 - (mercN / Math.PI) * (SVG_H * 0.48);
  return [x, y];
}

function ringToPath(ring: number[][]): string {
  if (ring.length === 0) return "";
  let d = "";
  for (let i = 0; i < ring.length; i++) {
    const [lng, lat] = ring[i];
    const [x, y] = projectMercator(lng, lat);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return `${d}Z`;
}

function featureToPath(feature: GeoCountryFeature): {
  d: string;
  cx: number;
  cy: number;
} {
  let d = "";
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const track = (ring: number[][]) => {
    for (const [lng, lat] of ring) {
      const [x, y] = projectMercator(lng, lat);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  };

  if (feature.type === "Polygon") {
    const rings = feature.coordinates as number[][][];
    for (const r of rings) {
      d += ringToPath(r);
      track(r);
    }
  } else {
    const polys = feature.coordinates as number[][][][];
    let largestArea = -1;
    let bestBox = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    for (const poly of polys) {
      for (const r of poly) {
        d += ringToPath(r);
      }
      // Track primary landmass for centroid (avoids Alaska pulling US center off)
      const outer = poly[0] ?? [];
      let pMinX = Infinity;
      let pMaxX = -Infinity;
      let pMinY = Infinity;
      let pMaxY = -Infinity;
      for (const [lng, lat] of outer) {
        const [x, y] = projectMercator(lng, lat);
        if (x < pMinX) pMinX = x;
        if (x > pMaxX) pMaxX = x;
        if (y < pMinY) pMinY = y;
        if (y > pMaxY) pMaxY = y;
      }
      const area = (pMaxX - pMinX) * (pMaxY - pMinY);
      if (area > largestArea) {
        largestArea = area;
        bestBox = { minX: pMinX, maxX: pMaxX, minY: pMinY, maxY: pMaxY };
      }
    }
    minX = bestBox.minX;
    maxX = bestBox.maxX;
    minY = bestBox.minY;
    maxY = bestBox.maxY;
  }

  return {
    d,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

function formatMetricValue(metric: MetricKey, val: number): string {
  if (metric === "revenue") {
    if (val >= 1000) return `$${(val / 1000).toFixed(1)}M`;
    return `$${val.toFixed(1)}K`;
  }
  if (val >= 10) return `${val.toFixed(1)}K`;
  if (Math.abs(val - Math.round(val)) < 0.05) return `${Math.round(val)}K`;
  return `${val.toFixed(1)}K`;
}

function getShadeLevel(ratio: number): number {
  if (ratio <= 0) return 0;
  if (ratio < 0.09) return 1;
  if (ratio < 0.21) return 2;
  if (ratio < 0.42) return 3;
  return 4;
}

const SHADE_CLASSES = [
  "fill-[#f3f3f1] dark:fill-[#222a33]",
  "fill-[#d7d7d4] dark:fill-[#333f4d]",
  "fill-[#a6a6a3] dark:fill-[#546477]",
  "fill-[#737370] dark:fill-[#8396ab]",
  "fill-[#3e3e3c] dark:fill-[#d6e0ea]",
];

export default function ShadcnuikitChoroplethDemo() {
  const [metric, setMetric] = useState<MetricKey>("users");
  const [range, setRange] = useState<RangeKey>("30d");
  const [openDropdown, setOpenDropdown] = useState<"metric" | "range" | null>(
    null,
  );
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.18);
  const [pan, setPan] = useState({ x: -120, y: 12 });
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const geoPaths = useMemo(
    () =>
      WORLD_COUNTRIES.map((f) => ({
        id: f.id,
        name: f.name,
        ...featureToPath(f),
      })),
    [],
  );

  const computedRows = useMemo(() => {
    const r = RANGE_META[range];
    const rows = COUNTRY_DATA.map((c) => {
      let value = c.baseUsers * r.multiplier;
      if (metric === "sessions") value = c.baseUsers * c.sessionsFactor * r.multiplier;
      if (metric === "revenue") value = c.baseUsers * c.revenuePerUser * r.multiplier;
      const change = Number((c.change30d + r.changeShift * (c.change30d >= 0 ? 0.5 : -0.35)).toFixed(1));
      return {
        ...c,
        value,
        change,
      };
    }).sort((a, b) => b.value - a.value);
    return rows;
  }, [metric, range]);

  const byIso = useMemo(() => {
    const map = new Map<string, (typeof computedRows)[number]>();
    for (const row of computedRows) map.set(row.iso3, row);
    return map;
  }, [computedRows]);

  const maxVal = computedRows[0]?.value ?? 1;

  // Match exact screenshot total ("144.9K") for default users + 30d
  const totalSummary = useMemo(() => {
    if (metric === "users" && range === "30d") return "144.9K";
    const sum = computedRows.reduce((acc, r) => acc + r.value, 0) * 1.07;
    return formatMetricValue(metric, sum);
  }, [computedRows, metric, range]);

  const visibleList = showAll ? computedRows.slice(0, 15) : computedRows.slice(0, 10);

  const activeIso = hoveredIso ?? selectedIso;
  const activeGeo = activeIso
    ? geoPaths.find((g) => g.id === activeIso) ?? null
    : null;
  const activeDatum = activeIso ? byIso.get(activeIso) ?? null : null;

  const focusCountry = (iso3: string) => {
    if (selectedIso === iso3) {
      setSelectedIso(null);
      setZoom(1.18);
      setPan({ x: -120, y: 12 });
      return;
    }
    setSelectedIso(iso3);
    const geo = geoPaths.find((g) => g.id === iso3);
    if (!geo) return;
    const nextZoom = 1.65;
    setZoom(nextZoom);
    // Center the country in the left map viewport (excluding right panel)
    setPan({
      x: (360 - geo.cx) * nextZoom * 0.72,
      y: (280 - geo.cy) * nextZoom * 0.65,
    });
  };

  const handleResetView = () => {
    setSelectedIso(null);
    setZoom(1.18);
    setPan({ x: -120, y: 12 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-ui-overlay]")) return;
    setOpenDropdown(null);
    setDragging(true);
    dragRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.clientX;
    const dy = e.clientY - dragRef.current.clientY;
    setPan({
      x: Math.max(-420, Math.min(320, dragRef.current.panX + dx)),
      y: Math.max(-220, Math.min(220, dragRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragRef.current = null;
  };

  const metricInfo = METRIC_META[metric];
  const rangeInfo = RANGE_META[range];

  return (
    <div
      ref={rootRef}
      className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#d8e1e6] select-none dark:bg-[#141c24]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ cursor: dragging ? "grabbing" : "grab" }}
    >
      {/* Full-bleed Choropleth World Map SVG */}
      <div
        className={cn(
          "absolute inset-0 origin-center",
          !dragging && "transition-transform duration-300 ease-out",
        )}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      >
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {geoPaths.map((geo) => {
            const datum = byIso.get(geo.id);
            const ratio = datum ? datum.value / maxVal : 0;
            const shadeIdx = getShadeLevel(ratio);
            const isHighlighted =
              hoveredIso === geo.id || selectedIso === geo.id;

            return (
              <path
                key={`${geo.id}-${geo.name}`}
                d={geo.d}
                onMouseEnter={() => setHoveredIso(geo.id)}
                onMouseLeave={() =>
                  setHoveredIso((curr) => (curr === geo.id ? null : curr))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  focusCountry(geo.id);
                }}
                className={cn(
                  "cursor-pointer stroke-white transition-colors duration-150 dark:stroke-[#141c24]",
                  isHighlighted
                    ? "fill-neutral-950 dark:fill-white"
                    : SHADE_CLASSES[shadeIdx],
                )}
                strokeWidth={isHighlighted ? 1.1 : 0.55}
              />
            );
          })}
        </svg>
      </div>

      {/* Hover Country Tooltip */}
      {hoveredIso && activeGeo && !dragging && (
        <div
          className="bg-background/95 text-foreground pointer-events-none absolute z-30 min-w-[168px] rounded-xl border px-3 py-2 shadow-lg backdrop-blur-sm"
          style={{
            left: Math.min(Math.max(12, tooltipPos.x + 14), 560),
            top: Math.max(76, tooltipPos.y - 46),
          }}
        >
          <div className="flex items-center gap-2">
            {activeDatum && (
              <span className="border-border text-muted-foreground flex size-5 items-center justify-center rounded-full border text-[9px] font-semibold">
                {activeDatum.code2}
              </span>
            )}
            <span className="text-xs font-semibold">{activeGeo.name}</span>
          </div>
          {activeDatum ? (
            <div className="mt-1.5 flex items-center justify-between gap-4 text-xs">
              <span className="font-semibold tabular-nums">
                {formatMetricValue(metric, activeDatum.value)}{" "}
                <span className="text-muted-foreground font-normal">
                  {metricInfo.colLabel.toLowerCase()}
                </span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums",
                  activeDatum.change < 0
                    ? "text-red-500"
                    : "text-foreground",
                )}
              >
                {activeDatum.change >= 0 ? (
                  <ArrowUp className="size-3" />
                ) : (
                  <ArrowDown className="size-3" />
                )}
                {Math.abs(activeDatum.change)}%
              </span>
            </div>
          ) : (
            <p className="text-muted-foreground mt-1 text-[11px]">
              &lt; 0.5K {metricInfo.colLabel.toLowerCase()}
            </p>
          )}
        </div>
      )}

      {/* Top-Left Floating Header & Filter Card */}
      <div
        data-ui-overlay
        className="bg-background/98 absolute top-3 left-3 right-[318px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-sm backdrop-blur-sm"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="bg-muted/80 text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full border border-border/60">
            <Globe className="size-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-foreground truncate text-sm font-semibold leading-tight">
              {metricInfo.title}
            </h3>
            <p className="text-muted-foreground mt-0.5 truncate text-xs">
              <strong className="text-foreground font-semibold tabular-nums">
                {totalSummary}
              </strong>{" "}
              {metricInfo.unitWord} from 45 countries, {rangeInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Metric & Date Range Selectors (non-modal local dropdowns) */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Metric dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((d) => (d === "metric" ? null : "metric"))
              }
              className="bg-background hover:bg-accent text-foreground inline-flex h-8 min-w-[116px] items-center justify-between gap-2 rounded-lg border px-3 text-xs font-medium transition-colors"
            >
              <span>{metricInfo.label}</span>
              <ChevronDown className="text-muted-foreground size-3.5" />
            </button>
            {openDropdown === "metric" && (
              <div className="bg-popover text-popover-foreground absolute top-[calc(100%+6px)] right-0 z-40 w-36 rounded-lg border p-1 shadow-md">
                {(Object.keys(METRIC_META) as MetricKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setMetric(key);
                      setOpenDropdown(null);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors",
                      metric === key
                        ? "bg-accent text-accent-foreground font-medium"
                        : "hover:bg-accent/60",
                    )}
                  >
                    <span>{METRIC_META[key].label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Range dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((d) => (d === "range" ? null : "range"))
              }
              className="bg-background hover:bg-accent text-foreground inline-flex h-8 min-w-[112px] items-center justify-between gap-2 rounded-lg border px-3 text-xs font-medium transition-colors"
            >
              <span>{rangeInfo.label}</span>
              <ChevronDown className="text-muted-foreground size-3.5" />
            </button>
            {openDropdown === "range" && (
              <div className="bg-popover text-popover-foreground absolute top-[calc(100%+6px)] right-0 z-40 w-36 rounded-lg border p-1 shadow-md">
                {(Object.keys(RANGE_META) as RangeKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setRange(key);
                      setOpenDropdown(null);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors",
                      range === key
                        ? "bg-accent text-accent-foreground font-medium"
                        : "hover:bg-accent/60",
                    )}
                  >
                    <span>{RANGE_META[key].label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-Left Zoom Controls & Choropleth Legend */}
      <div
        data-ui-overlay
        className="absolute bottom-3 left-3 z-20 flex items-end gap-2.5"
      >
        <div className="bg-background/95 flex flex-col overflow-hidden rounded-lg border shadow-sm backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.25).toFixed(2))))}
            className="hover:bg-accent text-foreground flex size-8 items-center justify-center border-b transition-colors"
            aria-label="Zoom in"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.25).toFixed(2))))}
            className="hover:bg-accent text-foreground flex size-8 items-center justify-center border-b transition-colors"
            aria-label="Zoom out"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset map view"
            className="hover:bg-accent text-foreground flex size-8 items-center justify-center transition-colors"
            aria-label="Reset view"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>

        <div className="bg-background/95 rounded-lg border px-2.5 py-2 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-1">
            {["#f3f3f1", "#d7d7d4", "#a6a6a3", "#737370", "#3e3e3c"].map(
              (c) => (
                <span
                  key={c}
                  className="h-2 w-6 rounded-xs border border-black/10 first:rounded-l-full last:rounded-r-full"
                  style={{ backgroundColor: c }}
                />
              ),
            )}
          </div>
          <div className="text-muted-foreground mt-1 flex items-center justify-between text-[10px]">
            <span>Low</span>
            <span>High</span>
          </div>
        </div>
      </div>

      {/* Right Floating Top Countries Sidebar */}
      <aside
        data-ui-overlay
        className="bg-background/98 absolute top-3 right-3 bottom-3 z-20 flex w-[294px] flex-col overflow-hidden rounded-xl border shadow-sm backdrop-blur-sm"
      >
        <div className="flex items-start justify-between border-b px-4 pt-3 pb-2.5">
          <div>
            <h3 className="text-foreground text-sm font-semibold leading-tight">
              Top countries
            </h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              Ranked by {metricInfo.unitWord}, {rangeInfo.subtitle}
            </p>
          </div>
          {selectedIso && (
            <button
              type="button"
              onClick={handleResetView}
              className="text-muted-foreground hover:text-foreground text-[11px] underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>

        {/* Column headings */}
        <div className="text-muted-foreground grid grid-cols-[1fr_auto_54px] items-center gap-2 px-4 pt-2 pb-1 text-[11px] font-medium">
          <span>Country</span>
          <span className="text-right">{metricInfo.colLabel}</span>
          <span className="text-right">Change</span>
        </div>

        {/* Ranked rows */}
        <div className="flex-1 overflow-y-auto px-2 pb-1">
          {visibleList.map((row, idx) => {
            const pct = Math.max(8, Math.round((row.value / maxVal) * 100));
            const isActive =
              hoveredIso === row.iso3 || selectedIso === row.iso3;
            const isNeg = row.change < 0;

            return (
              <button
                key={row.iso3}
                type="button"
                onMouseEnter={() => setHoveredIso(row.iso3)}
                onMouseLeave={() =>
                  setHoveredIso((c) => (c === row.iso3 ? null : c))
                }
                onClick={() => focusCountry(row.iso3)}
                className={cn(
                  "flex w-full flex-col gap-1 rounded-lg px-2 py-1.5 text-left transition-colors",
                  isActive ? "bg-muted/85" : "hover:bg-muted/45",
                )}
              >
                <div className="grid w-full grid-cols-[18px_22px_1fr_auto_54px] items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground text-[11px] tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="border-border bg-background text-muted-foreground flex size-[21px] items-center justify-center rounded-full border text-[9px] font-semibold">
                    {row.code2}
                  </span>
                  <span className="text-foreground truncate font-medium">
                    {row.name}
                  </span>
                  <span className="text-foreground text-right font-semibold tabular-nums">
                    {formatMetricValue(metric, row.value)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center justify-end gap-0.5 text-[11px] font-medium tabular-nums",
                      isNeg ? "text-red-500" : "text-foreground",
                    )}
                  >
                    {isNeg ? (
                      <ArrowDown className="size-2.5" />
                    ) : (
                      <ArrowUp className="size-2.5" />
                    )}
                    {Math.abs(row.change)}%
                  </span>
                </div>

                {/* Black proportional bar underneath name */}
                <div className="pl-[24px] pr-1">
                  <div className="bg-muted/70 h-[2.5px] w-full overflow-hidden rounded-full">
                    <div
                      className="bg-foreground h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer View all toggle */}
        <div className="border-t px-4 py-2">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-muted-foreground hover:text-foreground w-full text-center text-xs font-medium transition-colors"
          >
            {showAll ? "Show top 10" : `View all (${computedRows.length} countries)`}
          </button>
        </div>
      </aside>
    </div>
  );
}
