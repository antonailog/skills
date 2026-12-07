// 自建仿制：参考 https://beamline.io/components/artifact-workbench，不是原作代码
// 布局：左侧多产物清单（含版本数、更新时间与 Failed 异常标）+ 右侧暗色工作台（v1/v2/v3 版本切换、Asked 提示词溯源、Preview / Source / Changes 三态、Ask to fix 修复模拟、JSON 树检视器与底栏 Export 导出）

import {
  AlertCircle,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Code2,
  Copy,
  Download,
  FileText,
  LayoutTemplate,
  Loader2,
  Search,
  Sparkles,
  WrapText,
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

type ArtifactCategory = "document" | "app" | "code" | "data";
type ViewTab = "preview" | "source" | "changes";

interface ArtifactVersionData {
  version: number;
  asked: string;
  age: string;
  failed?: {
    headline: string;
    detail: string;
  };
  source: string;
}

interface WorkbenchArtifact {
  id: string;
  title: string;
  kindLabel: string;
  filename: string;
  lang: string;
  category: ArtifactCategory;
  exportLabel: string;
  age: string;
  versions: ArtifactVersionData[];
}

/* ----------------------------------------------------------- mock content */

const DOC_V1 = `# Desk week 41

Net P&L for the week was **+$18,420** on $4.1M traded. BTC carried the week.

## By market

| Market | Net P&L | Volume |
|---|---:|---:|
| BTC-PERP | +$14,980 | $2.3M |
| ETH-PERP | +$5,210 | $1.1M |
| SOL-PERP | -$1,770 | $0.7M |`;

const DOC_V2 = `# Desk week 41

Net P&L for the week was **+$18,420** on $4.1M traded. BTC carried the week; SOL gave back part of it on Thursday after the position ran over its limit.

## By market

| Market | Net P&L | Volume |
|---|---:|---:|
| BTC-PERP | +$14,980 | $2.3M |
| ETH-PERP | +$5,210 | $1.1M |
| SOL-PERP | -$1,770 | $0.7M |

## Fees by venue

| Venue | Fees | Maker share |
|---|---:|---:|
| Kestrel | $1,240 | 62% |
| Arbor | $860 | 48% |
| Tidewater | — | — |

Tidewater had not reported fees when this was written.

## Notes

- The SOL position ran above the 10% book limit on Wednesday; it was trimmed to 9% on Thursday.
- Funding paid us on BTC for most of the week.`;

const DOC_V3 = `# Desk week 41

> **+$18,420 net** on $4.1M traded. BTC up, SOL down, fees $2,100 so far.

BTC carried the week; SOL gave back part of it on Thursday after the position ran over its limit.

## By market

| Market | Net P&L | Volume |
|---|---:|---:|
| BTC-PERP | +$14,980 | $2.3M |
| ETH-PERP | +$5,210 | $1.1M |
| SOL-PERP | -$1,770 | $0.7M |

## Fees by venue

| Venue | Fees | Maker share |
|---|---:|---:|
| Kestrel | $1,240 | 62% |
| Arbor | $860 | 48% |
| Tidewater | — | — |

Tidewater had not reported fees when this was written.

## Notes

- The SOL position ran above the 10% book limit on Wednesday; it was trimmed to 9% on Thursday.
- Funding paid us on BTC for most of the week.`;

const CHART_V1 = `<!-- Daily P&L bar chart (v1) -->
<script>
  const days = [
    { day: "Mon", pnl: 4200 },
    { day: "Tue", pnl: 6150 },
    { day: "Wed", pnl: 5300 },
    { day: "Thu", pnl: -1770 },
    { day: "Fri", pnl: 4540 },
  ];
  renderBars(days);
</script>`;

const CHART_V2 = `<!-- Daily P&L bar chart with zero axis (v2) -->
<script>
  const days = [
    { day: "Mon", pnl: 4200 },
    { day: "Tue", pnl: 6150 },
    { day: "Wed", pnl: 5300 },
    { day: "Thu", pnl: -1770 },
    { day: "Fri", pnl: 4540 },
  ];
  renderZeroLine();
  renderBars(days, { positive: "#34d399", negative: "#f87171" });
</script>`;

const CHART_V3_BROKEN = `<!-- Daily P&L bar chart with legend (v3) -->
<script>
  const days = [
    { day: "Mon", pnl: 4200 },
    { day: "Tue", pnl: 6150 },
    { day: "Wed", pnl: 5300 },
    { day: "Thu", pnl: -1770 },
    { day: "Fri", pnl: 4540 },
  ];
  renderZeroLine();
  renderBars(days, { positive: "#34d399", negative: "#f87171" });
  // Bug: helper was renamed to renderLegend
  drawLegend(["Profit day", "Loss day"]);
</script>`;

const CHART_V4_FIXED = `<!-- Daily P&L bar chart with legend (v4 · fixed) -->
<script>
  const days = [
    { day: "Mon", pnl: 4200 },
    { day: "Tue", pnl: 6150 },
    { day: "Wed", pnl: 5300 },
    { day: "Thu", pnl: -1770 },
    { day: "Fri", pnl: 4540 },
  ];
  renderZeroLine();
  renderBars(days, { positive: "#34d399", negative: "#f87171" });
  renderLegend(["Profit day", "Loss day"]);
</script>`;

const PARSER_V1 = `export interface ParsedOrder {
  side: "buy" | "sell";
  symbol: string;
  quantity: number;
  limitPrice: number | null;
}

/** "Buy 0.25 BTC at 61,400" -> an order; null when the words don't say one. */
export function parseOrder(text: string): ParsedOrder | null {
  const m = /^(buy|sell)\\s+([\\d.]+)\\s+([A-Z]+)(?:\\s+at\\s+([\\d,.]+))?/i.exec(text.trim());
  if (!m) return null;
  return {
    side: m[1].toLowerCase() as "buy" | "sell",
    symbol: m[3].toUpperCase(),
    quantity: Number(m[2]),
    limitPrice: m[4] ? Number(m[4].replace(/,/g, "")) : null,
  };
}`;

const PARSER_V2 = `export interface ParsedOrder {
  side: "buy" | "sell";
  symbol: string;
  quantity: number;
  limitPrice: number | null;
  /** "good till Friday" -> "Friday"; null when the order has no expiry. */
  expires: string | null;
}

/** "Buy 0.25 BTC at 61,400" -> an order; null when the words don't say one. */
export function parseOrder(text: string): ParsedOrder | null {
  const m = /^(buy|sell)\\s+([\\d.]+)\\s+([A-Z]+)(?:\\s+at\\s+([\\d,.]+))?(?:.*good till (\\w+))?/i.exec(text.trim());
  if (!m) return null;
  return {
    side: m[1].toLowerCase() as "buy" | "sell",
    symbol: m[3].toUpperCase(),
    quantity: Number(m[2]),
    limitPrice: m[4] ? Number(m[4].replace(/,/g, "")) : null,
    expires: m[5] ?? null,
  };
}`;

const ORDERS_JSON_DATA = {
  source: "desk-chat, week 41",
  parsed: 4,
  skipped: 1,
  orders: [
    { side: "buy", symbol: "BTC", quantity: 0.25, limitPrice: 61400, expires: null },
    { side: "sell", symbol: "SOL", quantity: 18, limitPrice: 152.5, expires: "Friday" },
    { side: "sell", symbol: "SOL", quantity: 18, limitPrice: 149.0, expires: null },
    { side: "buy", symbol: "ETH", quantity: 3, limitPrice: 2480, expires: "Thursday" },
  ],
  skippedLines: [
    { line: 12, text: "maybe add to ETH if it dips below 2400", reason: "no quantity" },
  ],
};

const INITIAL_ARTIFACTS: WorkbenchArtifact[] = [
  {
    id: "desk-report",
    title: "Desk week 41 report",
    kindLabel: "Document",
    filename: "desk-week-41.md",
    lang: "markdown",
    category: "document",
    exportLabel: "Export PDF",
    age: "6 min. ago",
    versions: [
      {
        version: 1,
        asked: "Summarize this week's desk P&L by market",
        age: "14 min. ago",
        source: DOC_V1,
      },
      {
        version: 2,
        asked: "Add fees by venue and risk limit notes",
        age: "9 min. ago",
        source: DOC_V2,
      },
      {
        version: 3,
        asked: "Put a one-line summary at the top",
        age: "6 min. ago",
        source: DOC_V3,
      },
    ],
  },
  {
    id: "pnl-chart",
    title: "Daily P&L chart",
    kindLabel: "App",
    filename: "pnl-chart.html",
    lang: "html",
    category: "app",
    exportLabel: "Export HTML",
    age: "3 min. ago",
    versions: [
      {
        version: 1,
        asked: "Plot daily P&L bars for Mon to Fri",
        age: "12 min. ago",
        source: CHART_V1,
      },
      {
        version: 2,
        asked: "Color profit green, loss red, and add a zero axis",
        age: "7 min. ago",
        source: CHART_V2,
      },
      {
        version: 3,
        asked: "Add a legend under the bars",
        age: "3 min. ago",
        failed: {
          headline: "Version 3 didn't run",
          detail: "ReferenceError: drawLegend is not defined (line 21). The chart stopped before it drew.",
        },
        source: CHART_V3_BROKEN,
      },
    ],
  },
  {
    id: "order-parser",
    title: "Order parser",
    kindLabel: "Code",
    filename: "parse-order.ts",
    lang: "ts",
    category: "code",
    exportLabel: "Export File",
    age: "18 min. ago",
    versions: [
      {
        version: 1,
        asked: "Parse side, qty, symbol and optional limit price from chat",
        age: "24 min. ago",
        source: PARSER_V1,
      },
      {
        version: 2,
        asked: "Also read 'good till <day>'",
        age: "18 min. ago",
        source: PARSER_V2,
      },
    ],
  },
  {
    id: "desk-orders",
    title: "Orders from the desk chat",
    kindLabel: "Data",
    filename: "orders-week-41.json",
    lang: "json",
    category: "data",
    exportLabel: "Export JSON",
    age: "16 min. ago",
    versions: [
      {
        version: 1,
        asked: "Run the parser over this week's desk chat",
        age: "16 min. ago",
        source: JSON.stringify(ORDERS_JSON_DATA, null, 2),
      },
    ],
  },
];

/* ----------------------------------------------------- simple line diff */

interface DiffRow {
  type: "same" | "del" | "add";
  oldNum?: number;
  newNum?: number;
  text: string;
}

function computeSimpleDiff(oldText: string, newText: string): DiffRow[] {
  const a = oldText.split("\n");
  const b = newText.split("\n");
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      rows.push({ type: "same", oldNum: i + 1, newNum: j + 1, text: a[i] });
      i++;
      j++;
    } else {
      // Look ahead slightly for resync
      let foundInB = -1;
      for (let k = j + 1; k < Math.min(b.length, j + 5); k++) {
        if (i < a.length && b[k] === a[i]) {
          foundInB = k;
          break;
        }
      }
      let foundInA = -1;
      for (let k = i + 1; k < Math.min(a.length, i + 5); k++) {
        if (j < b.length && a[k] === b[j]) {
          foundInA = k;
          break;
        }
      }

      if (foundInB !== -1 && (foundInA === -1 || foundInB - j <= foundInA - i)) {
        while (j < foundInB) {
          rows.push({ type: "add", newNum: j + 1, text: b[j] });
          j++;
        }
      } else if (foundInA !== -1) {
        while (i < foundInA) {
          rows.push({ type: "del", oldNum: i + 1, text: a[i] });
          i++;
        }
      } else {
        if (i < a.length) {
          rows.push({ type: "del", oldNum: i + 1, text: a[i] });
          i++;
        }
        if (j < b.length) {
          rows.push({ type: "add", newNum: j + 1, text: b[j] });
          j++;
        }
      }
    }
  }
  return rows;
}

