// 来源：https://github.com/syeddhasnainn/pastaui (public/r/data-table.json) | 许可证：MIT
// 移植说明：完整保留单文件虚拟滚动、左右固定列、拖宽与 Base UI 列菜单，补充 250 行 × 14 列宽表数据与空态切换，菜单 portal 进演示框。

import { useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DataTable, type DataTableColumn } from "./data-table";

interface MarketRow extends Record<string, string | number> {
  id: string;
  company: string;
  ticker: string;
  sector: string;
  region: string;
  marketCap: number;
  revenue: number;
  yoyGrowth: number;
  grossMargin: number;
  peRatio: number;
  employees: number;
  hq: string;
  ceo: string;
  founded: number;
  rating: string;
}

const SECTORS = [
  "Cloud Infra",
  "AI Systems",
  "Fintech",
  "Semiconductors",
  "Cybersecurity",
  "DevTools",
  "BioTech",
];
const REGIONS = ["North America", "Europe", "Asia Pacific", "Nordics"];
const CITIES = [
  "San Francisco",
  "New York",
  "London",
  "Zurich",
  "Tokyo",
  "Seattle",
  "Austin",
  "Berlin",
];
const PREFIXES = [
  "Northwind",
  "Meridian",
  "Helios",
  "Vanguard",
  "Solstice",
  "Cobalt",
  "Stratos",
  "Lumina",
  "Aether",
  "Kestrel",
  "Vertex",
  "Caldera",
];
const SUFFIXES = ["Labs", "Systems", "Cloud", "Dynamics", "Technologies", "Corp"];
const CEOS = [
  "Elena Vance",
  "Marcus Chen",
  "Priya Nair",
  "Lucas Lindqvist",
  "Hannah Park",
  "David Alverez",
  "Kenji Sato",
  "Claire Moreau",
];
const RATINGS = ["Strong Buy", "Buy", "Hold", "Outperform"];

function buildWideDataset(count: number): MarketRow[] {
  return Array.from({ length: count }, (_, i) => {
    const prefix = PREFIXES[i % PREFIXES.length];
    const suffix = SUFFIXES[Math.floor(i / PREFIXES.length) % SUFFIXES.length];
    const batch = Math.floor(i / (PREFIXES.length * SUFFIXES.length));
    const company =
      batch === 0 ? `${prefix} ${suffix}` : `${prefix} ${suffix} ${batch + 1}`;
    const ticker = `${prefix.slice(0, 3).toUpperCase()}${((i * 7) % 9) + 1}`;
    const marketCap = 12 + ((i * 37 + 19) % 480);
    const revenue = Number((marketCap * (0.08 + ((i * 5) % 15) / 100)).toFixed(1));
    const yoyGrowth = Number((-8 + ((i * 13) % 72)).toFixed(1));
    const grossMargin = Number((42 + ((i * 11) % 46)).toFixed(1));
    const peRatio = Number((14 + ((i * 19) % 64)).toFixed(1));
    return {
      id: `co-${i + 1}`,
      company,
      ticker,
      sector: SECTORS[i % SECTORS.length],
      region: REGIONS[i % REGIONS.length],
      marketCap,
      revenue,
      yoyGrowth,
      grossMargin,
      peRatio,
      employees: 450 + ((i * 823) % 48000),
      hq: CITIES[i % CITIES.length],
      ceo: CEOS[i % CEOS.length],
      founded: 1994 + (i % 30),
      rating: RATINGS[i % RATINGS.length],
    };
  });
}

const COLUMNS: DataTableColumn<MarketRow>[] = [
  {
    key: "company",
    header: "Company",
    width: 210,
    minWidth: 140,
    pin: "left",
    cell: (row) => (
      <span className="font-medium text-foreground">{row.company}</span>
    ),
  },
  { key: "ticker", header: "Ticker", width: 96 },
  { key: "sector", header: "Sector", width: 145 },
  { key: "region", header: "Region", width: 140 },
  {
    key: "marketCap",
    header: "Market Cap",
    width: 125,
    align: "end",
    cell: (row) => `$${row.marketCap}B`,
  },
  {
    key: "revenue",
    header: "Revenue",
    width: 115,
    align: "end",
    cell: (row) => `$${row.revenue.toFixed(1)}B`,
  },
  {
    key: "yoyGrowth",
    header: "YoY Growth",
    width: 120,
    align: "end",
    cell: (row) => (
      <span
        className={
          row.yoyGrowth >= 0
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-rose-600 dark:text-rose-400"
        }
      >
        {row.yoyGrowth >= 0 ? "+" : ""}
        {row.yoyGrowth.toFixed(1)}%
      </span>
    ),
  },
  {
    key: "grossMargin",
    header: "Gross Margin",
    width: 125,
    align: "end",
    cell: (row) => `${row.grossMargin.toFixed(1)}%`,
  },
  {
    key: "peRatio",
    header: "P/E Ratio",
    width: 105,
    align: "end",
    cell: (row) => `${row.peRatio.toFixed(1)}x`,
  },
  {
    key: "employees",
    header: "Employees",
    width: 115,
    align: "end",
    cell: (row) => row.employees.toLocaleString(),
  },
  { key: "hq", header: "Headquarters", width: 140 },
  { key: "ceo", header: "CEO", width: 150 },
  { key: "founded", header: "Founded", width: 100, align: "end" },
  {
    key: "rating",
    header: "Rating",
    width: 130,
    pin: "right",
    cell: (row) => (
      <span
        className={
          row.rating === "Strong Buy" || row.rating === "Outperform"
            ? "inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
            : row.rating === "Buy"
              ? "inline-flex items-center rounded-md bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-400"
              : "inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
        }
      >
        {row.rating}
      </span>
    ),
  },
];

const VARIANTS = [
  { key: "wide", label: "250 行宽表（14 列）" },
  { key: "empty", label: "空状态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function PastaUiVirtualPinnedTableDemo() {
  const [variant, setVariant] = useState<VariantKey>("wide");
  const [selectedRow, setSelectedRow] = useState<MarketRow | null>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const dataset = useMemo(() => buildWideDataset(250), []);

  return (
    <div
      ref={setPortalContainer}
      className="relative flex h-[560px] w-full flex-col gap-3 overflow-hidden rounded-xl border bg-background p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="text-xs text-muted-foreground">
          {selectedRow
            ? `Selected: ${selectedRow.company} (${selectedRow.ticker}) · $${selectedRow.marketCap}B`
            : "Click any column header to sort or pin · drag divider to resize"}
        </div>
      </div>
      <DataTable
        title="Public Tech Equities"
        columns={COLUMNS}
        rows={variant === "wide" ? dataset : []}
        getRowId={(row) => row.id}
        portalContainer={portalContainer ?? undefined}
        onRowClick={(row) => setSelectedRow(row)}
        className="min-h-0 flex-1"
      />
    </div>
  );
}
