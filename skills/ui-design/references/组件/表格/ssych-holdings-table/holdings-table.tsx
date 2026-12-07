// provenance: original (savvasicevs/ssych-ui components/ui/holdings-table.tsx)
import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
const GREEN = "var(--ssych-holdings-table-chart-up)";
const RED = "var(--ssych-holdings-table-chart-down)";
const ACCENT = "var(--ssych-holdings-table-chart-1)";

export interface Holding {
  symbol: string;
  name: string;
  marketValue: string;
  price: string;
  ytd: number;
  weight: number;
}

export const DEFAULT_HOLDINGS: Holding[] = [
  { symbol: "AAPL", name: "Apple Inc", marketValue: "$52.10B", price: "$228.02", ytd: 18.4, weight: 8.91 },
  { symbol: "MSFT", name: "Microsoft Corp", marketValue: "$48.66B", price: "$415.60", ytd: 14.2, weight: 8.32 },
  { symbol: "NVDA", name: "NVIDIA Corp", marketValue: "$41.02B", price: "$122.85", ytd: 42.1, weight: 7.01 },
  { symbol: "AMZN", name: "Amazon.com Inc", marketValue: "$35.73B", price: "$178.52", ytd: 12.49, weight: 6.11 },
  { symbol: "META", name: "Meta Platforms", marketValue: "$29.48B", price: "$514.29", ytd: 22.8, weight: 5.04 },
  { symbol: "GOOGL", name: "Alphabet Inc", marketValue: "$27.91B", price: "$163.24", ytd: 9.7, weight: 4.77 },
];

const COMB_TICKS = 24;
const COLS = "grid-cols-[1.45fr_0.9fr_0.85fr_0.75fr_1.35fr]";

type SortKey = "symbol" | "value" | "price" | "ytd" | "weight";
const SUFFIX: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 };

const moneyOf = (s: string) => {
  const m = s.replace(/[$,\s]/g, "").match(/^(-?[\d.]+)([KMBT])?$/i);
  return m ? parseFloat(m[1]) * (m[2] ? SUFFIX[m[2].toUpperCase()] : 1) : 0;
};

const SORT_VALUE: Record<Exclude<SortKey, "symbol">, (h: Holding) => number> = {
  value: (h) => moneyOf(h.marketValue),
  price: (h) => moneyOf(h.price),
  ytd: (h) => h.ytd,
  weight: (h) => h.weight,
};

