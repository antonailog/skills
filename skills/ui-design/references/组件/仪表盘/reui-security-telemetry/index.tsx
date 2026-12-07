// 自建仿制：参考 https://reui.io/blocks/application/dashboard/dashboard-5，不是原作代码
// 按原站截图与候选清单说明实现：ReUI Dashboard 5 安全遥测台（4 列点阵微缩折线 KPI + Threat Vectors 斜线分组柱图 + Network Flow 双线交叉阴影面积图 + 52 节点集群负载矩阵 + Active Lanes 威胁处置队列）

import { useMemo, useState } from "react";
import { Calendar, Check, ChevronRight, Download, ShieldAlert, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type DateRangeKey = "30d" | "14d" | "7d";
type NodeSeverity = "normal" | "warm" | "critical";
type NodeFilter = "all" | "warm" | "critical";

interface TelemetryRangeData {
  label: string;
  rangeText: string;
  flowDelta: string;
  kpis: {
    id: string;
    title: string;
    subtitle: string;
    value: string;
    badge: string;
    context: string;
    tone: "rose" | "emerald" | "amber";
    stroke: string;
    spark: number[];
  }[];
  vectors: { name: string; blocked: number; watched: number }[];
  networkApi: number[];
  networkHooks: number[];
}

const TELEMETRY_DATA: Record<DateRangeKey, TelemetryRangeData> = {
  "30d": {
    label: "Last 30 days",
    rangeText: "May 12, 2026 - Jun 10, 2026",
    flowDelta: "+5.3%",
    kpis: [
      {
        id: "risk",
        title: "Signal Risk",
        subtitle: "Threat Index",
        value: "Elevated",
        badge: "+12.5%",
        context: "5 cases",
        tone: "rose",
        stroke: "#e11d48",
        spark: [22, 34, 24, 52, 68, 56, 74, 62, 68, 36],
      },
      {
        id: "uptime",
        title: "Mesh Uptime",
        subtitle: "Service Health",
        value: "99.98%",
        badge: "+0.2%",
        context: "58 zones",
        tone: "emerald",
        stroke: "#10b981",
        spark: [42, 32, 46, 36, 20, 26, 34, 44, 54, 72],
      },
      {
        id: "traffic",
        title: "Edge Traffic",
        subtitle: "Scrubbed Load",
        value: "4.8 GB/s",
        badge: "-3.1%",
        context: "clean flow",
        tone: "amber",
        stroke: "#f59e0b",
        spark: [24, 46, 52, 64, 58, 72, 66, 54, 62, 70],
      },
      {
        id: "reach",
        title: "Sensor Reach",
        subtitle: "Global Nodes",
        value: "18,420",
        badge: "+6.8%",
        context: "93 regions",
        tone: "emerald",
        stroke: "#10b981",
        spark: [34, 24, 58, 66, 46, 54, 74, 60, 72, 66],
      },
    ],
    vectors: [
      { name: "Bot", blocked: 46, watched: 82 },
      { name: "Phish", blocked: 40, watched: 96 },
      { name: "DDoS", blocked: 68, watched: 44 },
      { name: "Inject", blocked: 30, watched: 62 },
      { name: "Auth", blocked: 57, watched: 88 },
      { name: "Probe", blocked: 24, watched: 74 },
      { name: "Exfil", blocked: 74, watched: 46 },
      { name: "Beacon", blocked: 51, watched: 82 },
      { name: "Day0", blocked: 19, watched: 37 },
    ],
    networkApi: [
      68, 74, 76, 77, 56, 62, 70, 71, 72, 70, 62, 54, 66, 71, 70, 66, 65, 58, 49, 57, 63, 62, 61, 66, 52, 47, 66, 63, 59,
    ],
    networkHooks: [
      32, 36, 35, 37, 26, 29, 34, 34, 35, 35, 34, 32, 30, 34, 33, 33, 33, 32, 26, 29, 32, 31, 30, 31, 24, 23, 32, 30, 29,
    ],
  },
  "14d": {
    label: "Last 14 days",
    rangeText: "May 28, 2026 - Jun 10, 2026",
    flowDelta: "+3.8%",
    kpis: [
      {
        id: "risk",
        title: "Signal Risk",
        subtitle: "Threat Index",
        value: "Moderate",
        badge: "+4.2%",
        context: "3 cases",
        tone: "rose",
        stroke: "#e11d48",
        spark: [44, 48, 38, 50, 42, 46, 39, 44, 36, 32],
      },
      {
        id: "uptime",
        title: "Mesh Uptime",
        subtitle: "Service Health",
        value: "99.99%",
        badge: "+0.1%",
        context: "58 zones",
        tone: "emerald",
        stroke: "#10b981",
        spark: [52, 54, 58, 56, 62, 64, 68, 66, 72, 76],
      },
      {
        id: "traffic",
        title: "Edge Traffic",
        subtitle: "Scrubbed Load",
        value: "4.3 GB/s",
        badge: "-1.4%",
        context: "clean flow",
        tone: "amber",
        stroke: "#f59e0b",
        spark: [48, 52, 46, 56, 50, 62, 58, 54, 60, 58],
      },
      {
        id: "reach",
        title: "Sensor Reach",
        subtitle: "Global Nodes",
        value: "18,390",
        badge: "+4.1%",
        context: "93 regions",
        tone: "emerald",
        stroke: "#10b981",
        spark: [40, 44, 52, 56, 50, 60, 64, 62, 68, 70],
      },
    ],
    vectors: [
      { name: "Bot", blocked: 52, watched: 74 },
      { name: "Phish", blocked: 36, watched: 84 },
      { name: "DDoS", blocked: 58, watched: 48 },
      { name: "Inject", blocked: 38, watched: 56 },
      { name: "Auth", blocked: 64, watched: 79 },
      { name: "Probe", blocked: 29, watched: 68 },
      { name: "Exfil", blocked: 62, watched: 42 },
      { name: "Beacon", blocked: 46, watched: 71 },
      { name: "Day0", blocked: 14, watched: 31 },
    ],
    networkApi: [
      60, 64, 66, 62, 58, 64, 68, 65, 63, 61, 59, 64, 69, 66, 62, 60, 58, 62, 65, 63, 60, 58, 64, 62, 56, 54, 63, 61, 58,
    ],
    networkHooks: [
      28, 31, 30, 32, 27, 30, 33, 31, 30, 32, 29, 31, 34, 32, 30, 29, 28, 30, 32, 31, 29, 28, 31, 30, 27, 26, 30, 29, 28,
    ],
  },
  "7d": {
    label: "Last 7 days",
    rangeText: "Jun 04, 2026 - Jun 10, 2026",
    flowDelta: "+7.1%",
    kpis: [
      {
        id: "risk",
        title: "Signal Risk",
        subtitle: "Threat Index",
        value: "Guarded",
        badge: "-6.4%",
        context: "2 cases",
        tone: "rose",
        stroke: "#e11d48",
        spark: [62, 54, 58, 46, 42, 38, 40, 32, 28, 24],
      },
      {
        id: "uptime",
        title: "Mesh Uptime",
        subtitle: "Service Health",
        value: "100.0%",
        badge: "+0.3%",
        context: "58 zones",
        tone: "emerald",
        stroke: "#10b981",
        spark: [64, 68, 66, 70, 72, 74, 72, 76, 78, 80],
      },
      {
        id: "traffic",
        title: "Edge Traffic",
        subtitle: "Scrubbed Load",
        value: "5.2 GB/s",
        badge: "+4.2%",
        context: "clean flow",
        tone: "amber",
        stroke: "#f59e0b",
        spark: [36, 44, 52, 48, 62, 68, 64, 70, 74, 72],
      },
      {
        id: "reach",
        title: "Sensor Reach",
        subtitle: "Global Nodes",
        value: "18,510",
        badge: "+8.2%",
        context: "94 regions",
        tone: "emerald",
        stroke: "#10b981",
        spark: [44, 48, 56, 62, 58, 66, 72, 70, 78, 82],
      },
    ],
    vectors: [
      { name: "Bot", blocked: 41, watched: 72 },
      { name: "Phish", blocked: 45, watched: 89 },
      { name: "DDoS", blocked: 74, watched: 51 },
      { name: "Inject", blocked: 26, watched: 58 },
      { name: "Auth", blocked: 49, watched: 80 },
      { name: "Probe", blocked: 32, watched: 69 },
      { name: "Exfil", blocked: 68, watched: 39 },
      { name: "Beacon", blocked: 54, watched: 76 },
      { name: "Day0", blocked: 16, watched: 28 },
    ],
    networkApi: [
      62, 68, 72, 70, 64, 69, 75, 74, 70, 68, 64, 67, 73, 76, 72, 69, 66, 70, 74, 71, 68, 65, 71, 69, 64, 62, 70, 68, 66,
    ],
    networkHooks: [
      30, 34, 36, 35, 31, 34, 38, 37, 35, 34, 32, 33, 36, 38, 36, 34, 33, 35, 37, 35, 33, 32, 35, 34, 31, 30, 34, 33, 32,
    ],
  },
};

const FLOW_X_LABELS = [
  { idx: 0, text: "May 13" },
  { idx: 3, text: "May 16" },
  { idx: 6, text: "May 19" },
  { idx: 9, text: "May 22" },
  { idx: 12, text: "May 25" },
  { idx: 15, text: "May 28" },
  { idx: 18, text: "May 31" },
  { idx: 21, text: "Jun 3" },
  { idx: 24, text: "Jun 6" },
  { idx: 28, text: "Jun 10" },
];

// 52 cluster nodes matching the silhouette in the screenshot (with 2 Critical red bars & 2 Warm amber bars)
const CLUSTER_HEIGHTS = [
  66, 62, 20, 15, 56, 72, 20, 26, 30, 59, 44, 86, 32, 42, 16, 30, 22, 24, 40, 31, 58, 64, 72, 48, 90, 56, 80, 32, 50,
  74, 35, 42, 69, 55, 52, 34, 46, 61, 43, 39, 31, 47, 52, 27, 46, 57, 46, 38, 59, 25, 58, 62,
];

const CLUSTER_NODES = CLUSTER_HEIGHTS.map((load, i) => {
  const status: NodeSeverity = i === 11 || i === 24 ? "critical" : i === 26 || i === 29 ? "warm" : "normal";
  const zones = ["us-east", "eu-west", "ap-south", "us-west"];
  return {
    id: `mesh-${zones[i % 4]}-${String(i + 1).padStart(2, "0")}`,
    index: i,
    load,
    status,
    latencyMs: status === "critical" ? 142 + i : status === "warm" ? 68 + i : 14 + (i % 19),
    rps: Math.round(load * 42 + i * 11),
  };
});

interface ThreatLane {
  id: string;
  code: string;
  title: string;
  source: string;
  status: string;
  count: number;
  progress: number;
  dotColor: string;
  barColor: string;
  rule: string;
}

const INITIAL_LANES: ThreatLane[] = [
  {
    id: "lane-0",
    code: "[00]",
    title: "API Flood",
    source: "Edge WAF",
    status: "Mitigating",
    count: 4521,
    progress: 92,
    dotColor: "#ef4444",
    barColor: "#ef4444",
    rule: "WAF-RL-402 · Rate limit active across 14 edge PoPs",
  },
  {
    id: "lane-1",
    code: "[01]",
    title: "Mail Spoof",
    source: "Mail Relay",
    status: "Reviewing",
    count: 3102,
    progress: 64,
    dotColor: "#f59e0b",
    barColor: "#f59e0b",
    rule: "SPF/DKIM strict quarantine on 3 relay clusters",
  },
  {
    id: "lane-2",
    code: "[02]",
    title: "Cloud Probe",
    source: "Cloud API",
    status: "Queued",
    count: 1250,
    progress: 26,
    dotColor: "#2563eb",
    barColor: "#2563eb",
    rule: "ASN fingerprint scan · Auto-triage queued",
  },
  {
    id: "lane-3",
    code: "[03]",
    title: "Mesh Beacon",
    source: "Int Node",
    status: "Watching",
    count: 420,
    progress: 16,
    dotColor: "#10b981",
    barColor: "#10b981",
    rule: "Telemetry baseline check · Low anomaly confidence",
  },
];

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function ReUISecurityTelemetryDemo() {
  const [rangeKey, setRangeKey] = useState<DateRangeKey>("30d");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [exported, setExported] = useState(false);

  // Series toggles for Threat Vectors
  const [showBlocked, setShowBlocked] = useState(true);
  const [showWatched, setShowWatched] = useState(true);
  const [hoveredVector, setHoveredVector] = useState<number | null>(null);

  // Hover for Network Flow
  const [hoveredFlowIdx, setHoveredFlowIdx] = useState<number | null>(null);

  // Cluster Load interactions
  const [nodeFilter, setNodeFilter] = useState<NodeFilter>("all");
  const [hoveredNodeIdx, setHoveredNodeIdx] = useState<number | null>(null);
  const [selectedNodeIdx, setSelectedNodeIdx] = useState<number | null>(null);

  // Active Lanes interactions
  const [lanes, setLanes] = useState<ThreatLane[]>(INITIAL_LANES);
  const [expandedLane, setExpandedLane] = useState<string | null>(null);

  const data = TELEMETRY_DATA[rangeKey];

  const networkGeometry = useMemo(() => {
    const left = 12;
    const right = 568;
    const top = 14;
    const bottom = 180;
    const maxY = 92;
    const toPts = (arr: number[]) =>
      arr.map((v, i) => ({
        x: left + (i / (arr.length - 1)) * (right - left),
        y: bottom - (v / maxY) * (bottom - top),
      }));
    const apiPts = toPts(data.networkApi);
    const hookPts = toPts(data.networkHooks);
    const toArea = (pts: { x: number; y: number }[]) =>
      `${smoothPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${bottom} L ${pts[0].x.toFixed(1)} ${bottom} Z`;

    return {
      apiPts,
      hookPts,
      apiLine: smoothPath(apiPts),
      hookLine: smoothPath(hookPts),
      apiArea: toArea(apiPts),
      hookArea: toArea(hookPts),
      bottom,
    };
  }, [data]);

  const activeNode =
    hoveredNodeIdx !== null
      ? CLUSTER_NODES[hoveredNodeIdx]
      : selectedNodeIdx !== null
        ? CLUSTER_NODES[selectedNodeIdx]
        : null;

  const handleExport = () => {
    setExported(true);
    setTimeout(() => setExported(false), 1800);
  };

  const boostLane = (id: string) => {
    setLanes((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const nextProg = Math.min(100, l.progress + 12);
        return {
          ...l,
          progress: nextProg,
          status: nextProg >= 100 ? "Mitigated" : "Mitigating",
        };
      }),
    );
  };

  return (
    <div
      className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200/90 bg-white text-neutral-900 select-none dark:border-neutral-800 dark:bg-[#0d0e12] dark:text-neutral-100"
      onClick={() => dateMenuOpen && setDateMenuOpen(false)}
    >
      <div className="h-full w-full overflow-y-auto px-6 py-4">
        {/* Top Bar: Breadcrumbs + Date Range + Black Export Button */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px]">
            <span className="text-neutral-500 dark:text-neutral-400">Home</span>
            <ChevronRight className="size-3.5 text-neutral-400" />
            <span className="text-neutral-500 dark:text-neutral-400">Security</span>
            <ChevronRight className="size-3.5 text-neutral-400" />
            <span className="font-semibold text-neutral-900 dark:text-white">Telemetry</span>
          </nav>

          <div className="flex items-center gap-2">
            {/* Date Range Picker */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setDateMenuOpen((v) => !v)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 text-[12px] font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#15171e] dark:text-neutral-200"
              >
                <span className="tabular-nums">{data.rangeText}</span>
                <Calendar className="size-3.5 text-neutral-400" />
              </button>

              {dateMenuOpen && (
                <div className="absolute top-10 right-0 z-30 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-[#181a22]">
                  {(["30d", "14d", "7d"] as DateRangeKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setRangeKey(k);
                        setDateMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
                        rangeKey === k
                          ? "bg-neutral-100 font-semibold text-neutral-950 dark:bg-white/10 dark:text-white"
                          : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-white/5",
                      )}
                    >
                      <div>
                        <div>{TELEMETRY_DATA[k].label}</div>
                        <div className="text-[10.5px] font-normal text-neutral-400">{TELEMETRY_DATA[k].rangeText}</div>
                      </div>
                      {rangeKey === k && <Check className="size-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Export Button */}
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 text-[12px] font-medium text-white shadow-2xs transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {exported ? <Check className="size-3.5 text-emerald-400 dark:text-emerald-600" /> : <Download className="size-3.5" />}
              {exported ? "Exported" : "Export"}
            </button>
          </div>
        </header>

        {/* Row 1: 4-Column Subtle Dotted-Grid KPI Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {data.kpis.map((kpi) => {
            const pts = kpi.spark.map((v, i) => ({
              x: 4 + (i / (kpi.spark.length - 1)) * 84,
              y: 36 - (v / 85) * 30,
            }));
            const pathD = smoothPath(pts);
            const badgeClass =
              kpi.tone === "rose"
                ? "border-rose-200/80 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                : kpi.tone === "amber"
                  ? "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                  : "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300";

            return (
              <div
                key={kpi.id}
                className="group relative overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#13151b] dark:hover:border-neutral-700"
                style={{
                  backgroundImage: "radial-gradient(rgba(120, 125, 138, 0.14) 1px, transparent 1px)",
                  backgroundSize: "8px 8px",
                }}
              >
                <div className="text-[13px] font-semibold leading-tight text-neutral-900 dark:text-white">{kpi.title}</div>
                <div className="mt-0.5 text-[11.5px] text-neutral-400">{kpi.subtitle}</div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[22px] font-bold tracking-tight tabular-nums">{kpi.value}</div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                      <span className={cn("rounded-full border px-1.5 py-0.5 font-semibold tabular-nums", badgeClass)}>
                        {kpi.badge}
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400">{kpi.context}</span>
                    </div>
                  </div>

                  <svg viewBox="0 0 92 40" className="h-10 w-[88px] shrink-0 overflow-visible">
                    <path
                      d={pathD}
                      fill="none"
                      stroke={kpi.stroke}
                      strokeWidth={1.9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={pts[pts.length - 1].x}
                      cy={pts[pts.length - 1].y}
                      r={2.5}
                      fill={kpi.stroke}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>

        {/* Row 2: Threat Vectors (Hatched Grouped Bars) + Network Flow (Dual Hatched Area) */}
        <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {/* Left: Threat Vectors */}
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-[#13151b]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[13.5px] font-semibold">Threat Vectors</h2>
                <p className="text-[11.5px] text-neutral-400">Blocked Signals</p>
              </div>
              <div className="flex items-center gap-3 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setShowBlocked((v) => !v)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 font-medium transition-opacity",
                    showBlocked ? "text-neutral-700 dark:text-neutral-200" : "text-neutral-400 line-through opacity-50",
                  )}
                >
                  <span className="size-2 rounded-full bg-[#2563eb]" />
                  Blocked
                </button>
                <button
                  type="button"
                  onClick={() => setShowWatched((v) => !v)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 font-medium transition-opacity",
                    showWatched ? "text-neutral-700 dark:text-neutral-200" : "text-neutral-400 line-through opacity-50",
                  )}
                >
                  <span className="size-2 rounded-full bg-[#7dd3fc]" />
                  Watched
                </button>
              </div>
            </div>

            <div className="relative mt-3">
              <svg viewBox="0 0 560 206" className="h-[196px] w-full overflow-visible">
                <defs>
                  <pattern
                    id="rst-blue-hatch"
                    width="5.5"
                    height="5.5"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="5.5" height="5.5" fill="#dbeafe" fillOpacity="0.65" />
                    <line x1="0" y1="0" x2="0" y2="5.5" stroke="#3b82f6" strokeWidth="1.35" strokeOpacity="0.85" />
                  </pattern>
                </defs>

                {/* Horizontal Gridlines */}
                {[0, 25, 50, 75, 100].map((v) => {
                  const y = 178 - (v / 100) * 164;
                  return (
                    <line
                      key={v}
                      x1={8}
                      x2={552}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray={v === 0 ? undefined : "2 3"}
                      className="text-neutral-200/80 dark:text-white/[0.07]"
                    />
                  );
                })}

                {data.vectors.map((vec, i) => {
                  const slotW = (552 - 12) / data.vectors.length;
                  const gx = 12 + i * slotW;
                  const barW = 20;
                  const gap = 3;
                  const startX = gx + (slotW - (barW * 2 + gap)) / 2;
                  const bH = (vec.blocked / 100) * 164;
                  const wH = (vec.watched / 100) * 164;
                  const active = hoveredVector === i;
                  return (
                    <g
                      key={vec.name}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredVector(i)}
                      onMouseLeave={() => setHoveredVector(null)}
                    >
                      {active && (
                        <rect
                          x={gx + 2}
                          y={10}
                          width={slotW - 4}
                          height={168}
                          rx={6}
                          className="fill-neutral-100/80 dark:fill-white/[0.04]"
                        />
                      )}
                      {showBlocked && (
                        <rect
                          x={startX}
                          y={178 - bH}
                          width={barW}
                          height={bH}
                          rx={4}
                          fill="url(#rst-blue-hatch)"
                          stroke="#3b82f6"
                          strokeWidth={1.15}
                        />
                      )}
                      {showWatched && (
                        <rect
                          x={startX + barW + gap}
                          y={178 - wH}
                          width={barW}
                          height={wH}
                          rx={4}
                          fill={active ? "#38bdf8" : "#7dd3fc"}
                          className="transition-colors"
                        />
                      )}
                      <text
                        x={gx + slotW / 2}
                        y={197}
                        textAnchor="middle"
                        className={cn(
                          "text-[10.5px]",
                          active ? "fill-neutral-900 font-semibold dark:fill-white" : "fill-neutral-500 dark:fill-neutral-400",
                        )}
                      >
                        {vec.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {hoveredVector !== null && (
                <div className="pointer-events-none absolute top-1 left-2 rounded-lg border border-neutral-200 bg-white/95 px-2.5 py-1 text-[11px] shadow-md dark:border-neutral-700 dark:bg-[#1a1d26]/95">
                  <span className="font-semibold">{data.vectors[hoveredVector].name}</span>
                  <span className="mx-1.5 text-neutral-300">·</span>
                  <span className="text-blue-600 tabular-nums dark:text-blue-400">
                    Blocked {(data.vectors[hoveredVector].blocked * 18).toLocaleString()}
                  </span>
                  <span className="mx-1.5 text-neutral-300">·</span>
                  <span className="text-sky-600 tabular-nums dark:text-sky-300">
                    Watched {(data.vectors[hoveredVector].watched * 18).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Right: Network Flow (Dual Smooth Hatched Area Chart) */}
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-[#13151b]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[13.5px] font-semibold">Network Flow</h2>
                <p className="text-[11.5px] text-neutral-400">Daily API and webhooks</p>
              </div>
              <span className="rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                {data.flowDelta}
              </span>
            </div>

            <div className="relative mt-3">
              <svg viewBox="0 0 580 206" className="h-[196px] w-full overflow-visible">
                <defs>
                  <pattern
                    id="rst-amber-hatch"
                    width="6"
                    height="6"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.22" />
                  </pattern>
                  <pattern
                    id="rst-emerald-hatch"
                    width="6"
                    height="6"
                    patternTransform="rotate(-45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#10b981" strokeWidth="1" strokeOpacity="0.24" />
                  </pattern>
                </defs>

                {[0, 25, 50, 75].map((v) => {
                  const y = 180 - (v / 92) * 166;
                  return (
                    <line
                      key={v}
                      x1={12}
                      x2={568}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray={v === 0 ? undefined : "2 3"}
                      className="text-neutral-200/80 dark:text-white/[0.07]"
                    />
                  );
                })}

                <path d={networkGeometry.apiArea} fill="url(#rst-amber-hatch)" />
                <path d={networkGeometry.hookArea} fill="url(#rst-emerald-hatch)" />
                <path d={networkGeometry.apiLine} fill="none" stroke="#eab308" strokeWidth={1.7} />
                <path d={networkGeometry.hookLine} fill="none" stroke="#10b981" strokeWidth={1.7} />

                {/* Interactive Crosshair Slots */}
                {networkGeometry.apiPts.map((pt, i) => {
                  const slot = (568 - 12) / (networkGeometry.apiPts.length - 1);
                  const active = hoveredFlowIdx === i;
                  return (
                    <g
                      key={i}
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredFlowIdx(i)}
                      onMouseLeave={() => setHoveredFlowIdx(null)}
                    >
                      <rect x={pt.x - slot / 2} y={10} width={slot} height={172} fill="transparent" />
                      {active && (
                        <>
                          <line
                            x1={pt.x}
                            x2={pt.x}
                            y1={14}
                            y2={180}
                            stroke="#94a3b8"
                            strokeDasharray="2 2"
                            strokeWidth={1}
                          />
                          <circle cx={pt.x} cy={pt.y} r={3.8} fill="#eab308" stroke="white" strokeWidth={1.5} />
                          <circle
                            cx={networkGeometry.hookPts[i].x}
                            cy={networkGeometry.hookPts[i].y}
                            r={3.8}
                            fill="#10b981"
                            stroke="white"
                            strokeWidth={1.5}
                          />
                        </>
                      )}
                    </g>
                  );
                })}

                {FLOW_X_LABELS.map((lbl) => {
                  const pt = networkGeometry.apiPts[lbl.idx];
                  if (!pt) return null;
                  return (
                    <text
                      key={lbl.text}
                      x={pt.x}
                      y={197}
                      textAnchor="middle"
                      className="fill-neutral-500 text-[10px] dark:fill-neutral-400"
                    >
                      {lbl.text}
                    </text>
                  );
                })}
              </svg>

              {hoveredFlowIdx !== null && (
                <div className="pointer-events-none absolute top-1 left-2 flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white/95 px-2.5 py-1 text-[11px] shadow-md dark:border-neutral-700 dark:bg-[#1a1d26]/95">
                  <span className="font-semibold">Day {hoveredFlowIdx + 1}</span>
                  <span className="text-amber-600 tabular-nums dark:text-amber-400">
                    API {(data.networkApi[hoveredFlowIdx] * 14.2).toFixed(0)}k
                  </span>
                  <span className="text-emerald-600 tabular-nums dark:text-emerald-400">
                    Webhooks {(data.networkHooks[hoveredFlowIdx] * 11.4).toFixed(0)}k
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Row 3: 52-Node Cluster Load Matrix + Active Lanes Threat Queue */}
        <div className="mt-3.5 grid grid-cols-1 gap-3.5 pb-2 lg:grid-cols-12">
          {/* Left (8 cols): Cluster Load */}
          <section className="flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] lg:col-span-8 dark:border-neutral-800 dark:bg-[#13151b]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-[13.5px] font-semibold">Cluster Load</h2>
                <div className="mt-1 flex items-center gap-3 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-neutral-300 dark:bg-neutral-600" />
                    Normal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-amber-500" />
                    Warm
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-rose-500" />
                    Critical
                  </span>
                </div>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setNodeFilter("all")}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-0.5 font-medium transition-colors",
                    nodeFilter === "all"
                      ? "border-neutral-300 bg-neutral-100 text-neutral-900 dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                      : "border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-transparent",
                  )}
                >
                  52 Nodes
                </button>
                <button
                  type="button"
                  onClick={() => setNodeFilter((f) => (f === "warm" ? "all" : "warm"))}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-0.5 font-medium transition-colors",
                    nodeFilter === "warm"
                      ? "border-amber-400 bg-amber-100 text-amber-800 ring-2 ring-amber-400/25 dark:bg-amber-500/25 dark:text-amber-200"
                      : "border-amber-200/80 bg-amber-50 text-amber-700 hover:bg-amber-100/70 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
                  )}
                >
                  2 Warm
                </button>
                <button
                  type="button"
                  onClick={() => setNodeFilter((f) => (f === "critical" ? "all" : "critical"))}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-0.5 font-medium transition-colors",
                    nodeFilter === "critical"
                      ? "border-rose-400 bg-rose-100 text-rose-800 ring-2 ring-rose-400/25 dark:bg-rose-500/25 dark:text-rose-200"
                      : "border-rose-200/80 bg-rose-50 text-rose-700 hover:bg-rose-100/70 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
                  )}
                >
                  2 Critical
                </button>
              </div>
            </div>

            {/* 52 Vertical Node Bars */}
            <div className="relative mt-5">
              {/* Subtle horizontal guide lines */}
              <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between">
                <div className="border-t border-dashed border-neutral-200/70 dark:border-white/[0.06]" />
                <div className="border-t border-dashed border-neutral-200/70 dark:border-white/[0.06]" />
                <div className="border-t border-dashed border-neutral-200/70 dark:border-white/[0.06]" />
                <div className="border-t border-neutral-200/90 dark:border-white/10" />
              </div>

              <div className="relative z-10 flex h-[176px] items-end gap-[4px] pt-2">
                {CLUSTER_NODES.map((node) => {
                  const matches = nodeFilter === "all" || node.status === nodeFilter;
                  const active = hoveredNodeIdx === node.index || selectedNodeIdx === node.index;
                  const barColor =
                    node.status === "critical"
                      ? "bg-[#ef4444]"
                      : node.status === "warm"
                        ? "bg-[#f59e0b]"
                        : "bg-[#e4e4e7] dark:bg-neutral-700";
                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-label={`${node.id}: ${node.load}% load`}
                      onMouseEnter={() => setHoveredNodeIdx(node.index)}
                      onMouseLeave={() => setHoveredNodeIdx(null)}
                      onClick={() => setSelectedNodeIdx((cur) => (cur === node.index ? null : node.index))}
                      className="group flex h-full flex-1 cursor-pointer items-end"
                    >
                      <span
                        className={cn(
                          "w-full rounded-t-[3px] transition-all duration-150",
                          barColor,
                          !matches && "opacity-15",
                          active && "scale-x-125 brightness-95 ring-1 ring-neutral-900/30 dark:ring-white/40",
                        )}
                        style={{ height: `${node.load}%` }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Node Inspector Readout Strip */}
              <div className="mt-2.5 flex h-7 items-center justify-between rounded-lg bg-neutral-50 px-2.5 text-[11px] text-neutral-500 dark:bg-white/[0.04] dark:text-neutral-400">
                {activeNode ? (
                  <>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          activeNode.status === "critical"
                            ? "bg-rose-500"
                            : activeNode.status === "warm"
                              ? "bg-amber-500"
                              : "bg-neutral-400",
                        )}
                      />
                      <span className="font-mono font-semibold text-neutral-900 dark:text-white">{activeNode.id}</span>
                      <span className="capitalize">{activeNode.status}</span>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span>Load: <b className="text-neutral-900 dark:text-white">{activeNode.load}%</b></span>
                      <span>Latency: <b className="text-neutral-900 dark:text-white">{activeNode.latencyMs}ms</b></span>
                      <span>Throughput: <b className="text-neutral-900 dark:text-white">{activeNode.rps} req/s</b></span>
                    </div>
                  </>
                ) : (
                  <>
                    <span>52 edge mesh nodes · real-time saturation</span>
                    <span>Hover or click any bar to inspect node</span>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Right (4 cols): Active Lanes Threat Queue */}
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] lg:col-span-4 dark:border-neutral-800 dark:bg-[#13151b]">
            <div>
              <h2 className="text-[13.5px] font-semibold">Active Lanes</h2>
              <p className="text-[11.5px] text-neutral-400">Threat Queue</p>
            </div>

            <div className="mt-4 space-y-3.5">
              {lanes.map((lane) => {
                const open = expandedLane === lane.id;
                return (
                  <div
                    key={lane.id}
                    className={cn(
                      "rounded-xl transition-colors",
                      open && "bg-neutral-50 p-2 -mx-2 dark:bg-white/[0.04]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedLane(open ? null : lane.id)}
                      className="w-full cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="size-2 shrink-0 rounded-full" style={{ background: lane.dotColor }} />
                          <span className="truncate text-[12.5px] font-semibold text-neutral-900 dark:text-white">
                            <span className="font-mono text-neutral-500 dark:text-neutral-400">{lane.code}</span>{" "}
                            {lane.title}
                          </span>
                        </div>
                        <span className="text-[12.5px] font-bold tabular-nums">
                          {lane.count.toLocaleString("en-US")}
                        </span>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between text-[11px] text-neutral-400">
                        <span>
                          {lane.source} · {lane.status}
                        </span>
                        <span className="tabular-nums">{lane.progress}%</span>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${lane.progress}%`, background: lane.barColor }}
                        />
                      </div>
                    </button>

                    {open && (
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-neutral-200/70 pt-2 text-[11px] dark:border-neutral-800">
                        <span className="flex min-w-0 items-center gap-1 text-neutral-500 dark:text-neutral-400">
                          {lane.progress >= 100 ? (
                            <ShieldCheck className="size-3.5 shrink-0 text-emerald-500" />
                          ) : (
                            <ShieldAlert className="size-3.5 shrink-0 text-amber-500" />
                          )}
                          <span className="truncate">{lane.rule}</span>
                        </span>
                        {lane.progress < 100 && (
                          <button
                            type="button"
                            onClick={() => boostLane(lane.id)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-neutral-900 px-2 py-0.5 text-[10.5px] font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
                          >
                            <Zap className="size-2.5" />
                            Boost
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