/* --------------------------------------------------- syntax highlight */

function renderDarkCodeLine(line: string, lang: string) {
  if (lang === "markdown") {
    if (line.startsWith("#")) return <span className="text-sky-400">{line}</span>;
    if (line.startsWith(">")) return <span className="text-neutral-300">{line}</span>;
    if (line.startsWith("- ")) {
      return (
        <>
          <span className="text-amber-400">- </span>
          <span className="text-neutral-200">{line.slice(2)}</span>
        </>
      );
    }
    return <span className="text-neutral-200">{line}</span>;
  }

  const tokens: { text: string; cls: string }[] = [];
  const regex =
    /(\/\/.*$|\/\*.*?\*\/|<!--.*?-->|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:export|interface|function|const|return|if|as|null|string|number|true|false)\b|\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last) tokens.push({ text: line.slice(last, m.index), cls: "text-neutral-200" });
    const v = m[0];
    let cls = "text-neutral-200";
    if (v.startsWith("//") || v.startsWith("/*") || v.startsWith("<!--")) cls = "text-neutral-500";
    else if (v.startsWith('"') || v.startsWith("'")) cls = "text-emerald-400";
    else if (/^\d/.test(v)) cls = "text-amber-300";
    else cls = "text-sky-400";
    tokens.push({ text: v, cls });
    last = regex.lastIndex;
  }
  if (last < line.length) tokens.push({ text: line.slice(last), cls: "text-neutral-200" });
  return tokens.map((t, i) => (
    <span key={i} className={t.cls}>
      {t.text}
    </span>
  ));
}