const signed = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}%`;
const ink = (pct: number) =>
  `color-mix(in srgb, var(--foreground) ${pct}%, transparent)`;

export function HoldingsTable({
  holdings = DEFAULT_HOLDINGS,
  title = "Holdings",
  maxWeight = 10,
  valueLabel = "Market value",
  priceLabel = "Current price",
  returnLabel = "YTD returns",
  weightLabel = "Percentage of fund",
  renderIcon,
  className,
}: {
  holdings?: Holding[];
  title?: string;
  maxWeight?: number;
  valueLabel?: string;
  priceLabel?: string;
  returnLabel?: string;
  weightLabel?: string;
  renderIcon?: (symbol: string, size: number) => ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [hot, setHot] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({
    key: "weight",
    dir: -1,
  });
  const total = holdings.reduce((s, h) => s + h.weight, 0);
  const rows = [...holdings].sort((a, b) =>
    sort.key === "symbol"
      ? a.symbol.localeCompare(b.symbol) * sort.dir
      : (SORT_VALUE[sort.key](a) - SORT_VALUE[sort.key](b)) * sort.dir,
  );

  const head = (key: SortKey, label: string, first = false) => {
    const on = sort.key === key;
    return (
      <span
        key={key}
        role="columnheader"
        aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
        className="flex"
      >
        <button
          type="button"
          onClick={() =>
            setSort((s) => ({
              key,
              dir: s.key === key ? (s.dir === 1 ? -1 : 1) : -1,
            }))
          }
          aria-label={`Sort by ${label.toLowerCase()}`}
          className={cn(
            "flex w-full cursor-pointer items-center gap-0.5 whitespace-nowrap rounded-[6px] text-[10.5px] outline-none transition-colors duration-200",
            !first && "justify-end",
            on
              ? "text-foreground/90"
              : "text-foreground/45 hover:text-foreground/90 focus-visible:text-foreground/90",
          )}
        >
          {label}
          {on && (
            <ChevronDown
              size={10}
              strokeWidth={1.8}
              aria-hidden
              className={cn(
                "transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                sort.dir === 1 && "rotate-180",
              )}
            />
          )}
        </button>
      </span>
    );
  };

  return (
    <div
      className={cn("w-full max-w-[560px] tabular-nums", className)}
      role="table"
      aria-label={`${title}, ${holdings.length} holdings, ${total.toFixed(2)}% in all`}
    >
      <div role="row" className={cn("grid gap-2 px-3 pb-2", COLS)}>
        {head("symbol", "Holding", true)}
        {head("value", valueLabel)}
        {head("price", priceLabel)}
        {head("ytd", returnLabel)}
        {head("weight", weightLabel)}
      </div>

      <div role="rowgroup" onPointerLeave={() => setHot(null)}>
        {rows.map((h, i) => {
          const cursor = Math.round((h.weight / maxWeight) * COMB_TICKS);
          const on = hot === h.symbol;
          const dim = hot !== null && !on;
          return (
            <motion.div
              key={h.symbol}
              layout={reduced ? false : "position"}
              transition={{
                layout: { type: "spring", stiffness: 400, damping: 32 },
              }}
              role="row"
              tabIndex={0}
              onPointerEnter={() => setHot(h.symbol)}
              onFocus={() => setHot(h.symbol)}
              onBlur={() => setHot(null)}
              className="border-t border-foreground/[0.04] outline-none transition-[opacity,background-color] duration-200 hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.06]"
              style={{ opacity: dim ? 0.45 : 1 }}
            >
              <motion.div
                className={cn("grid items-center gap-2 px-3 py-2.5", COLS)}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.35, ease: EASE, delay: Math.min(i, 7) * 0.035 }
                }
              >
                <span role="cell" className="flex min-w-0 items-center gap-2.5">
                  {renderIcon ? (
                    <span
                      aria-hidden
                      className="grid h-6 w-6 shrink-0 place-items-center"
                    >
                      {renderIcon(h.symbol, 24)}
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-[8.5px] font-semibold text-foreground/70"
                    >
                      {h.symbol.slice(0, 2)}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[12px] font-semibold text-foreground/90">
                      {h.symbol}
                    </span>
                    <span className="truncate text-[11px] text-foreground/60">
                      {h.name}
                    </span>
                  </span>
                </span>
                <span
                  role="cell"
                  className="text-right text-[12px] text-foreground/90"
                >
                  {h.marketValue}
                </span>
                <span
                  role="cell"
                  className="text-right text-[12px] text-foreground/90"
                >
                  {h.price}
                </span>
                <span
                  role="cell"
                  className="text-right text-[12px] font-medium"
                  style={{ color: h.ytd >= 0 ? GREEN : RED }}
                >
                  {signed(h.ytd)}
                </span>
                <span
                  role="cell"
                  className="flex items-center justify-end gap-2.5"
                >
                  <span className="text-[12px] text-foreground/90">
                    {h.weight.toFixed(2)}%
                  </span>
                  <span aria-hidden className="flex h-3 items-center gap-[2px]">
                    {Array.from({ length: COMB_TICKS }, (_, t) => (
                      <span
                        key={t}
                        className="w-px rounded-[0.5px]"
                        style={{
                          height: t < cursor ? 9 : 5,
                          background:
                            t < cursor ? (on ? ACCENT : ink(55)) : ink(12),
                          transition: "background 150ms",
                        }}
                      />
                    ))}
                  </span>
                </span>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
