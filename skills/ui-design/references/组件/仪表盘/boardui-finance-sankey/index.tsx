// 自建仿制：参考 https://www.boardui.com/templates/finance，不是原作代码
// 按原站截图与候选清单说明实现：BoardUI 苹果风 Finance 仪表盘（可折叠侧栏 + 浅暗切换 + 4 列资产 KPI + 通栏交互式现金流桑基图 + 底部三列多维图表）

import { useMemo, useState } from "react";
import {
  Bell,
  Calendar,
  CandlestickChart,
  Check,
  ChevronDown,
  ChevronsUpDown,
  CreditCard,
  Headphones,
  Home,
  Image as ImageIcon,
  Landmark,
  LayoutGrid,
  ListFilter,
  Megaphone,
  MessageSquare,
  Moon,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  Wallet,
  X,
  HandCoins,
} from "lucide-react";
import { cn } from "@/lib/utils";

type PeriodKey = "this-month" | "last-month" | "this-quarter" | "this-year";
type SpendPeriodKey = "this-month" | "last-month" | "last-3m";
type PortfolioPeriodKey = "ytd" | "1y" | "all";
type HeatmapPeriodKey = "12w" | "6w";

interface SankeySource {
  id: string;
  label: string;
  amount: number;
  color: string;
  ribbonColor: string;
}

interface SankeyTarget {
  id: string;
  label: string;
  pct: number;
  amount: number;
}

interface SankeyFlow {
  from: string;
  to: string;
  amount: number;
}

interface PeriodDataset {
  label: string;
  balance: number;
  balanceDelta: string;
  income: number;
  incomeDelta: string;
  expenses: number;
  expensesDelta: string;
  invested: number;
  investedDelta: string;
  sources: { id: string; label: string; amount: number; color: string; ribbonColor: string }[];
  flows: SankeyFlow[];
}

const PERIOD_DATA: Record<PeriodKey, PeriodDataset> = {
  "this-month": {
    label: "This month",
    balance: 84230,
    balanceDelta: "+3.2%",
    income: 18420,
    incomeDelta: "+6.1%",
    expenses: 9140,
    expensesDelta: "+2.4%",
    invested: 32400,
    investedDelta: "+8.4%",
    sources: [
      { id: "salary", label: "Salary", amount: 12400, color: "#00c97e", ribbonColor: "#10d48a" },
      { id: "freelance", label: "Freelance", amount: 3800, color: "#3b82f6", ribbonColor: "#60a5fa" },
      { id: "dividends", label: "Dividends", amount: 2220, color: "#c084fc", ribbonColor: "#c084fc" },
    ],
    flows: [
      { from: "salary", to: "housing", amount: 2580 },
      { from: "salary", to: "groceries", amount: 1290 },
      { from: "salary", to: "transport", amount: 550 },
      { from: "salary", to: "investing", amount: 3760 },
      { from: "salary", to: "savings", amount: 4220 },
      { from: "freelance", to: "subscriptions", amount: 370 },
      { from: "freelance", to: "dining", amount: 920 },
      { from: "freelance", to: "investing", amount: 1410 },
      { from: "freelance", to: "savings", amount: 1100 },
      { from: "dividends", to: "investing", amount: 1460 },
      { from: "dividends", to: "savings", amount: 760 },
    ],
  },
  "last-month": {
    label: "Last month",
    balance: 81610,
    balanceDelta: "+2.1%",
    income: 17360,
    incomeDelta: "+4.2%",
    expenses: 8920,
    expensesDelta: "+1.8%",
    invested: 29890,
    investedDelta: "+5.9%",
    sources: [
      { id: "salary", label: "Salary", amount: 12400, color: "#00c97e", ribbonColor: "#10d48a" },
      { id: "freelance", label: "Freelance", amount: 3120, color: "#3b82f6", ribbonColor: "#60a5fa" },
      { id: "dividends", label: "Dividends", amount: 1840, color: "#c084fc", ribbonColor: "#c084fc" },
    ],
    flows: [
      { from: "salary", to: "housing", amount: 2580 },
      { from: "salary", to: "groceries", amount: 1380 },
      { from: "salary", to: "transport", amount: 610 },
      { from: "salary", to: "investing", amount: 3530 },
      { from: "salary", to: "savings", amount: 4300 },
      { from: "freelance", to: "subscriptions", amount: 350 },
      { from: "freelance", to: "dining", amount: 880 },
      { from: "freelance", to: "investing", amount: 1140 },
      { from: "freelance", to: "savings", amount: 750 },
      { from: "dividends", to: "investing", amount: 1220 },
      { from: "dividends", to: "savings", amount: 620 },
    ],
  },
  "this-quarter": {
    label: "This quarter",
    balance: 84230,
    balanceDelta: "+7.8%",
    income: 53840,
    incomeDelta: "+9.4%",
    expenses: 26710,
    expensesDelta: "+3.1%",
    invested: 32400,
    investedDelta: "+11.2%",
    sources: [
      { id: "salary", label: "Salary", amount: 37200, color: "#00c97e", ribbonColor: "#10d48a" },
      { id: "freelance", label: "Freelance", amount: 10940, color: "#3b82f6", ribbonColor: "#60a5fa" },
      { id: "dividends", label: "Dividends", amount: 5700, color: "#c084fc", ribbonColor: "#c084fc" },
    ],
    flows: [
      { from: "salary", to: "housing", amount: 7740 },
      { from: "salary", to: "groceries", amount: 3920 },
      { from: "salary", to: "transport", amount: 1680 },
      { from: "salary", to: "investing", amount: 11860 },
      { from: "salary", to: "savings", amount: 12000 },
      { from: "freelance", to: "subscriptions", amount: 1110 },
      { from: "freelance", to: "dining", amount: 2640 },
      { from: "freelance", to: "investing", amount: 4290 },
      { from: "freelance", to: "savings", amount: 2900 },
      { from: "dividends", to: "investing", amount: 3900 },
      { from: "dividends", to: "savings", amount: 1800 },
    ],
  },
  "this-year": {
    label: "This year",
    balance: 84230,
    balanceDelta: "+18.6%",
    income: 214600,
    incomeDelta: "+14.3%",
    expenses: 104200,
    expensesDelta: "+4.6%",
    invested: 32400,
    investedDelta: "+22.4%",
    sources: [
      { id: "salary", label: "Salary", amount: 148800, color: "#00c97e", ribbonColor: "#10d48a" },
      { id: "freelance", label: "Freelance", amount: 42600, color: "#3b82f6", ribbonColor: "#60a5fa" },
      { id: "dividends", label: "Dividends", amount: 23200, color: "#c084fc", ribbonColor: "#c084fc" },
    ],
    flows: [
      { from: "salary", to: "housing", amount: 30960 },
      { from: "salary", to: "groceries", amount: 15200 },
      { from: "salary", to: "transport", amount: 6840 },
      { from: "salary", to: "investing", amount: 48600 },
      { from: "salary", to: "savings", amount: 47200 },
      { from: "freelance", to: "subscriptions", amount: 4440 },
      { from: "freelance", to: "dining", amount: 10860 },
      { from: "freelance", to: "investing", amount: 16200 },
      { from: "freelance", to: "savings", amount: 11100 },
      { from: "dividends", to: "investing", amount: 15600 },
      { from: "dividends", to: "savings", amount: 7600 },
    ],
  },
};