/* ------------------------------------------------------ sub previews */

function DocumentPreview({ version }: { version: number }) {
  return (
    <div className="mx-auto max-w-[660px] rounded-2xl border border-white/[0.09] bg-[#111114] p-7 text-neutral-200">
      <h2 className="text-[22px] font-semibold tracking-tight text-white">Desk week 41</h2>

      {version >= 3 && (
        <div className="mt-4 border-l-2 border-white/25 pl-3.5 text-[14px] text-neutral-300">
          <strong className="font-semibold text-white">+$18,420 net</strong> on $4.1M traded. BTC
          up, SOL down, fees $2,100 so far.
        </div>
      )}

      <p className="mt-4 text-[13.5px] leading-relaxed text-neutral-300">
        {version === 1
          ? "Net P&L for the week was +$18,420 on $4.1M traded. BTC carried the week."
          : "BTC carried the week; SOL gave back part of it on Thursday after the position ran over its limit."}
      </p>

      <h3 className="mt-6 text-[14px] font-semibold text-white">By market</h3>
      <div className="mt-2.5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11]">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] bg-white/[0.02] text-neutral-400">
            <tr>
              <th className="px-4 py-2.5 font-medium">Market</th>
              <th className="px-4 py-2.5 text-right font-medium">Net P&amp;L</th>
              <th className="px-4 py-2.5 text-right font-medium">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-neutral-200">
            <tr>
              <td className="px-4 py-2.5">BTC-PERP</td>
              <td className="px-4 py-2.5 text-right font-mono">+$14,980</td>
              <td className="px-4 py-2.5 text-right font-mono">$2.3M</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5">ETH-PERP</td>
              <td className="px-4 py-2.5 text-right font-mono">+$5,210</td>
              <td className="px-4 py-2.5 text-right font-mono">$1.1M</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5">SOL-PERP</td>
              <td className="px-4 py-2.5 text-right font-mono">−$1,770</td>
              <td className="px-4 py-2.5 text-right font-mono">$0.7M</td>
            </tr>
          </tbody>
        </table>
      </div>

      {version >= 2 && (
        <>
          <h3 className="mt-6 text-[14px] font-semibold text-white">Fees by venue</h3>
          <div className="mt-2.5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.02] text-neutral-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Venue</th>
                  <th className="px-4 py-2.5 text-right font-medium">Fees</th>
                  <th className="px-4 py-2.5 text-right font-medium">Maker share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-neutral-200">
                <tr>
                  <td className="px-4 py-2.5">Kestrel</td>
                  <td className="px-4 py-2.5 text-right font-mono">$1,240</td>
                  <td className="px-4 py-2.5 text-right font-mono">62%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Arbor</td>
                  <td className="px-4 py-2.5 text-right font-mono">$860</td>
                  <td className="px-4 py-2.5 text-right font-mono">48%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Tidewater</td>
                  <td className="px-4 py-2.5 text-right font-mono text-neutral-500">—</td>
                  <td className="px-4 py-2.5 text-right font-mono text-neutral-500">—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12.5px] text-neutral-400">
            Tidewater had not reported fees when this was written.
          </p>
        </>
      )}
    </div>
  );
}

