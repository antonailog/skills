// 自建仿制：参考 https://www.boardui.com/templates/marketing，不是原作代码
// 按原站截图与候选清单说明实现：BoardUI Marketing 仪表盘（4 列投放 KPI + 渐变层叠转化漏斗 + 半圆弧渠道占比表 + 页签渠道排行条 + ROAS 柱线复合图 + 多通道访客面积图）

import { useMemo, useState } from "react";
import {
  BadgeDollarSign,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Eye,
  Globe,
  Headphones,
  Home,
  Image as ImageIcon,
  Landmark,
  LayoutGrid,
  ListFilter,
  Mail,
  Megaphone,
  MessageSquare,
  Moon,
  MousePointer2,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type RangeKey = "30d" | "7d" | "90d";
type YearKey = "this-year" | "last-year";
type ListTab = "channels" | "campaigns" | "landing";

const FUNNEL_DATA: Record<
  RangeKey,
  {
    label: string;
    totalLabel: string;
    delta: string;
    stages: { id: string; label: string; short: string; count: string; pct: number; color: string; halo1: string; halo2: string }[];
  }
> = {
  "30d": {
    label: "Last 30 days",
    totalLabel: "96.4K",
    delta: "+5.8%",
    stages: [
      { id: "visits", label: "Visits", short: "Visits", count: "96.4K", pct: 100, color: "#84e100", halo1: "#b9f263", halo2: "#e1f9b8" },
      { id: "signups", label: "Signups", short: "Sign...", count: "38.6K", pct: 40, color: "#2d8cff", halo1: "#8bc0ff", halo2: "#d2e7ff" },
      { id: "trials", label: "Trials", short: "Trials", count: "14.1K", pct: 15, color: "#b47aff", halo1: "#d5b5ff", halo2: "#efe1ff" },
      { id: "customers", label: "Customers", short: "Cust...", count: "5.2K", pct: 5, color: "#f460a6", halo1: "#f9a7cf", halo2: "#fde0ee" },
    ],
  },
  "7d": {
    label: "Last 7 days",
    totalLabel: "24.8K",
    delta: "+7.4%",
    stages: [
      { id: "visits", label: "Visits", short: "Visits", count: "24.8K", pct: 100, color: "#84e100", halo1: "#b9f263", halo2: "#e1f9b8" },
      { id: "signups", label: "Signups", short: "Sign...", count: "10.9K", pct: 44, color: "#2d8cff", halo1: "#8bc0ff", halo2: "#d2e7ff" },
      { id: "trials", label: "Trials", short: "Trials", count: "4.2K", pct: 17, color: "#b47aff", halo1: "#d5b5ff", halo2: "#efe1ff" },
      { id: "customers", label: "Customers", short: "Cust...", count: "1.6K", pct: 6, color: "#f460a6", halo1: "#f9a7cf", halo2: "#fde0ee" },
    ],
  },
  "90d": {
    label: "Last 90 days",
    totalLabel: "281.2K",
    delta: "+11.2%",
    stages: [
      { id: "visits", label: "Visits", short: "Visits", count: "281.2K", pct: 100, color: "#84e100", halo1: "#b9f263", halo2: "#e1f9b8" },
      { id: "signups", label: "Signups", short: "Sign...", count: "106.8K", pct: 38, color: "#2d8cff", halo1: "#8bc0ff", halo2: "#d2e7ff" },
      { id: "trials", label: "Trials", short: "Trials", count: "39.4K", pct: 14, color: "#b47aff", halo1: "#d5b5ff", halo2: "#efe1ff" },
      { id: "customers", label: "Customers", short: "Cust...", count: "14.1K", pct: 5, color: "#f460a6", halo1: "#f9a7cf", halo2: "#fde0ee" },
    ],
  },
};

const GAUGE_DATA: Record<
  RangeKey,
  {
    label: string;
    total: string;
    delta: string;
    segments: { id: string; name: string; pct: number; amount: string; color: string }[];
  }
> = {
  "30d": {
    label: "Last 30 days",
    total: "$24,880",
    delta: "+8.4%",
    segments: [
      { id: "search", name: "Paid search", pct: 46, amount: "$11,400", color: "#84e100" },
      { id: "social", name: "Paid social", pct: 31, amount: "$7,620", color: "#2d8cff" },
      { id: "email", name: "Email", pct: 13, amount: "$3,180", color: "#b47aff" },
      { id: "affiliates", name: "Affiliates", pct: 10, amount: "$2,680", color: "#f460a6" },
    ],
  },
  "7d": {
    label: "Last 7 days",
    total: "$6,420",
    delta: "+6.1%",
    segments: [
      { id: "search", name: "Paid search", pct: 43, amount: "$2,760", color: "#84e100" },
      { id: "social", name: "Paid social", pct: 34, amount: "$2,180", color: "#2d8cff" },
      { id: "email", name: "Email", pct: 14, amount: "$900", color: "#b47aff" },
      { id: "affiliates", name: "Affiliates", pct: 9, amount: "$580", color: "#f460a6" },
    ],
  },
  "90d": {
    label: "Last 90 days",
    total: "$72,640",
    delta: "+12.8%",
    segments: [
      { id: "search", name: "Paid search", pct: 48, amount: "$34,860", color: "#84e100" },
      { id: "social", name: "Paid social", pct: 29, amount: "$21,060", color: "#2d8cff" },
      { id: "email", name: "Email", pct: 13, amount: "$9,440", color: "#b47aff" },
      { id: "affiliates", name: "Affiliates", pct: 10, amount: "$7,280", color: "#f460a6" },
    ],
  },
};

const CHANNELS_ROWS = [
  { id: "google", badge: "G", label: "Google Ads", pct: 39, barPct: 100 },
  { id: "meta", badge: "∞", label: "Meta", pct: 25, barPct: 68 },
  { id: "x", badge: "𝕏", label: "X Ads", pct: 14, barPct: 38 },
  { id: "linkedin", badge: "in", label: "LinkedIn", pct: 8, barPct: 24 },
  { id: "email", badge: "mail", label: "Email", pct: 7, barPct: 20 },
  { id: "organic", badge: "web", label: "Organic Search", pct: 4, barPct: 13 },
  { id: "referral", badge: "↗", label: "Partner Referral", pct: 3, barPct: 10 },
];

const INITIAL_CAMPAIGNS = [
  { id: "c1", badge: "G", label: "Q2 Brand Search", pct: 34, barPct: 100 },
  { id: "c2", badge: "∞", label: "Lookalike Retargeting", pct: 26, barPct: 76 },
  { id: "c3", badge: "𝕏", label: "Product Launch Video", pct: 18, barPct: 53 },
  { id: "c4", badge: "mail", label: "Lifecycle Onboarding", pct: 12, barPct: 36 },
  { id: "c5", badge: "in", label: "Enterprise ABM", pct: 10, barPct: 30 },
];

const LANDING_ROWS = [
  { id: "l1", badge: "/", label: "/templates/dashboard", pct: 31, barPct: 100 },
  { id: "l2", badge: "/", label: "/pricing", pct: 24, barPct: 77 },
  { id: "l3", badge: "/", label: "/signup", pct: 19, barPct: 61 },
  { id: "l4", badge: "/", label: "/components/charts", pct: 15, barPct: 48 },
  { id: "l5", badge: "/", label: "/compare", pct: 11, barPct: 35 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ROAS_YEAR_DATA: Record<
  YearKey,
  { label: string; total: string; roasAvg: string; delta: string; spend: number[]; roas: number[] }
> = {
  "this-year": {
    label: "This year",
    total: "$217.7K",
    roasAvg: "3.6x",
    delta: "+9.4%",
    spend: [12.1, 13.8, 15.2, 14.3, 16.9, 18.4, 17.5, 20.1, 21.6, 20.8, 23.4, 24.8],
    roas: [2.8, 3.0, 3.3, 3.1, 3.5, 3.7, 3.5, 3.9, 4.1, 3.9, 4.3, 4.4],
  },
  "last-year": {
    label: "Last year",
    total: "$198.9K",
    roasAvg: "3.2x",
    delta: "+6.8%",
    spend: [10.4, 11.2, 12.8, 13.1, 14.6, 15.9, 16.2, 17.8, 18.4, 18.9, 20.6, 21.8],
    roas: [2.5, 2.7, 2.9, 2.8, 3.1, 3.3, 3.2, 3.4, 3.6, 3.5, 3.8, 3.9],
  },
};

const VISITORS_YEAR_DATA: Record<
  YearKey,
  { label: string; total: string; delta: string; direct: number[]; organic: number[]; paid: number[] }
> = {
  "this-year": {
    label: "This year",
    total: "134,400",
    delta: "+8.8%",
    direct: [4.2, 4.7, 5.1, 4.9, 5.6, 6.2, 6.0, 6.9, 7.6, 7.2, 8.1, 8.7],
    organic: [6.4, 7.1, 7.9, 7.5, 8.7, 9.6, 9.2, 10.6, 11.4, 11.0, 12.4, 13.3],
    paid: [7.6, 8.5, 9.3, 8.9, 10.2, 11.3, 10.8, 12.6, 13.6, 13.1, 15.0, 16.1],
  },
  "last-year": {
    label: "Last year",
    total: "123,500",
    delta: "+5.4%",
    direct: [3.8, 4.1, 4.5, 4.4, 4.9, 5.4, 5.3, 6.1, 6.6, 6.4, 7.2, 7.8],
    organic: [5.6, 6.2, 6.9, 6.7, 7.6, 8.4, 8.1, 9.3, 10.1, 9.8, 11.0, 11.8],
    paid: [6.8, 7.5, 8.2, 8.0, 9.0, 9.9, 9.6, 11.1, 12.0, 11.7, 13.2, 14.3],
  },
};

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home, badge: "152" },
  { id: "project", label: "Project board", icon: LayoutGrid },
  { id: "marketing", label: "Marketing", icon: Megaphone },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "finance", label: "Finance", icon: Landmark },
  { id: "medical", label: "Medical Report", icon: Sparkles },
  { id: "aichat", label: "AI Chat", icon: MessageSquare },
  { id: "aiimg", label: "AI Image Generation", icon: ImageIcon },
  { id: "profile", label: "Profile", icon: Smile },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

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

export default function BoardUIMarketingFunnelDemo() {
  const [darkLocal, setDarkLocal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("marketing");

  const [funnelRange, setFunnelRange] = useState<RangeKey>("30d");
  const [gaugeRange, setGaugeRange] = useState<RangeKey>("30d");
  const [roasYear, setRoasYear] = useState<YearKey>("this-year");
  const [visitorsYear, setVisitorsYear] = useState<YearKey>("this-year");
  const [listTab, setListTab] = useState<ListTab>("channels");
  const [listExpanded, setListExpanded] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newCampName, setNewCampName] = useState("");
  const [newCampBudget, setNewCampBudget] = useState("3200");
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [extraSpend, setExtraSpend] = useState(0);

  // Interactive hover states
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [activeSegmentId, setActiveSegmentId] = useState<string>("search");
  const [hoveredRoasIdx, setHoveredRoasIdx] = useState<number | null>(null);
  const [hoveredVisitorIdx, setHoveredVisitorIdx] = useState<number | null>(null);

  const funnel = FUNNEL_DATA[funnelRange];
  const gauge = GAUGE_DATA[gaugeRange];
  const activeSegment = gauge.segments.find((s) => s.id === activeSegmentId) ?? gauge.segments[0];
  const roasData = ROAS_YEAR_DATA[roasYear];
  const visitorsData = VISITORS_YEAR_DATA[visitorsYear];

  // Build semi-circle gauge arc geometries (180° to 360° with rounded caps & small gaps)
  const gaugeArcs = useMemo(() => {
    const startDeg = 186;
    const endDeg = 354;
    const gapDeg = 14;
    const totalDeg = endDeg - startDeg - gapDeg * (gauge.segments.length - 1);
    let cursor = startDeg;
    return gauge.segments.map((seg) => {
      const span = Math.max(4, (seg.pct / 100) * totalDeg);
      const a0 = cursor;
      const a1 = cursor + span;
      cursor = a1 + gapDeg;
      return { ...seg, d: describeArc(130, 128, 86, a0, a1) };
    });
  }, [gauge.segments]);

  // Build Acquisition Funnel layered bezier shapes
  const funnelShapes = useMemo(() => {
    const W = 280;
    const midY = 66;
    const maxHalfH = 56;
    const colW = W / 4;
    const halfHeights = funnel.stages.map((s) => Math.max(8, (s.pct / 100) * maxHalfH));
    // Add a tapered right exit height for stage 4
    const heights = [...halfHeights, Math.max(6, halfHeights[3] * 0.9)];

    const buildBand = (i: number, scale: number) => {
      const x0 = i * colW;
      const x1 = (i + 1) * colW;
      const flatEnd = x0 + colW * 0.42;
      const h0 = Math.min(62, heights[i] * scale);
      const h1 = Math.min(62, heights[i + 1] * scale);
      const cx1 = flatEnd + (x1 - flatEnd) * 0.45;
      const cx2 = flatEnd + (x1 - flatEnd) * 0.55;
      return [
        `M ${x0} ${midY - h0}`,
        `L ${flatEnd} ${midY - h0}`,
        `C ${cx1} ${midY - h0}, ${cx2} ${midY - h1}, ${x1} ${midY - h1}`,
        `L ${x1} ${midY + h1}`,
        `C ${cx2} ${midY + h1}, ${cx1} ${midY + h0}, ${flatEnd} ${midY + h0}`,
        `L ${x0} ${midY + h0}`,
        "Z",
      ].join(" ");
    };

    return funnel.stages.map((s, i) => ({
      ...s,
      index: i,
      cx: i * colW + colW * 0.44,
      corePath: buildBand(i, 1),
      halo1Path: buildBand(i, 1.24),
      halo2Path: buildBand(i, 1.48),
      sepX: (i + 1) * colW,
    }));
  }, [funnel.stages]);

  // Visitors curves geometry
  const visitorsGeometry = useMemo(() => {
    const left = 36;
    const right = 450;
    const top = 12;
    const bottom = 148;
    const maxY = 16.5;
    const toPts = (arr: number[]) =>
      arr.map((v, i) => ({
        x: left + (i / (arr.length - 1)) * (right - left),
        y: bottom - (v / maxY) * (bottom - top),
      }));
    const directPts = toPts(visitorsData.direct);
    const organicPts = toPts(visitorsData.organic);
    const paidPts = toPts(visitorsData.paid);

    const areaFrom = (pts: { x: number; y: number }[]) =>
      `${smoothPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${bottom} L ${pts[0].x.toFixed(1)} ${bottom} Z`;

    return {
      left,
      right,
      top,
      bottom,
      directPts,
      organicPts,
      paidPts,
      directLine: smoothPath(directPts),
      organicLine: smoothPath(organicPts),
      paidLine: smoothPath(paidPts),
      directArea: areaFrom(directPts),
      organicArea: areaFrom(organicPts),
      paidArea: areaFrom(paidPts),
    };
  }, [visitorsData]);

  const activeRows = useMemo(() => {
    const base = listTab === "channels" ? CHANNELS_ROWS : listTab === "campaigns" ? campaigns : LANDING_ROWS;
    const filtered =
      channelFilter === "all" || listTab !== "channels"
        ? base
        : base.filter((r) => r.label.toLowerCase().includes(channelFilter));
    return listExpanded ? filtered : filtered.slice(0, 5);
  }, [listTab, campaigns, listExpanded, channelFilter]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCampName.trim() || "Autumn Growth Push";
    const budget = Math.max(500, Number(newCampBudget) || 0);
    setCampaigns((prev) => [{ id: `c-${Date.now()}`, badge: "G", label: name, pct: 16, barPct: 50 }, ...prev]);
    setExtraSpend((s) => s + budget);
    setListTab("campaigns");
    setShowNewCampaign(false);
    setNewCampName("");
  };

  return (
    <div
      className={cn(
        "relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200/90 text-neutral-900 select-none dark:border-neutral-800",
        darkLocal ? "dark bg-[#0e1014] text-neutral-100" : "bg-white dark:bg-[#0e1014] dark:text-neutral-100",
      )}
      onClick={() => openMenu && setOpenMenu(null)}
    >
      <div className="flex h-full w-full">
        {/* Left Floating Sidebar */}
        <aside
          className={cn(
            "m-2.5 flex shrink-0 flex-col rounded-2xl border border-black/[0.04] bg-[#f7f7f8] p-2.5 transition-[width] duration-200 dark:border-white/[0.06] dark:bg-[#15171d]",
            sidebarCollapsed ? "w-[60px]" : "w-[214px]",
          )}
        >
          <div className="flex items-center justify-between gap-1.5 px-1 py-0.5">
            {!sidebarCollapsed && (
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-300/90 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                  M
                </span>
                <span className="truncate text-[12.5px] font-semibold tracking-tight">Mertcan Esmergul</span>
                <ChevronsUpDown className="size-3 shrink-0 text-neutral-400" />
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-500 hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:bg-white/[0.08]"
            >
              <PanelLeft className="size-4" />
            </button>
          </div>

          <div
            className={cn(
              "mt-2 flex items-center rounded-xl bg-[#ececef] text-neutral-500 dark:bg-white/[0.07] dark:text-neutral-400",
              sidebarCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5 text-[12px]",
            )}
          >
            <span className="flex items-center gap-1.5">
              <Search className="size-3.5" />
              {!sidebarCollapsed && <span>Quick Search</span>}
            </span>
            {!sidebarCollapsed && (
              <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 dark:bg-white/10 dark:text-neutral-300">
                ⌘L
              </span>
            )}
          </div>

          <nav className="mt-2.5 flex-1 space-y-0.5 overflow-y-auto pr-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center rounded-xl text-[12.5px] font-medium transition-all",
                    sidebarCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5",
                    active
                      ? "bg-[#1470ff] text-white shadow-[0_2px_8px_rgba(20,112,255,0.28)]"
                      : "text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-100",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="size-[15px] shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.badge && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                        active ? "bg-white/20 text-white" : "bg-black/[0.06] text-neutral-500 dark:bg-white/10 dark:text-neutral-300",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-2 space-y-1 border-t border-black/[0.04] pt-2 dark:border-white/[0.06]">
            <div className={cn("flex items-center", sidebarCollapsed ? "justify-center" : "px-1 pb-1")}>
              <div className="inline-flex items-center rounded-full bg-[#e9e9ec] p-0.5 dark:bg-white/10">
                <button
                  type="button"
                  aria-label="Light mode"
                  onClick={() => setDarkLocal(false)}
                  className={cn(
                    "flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors",
                    !darkLocal ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-400",
                  )}
                >
                  <Sun className="size-3.5" />
                </button>
                {!sidebarCollapsed && (
                  <button
                    type="button"
                    aria-label="Dark mode"
                    onClick={() => setDarkLocal(true)}
                    className={cn(
                      "flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors",
                      darkLocal ? "bg-neutral-800 text-white shadow-xs" : "text-neutral-500",
                    )}
                  >
                    <Moon className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!sidebarCollapsed && (
              <>
                <div className="flex items-center gap-2 rounded-lg px-2 py-1 text-[12px] text-neutral-600 dark:text-neutral-400">
                  <Headphones className="size-3.5" />
                  Support
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2 py-1 text-[12px] text-neutral-600 dark:text-neutral-400">
                  <Settings className="size-3.5" />
                  Settings
                </div>
                <div className="mt-1 flex items-center justify-between rounded-xl bg-[#ececef]/90 px-2 py-1.5 dark:bg-white/[0.06]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1470ff] text-xs font-bold text-white">
                      b
                    </span>
                    <div className="min-w-0 leading-tight">
                      <div className="truncate text-[11.5px] font-semibold">Board team</div>
                      <div className="truncate text-[10.5px] text-neutral-500 dark:text-neutral-400">hi@boardui.com</div>
                    </div>
                  </div>
                  <ChevronDown className="size-3.5 shrink-0 text-neutral-400" />
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Main Scrollable Content */}
        <main className="min-w-0 flex-1 overflow-y-auto px-5 py-3.5">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
            <span className="flex size-4 items-center justify-center rounded-full bg-sky-200 text-[9px] font-bold text-sky-800">
              B
            </span>
            <span>Board team</span>
            <span className="text-neutral-300 dark:text-neutral-600">›</span>
            <span className="flex size-4 items-center justify-center rounded-full bg-neutral-200 text-[9px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
              M
            </span>
            <span>Mertcan</span>
            <span className="text-neutral-300 dark:text-neutral-600">›</span>
            <Megaphone className="size-3.5 text-neutral-500" />
            <span className="font-medium text-neutral-700 dark:text-neutral-200">Marketing</span>
          </div>

          {/* Header */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-[20px] font-semibold tracking-tight">Marketing</h1>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Notifications"
                className="relative inline-flex size-8.5 cursor-pointer items-center justify-center rounded-xl border border-neutral-200/90 bg-white text-neutral-700 shadow-2xs hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#171920] dark:text-neutral-200"
              >
                <Bell className="size-4" />
                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[9.5px] font-bold text-white">
                  5
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={cn(
                  "inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium shadow-2xs transition-colors",
                  showFilters || channelFilter !== "all"
                    ? "border-blue-500/40 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                    : "border-neutral-200/90 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#171920] dark:text-neutral-200",
                )}
              >
                <ListFilter className="size-3.5" />
                Filters
              </button>

              <button
                type="button"
                onClick={() => setShowNewCampaign(true)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1470ff] px-3.5 text-[12.5px] font-medium text-white shadow-[0_2px_8px_rgba(20,112,255,0.28)] transition-colors hover:bg-[#0d5ee0]"
              >
                <Plus className="size-3.5" />
                New campaign
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-black/[0.05] bg-[#f7f7f8] px-3.5 py-2 text-xs dark:border-white/[0.06] dark:bg-[#15171d]">
              <span className="mr-1 font-medium text-neutral-500">Channel:</span>
              {[
                { id: "all", label: "All channels" },
                { id: "google", label: "Google Ads" },
                { id: "meta", label: "Meta" },
                { id: "x", label: "X Ads" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChannelFilter(c.id)}
                  className={cn(
                    "cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors",
                    channelFilter === c.id
                      ? "bg-[#1470ff] text-white"
                      : "bg-white text-neutral-600 hover:bg-neutral-100 dark:bg-white/[0.07] dark:text-neutral-300",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {/* Row 1: 4-Column KPI Row */}
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Ad spend",
                value: `$${(24380 + extraSpend).toLocaleString("en-US")}`,
                delta: "+8.4%",
                positive: true,
                icon: BadgeDollarSign,
              },
              { label: "Impressions", value: "1.94M", delta: "+12.6%", positive: true, icon: Eye },
              { label: "Conversions", value: "1,286", delta: "+5.2%", positive: true, icon: UserCheck },
              { label: "Cost per click", value: "$1.24", delta: "-3.1%", positive: false, icon: MousePointer2 },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-3.5 dark:border-white/[0.06] dark:bg-[#15171d]"
                >
                  <Icon className="size-4 text-neutral-800 dark:text-neutral-200" />
                  <div className="mt-3 text-[12px] text-neutral-500 dark:text-neutral-400">{kpi.label}</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-[22px] font-semibold tracking-tight tabular-nums">{kpi.value}</span>
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                        kpi.positive
                          ? "bg-[#caf766] text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]"
                          : "bg-[#ffc4ce] text-[#83152a] dark:bg-rose-500/25 dark:text-rose-300",
                      )}
                    >
                      {kpi.delta}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Row 2: 3-Column Bento Insights */}
          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
            {/* Card 1: Acquisition Funnel */}
            <section className="flex flex-col justify-between rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Acquisition funnel</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">{funnel.totalLabel}</span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {funnel.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "funnel" ? null : "funnel")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {funnel.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "funnel" && (
                    <div className="absolute top-8 right-0 z-20 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(["30d", "7d", "90d"] as RangeKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setFunnelRange(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {FUNNEL_DATA[k].label}
                          {funnelRange === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Layered SVG Funnel */}
              <div className="relative my-3">
                <svg viewBox="0 0 280 132" className="h-[132px] w-full overflow-hidden rounded-lg">
                  {funnelShapes.map((st) => {
                    const dimmed = hoveredStage !== null && hoveredStage !== st.index;
                    return (
                      <g
                        key={st.id}
                        className="cursor-pointer transition-opacity duration-150"
                        opacity={dimmed ? 0.35 : 1}
                        onMouseEnter={() => setHoveredStage(st.index)}
                        onMouseLeave={() => setHoveredStage(null)}
                      >
                        <path d={st.halo2Path} fill={st.halo2} fillOpacity={0.65} />
                        <path d={st.halo1Path} fill={st.halo1} fillOpacity={0.75} />
                        <path d={st.corePath} fill={st.color} />
                        {st.index < 3 && (
                          <line x1={st.sepX} x2={st.sepX} y1={0} y2={132} stroke="white" strokeWidth={1.8} />
                        )}
                        {/* White Pill Percentage */}
                        <rect
                          x={st.cx - 19}
                          y={55}
                          width={38}
                          height={21}
                          rx={10.5}
                          fill="white"
                          fillOpacity={0.95}
                        />
                        <text
                          x={st.cx}
                          y={69}
                          textAnchor="middle"
                          className="fill-neutral-900 text-[10.5px] font-semibold tabular-nums"
                        >
                          {st.pct}%
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {hoveredStage !== null && (
                  <div className="pointer-events-none absolute -top-2 right-1 rounded-lg border border-black/[0.08] bg-white px-2 py-0.5 text-[10.5px] font-medium shadow-md dark:border-white/10 dark:bg-[#1e212a]">
                    {funnel.stages[hoveredStage].label}: {funnel.stages[hoveredStage].count} ({funnel.stages[hoveredStage].pct}%)
                  </div>
                )}
              </div>

              {/* Bottom 4 Stage Stat Mini-Cards */}
              <div className="grid grid-cols-4 gap-1.5">
                {funnel.stages.map((st, idx) => (
                  <div
                    key={st.id}
                    onMouseEnter={() => setHoveredStage(idx)}
                    onMouseLeave={() => setHoveredStage(null)}
                    className={cn(
                      "cursor-pointer rounded-xl bg-white p-2 shadow-2xs transition-all dark:bg-[#1c1f28]",
                      hoveredStage === idx && "ring-1 ring-neutral-400",
                    )}
                  >
                    <div className="flex items-center gap-1 text-[10.5px] text-neutral-500 dark:text-neutral-400">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: st.color }} />
                      <span className="truncate">{st.short}</span>
                    </div>
                    <div className="mt-0.5 text-[12px] font-semibold tabular-nums">{st.count}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Card 2: Spend by Channel (Semi-circle Segmented Gauge) */}
            <section className="flex flex-col justify-between rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Spend by channel</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">{gauge.total}</span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {gauge.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "gauge" ? null : "gauge")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {gauge.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "gauge" && (
                    <div className="absolute top-8 right-0 z-20 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(["30d", "7d", "90d"] as RangeKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setGaugeRange(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {GAUGE_DATA[k].label}
                          {gaugeRange === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="my-1 flex justify-center">
                <svg viewBox="0 0 260 148" className="h-[144px] w-[248px]">
                  {gaugeArcs.map((arc) => {
                    const active = activeSegment.id === arc.id;
                    return (
                      <path
                        key={arc.id}
                        d={arc.d}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth={active ? 24 : 21}
                        strokeLinecap="round"
                        opacity={active ? 1 : 0.78}
                        className="cursor-pointer transition-all duration-150"
                        onMouseEnter={() => setActiveSegmentId(arc.id)}
                        onClick={() => setActiveSegmentId(arc.id)}
                      />
                    );
                  })}
                  <text
                    x={130}
                    y={114}
                    textAnchor="middle"
                    className="fill-neutral-900 text-[28px] font-semibold tracking-tight tabular-nums dark:fill-white"
                  >
                    {activeSegment.pct}%
                  </text>
                  <text x={130} y={132} textAnchor="middle" className="fill-neutral-400 text-[11px]">
                    {activeSegment.name}
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                {gauge.segments.map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onMouseEnter={() => setActiveSegmentId(seg.id)}
                    onClick={() => setActiveSegmentId(seg.id)}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-0.5 transition-opacity",
                      activeSegment.id !== seg.id && "opacity-70 hover:opacity-100",
                    )}
                  >
                    <span className="size-2 shrink-0 rounded-full" style={{ background: seg.color }} />
                    <span className="text-neutral-500 dark:text-neutral-400">{seg.name}</span>
                    <span className="font-semibold tabular-nums">{seg.amount}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Card 3: Tabbed Channel / Campaign / Landing Bar List */}
            <section className="flex flex-col justify-between rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div>
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-2 dark:border-white/[0.08]">
                  <div className="flex items-center gap-3 text-[12px] font-medium">
                    {[
                      { id: "channels", label: "Channels" },
                      { id: "campaigns", label: "Campaigns" },
                      { id: "landing", label: "Landing p..." },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setListTab(t.id as ListTab);
                          setListExpanded(false);
                        }}
                        className={cn(
                          "relative -mb-[9px] cursor-pointer pb-2 transition-colors",
                          listTab === t.id
                            ? "border-b-2 border-[#1470ff] text-[#1470ff]"
                            : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">SESSIONS</span>
                </div>

                <div className="mt-2.5 space-y-1.5">
                  {activeRows.map((row, idx) => {
                    const faded = !listExpanded && idx === 4 && activeRows.length >= 5;
                    return (
                      <div
                        key={row.id}
                        className={cn(
                          "relative flex h-8.5 items-center justify-between overflow-hidden rounded-xl px-2.5 text-[12px] transition-opacity",
                          faded && "opacity-55",
                        )}
                      >
                        <div
                          className="absolute inset-y-0 left-0 rounded-xl bg-[#dce9fb] transition-all duration-300 dark:bg-blue-500/20"
                          style={{ width: `${row.barPct}%` }}
                        />
                        <div className="relative z-10 flex min-w-0 items-center gap-2">
                          <span className="flex size-4.5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-neutral-700 dark:text-neutral-200">
                            {row.badge === "mail" ? (
                              <Mail className="size-3.5" />
                            ) : row.badge === "web" ? (
                              <Globe className="size-3.5" />
                            ) : (
                              row.badge
                            )}
                          </span>
                          <span className="truncate font-medium">{row.label}</span>
                        </div>
                        <span className="relative z-10 font-semibold tabular-nums">{row.pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-1.5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setListExpanded((v) => !v)}
                  aria-label={listExpanded ? "Collapse list" : "Expand list"}
                  className="inline-flex h-6 w-9 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-white text-neutral-500 shadow-2xs hover:bg-neutral-50 dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-300"
                >
                  <ChevronDown className={cn("size-3.5 transition-transform", listExpanded && "rotate-180")} />
                </button>
              </div>
            </section>
          </div>

          {/* Row 3: 2-Column Bottom Charts (ROAS Combo + Visitors Multi-Series Area) */}
          <div className="mt-3 grid grid-cols-1 gap-3 pb-2 lg:grid-cols-2">
            {/* Left: Ad spend · ROAS 3.6x Combo Bar + Line */}
            <section className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">
                    Ad spend · ROAS {roasData.roasAvg}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">{roasData.total}</span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {roasData.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "roas" ? null : "roas")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {roasData.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "roas" && (
                    <div className="absolute top-8 right-0 z-20 w-28 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(["this-year", "last-year"] as YearKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setRoasYear(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {ROAS_YEAR_DATA[k].label}
                          {roasYear === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mt-2">
                <svg viewBox="0 0 470 172" className="h-[168px] w-full overflow-visible">
                  {/* Horizontal Grid + Dual Y-Axis Labels */}
                  {[
                    { pct: 0, l: "0", r: "0.0x" },
                    { pct: 33.3, l: "8.5K", r: "2.0x" },
                    { pct: 66.6, l: "17K", r: "4.0x" },
                    { pct: 100, l: "25.5K", r: "6.0x" },
                  ].map((t) => {
                    const y = 148 - (t.pct / 100) * 134;
                    return (
                      <g key={t.l}>
                        <line
                          x1={38}
                          x2={430}
                          y1={y}
                          y2={y}
                          stroke="currentColor"
                          strokeDasharray="2 3"
                          className="text-neutral-300/70 dark:text-white/[0.08]"
                        />
                        <text x={32} y={y + 3} textAnchor="end" className="fill-neutral-400 text-[9.5px] tabular-nums">
                          {t.l}
                        </text>
                        <text x={436} y={y + 3} textAnchor="start" className="fill-neutral-400 text-[9.5px] tabular-nums">
                          {t.r}
                        </text>
                      </g>
                    );
                  })}

                  {/* Lime Rounded Bars */}
                  {roasData.spend.map((val, i) => {
                    const slotW = (430 - 38) / 12;
                    const barW = 16;
                    const x = 38 + i * slotW + (slotW - barW) / 2;
                    const h = (val / 25.5) * 134;
                    const y = 148 - h;
                    const active = hoveredRoasIdx === i;
                    return (
                      <g
                        key={MONTHS[i]}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredRoasIdx(i)}
                        onMouseLeave={() => setHoveredRoasIdx(null)}
                      >
                        <rect x={38 + i * slotW} y={10} width={slotW} height={142} fill="transparent" />
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={h}
                          rx={6}
                          fill={active ? "#6cc400" : "#84e100"}
                          className="transition-colors"
                        />
                        <text
                          x={x + barW / 2}
                          y={164}
                          textAnchor="middle"
                          className={cn(
                            "text-[9.5px]",
                            active ? "fill-neutral-900 font-semibold dark:fill-white" : "fill-neutral-400",
                          )}
                        >
                          {MONTHS[i]}
                        </text>
                      </g>
                    );
                  })}

                  {/* Overlaid Blue ROAS Line with White Halo */}
                  {(() => {
                    const slotW = (430 - 38) / 12;
                    const pts = roasData.roas.map((v, i) => ({
                      x: 38 + i * slotW + slotW / 2,
                      y: 148 - (v / 6.0) * 134,
                    }));
                    const d = smoothPath(pts);
                    return (
                      <g className="pointer-events-none">
                        <path d={d} fill="none" stroke="white" strokeWidth={4.5} strokeLinecap="round" opacity={0.9} />
                        <path d={d} fill="none" stroke="#2563eb" strokeWidth={2.2} strokeLinecap="round" />
                        {pts.map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredRoasIdx === i ? 4.5 : 3}
                            fill="#2563eb"
                            stroke="white"
                            strokeWidth={1.6}
                          />
                        ))}
                      </g>
                    );
                  })()}
                </svg>

                {hoveredRoasIdx !== null && (
                  <div className="pointer-events-none absolute top-1 left-12 rounded-xl border border-black/[0.08] bg-white/95 px-2.5 py-1 text-[11px] shadow-md dark:border-white/10 dark:bg-[#1e212a]/95">
                    <span className="font-semibold">{MONTHS[hoveredRoasIdx]}</span>
                    <span className="mx-1.5 text-neutral-300">·</span>
                    <span>Spend ${roasData.spend[hoveredRoasIdx]}K</span>
                    <span className="mx-1.5 text-neutral-300">·</span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      ROAS {roasData.roas[hoveredRoasIdx]}x
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* Right: Visitors Multi-Series Area Chart */}
            <section className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Visitors</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">{visitorsData.total}</span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {visitorsData.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "visitors" ? null : "visitors")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {visitorsData.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "visitors" && (
                    <div className="absolute top-8 right-0 z-20 w-28 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(["this-year", "last-year"] as YearKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setVisitorsYear(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {VISITORS_YEAR_DATA[k].label}
                          {visitorsYear === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mt-2">
                <svg viewBox="0 0 470 172" className="h-[168px] w-full overflow-visible">
                  <defs>
                    <linearGradient id="bmf-grad-purple" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="bmf-grad-blue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="bmf-grad-green" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#84cc16" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#84cc16" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>

                  {[
                    { v: 0, label: "0" },
                    { v: 5.5, label: "5.5K" },
                    { v: 11, label: "11K" },
                    { v: 16.5, label: "16.5K" },
                  ].map((t) => {
                    const y = 148 - (t.v / 16.5) * 136;
                    return (
                      <g key={t.label}>
                        <line
                          x1={36}
                          x2={450}
                          y1={y}
                          y2={y}
                          stroke="currentColor"
                          strokeDasharray="2 3"
                          className="text-neutral-300/70 dark:text-white/[0.08]"
                        />
                        <text x={30} y={y + 3} textAnchor="end" className="fill-neutral-400 text-[9.5px] tabular-nums">
                          {t.label}
                        </text>
                      </g>
                    );
                  })}

                  <path d={visitorsGeometry.paidArea} fill="url(#bmf-grad-purple)" />
                  <path d={visitorsGeometry.organicArea} fill="url(#bmf-grad-blue)" />
                  <path d={visitorsGeometry.directArea} fill="url(#bmf-grad-green)" />

                  <path d={visitorsGeometry.paidLine} fill="none" stroke="#9333ea" strokeWidth={1.8} />
                  <path d={visitorsGeometry.organicLine} fill="none" stroke="#2563eb" strokeWidth={1.8} />
                  <path d={visitorsGeometry.directLine} fill="none" stroke="#65a30d" strokeWidth={1.8} />

                  {/* Hover columns & guide */}
                  {MONTHS.map((m, i) => {
                    const pt = visitorsGeometry.paidPts[i];
                    const slot = (450 - 36) / 11;
                    const active = hoveredVisitorIdx === i;
                    return (
                      <g
                        key={m}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredVisitorIdx(i)}
                        onMouseLeave={() => setHoveredVisitorIdx(null)}
                      >
                        <rect x={pt.x - slot / 2} y={10} width={slot} height={144} fill="transparent" />
                        {active && (
                          <>
                            <line
                              x1={pt.x}
                              x2={pt.x}
                              y1={12}
                              y2={148}
                              stroke="#94a3b8"
                              strokeDasharray="2 2"
                              strokeWidth={1}
                            />
                            <circle cx={pt.x} cy={pt.y} r={3.5} fill="#9333ea" stroke="white" strokeWidth={1.5} />
                            <circle
                              cx={visitorsGeometry.organicPts[i].x}
                              cy={visitorsGeometry.organicPts[i].y}
                              r={3.5}
                              fill="#2563eb"
                              stroke="white"
                              strokeWidth={1.5}
                            />
                            <circle
                              cx={visitorsGeometry.directPts[i].x}
                              cy={visitorsGeometry.directPts[i].y}
                              r={3.5}
                              fill="#65a30d"
                              stroke="white"
                              strokeWidth={1.5}
                            />
                          </>
                        )}
                        <text
                          x={pt.x}
                          y={164}
                          textAnchor="middle"
                          className={cn(
                            "text-[9.5px]",
                            active ? "fill-neutral-900 font-semibold dark:fill-white" : "fill-neutral-400",
                          )}
                        >
                          {m}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {hoveredVisitorIdx !== null && (
                  <div className="pointer-events-none absolute top-1 left-12 flex items-center gap-2.5 rounded-xl border border-black/[0.08] bg-white/95 px-2.5 py-1 text-[11px] shadow-md dark:border-white/10 dark:bg-[#1e212a]/95">
                    <span className="font-semibold">{MONTHS[hoveredVisitorIdx]}</span>
                    <span className="text-purple-600 tabular-nums dark:text-purple-400">
                      Paid {visitorsData.paid[hoveredVisitorIdx]}K
                    </span>
                    <span className="text-blue-600 tabular-nums dark:text-blue-400">
                      Organic {visitorsData.organic[hoveredVisitorIdx]}K
                    </span>
                    <span className="text-lime-700 tabular-nums dark:text-lime-400">
                      Direct {visitorsData.direct[hoveredVisitorIdx]}K
                    </span>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* In-Frame New Campaign Modal */}
      {showNewCampaign && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-[1px]"
          onClick={() => setShowNewCampaign(false)}
        >
          <form
            onSubmit={handleCreateCampaign}
            onClick={(e) => e.stopPropagation()}
            className="w-[350px] rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xl dark:border-neutral-800 dark:bg-[#171920]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Create new campaign</h2>
              <button
                type="button"
                onClick={() => setShowNewCampaign(false)}
                className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <label className="block">
                <span className="text-neutral-500">Campaign name</span>
                <input
                  value={newCampName}
                  onChange={(e) => setNewCampName(e.target.value)}
                  placeholder="e.g. Summer Retargeting"
                  className="mt-1 h-8.5 w-full rounded-xl border border-neutral-200 bg-white px-2.5 dark:border-neutral-700 dark:bg-[#1e212a]"
                />
              </label>
              <label className="block">
                <span className="text-neutral-500">Monthly budget (USD)</span>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={newCampBudget}
                  onChange={(e) => setNewCampBudget(e.target.value)}
                  className="mt-1 h-8.5 w-full rounded-xl border border-neutral-200 bg-white px-2.5 tabular-nums dark:border-neutral-700 dark:bg-[#1e212a]"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewCampaign(false)}
                className="cursor-pointer rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#1470ff] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0d5ee0]"
              >
                Launch campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
