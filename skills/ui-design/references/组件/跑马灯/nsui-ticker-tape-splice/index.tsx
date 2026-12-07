// 来源: https://design.helpmarq.com/components/ticker-tape-splice (https://design.helpmarq.com/r/ticker-tape-splice.json) | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植改动: 将内联样式与主题变量（--ns-accent / --ns-muted / --success / --error）抽离至带 id 前缀的 ticker-tape-splice.css，适配 Tailwind v4 任意变量语法；Demo 用本地定时器模拟实时行情持续拼接进纸带，并支持手动一键拼接与切换送纸速度。

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { BourseTape, type Quote } from "./ticker-tape-splice";

const VARIANTS = [
  { key: "standard", label: "标准 (46px/s)" },
  { key: "fast", label: "高频 (82px/s)" },
  { key: "slow", label: "慢速 (26px/s)" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<VariantKey, { speed: number; intervalMs: number }> = {
  standard: { speed: 46, intervalMs: 1600 },
  fast: { speed: 82, intervalMs: 950 },
  slow: { speed: 26, intervalMs: 2400 },
};

const BASE_SYMBOLS = [
  { symbol: "NVDA", base: 138.4 },
  { symbol: "AAPL", base: 229.8 },
  { symbol: "MSFT", base: 452.1 },
  { symbol: "TSLA", base: 342.6 },
  { symbol: "AMZN", base: 227.5 },
  { symbol: "META", base: 612.3 },
  { symbol: "GOOG", base: 191.2 },
  { symbol: "AVGO", base: 178.9 },
  { symbol: "AMD", base: 141.7 },
  { symbol: "NFLX", base: 889.4 },
];

function makeSeedQuotes(): Quote[] {
  return BASE_SYMBOLS.slice(0, 4).map((item, idx) => ({
    id: `seed-${idx}`,
    symbol: item.symbol,
    price: item.base,
    changePct: Number(((idx % 2 === 0 ? 1 : -1) * (0.4 + idx * 0.35)).toFixed(1)),
  }));
}

export default function NsuiTickerTapeSpliceDemo() {
  const [variant, setVariant] = useState<VariantKey>("standard");
  const [paused, setPaused] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [quotes, setQuotes] = useState<Quote[]>(() => makeSeedQuotes());
  const [spliceCount, setSpliceCount] = useState(0);
  const seqRef = useRef(4);

  const appendQuote = useCallback(() => {
    const idx = seqRef.current++;
    const item = BASE_SYMBOLS[idx % BASE_SYMBOLS.length]!;
    // Deterministic-feeling micro fluctuation
    const wave = Math.sin(idx * 1.7) * 3.4;
    const changePct = Number((Math.cos(idx * 1.3) * 3.8).toFixed(1));
    const price = Number((item.base + wave).toFixed(2));
    setQuotes((prev) => [
      ...prev,
      {
        id: `q-${idx}`,
        symbol: item.symbol,
        price,
        changePct,
      },
    ]);
    setSpliceCount((c) => c + 1);
  }, []);

  const { speed, intervalMs } = PRESETS[variant];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(appendQuote, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, intervalMs, appendQuote]);

  const handleReset = () => {
    seqRef.current = 4;
    setQuotes(makeSeedQuotes());
    setSpliceCount(0);
    setPaused(false);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={appendQuote}
          >
            <Plus className="size-3.5" />
            立即拼接报价
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleReset}
            aria-label="重置纸带"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 rounded-xl border bg-background p-5">
        <BourseTape
          key={resetKey}
          quotes={quotes}
          speed={speed}
          paused={paused}
          onPausedChange={setPaused}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            悬停或键盘聚焦（← / → 切换条目）触发惯性缓刹，新推送条目左侧自带 1px 蓝色机械缝合线
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
            <span className="inline-block h-3 w-[2px] bg-[#006bff]" />
            已缝合 {spliceCount} 次
          </span>
        </div>
      </div>
    </div>
  );
}