function PnlChartPreview({
  versionData,
  fixing,
  onAskToFix,
}: {
  versionData: ArtifactVersionData;
  fixing: boolean;
  onAskToFix: () => void;
}) {
  if (versionData.failed) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-500/30 bg-red-950/25 px-4 py-3.5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <div>
              <div className="text-[13.5px] font-semibold text-white">
                {versionData.failed.headline}
              </div>
              <div className="mt-0.5 text-[12.5px] text-neutral-400">
                {versionData.failed.detail}
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={fixing}
            onClick={onAskToFix}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.12] disabled:opacity-60"
          >
            {fixing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Sparkles className="size-3.5" />
            )}
            {fixing ? "Fixing..." : "Ask to fix"}
          </button>
        </div>
        <p className="text-[13px] text-neutral-500">
          Open Source or Changes to see what it holds.
        </p>
      </div>
    );
  }

  const days = [
    { day: "Mon", pnl: 4200 },
    { day: "Tue", pnl: 6150 },
    { day: "Wed", pnl: 5300 },
    { day: "Thu", pnl: -1770 },
    { day: "Fri", pnl: 4540 },
  ];
  const maxVal = 6500;
  const colored = versionData.version >= 2;
  const showLegend = versionData.version >= 4;

  return (
    <div className="mx-auto max-w-[660px] rounded-2xl border border-white/[0.09] bg-[#111114] p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-white">Daily Net P&amp;L — Week 41</h3>
          <p className="text-xs text-neutral-500">USD realized + unrealized across perp venues</p>
        </div>
        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-medium text-emerald-400">
          +$18,420
        </span>
      </div>

      <div className="relative mt-7 flex h-44 items-end justify-around gap-4 border-b border-white/10 px-4 pb-2">
        {days.map((d) => {
          const isNeg = d.pnl < 0;
          const pct = Math.round((Math.abs(d.pnl) / maxVal) * 100);
          return (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-[11px] text-neutral-400">
                {d.pnl > 0 ? `+$${(d.pnl / 1000).toFixed(1)}k` : `-$${(Math.abs(d.pnl) / 1000).toFixed(1)}k`}
              </span>
              <div className="flex h-28 w-full items-end justify-center">
                <div
                  style={{ height: `${Math.max(18, pct)}%` }}
                  className={cn(
                    "w-12 rounded-t-md transition-all",
                    colored
                      ? isNeg
                        ? "bg-red-400/80"
                        : "bg-emerald-400/85"
                      : "bg-sky-400/80",
                  )}
                />
              </div>
              <span className="text-xs text-neutral-400">{d.day}</span>
            </div>
          );
        })}
      </div>

      {showLegend && (
        <div className="mt-4 flex items-center justify-center gap-5 text-xs text-neutral-400">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-emerald-400" />
            Profit day
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-red-400" />
            Loss day
          </span>
        </div>
      )}
    </div>
  );
}