const TARGET_META: { id: string; label: string }[] = [
  { id: "housing", label: "Housing" },
  { id: "groceries", label: "Groceries" },
  { id: "transport", label: "Transport" },
  { id: "subscriptions", label: "Subscriptions" },
  { id: "dining", label: "Dining" },
  { id: "investing", label: "Investing" },
  { id: "savings", label: "Savings" },
];

const SPENDING_CATEGORIES: Record<
  SpendPeriodKey,
  {
    label: string;
    total: number;
    delta: string;
    items: { name: string; amount: number; pct: number; color: string }[];
  }
> = {
  "this-month": {
    label: "This month",
    total: 5810,
    delta: "+2.4%",
    items: [
      { name: "Housing", amount: 2580, pct: 76, color: "#facc15" },
      { name: "Groceries", amount: 1290, pct: 62, color: "#f472b6" },
      { name: "Dining", amount: 920, pct: 50, color: "#a855f7" },
      { name: "Transport", amount: 650, pct: 38, color: "#3b82f6" },
      { name: "Subscriptions", amount: 370, pct: 26, color: "#22c55e" },
    ],
  },
  "last-month": {
    label: "Last month",
    total: 5640,
    delta: "+1.5%",
    items: [
      { name: "Housing", amount: 2580, pct: 78, color: "#facc15" },
      { name: "Groceries", amount: 1340, pct: 65, color: "#f472b6" },
      { name: "Dining", amount: 810, pct: 44, color: "#a855f7" },
      { name: "Transport", amount: 560, pct: 34, color: "#3b82f6" },
      { name: "Subscriptions", amount: 350, pct: 24, color: "#22c55e" },
    ],
  },
  "last-3m": {
    label: "Last 3 months",
    total: 17120,
    delta: "+3.1%",
    items: [
      { name: "Housing", amount: 7740, pct: 80, color: "#facc15" },
      { name: "Groceries", amount: 3890, pct: 64, color: "#f472b6" },
      { name: "Dining", amount: 2620, pct: 48, color: "#a855f7" },
      { name: "Transport", amount: 1760, pct: 36, color: "#3b82f6" },
      { name: "Subscriptions", amount: 1110, pct: 25, color: "#22c55e" },
    ],
  },
};

const PORTFOLIO_DATA: Record<
  PortfolioPeriodKey,
  {
    label: string;
    returnPct: string;
    delta: string;
    points: { id: string; name: string; ticker: string; x: number; y: number; r: number; value: string; color: string; stroke: string }[];
  }
> = {
  ytd: {
    label: "Year to date",
    returnPct: "7%",
    delta: "+6.2%",
    points: [
      { id: "etf", name: "S&P 500 ETF", ticker: "VOO", x: 38, y: 8.4, r: 9.5, value: "$14,200", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "intl", name: "Global Index", ticker: "VXUS", x: 48, y: 11.4, r: 6.5, value: "$5,600", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "tech", name: "Growth Tech", ticker: "QQQ", x: 80, y: 14.7, r: 6.5, value: "$6,400", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "reit", name: "Real Estate", ticker: "VNQ", x: 93, y: 9.6, r: 5.5, value: "$2,800", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "bond", name: "Treasury Bond", ticker: "BND", x: 22, y: 4.4, r: 7, value: "$2,100", color: "#93c5fd", stroke: "#2563eb" },
      { id: "cash", name: "Money Market", ticker: "SPAXX", x: 64, y: 5.2, r: 5.5, value: "$1,300", color: "#fbcfe8", stroke: "#db2777" },
    ],
  },
  "1y": {
    label: "1 year",
    returnPct: "12.4%",
    delta: "+9.1%",
    points: [
      { id: "etf", name: "S&P 500 ETF", ticker: "VOO", x: 35, y: 11.8, r: 9.5, value: "$14,200", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "intl", name: "Global Index", ticker: "VXUS", x: 52, y: 9.2, r: 6.5, value: "$5,600", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "tech", name: "Growth Tech", ticker: "QQQ", x: 82, y: 15.6, r: 7, value: "$6,400", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "reit", name: "Real Estate", ticker: "VNQ", x: 88, y: 7.4, r: 5.5, value: "$2,800", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "bond", name: "Treasury Bond", ticker: "BND", x: 18, y: 4.8, r: 7, value: "$2,100", color: "#93c5fd", stroke: "#2563eb" },
      { id: "cash", name: "Money Market", ticker: "SPAXX", x: 62, y: 5.1, r: 5.5, value: "$1,300", color: "#fbcfe8", stroke: "#db2777" },
    ],
  },
  all: {
    label: "All time",
    returnPct: "24.8%",
    delta: "+14.5%",
    points: [
      { id: "etf", name: "S&P 500 ETF", ticker: "VOO", x: 40, y: 13.4, r: 10, value: "$14,200", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "intl", name: "Global Index", ticker: "VXUS", x: 50, y: 10.6, r: 6.5, value: "$5,600", color: "#a3e635", stroke: "#4d7c0f" },
      { id: "tech", name: "Growth Tech", ticker: "QQQ", x: 84, y: 15.8, r: 7.5, value: "$6,400", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "reit", name: "Real Estate", ticker: "VNQ", x: 91, y: 8.8, r: 5.5, value: "$2,800", color: "#d8b4fe", stroke: "#9333ea" },
      { id: "bond", name: "Treasury Bond", ticker: "BND", x: 20, y: 4.1, r: 6.5, value: "$2,100", color: "#93c5fd", stroke: "#2563eb" },
      { id: "cash", name: "Money Market", ticker: "SPAXX", x: 66, y: 6.4, r: 5.5, value: "$1,300", color: "#fbcfe8", stroke: "#db2777" },
    ],
  },
};

