// 来源：https://ssych.com/library/holdings-table (savvasicevs/ssych-ui) | 许可证：MIT
// 移植说明：作用域 CSS 补全原作 registry cssVars 中的 --chart-1 / --chart-up / --chart-down 亮暗双色变量，放入布局类迷你应用框，提供原作默认持仓与含负收益组合两套数据切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DEFAULT_HOLDINGS,
  HoldingsTable,
  type Holding,
} from "./holdings-table";
import "./styles.css";

const MIXED_HOLDINGS: Holding[] = [
  { symbol: "NVDA", name: "NVIDIA Corp", marketValue: "$41.02B", price: "$122.85", ytd: 42.1, weight: 9.25 },
  { symbol: "AAPL", name: "Apple Inc", marketValue: "$52.10B", price: "$228.02", ytd: 18.4, weight: 8.64 },
  { symbol: "TSLA", name: "Tesla Inc", marketValue: "$22.40B", price: "$214.11", ytd: -11.35, weight: 6.42 },
  { symbol: "ASML", name: "ASML Holding NV", marketValue: "$19.85B", price: "$768.40", ytd: -4.82, weight: 5.58 },
  { symbol: "MSFT", name: "Microsoft Corp", marketValue: "$48.66B", price: "$415.60", ytd: 14.2, weight: 7.91 },
  { symbol: "INTC", name: "Intel Corp", marketValue: "$8.12B", price: "$22.64", ytd: -28.6, weight: 2.34 },
  { symbol: "META", name: "Meta Platforms", marketValue: "$29.48B", price: "$514.29", ytd: 22.8, weight: 5.18 },
];

const VARIANTS = [
  { key: "default", label: "科技 ETF（原作默认）" },
  { key: "mixed", label: "多空混合（含负收益色标）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function SsychHoldingsTableDemo() {
  const [variant, setVariant] = useState<Variant>("default");

  const holdings = variant === "mixed" ? MIXED_HOLDINGS : DEFAULT_HOLDINGS;

  return (
    <div className="ssych-holdings-table-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-6 py-3">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          点击任意列头排序，悬停行高亮占比刻度条
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-8">
        <HoldingsTable
          key={variant}
          holdings={holdings}
          title={variant === "mixed" ? "Global Equity Book" : "Holdings"}
        />
      </div>
    </div>
  );
}