function JsonDataPreview() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    root: true,
    orders: true,
    skippedLines: true,
  });
  const [copiedJson, setCopiedJson] = useState(false);

  const toggle = (key: string) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const expandAll = () => {
    const next: Record<string, boolean> = { root: true, orders: true, skippedLines: true };
    ORDERS_JSON_DATA.orders.forEach((_, idx) => {
      next[`order-${idx}`] = true;
    });
    next["skip-0"] = true;
    setExpanded(next);
  };

  const collapseAll = () => setExpanded({ root: true });

  const q = query.trim().toLowerCase();
  const filteredOrders = ORDERS_JSON_DATA.orders.filter(
    (o) => !q || JSON.stringify(o).toLowerCase().includes(q),
  );

  return (
    <div className="mx-auto max-w-[680px] overflow-hidden rounded-xl border border-white/[0.1] bg-[#0a0a0c]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-2.5">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1.5">
          <Search className="size-3.5 text-neutral-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keys and values"
            className="min-w-0 flex-1 bg-transparent text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none"
          />
          <span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
            /
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-neutral-400">
          <button
            type="button"
            onClick={expandAll}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white/[0.06] hover:text-white"
          >
            <ChevronsUpDown className="size-3" />
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white/[0.06] hover:text-white"
          >
            Collapse all
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(JSON.stringify(ORDERS_JSON_DATA, null, 2)).catch(() => {});
              setCopiedJson(true);
              window.setTimeout(() => setCopiedJson(false), 1200);
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white/[0.06] hover:text-white"
          >
            {copiedJson ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
            Copy JSON
          </button>
        </div>
      </div>

      {/* Tree Header */}
      <div className="flex items-center justify-between bg-white/[0.05] px-3 py-1.5 font-mono text-xs text-neutral-300">
        <button
          type="button"
          onClick={() => toggle("root")}
          className="flex items-center gap-1.5 text-neutral-300"
        >
          {expanded.root ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
          <span>orders-week-41.json: 5 keys</span>
        </button>
        <div className="flex items-center gap-3 text-[11px] text-neutral-400">
          <span>Path</span>
          <span>Value</span>
        </div>
      </div>

      {/* Tree Content */}
      {expanded.root && (
        <div className="space-y-1 p-3 font-mono text-[12px] leading-6">
          <div className="pl-4">
            <span className="text-neutral-300">source: </span>
            <span className="text-emerald-400">&quot;{ORDERS_JSON_DATA.source}&quot;</span>
          </div>
          <div className="pl-4">
            <span className="text-neutral-300">parsed: </span>
            <span className="text-sky-400">{ORDERS_JSON_DATA.parsed}</span>
          </div>
          <div className="pl-4">
            <span className="text-neutral-300">skipped: </span>
            <span className="text-sky-400">{ORDERS_JSON_DATA.skipped}</span>
          </div>

          <div className="pl-2">
            <button
              type="button"
              onClick={() => toggle("orders")}
              className="flex items-center gap-1 text-neutral-300 hover:text-white"
            >
              {expanded.orders ? (
                <ChevronDown className="size-3.5 text-neutral-500" />
              ) : (
                <ChevronRight className="size-3.5 text-neutral-500" />
              )}
              <span>orders:</span>
              <span className="ml-1 text-neutral-500">{filteredOrders.length} items</span>
            </button>
            {expanded.orders && (
              <div className="mt-0.5 space-y-0.5 border-l border-white/[0.08] pl-4">
                {filteredOrders.map((item, idx) => {
                  const key = `order-${idx}`;
                  const isOpen = !!expanded[key];
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => toggle(key)}
                        className="flex w-full items-center gap-1 text-left text-neutral-400 hover:text-neutral-200"
                      >
                        {isOpen ? (
                          <ChevronDown className="size-3 shrink-0" />
                        ) : (
                          <ChevronRight className="size-3 shrink-0" />
                        )}
                        <span className="truncate">
                          {idx}: &#123;side: &quot;{item.side}&quot;, symbol: &quot;{item.symbol}&quot;,
                          quantity: {item.quantity}
                          {isOpen ? "" : ", ..."}&#125;
                        </span>
                      </button>
                      {isOpen && (
                        <div className="ml-5 space-y-0.5 border-l border-white/[0.06] pl-3 text-[11.5px]">
                          <div>
                            <span className="text-neutral-400">side: </span>
                            <span className="text-emerald-400">&quot;{item.side}&quot;</span>
                          </div>
                          <div>
                            <span className="text-neutral-400">symbol: </span>
                            <span className="text-emerald-400">&quot;{item.symbol}&quot;</span>
                          </div>
                          <div>
                            <span className="text-neutral-400">quantity: </span>
                            <span className="text-sky-400">{item.quantity}</span>
                          </div>
                          <div>
                            <span className="text-neutral-400">limitPrice: </span>
                            <span className="text-sky-400">{item.limitPrice}</span>
                          </div>
                          <div>
                            <span className="text-neutral-400">expires: </span>
                            <span className="text-amber-300">
                              {item.expires ? `"${item.expires}"` : "null"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pl-2">
            <button
              type="button"
              onClick={() => toggle("skippedLines")}
              className="flex items-center gap-1 text-neutral-300 hover:text-white"
            >
              {expanded.skippedLines ? (
                <ChevronDown className="size-3.5 text-neutral-500" />
              ) : (
                <ChevronRight className="size-3.5 text-neutral-500" />
              )}
              <span>skippedLines:</span>
              <span className="ml-1 text-neutral-500">1 item</span>
            </button>
            {expanded.skippedLines && (
              <div className="mt-0.5 border-l border-white/[0.08] pl-4 text-neutral-400">
                0: &#123;line: 12, text: &quot;maybe add to ETH if it...&quot;, reason: &quot;no
                quantity&quot;&#125;
              </div>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-white/[0.08] px-3 py-1.5 font-mono text-[11px] text-neutral-500">
        orders-week-41.json
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- main demo */

export default function BeamlineArtifactWorkbenchDemo() {
  const [artifacts, setArtifacts] = useState<WorkbenchArtifact[]>(INITIAL_ARTIFACTS);
  const [selectedId, setSelectedId] = useState<string>("desk-report");
  const [versionByArtifact, setVersionByArtifact] = useState<Record<string, number>>({
    "desk-report": 3,
    "pnl-chart": 3,
    "order-parser": 2,
    "desk-orders": 1,
  });
  const [tab, setTab] = useState<ViewTab>("preview");
  const [compareFrom, setCompareFrom] = useState<number>(2);
  const [wrapLines, setWrapLines] = useState(false);
  const [showAllUnchanged, setShowAllUnchanged] = useState(false);
  const [fixingChart, setFixingChart] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const artifact = artifacts.find((a) => a.id === selectedId) ?? artifacts[0];
  const currentVersionNum = versionByArtifact[artifact.id] ?? artifact.versions.length;
  const versionData =
    artifact.versions.find((v) => v.version === currentVersionNum) ??
    artifact.versions[artifact.versions.length - 1];
  const latestVersionNum = artifact.versions[artifact.versions.length - 1].version;

  const hasPreview = artifact.category !== "code";
  const hasChanges = artifact.versions.length > 1;
  const effectiveTab: ViewTab =
    tab === "preview" && !hasPreview
      ? "source"
      : tab === "changes" && !hasChanges
        ? hasPreview
          ? "preview"
          : "source"
        : tab;

  const validCompareFrom = Math.min(Math.max(1, compareFrom), Math.max(1, currentVersionNum - 1));
  const baseVersionData =
    artifact.versions.find((v) => v.version === validCompareFrom) ?? artifact.versions[0];

  const diffRows = useMemo(
    () => computeSimpleDiff(baseVersionData.source, versionData.source),
    [baseVersionData.source, versionData.source],
  );
  const additions = diffRows.filter((r) => r.type === "add").length;
  const deletions = diffRows.filter((r) => r.type === "del").length;

  const handleSelectArtifact = (next: WorkbenchArtifact) => {
    setSelectedId(next.id);
    setExportMenuOpen(false);
    setShowAllUnchanged(false);
    const vNum = versionByArtifact[next.id] ?? next.versions.length;
    setCompareFrom(Math.max(1, vNum - 1));
    if (next.category === "code" && tab === "preview") {
      setTab("source");
    } else if (next.versions.length <= 1 && tab === "changes") {
      setTab("preview");
    }
  };

  const handleSelectVersion = (v: number) => {
    setVersionByArtifact((prev) => ({ ...prev, [artifact.id]: v }));
    setCompareFrom(Math.max(1, v - 1));
    setShowAllUnchanged(false);
  };

  const handleAskToFix = () => {
    setFixingChart(true);
    window.setTimeout(() => {
      setArtifacts((prev) =>
        prev.map((a) => {
          if (a.id !== "pnl-chart") return a;
          if (a.versions.some((v) => v.version === 4)) return a;
          return {
            ...a,
            age: "just now",
            versions: [
              ...a.versions,
              {
                version: 4,
                asked: "Fix ReferenceError: replace drawLegend with renderLegend",
                age: "just now",
                source: CHART_V4_FIXED,
              },
            ],
          };
        }),
      );
      setVersionByArtifact((prev) => ({ ...prev, "pnl-chart": 4 }));
      setCompareFrom(3);
      setFixingChart(false);
    }, 850);
  };

  const triggerExport = (label: string) => {
    setExportMenuOpen(false);
    setExportNotice(`Exported ${artifact.filename} (${label})`);
    window.setTimeout(() => setExportNotice(null), 2000);
  };

  const categoryIcon = (cat: ArtifactCategory) => {
    switch (cat) {
      case "document":
        return FileText;
      case "app":
        return LayoutTemplate;
      case "code":
        return Code2;
      case "data":
        return Braces;
    }
  };

  const displayedDiffRows = showAllUnchanged ? diffRows : diffRows.slice(0, 12);
  const hiddenDiffCount = Math.max(0, diffRows.length - displayedDiffRows.length);

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-[#09090b] text-neutral-100">
      {/* Left Artifacts Inventory Rail */}
      <aside className="flex w-[252px] shrink-0 flex-col border-r border-white/[0.08] bg-[#070709] p-3">
        <div className="px-2 pt-1 pb-3 text-[17px] font-semibold tracking-tight text-white">
          Artifacts
        </div>

        <nav className="space-y-1 overflow-y-auto">
          {artifacts.map((item) => {
            const Icon = categoryIcon(item.category);
            const isSelected = item.id === artifact.id;
            const latest = item.versions[item.versions.length - 1];
            const isFailed = !!latest.failed;
            const countLabel =
              item.versions.length === 1 ? "1 version" : `${item.versions.length} versions`;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectArtifact(item)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors",
                  isSelected
                    ? "border border-white/[0.09] bg-white/[0.09] text-white"
                    : "border border-transparent text-neutral-300 hover:bg-white/[0.04]",
                )}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-neutral-400" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-medium">{item.title}</span>
                    {isFailed && (
                      <span className="shrink-0 rounded-full border border-red-500/30 bg-red-500/15 px-1.5 py-0.5 text-[10.5px] font-medium text-red-400">
                        Failed
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-neutral-500">
                    {countLabel} · {item.age}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Workbench Area */}
      <section className="flex min-w-0 flex-1 flex-col bg-[#0b0b0e]">
        {/* Header + Version Provenance Bar */}
        <header className="shrink-0 space-y-2.5 border-b border-white/[0.08] px-5 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold text-white">
                {artifact.title}
              </div>
              <div className="text-[11.5px] text-neutral-500">
                {artifact.kindLabel} · {artifact.filename}
              </div>
            </div>

            {/* Preview / Source / Changes Tabs */}
            <div className="inline-flex shrink-0 items-center rounded-lg border border-white/[0.09] bg-white/[0.02] p-0.5 text-xs">
              {hasPreview && (
                <button
                  type="button"
                  onClick={() => setTab("preview")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium transition-colors",
                    effectiveTab === "preview"
                      ? "bg-white/[0.12] text-white"
                      : "text-neutral-400 hover:text-neutral-200",
                  )}
                >
                  Preview
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab("source")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  effectiveTab === "source"
                    ? "bg-white/[0.12] text-white"
                    : "text-neutral-400 hover:text-neutral-200",
                )}
              >
                Source
              </button>
              <button
                type="button"
                disabled={!hasChanges}
                onClick={() => setTab("changes")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  !hasChanges
                    ? "cursor-not-allowed text-neutral-600"
                    : effectiveTab === "changes"
                      ? "bg-white/[0.12] text-white"
                      : "text-neutral-400 hover:text-neutral-200",
                )}
              >
                Changes
              </button>
            </div>
          </div>

          {/* Version Switcher + Asked Provenance */}
          <div className="flex items-center gap-3">
            <div className="inline-flex shrink-0 items-center rounded-lg border border-white/[0.09] bg-white/[0.02] p-0.5 text-xs">
              {artifact.versions.map((v) => (
                <button
                  key={v.version}
                  type="button"
                  onClick={() => handleSelectVersion(v.version)}
                  className={cn(
                    "rounded-md px-2.5 py-0.5 font-mono transition-colors",
                    currentVersionNum === v.version
                      ? "bg-white/[0.13] font-medium text-white"
                      : "text-neutral-400 hover:text-neutral-200",
                  )}
                >
                  v{v.version}
                </button>
              ))}
            </div>
            <div className="min-w-0 truncate text-[12px] text-neutral-400">
              <span className="text-neutral-300">Asked:</span> {versionData.asked} ·{" "}
              {versionData.age}
            </div>
          </div>
        </header>

        {/* Body Content */}
        <div className="flex-1 overflow-auto px-5 py-4">
          {effectiveTab === "preview" && (
            <>
              {artifact.category === "document" && (
                <DocumentPreview version={versionData.version} />
              )}
              {artifact.category === "app" && (
                <PnlChartPreview
                  versionData={versionData}
                  fixing={fixingChart}
                  onAskToFix={handleAskToFix}
                />
              )}
              {artifact.category === "data" && <JsonDataPreview />}
            </>
          )}

          {effectiveTab === "source" && (
            <div className="mx-auto max-w-[700px] overflow-hidden rounded-xl border border-white/[0.09] bg-[#08080a]">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2 text-xs">
                <span className="font-mono text-neutral-300">{artifact.filename}</span>
                <div className="flex items-center gap-2 text-neutral-400">
                  <span className="font-mono text-[11px] text-neutral-500">{artifact.lang}</span>
                  <button
                    type="button"
                    aria-label="Toggle wrap"
                    onClick={() => setWrapLines((w) => !w)}
                    className={cn(
                      "rounded p-1 hover:bg-white/[0.07] hover:text-white",
                      wrapLines && "bg-white/[0.1] text-white",
                    )}
                  >
                    <WrapText className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Copy source"
                    onClick={() => {
                      navigator.clipboard?.writeText(versionData.source).catch(() => {});
                      setCopiedSource(true);
                      window.setTimeout(() => setCopiedSource(false), 1200);
                    }}
                    className="rounded p-1 hover:bg-white/[0.07] hover:text-white"
                  >
                    {copiedSource ? (
                      <Check className="size-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto p-3 font-mono text-[12px] leading-6">
                {versionData.source.split("\n").map((line, idx) => (
                  <div key={idx} className="flex gap-4 hover:bg-white/[0.03]">
                    <span className="w-6 shrink-0 text-right text-neutral-600 select-none">
                      {idx + 1}
                    </span>
                    <span className={wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"}>
                      {renderDarkCodeLine(line, artifact.lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {effectiveTab === "changes" && (
            <div className="mx-auto max-w-[700px] space-y-3">
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>Changes from</span>
                <select
                  aria-label="Compare base version"
                  value={validCompareFrom}
                  onChange={(e) => setCompareFrom(Number(e.target.value))}
                  className="rounded-lg border border-white/[0.12] bg-[#111114] px-2.5 py-1 text-xs text-white focus:outline-none"
                >
                  {artifact.versions
                    .filter((v) => v.version < currentVersionNum)
                    .map((v) => (
                      <option key={v.version} value={v.version}>
                        Version {v.version}
                      </option>
                    ))}
                </select>
                <span>to version {currentVersionNum}</span>
              </div>

              {currentVersionNum === 1 ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#0e0e11] p-5 text-xs text-neutral-400">
                  Version 1 is the initial version. Switch to v2 or v3 to inspect diffs.
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#08080a]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2 text-xs">
                    <span className="font-mono text-neutral-300">{artifact.filename}</span>
                    <div className="flex items-center gap-3 font-mono text-[11.5px]">
                      <span className="text-emerald-400">+{additions}</span>
                      <span className="text-red-400">-{deletions}</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto py-1 font-mono text-[12px] leading-6">
                    {displayedDiffRows.map((row, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "flex gap-3 px-3",
                          row.type === "add" && "bg-emerald-500/12 text-emerald-200",
                          row.type === "del" && "bg-red-500/14 text-red-200",
                          row.type === "same" && "text-neutral-300",
                        )}
                      >
                        <span className="w-5 shrink-0 text-right text-neutral-600 select-none">
                          {row.oldNum ?? ""}
                        </span>
                        <span className="w-5 shrink-0 text-right text-neutral-600 select-none">
                          {row.newNum ?? ""}
                        </span>
                        <span
                          className={cn(
                            "w-3 shrink-0 select-none",
                            row.type === "add" && "text-emerald-400",
                            row.type === "del" && "text-red-400",
                          )}
                        >
                          {row.type === "add" ? "+" : row.type === "del" ? "-" : " "}
                        </span>
                        <span className="whitespace-pre">{row.text || " "}</span>
                      </div>
                    ))}
                  </div>
                  {hiddenDiffCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllUnchanged(true)}
                      className="flex w-full items-center gap-2 border-t border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200"
                    >
                      <ChevronsUpDown className="size-3" />
                      {hiddenDiffCount} unchanged lines
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Export Toolbar */}
        <footer className="relative flex h-13 shrink-0 items-center justify-between border-t border-white/[0.08] bg-[#09090b] px-5">
          <div className="flex items-center gap-3 text-xs text-neutral-400">
            <span>
              Version {versionData.version} ·{" "}
              {versionData.version === latestVersionNum ? "current" : "earlier"}
            </span>
            {exportNotice && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300">
                <Check className="size-3" />
                {exportNotice}
              </span>
            )}
          </div>

          <div className="relative flex items-center">
            <div
              className={cn(
                "inline-flex items-center overflow-hidden rounded-lg text-xs font-medium transition-opacity",
                versionData.failed
                  ? "bg-white/30 text-neutral-900 opacity-60"
                  : "bg-white text-neutral-950",
              )}
            >
              <button
                type="button"
                disabled={!!versionData.failed}
                onClick={() => triggerExport(artifact.exportLabel)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 hover:bg-neutral-200 disabled:cursor-not-allowed"
              >
                <Download className="size-3.5" />
                {artifact.exportLabel}
              </button>
              <button
                type="button"
                aria-label="More export options"
                disabled={!!versionData.failed}
                onClick={() => setExportMenuOpen((o) => !o)}
                className="border-l border-neutral-300 px-2 py-1.5 hover:bg-neutral-200 disabled:cursor-not-allowed"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </div>

            {exportMenuOpen && (
              <div className="absolute right-0 bottom-11 z-30 w-48 rounded-xl border border-white/12 bg-[#141418] p-1 text-xs shadow-2xl">
                {[
                  `Download ${artifact.filename}`,
                  "Copy raw source",
                  "Share permalink",
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => triggerExport(opt)}
                    className="flex w-full rounded-lg px-2.5 py-1.5 text-left text-neutral-200 hover:bg-white/[0.08]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}