const HEATMAP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Deterministic 7 x 12 matrix matching the soft blue daily spending rhythm in the screenshot
const HEATMAP_MATRIX: number[][] = [
  [1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 2],
  [1, 2, 1, 2, 3, 2, 1, 1, 2, 1, 2, 1],
  [2, 3, 2, 1, 2, 3, 2, 1, 3, 2, 1, 2],
  [1, 2, 4, 2, 1, 2, 3, 2, 1, 3, 2, 1],
  [3, 2, 3, 4, 2, 3, 4, 2, 3, 2, 4, 3],
  [2, 4, 3, 2, 4, 2, 3, 4, 2, 3, 3, 4],
  [1, 2, 2, 3, 1, 2, 2, 3, 1, 2, 2, 1],
];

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

const NOTIFICATIONS = [
  { id: "n1", title: "Salary deposit received", meta: "+$6,200 · 2h ago" },
  { id: "n2", title: "Dividend payout (VOO)", meta: "+$410 · Yesterday" },
  { id: "n3", title: "Auto-invest transfer completed", meta: "$1,500 · 2d ago" },
  { id: "n4", title: "Rent payment cleared", meta: "-$2,580 · 4d ago" },
  { id: "n5", title: "Monthly savings goal reached", meta: "100% · 5d ago" },
];

function fmtCurrency(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

export default function BoardUIFinanceSankeyDemo() {
  const [darkLocal, setDarkLocal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("finance");
  const [period, setPeriod] = useState<PeriodKey>("this-month");
  const [spendPeriod, setSpendPeriod] = useState<SpendPeriodKey>("this-month");
  const [portfolioPeriod, setPortfolioPeriod] = useState<PortfolioPeriodKey>("ytd");
  const [heatmapPeriod, setHeatmapPeriod] = useState<HeatmapPeriodKey>("12w");

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddTx, setShowAddTx] = useState(false);

  // User-added transactions that live-update KPIs & Sankey
  const [addedTxs, setAddedTxs] = useState<{ type: "income" | "expense"; source: string; target: string; amount: number }[]>([]);
  const [txType, setTxType] = useState<"income" | "expense">("income");
  const [txSource, setTxSource] = useState("freelance");
  const [txTarget, setTxTarget] = useState("savings");
  const [txAmount, setTxAmount] = useState("650");

  // Chart interactive states
  const [hoveredFlow, setHoveredFlow] = useState<string | null>(null);
  const [pinnedNode, setPinnedNode] = useState<string | null>(null);
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ day: number; week: number; amount: number } | null>(null);

  const dataset = PERIOD_DATA[period];

  const computed = useMemo(() => {
    const extraIncome = addedTxs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const extraExpense = addedTxs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

    const sources: SankeySource[] = dataset.sources.map((src) => {
      const add = addedTxs
        .filter((t) => t.type === "income" && t.source === src.id)
        .reduce((s, t) => s + t.amount, 0);
      return { ...src, amount: src.amount + add };
    });

    const flowsMap = new Map<string, number>();
    for (const f of dataset.flows) {
      flowsMap.set(`${f.from}->${f.to}`, f.amount);
    }
    for (const tx of addedTxs) {
      const key = `${tx.source}->${tx.target}`;
      flowsMap.set(key, (flowsMap.get(key) ?? 0) + tx.amount);
    }

    const flows: SankeyFlow[] = [];
    flowsMap.forEach((amount, k) => {
      const [from, to] = k.split("->");
      if (sourceFilter === "all" || sourceFilter === from) {
        flows.push({ from, to, amount });
      }
    });

    const filteredSources = sourceFilter === "all" ? sources : sources.filter((s) => s.id === sourceFilter);
    const totalFlow = flows.reduce((s, f) => s + f.amount, 0) || 1;

    const targets: SankeyTarget[] = TARGET_META.map((tm) => {
      const amt = flows.filter((f) => f.to === tm.id).reduce((s, f) => s + f.amount, 0);
      return { id: tm.id, label: tm.label, amount: amt, pct: Math.round((amt / totalFlow) * 100) };
    }).filter((t) => t.amount > 0);

    return {
      balance: dataset.balance + extraIncome - extraExpense,
      income: dataset.income + extraIncome,
      expenses: dataset.expenses + extraExpense,
      invested: dataset.invested + addedTxs.filter((t) => t.target === "investing").reduce((s, t) => s + t.amount, 0),
      sources: filteredSources,
      targets,
      flows,
      totalFlow,
    };
  }, [dataset, addedTxs, sourceFilter]);

  // Compute Sankey SVG geometry
  const sankeyLayout = useMemo(() => {
    const W = 1140;
    const H = 256;
    const leftX = 104;
    const rightX = 996;
    const nodeW = 9;
    const topPad = 14;
    const bottomPad = 14;
    const usableH = H - topPad - bottomPad;

    const srcGap = 14;
    const totalSrcGap = Math.max(0, computed.sources.length - 1) * srcGap;
    const srcAvailH = usableH - totalSrcGap;
    const srcTotal = computed.sources.reduce((s, x) => s + x.amount, 0) || 1;

    const srcBoxes: Record<string, { y: number; h: number; cursor: number; item: SankeySource }> = {};
    let sy = topPad;
    for (const s of computed.sources) {
      const h = Math.max(16, (s.amount / srcTotal) * srcAvailH);
      srcBoxes[s.id] = { y: sy, h, cursor: sy, item: s };
      sy += h + srcGap;
    }

    const tgtGap = 10;
    const totalTgtGap = Math.max(0, computed.targets.length - 1) * tgtGap;
    const tgtAvailH = usableH - totalTgtGap;
    const tgtTotal = computed.targets.reduce((s, x) => s + x.amount, 0) || 1;

    const tgtBoxes: Record<string, { y: number; h: number; cursor: number; item: SankeyTarget }> = {};
    let ty = topPad;
    for (const t of computed.targets) {
      const h = Math.max(6, (t.amount / tgtTotal) * tgtAvailH);
      tgtBoxes[t.id] = { y: ty, h, cursor: ty, item: t };
      ty += h + tgtGap;
    }

    // Order flows by source order then target order for minimal crossing
    const srcIdx = Object.fromEntries(computed.sources.map((s, i) => [s.id, i]));
    const tgtIdx = Object.fromEntries(computed.targets.map((t, i) => [t.id, i]));
    const orderedFlows = [...computed.flows].sort((a, b) => {
      const ds = (srcIdx[a.from] ?? 0) - (srcIdx[b.from] ?? 0);
      return ds !== 0 ? ds : (tgtIdx[a.to] ?? 0) - (tgtIdx[b.to] ?? 0);
    });

    const ribbons = orderedFlows
      .map((f) => {
        const sb = srcBoxes[f.from];
        const tb = tgtBoxes[f.to];
        if (!sb || !tb) return null;
        const sh = (f.amount / sb.item.amount) * sb.h;
        const th = (f.amount / tb.item.amount) * tb.h;
        const y0Top = sb.cursor;
        const y0Bot = sb.cursor + sh;
        const y1Top = tb.cursor;
        const y1Bot = tb.cursor + th;
        sb.cursor += sh;
        tb.cursor += th;

        const x0 = leftX + nodeW;
        const x1 = rightX;
        const cx = (x0 + x1) / 2;
        const d = [
          `M ${x0} ${y0Top}`,
          `C ${cx} ${y0Top}, ${cx} ${y1Top}, ${x1} ${y1Top}`,
          `L ${x1} ${y1Bot}`,
          `C ${cx} ${y1Bot}, ${cx} ${y0Bot}, ${x0} ${y0Bot}`,
          "Z",
        ].join(" ");

        return {
          key: `${f.from}->${f.to}`,
          from: f.from,
          to: f.to,
          fromLabel: sb.item.label,
          toLabel: tb.item.label,
          amount: f.amount,
          pct: ((f.amount / computed.totalFlow) * 100).toFixed(1),
          color: sb.item.ribbonColor,
          midX: cx,
          midY: (y0Top + y0Bot + y1Top + y1Bot) / 4,
          d,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return { W, H, leftX, rightX, nodeW, srcBoxes, tgtBoxes, ribbons };
  }, [computed]);

  const activeFlowInfo = useMemo(() => {
    if (!hoveredFlow) return null;
    return sankeyLayout.ribbons.find((r) => r.key === hoveredFlow) ?? null;
  }, [hoveredFlow, sankeyLayout.ribbons]);

  const spendingData = SPENDING_CATEGORIES[spendPeriod];
  const portfolioData = PORTFOLIO_DATA[portfolioPeriod];
  const heatmapWeeks = heatmapPeriod === "12w" ? 12 : 6;
  const heatmapTotal = heatmapPeriod === "12w" ? 4390 : 2140;

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(50, Number(txAmount) || 0);
    if (!amt) return;
    setAddedTxs((prev) => [...prev, { type: txType, source: txSource, target: txTarget, amount: amt }]);
    setShowAddTx(false);
    setTxAmount("650");
  };

  return (
    <div
      className={cn(
        "relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200/90 text-neutral-900 select-none dark:border-neutral-800",
        darkLocal ? "dark bg-[#0e1014] text-neutral-100" : "bg-white dark:bg-[#0e1014] dark:text-neutral-100",
      )}
      onClick={() => {
        if (openMenu) setOpenMenu(null);
        if (showNotifications) setShowNotifications(false);
      }}
    >
      <div className="flex h-full w-full">
        {/* Left Floating Soft-Gray Sidebar */}
        <aside
          className={cn(
            "m-2.5 flex shrink-0 flex-col rounded-2xl border border-black/[0.04] bg-[#f7f7f8] p-2.5 transition-[width] duration-200 dark:border-white/[0.06] dark:bg-[#15171d]",
            sidebarCollapsed ? "w-[60px]" : "w-[214px]",
          )}
        >
          {/* User Profile & Collapse */}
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
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/[0.05] hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <PanelLeft className="size-4" />
            </button>
          </div>

          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => setShowQuickSearch(true)}
            className={cn(
              "mt-2 flex cursor-pointer items-center rounded-xl bg-[#ececef] text-neutral-500 transition-colors hover:bg-[#e4e4e8] dark:bg-white/[0.07] dark:text-neutral-400 dark:hover:bg-white/[0.11]",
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
          </button>

          {/* Navigation */}
          <nav className="mt-2.5 flex-1 space-y-0.5 overflow-y-auto pr-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  title={item.label}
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

          {/* Footer: Theme toggle, Support, Settings, Workspace */}
          <div className="mt-2 space-y-1 border-t border-black/[0.04] pt-2 dark:border-white/[0.06]">
            {/* Light/Dark Pill Toggle */}
            <div className={cn("flex items-center", sidebarCollapsed ? "justify-center" : "px-1 pb-1")}>
              <div className="inline-flex items-center rounded-full bg-[#e9e9ec] p-0.5 dark:bg-white/10">
                <button
                  type="button"
                  aria-label="Light mode"
                  onClick={() => setDarkLocal(false)}
                  className={cn(
                    "flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors",
                    !darkLocal ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-400 hover:text-neutral-200",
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
                      darkLocal ? "bg-neutral-800 text-white shadow-xs" : "text-neutral-500 hover:text-neutral-900",
                    )}
                  >
                    <Moon className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!sidebarCollapsed && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveNav("finance")}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-[12px] text-neutral-600 hover:bg-black/[0.04] dark:text-neutral-400 dark:hover:bg-white/[0.06]"
                >
                  <Headphones className="size-3.5" />
                  Support
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav("finance")}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-[12px] text-neutral-600 hover:bg-black/[0.04] dark:text-neutral-400 dark:hover:bg-white/[0.06]"
                >
                  <Settings className="size-3.5" />
                  Settings
                </button>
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

        {/* Main Scrollable Content Area */}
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
            <Landmark className="size-3.5 text-neutral-500" />
            <span className="font-medium text-neutral-700 dark:text-neutral-200">
              {NAV_ITEMS.find((n) => n.id === activeNav)?.label ?? "Finance"}
            </span>
          </div>

          {/* Page Header */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight">Finance</h1>
              {activeNav !== "finance" && (
                <button
                  type="button"
                  onClick={() => setActiveNav("finance")}
                  className="cursor-pointer rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300"
                >
                  Previewing {NAV_ITEMS.find((n) => n.id === activeNav)?.label} · Return to Finance
                </button>
              )}
            </div>

            <div className="relative flex items-center gap-2">
              {/* Notification Bell */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setShowNotifications((v) => !v)}
                  className="relative inline-flex size-8.5 cursor-pointer items-center justify-center rounded-xl border border-neutral-200/90 bg-white text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#171920] dark:text-neutral-200"
                >
                  <Bell className="size-4" />
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[9.5px] font-bold text-white">
                    {NOTIFICATIONS.length}
                  </span>
                </button>
                {showNotifications && (
                  <div className="absolute top-10 right-0 z-30 w-64 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-xl dark:border-neutral-800 dark:bg-[#181a21]">
                    <div className="mb-1.5 flex items-center justify-between px-1.5">
                      <span className="text-xs font-semibold">Finance alerts</span>
                      <span className="text-[10.5px] text-neutral-400">5 unread</span>
                    </div>
                    <div className="space-y-1">
                      {NOTIFICATIONS.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl px-2 py-1.5 text-xs hover:bg-neutral-100 dark:hover:bg-white/[0.06]"
                        >
                          <div className="font-medium">{n.title}</div>
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{n.meta}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Filters Toggle */}
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={cn(
                  "inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium shadow-2xs transition-colors",
                  showFilters || sourceFilter !== "all"
                    ? "border-blue-500/40 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300"
                    : "border-neutral-200/90 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#171920] dark:text-neutral-200",
                )}
              >
                <ListFilter className="size-3.5" />
                Filters
                {sourceFilter !== "all" && <span className="size-1.5 rounded-full bg-blue-600" />}
              </button>

              {/* Add Transaction CTA */}
              <button
                type="button"
                onClick={() => setShowAddTx(true)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1470ff] px-3.5 text-[12.5px] font-medium text-white shadow-[0_2px_8px_rgba(20,112,255,0.28)] transition-colors hover:bg-[#0d5ee0]"
              >
                <Plus className="size-3.5" />
                Add transaction
              </button>
            </div>
          </div>

          {/* Expandable Filter Bar */}
          {showFilters && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.05] bg-[#f7f7f8] px-3.5 py-2 text-xs dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-medium text-neutral-500">Income stream:</span>
                {[
                  { id: "all", label: "All streams" },
                  { id: "salary", label: "Salary" },
                  { id: "freelance", label: "Freelance" },
                  { id: "dividends", label: "Dividends" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSourceFilter(opt.id)}
                    className={cn(
                      "cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors",
                      sourceFilter === opt.id
                        ? "bg-[#1470ff] text-white"
                        : "bg-white text-neutral-600 hover:bg-neutral-100 dark:bg-white/[0.07] dark:text-neutral-300",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {sourceFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setSourceFilter("all")}
                  className="cursor-pointer text-[11.5px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Reset
                </button>
              )}
            </div>
          )}

          {/* Row 1: 4-Column KPI Stat Cards */}
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Total balance",
                value: fmtCurrency(computed.balance),
                delta: dataset.balanceDelta,
                positive: true,
                icon: Wallet,
              },
              {
                label: "Income",
                value: fmtCurrency(computed.income),
                delta: dataset.incomeDelta,
                positive: true,
                icon: HandCoins,
              },
              {
                label: "Expenses",
                value: fmtCurrency(computed.expenses),
                delta: dataset.expensesDelta,
                positive: false,
                icon: CreditCard,
              },
              {
                label: "Invested",
                value: fmtCurrency(computed.invested),
                delta: dataset.investedDelta,
                positive: true,
                icon: CandlestickChart,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-3.5 transition-colors hover:bg-[#f2f3f5] dark:border-white/[0.06] dark:bg-[#15171d] dark:hover:bg-[#1a1d25]"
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

          {/* Row 2: Full-width Cash Flow Sankey Card */}
          <section className="mt-3 rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Cash flow</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-[22px] font-semibold tracking-tight tabular-nums">
                    {fmtCurrency(computed.totalFlow)}
                  </span>
                  <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[11px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                    {dataset.incomeDelta}
                  </span>
                  {pinnedNode && (
                    <button
                      type="button"
                      onClick={() => setPinnedNode(null)}
                      className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-600 shadow-2xs dark:bg-white/10 dark:text-neutral-300"
                    >
                      Pinned: {pinnedNode}
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Period Dropdown */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "sankey" ? null : "sankey")}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.07] bg-white px-2.5 text-[12px] font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                >
                  <Calendar className="size-3.5 text-neutral-400" />
                  {dataset.label}
                  <ChevronDown className="size-3.5 text-neutral-400" />
                </button>
                {openMenu === "sankey" && (
                  <div className="absolute top-9 right-0 z-20 w-36 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                    {(Object.keys(PERIOD_DATA) as PeriodKey[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setPeriod(k);
                          setOpenMenu(null);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs",
                          period === k
                            ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                            : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/5",
                        )}
                      >
                        {PERIOD_DATA[k].label}
                        {period === k && <Check className="size-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive SVG Sankey */}
            <div className="relative mt-2">
              <svg
                viewBox={`0 0 ${sankeyLayout.W} ${sankeyLayout.H}`}
                className="h-[230px] w-full overflow-visible"
                role="img"
                aria-label="Cash flow Sankey diagram"
              >
                {/* Ribbons */}
                {sankeyLayout.ribbons.map((r) => {
                  const isHighlighted =
                    hoveredFlow === r.key ||
                    (pinnedNode !== null && (r.from === pinnedNode || r.to === pinnedNode));
                  const isDimmed =
                    (hoveredFlow !== null && hoveredFlow !== r.key) ||
                    (pinnedNode !== null && r.from !== pinnedNode && r.to !== pinnedNode);
                  return (
                    <path
                      key={r.key}
                      d={r.d}
                      fill={r.color}
                      fillOpacity={isHighlighted ? 0.68 : isDimmed ? 0.1 : 0.36}
                      className="cursor-pointer transition-[fill-opacity] duration-150"
                      onMouseEnter={() => setHoveredFlow(r.key)}
                      onMouseLeave={() => setHoveredFlow(null)}
                      onClick={() => setPinnedNode((p) => (p === r.from ? null : r.from))}
                    />
                  );
                })}

                {/* Left Source Nodes */}
                {computed.sources.map((s) => {
                  const box = sankeyLayout.srcBoxes[s.id];
                  if (!box) return null;
                  const active = pinnedNode === s.id;
                  return (
                    <g
                      key={s.id}
                      className="cursor-pointer"
                      onClick={() => setPinnedNode((p) => (p === s.id ? null : s.id))}
                    >
                      <rect
                        x={sankeyLayout.leftX}
                        y={box.y}
                        width={sankeyLayout.nodeW}
                        height={box.h}
                        rx={4}
                        fill={s.color}
                        stroke={active ? "#111827" : "none"}
                        strokeWidth={active ? 1.5 : 0}
                      />
                      <text
                        x={sankeyLayout.leftX - 10}
                        y={box.y + box.h / 2 - 4}
                        textAnchor="end"
                        className="fill-neutral-800 text-[11.5px] font-medium dark:fill-neutral-200"
                      >
                        {s.label}
                      </text>
                      <text
                        x={sankeyLayout.leftX - 10}
                        y={box.y + box.h / 2 + 10}
                        textAnchor="end"
                        className="fill-neutral-400 text-[10.5px] tabular-nums"
                      >
                        {fmtCurrency(s.amount)}
                      </text>
                    </g>
                  );
                })}

                {/* Right Target Nodes */}
                {computed.targets.map((t) => {
                  const box = sankeyLayout.tgtBoxes[t.id];
                  if (!box) return null;
                  const active = pinnedNode === t.id;
                  return (
                    <g
                      key={t.id}
                      className="cursor-pointer"
                      onClick={() => setPinnedNode((p) => (p === t.id ? null : t.id))}
                    >
                      <rect
                        x={sankeyLayout.rightX}
                        y={box.y}
                        width={sankeyLayout.nodeW}
                        height={box.h}
                        rx={4}
                        fill={active ? "#1470ff" : "#9ca3af"}
                        className="transition-colors"
                      />
                      <text
                        x={sankeyLayout.rightX + sankeyLayout.nodeW + 10}
                        y={box.y + box.h / 2 + 4}
                        textAnchor="start"
                        className="fill-neutral-800 text-[11.5px] font-medium dark:fill-neutral-200"
                      >
                        {t.label}
                        <tspan className="fill-neutral-400 font-normal"> · {t.pct}%</tspan>
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Floating Hover Tooltip */}
              {activeFlowInfo && (
                <div
                  className="pointer-events-none absolute top-2 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-black/[0.08] bg-white/95 px-3 py-1.5 text-xs shadow-lg backdrop-blur-xs dark:border-white/10 dark:bg-[#1e212a]/95"
                >
                  <div className="flex items-center gap-2 font-medium">
                    <span className="size-2 rounded-full" style={{ background: activeFlowInfo.color }} />
                    <span>
                      {activeFlowInfo.fromLabel} → {activeFlowInfo.toLabel}
                    </span>
                    <span className="font-semibold tabular-nums">{fmtCurrency(activeFlowInfo.amount)}</span>
                    <span className="text-neutral-400">({activeFlowInfo.pct}%)</span>
                  </div>
                </div>
              )}

              <div className="mt-0.5 flex items-center justify-between text-[11px] text-neutral-400">
                <span>Income</span>
                <span>Spending</span>
              </div>
            </div>
          </section>

          {/* Row 3: 3-Column Bottom Visual Analytics */}
          <div className="mt-3 grid grid-cols-1 gap-3 pb-2 lg:grid-cols-3">
            {/* Card 1: Spending by category (Concentric radial arcs) */}
            <div className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Spending by category</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">
                      {fmtCurrency(spendingData.total)}
                    </span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {spendingData.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "spend" ? null : "spend")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {spendingData.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "spend" && (
                    <div className="absolute top-8 right-0 z-20 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(Object.keys(SPENDING_CATEGORIES) as SpendPeriodKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setSpendPeriod(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {SPENDING_CATEGORIES[k].label}
                          {spendPeriod === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-2 flex flex-col items-center">
                <svg viewBox="0 0 200 176" className="h-[152px] w-[180px]">
                  {spendingData.items.map((item, idx) => {
                    const radius = 74 - idx * 12;
                    const circumference = 2 * Math.PI * radius;
                    const dash = (item.pct / 100) * circumference;
                    const active = hoveredRing === idx;
                    const dimmed = hoveredRing !== null && hoveredRing !== idx;
                    return (
                      <g
                        key={item.name}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredRing(idx)}
                        onMouseLeave={() => setHoveredRing(null)}
                      >
                        <circle
                          cx={100}
                          cy={88}
                          r={radius}
                          fill="none"
                          stroke="currentColor"
                          className="text-neutral-200/80 dark:text-white/[0.08]"
                          strokeWidth={7.5}
                        />
                        <circle
                          cx={100}
                          cy={88}
                          r={radius}
                          fill="none"
                          stroke={item.color}
                          strokeWidth={active ? 9 : 7.5}
                          strokeLinecap="round"
                          strokeDasharray={`${dash} ${circumference}`}
                          transform="rotate(-90 100 88)"
                          opacity={dimmed ? 0.25 : 1}
                          className="transition-all duration-150"
                        />
                      </g>
                    );
                  })}
                  <text
                    x={100}
                    y={86}
                    textAnchor="middle"
                    className="fill-neutral-800 text-[12px] font-semibold tabular-nums dark:fill-neutral-100"
                  >
                    {hoveredRing !== null
                      ? fmtCurrency(spendingData.items[hoveredRing].amount)
                      : fmtCurrency(spendingData.total)}
                  </text>
                  <text x={100} y={99} textAnchor="middle" className="fill-neutral-400 text-[9.5px]">
                    {hoveredRing !== null ? spendingData.items[hoveredRing].name : "Total spent"}
                  </text>
                </svg>

                <div className="mt-1 flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-[10.5px] text-neutral-600 dark:text-neutral-400">
                  {spendingData.items.map((item, idx) => (
                    <button
                      key={item.name}
                      type="button"
                      onMouseEnter={() => setHoveredRing(idx)}
                      onMouseLeave={() => setHoveredRing(null)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 transition-opacity",
                        hoveredRing !== null && hoveredRing !== idx && "opacity-40",
                      )}
                    >
                      <span className="size-2 rounded-full" style={{ background: item.color }} />
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 2: Portfolio (Bubble / Scatter Chart) */}
            <div className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Portfolio</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">
                      {portfolioData.returnPct}
                    </span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      {portfolioData.delta}
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "portfolio" ? null : "portfolio")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {portfolioData.label}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "portfolio" && (
                    <div className="absolute top-8 right-0 z-20 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(Object.keys(PORTFOLIO_DATA) as PortfolioPeriodKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setPortfolioPeriod(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {PORTFOLIO_DATA[k].label}
                          {portfolioPeriod === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mt-2">
                <svg viewBox="0 0 260 165" className="h-[155px] w-full overflow-visible">
                  {/* Grid lines */}
                  {[0, 5, 10, 15].map((tick) => {
                    const y = 142 - (tick / 16) * 124;
                    return (
                      <g key={tick}>
                        <line
                          x1={26}
                          x2={252}
                          y1={y}
                          y2={y}
                          stroke="currentColor"
                          strokeDasharray="2 3"
                          className="text-neutral-300/80 dark:text-white/10"
                        />
                        <text x={20} y={y + 3} textAnchor="end" className="fill-neutral-400 text-[9.5px] tabular-nums">
                          {tick}
                        </text>
                      </g>
                    );
                  })}
                  {[20, 40, 60, 80].map((xt) => {
                    const x = 26 + (xt / 100) * 226;
                    return (
                      <line
                        key={xt}
                        x1={x}
                        x2={x}
                        y1={14}
                        y2={142}
                        stroke="currentColor"
                        strokeDasharray="2 3"
                        className="text-neutral-300/70 dark:text-white/[0.07]"
                      />
                    );
                  })}

                  {/* Scatter Bubbles */}
                  {portfolioData.points.map((pt) => {
                    const cx = 26 + (pt.x / 100) * 220;
                    const cy = 142 - (pt.y / 16) * 124;
                    const active = hoveredPoint === pt.id;
                    return (
                      <g
                        key={pt.id}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(pt.id)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={active ? pt.r + 2 : pt.r}
                          fill={pt.color}
                          stroke={pt.stroke}
                          strokeWidth={1.5}
                          className="transition-all duration-150"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Bottom info bar */}
                <div className="mt-0.5 flex h-5 items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  {hoveredPoint ? (
                    (() => {
                      const pt = portfolioData.points.find((p) => p.id === hoveredPoint)!;
                      return (
                        <>
                          <span className="font-medium text-neutral-800 dark:text-neutral-200">
                            {pt.ticker} · {pt.name}
                          </span>
                          <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                            +{pt.y}% ({pt.value})
                          </span>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <span>Risk vs Return (%)</span>
                      <span>Hover bubbles</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Card 3: Daily spending (12-week Heatmap Matrix) */}
            <div className="rounded-2xl border border-black/[0.03] bg-[#f7f7f8] p-4 dark:border-white/[0.06] dark:bg-[#15171d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-neutral-500 dark:text-neutral-400">Daily spending</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-[20px] font-semibold tracking-tight tabular-nums">
                      {fmtCurrency(heatmapTotal)}
                    </span>
                    <span className="rounded-md bg-[#caf766] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#234200] dark:bg-[#84cc16]/25 dark:text-[#bef264]">
                      +3.6%
                    </span>
                  </div>
                </div>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "heatmap" ? null : "heatmap")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-xl border border-black/[0.07] bg-white px-2 text-[11.5px] font-medium text-neutral-700 shadow-2xs dark:border-white/10 dark:bg-[#1e212a] dark:text-neutral-200"
                  >
                    <Calendar className="size-3 text-neutral-400" />
                    {heatmapPeriod === "12w" ? "Last 12 weeks" : "Last 6 weeks"}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {openMenu === "heatmap" && (
                    <div className="absolute top-8 right-0 z-20 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-[#1e212a]">
                      {(["12w", "6w"] as HeatmapPeriodKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setHeatmapPeriod(k);
                            setOpenMenu(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/5"
                        >
                          {k === "12w" ? "Last 12 weeks" : "Last 6 weeks"}
                          {heatmapPeriod === k && <Check className="size-3 text-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                {HEATMAP_DAYS.map((day, dIdx) => (
                  <div key={day} className="flex items-center gap-1.5">
                    <span className="w-7 shrink-0 text-[10px] text-neutral-400">{day}</span>
                    <div
                      className="grid flex-1 gap-1"
                      style={{ gridTemplateColumns: `repeat(${heatmapWeeks}, minmax(0, 1fr))` }}
                    >
                      {HEATMAP_MATRIX[dIdx].slice(0, heatmapWeeks).map((lvl, wIdx) => {
                        const amount = lvl * 38 + ((dIdx * 13 + wIdx * 7) % 29);
                        const bgClass =
                          lvl === 1
                            ? "bg-[#dbeafe] dark:bg-blue-950/70"
                            : lvl === 2
                              ? "bg-[#93c5fd] dark:bg-blue-800/80"
                              : lvl === 3
                                ? "bg-[#60a5fa] dark:bg-blue-600"
                                : "bg-[#2563eb] dark:bg-blue-400";
                        return (
                          <button
                            key={wIdx}
                            type="button"
                            onMouseEnter={() => setHoveredCell({ day: dIdx, week: wIdx, amount })}
                            onMouseLeave={() => setHoveredCell(null)}
                            aria-label={`${day} week ${wIdx + 1}: $${amount}`}
                            className={cn(
                              "h-4 w-full cursor-pointer rounded-[4px] transition-transform hover:scale-110 hover:ring-1 hover:ring-blue-600",
                              bgClass,
                            )}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2 flex h-5 items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                {hoveredCell ? (
                  <>
                    <span>
                      {HEATMAP_DAYS[hoveredCell.day]} · Week {hoveredCell.week + 1}
                    </span>
                    <span className="font-semibold text-neutral-900 tabular-nums dark:text-white">
                      {fmtCurrency(hoveredCell.amount)}
                    </span>
                  </>
                ) : (
                  <>
                    <span>Less</span>
                    <div className="flex items-center gap-1">
                      <span className="size-2.5 rounded-[2px] bg-[#dbeafe]" />
                      <span className="size-2.5 rounded-[2px] bg-[#93c5fd]" />
                      <span className="size-2.5 rounded-[2px] bg-[#60a5fa]" />
                      <span className="size-2.5 rounded-[2px] bg-[#2563eb]" />
                    </div>
                    <span>More</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* In-Frame Quick Search Modal (Non-Radix, isolated to mini-app frame) */}
      {showQuickSearch && (
        <div
          className="absolute inset-0 z-40 flex items-start justify-center bg-black/25 pt-14 backdrop-blur-[1px]"
          onClick={() => setShowQuickSearch(false)}
        >
          <div
            className="w-[380px] rounded-2xl border border-neutral-200 bg-white p-3 shadow-2xl dark:border-neutral-800 dark:bg-[#171920]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-neutral-200 pb-2 dark:border-neutral-800">
              <Search className="size-4 text-neutral-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to category, flow or page..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-neutral-400"
              />
              <button
                type="button"
                onClick={() => setShowQuickSearch(false)}
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <div className="mt-2 max-h-52 space-y-0.5 overflow-y-auto">
              {[...computed.sources.map((s) => ({ id: s.id, label: `Income · ${s.label}`, meta: fmtCurrency(s.amount) })),
                ...computed.targets.map((t) => ({ id: t.id, label: `Spending · ${t.label}`, meta: `${t.pct}%` }))]
                .filter((x) => !searchQuery.trim() || x.label.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => {
                      setPinnedNode(row.id);
                      setShowQuickSearch(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs hover:bg-neutral-100 dark:hover:bg-white/[0.06]"
                  >
                    <span>{row.label}</span>
                    <span className="text-neutral-400 tabular-nums">{row.meta}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* In-Frame Add Transaction Modal */}
      {showAddTx && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-[1px]"
          onClick={() => setShowAddTx(false)}
        >
          <form
            onSubmit={handleAddTransaction}
            onClick={(e) => e.stopPropagation()}
            className="w-[360px] rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xl dark:border-neutral-800 dark:bg-[#171920]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Add transaction</h2>
              <button
                type="button"
                onClick={() => setShowAddTx(false)}
                className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-100 p-1 text-xs dark:bg-white/[0.06]">
              {(["income", "expense"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTxType(t)}
                  className={cn(
                    "cursor-pointer rounded-lg py-1.5 font-medium capitalize transition-colors",
                    txType === t ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white" : "text-neutral-500",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <label className="block">
                <span className="text-neutral-500">Source stream</span>
                <select
                  value={txSource}
                  onChange={(e) => setTxSource(e.target.value)}
                  className="mt-1 h-8.5 w-full rounded-xl border border-neutral-200 bg-white px-2.5 dark:border-neutral-700 dark:bg-[#1e212a]"
                >
                  <option value="salary">Salary</option>
                  <option value="freelance">Freelance</option>
                  <option value="dividends">Dividends</option>
                </select>
              </label>

              <label className="block">
                <span className="text-neutral-500">Allocation target</span>
                <select
                  value={txTarget}
                  onChange={(e) => setTxTarget(e.target.value)}
                  className="mt-1 h-8.5 w-full rounded-xl border border-neutral-200 bg-white px-2.5 dark:border-neutral-700 dark:bg-[#1e212a]"
                >
                  {TARGET_META.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {tm.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-neutral-500">Amount (USD)</span>
                <input
                  type="number"
                  min={10}
                  step={10}
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="mt-1 h-8.5 w-full rounded-xl border border-neutral-200 bg-white px-2.5 tabular-nums dark:border-neutral-700 dark:bg-[#1e212a]"
                />
              </label>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddTx(false)}
                className="cursor-pointer rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#1470ff] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0d5ee0]"
              >
                Save to cash flow
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
