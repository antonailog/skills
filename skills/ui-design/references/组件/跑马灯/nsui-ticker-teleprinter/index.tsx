// 来源: https://design.helpmarq.com/components/ticker-teleprinter (https://design.helpmarq.com/r/ticker-teleprinter.json) | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植改动: 补充可选 paused 受控属性（暂停时调用原 forceSettle 立即定格为清晰字符）与 tabIndex={0} 支持键盘聚焦暂停；Demo 用 VariantTabs 切换电报快讯（110ms）、高速终端（65ms 暗色）与慢速告示牌（175ms）三种节拍与质感。

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { RollCrawl } from "./ticker-teleprinter";

const VARIANTS = [
  { key: "wire", label: "电报快讯 (110ms)" },
  { key: "terminal", label: "高速终端 (65ms)" },
  { key: "board", label: "慢速告示 (175ms)" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const WIRE_ITEMS = [
  "REUTERS WIRE 09:42 UTC",
  "BRENT CRUDE 74.18 +0.6%",
  "EUR/USD 1.0842",
  "TOKYO NIKKEI +1.42%",
  "GOLD SPOT 2648.50",
  "10Y TREASURY 4.21%",
];

const TERMINAL_ITEMS = [
  "DEPLOY #8412 LIVE",
  "REGION SJC-1 HEALTHY",
  "P99 LATENCY 18MS",
  "WORKERS 64/64 ONLINE",
  "ZERO ERROR BUDGET BURN",
  "QUEUE DEPTH 0",
];

const BOARD_ITEMS = [
  "FLIGHT NH204 TOKYO BOARDING GATE B12",
  "FLIGHT LH901 FRANKFURT ON TIME GATE A04",
  "FLIGHT SQ317 SINGAPORE FINAL CALL GATE C09",
  "FLIGHT AF168 PARIS DELAYED 15M GATE D02",
];

export default function NsuiTickerTeleprinterDemo() {
  const [variant, setVariant] = useState<VariantKey>("wire");
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <Button
          type="button"
          size="sm"
          variant={paused ? "default" : "outline"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          {paused ? "继续步进" : "定格暂停"}
        </Button>
      </div>

      {variant === "wire" && (
        <div className="flex w-full flex-col gap-3 rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            <span>TELEPRINTER REGISTER · 110MS / CELL</span>
            <span>DISCRETE STEP</span>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
            <RollCrawl
              key="wire"
              items={WIRE_ITEMS}
              separator="•"
              beatMs={110}
              paused={paused}
              className="text-sm tracking-tight"
            />
          </div>
        </div>
      )}

      {variant === "terminal" && (
        <div className="flex w-full flex-col gap-3 rounded-xl border border-emerald-500/20 bg-[#090d0a] p-5 text-emerald-400">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-emerald-400/60">
            <span>SYS.TELEMETRY · 65MS / CELL</span>
            <span>LIVE FEED</span>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-black/50 px-3 py-2.5">
            <RollCrawl
              key="terminal"
              items={TERMINAL_ITEMS}
              separator="//"
              beatMs={65}
              paused={paused}
              className="text-sm text-emerald-300"
            />
          </div>
        </div>
      )}

      {variant === "board" && (
        <div className="flex w-full flex-col gap-3 rounded-xl border border-amber-500/25 bg-[#12110e] p-5 text-amber-300">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-amber-300/60">
            <span>DEPARTURES BOARD · 175MS / CELL</span>
            <span>TERMINAL 2</span>
          </div>
          <div className="rounded-lg border border-amber-400/20 bg-black/60 px-3 py-3">
            <RollCrawl
              key="board"
              items={BOARD_ITEMS}
              separator="◆"
              beatMs={175}
              paused={paused}
              className="text-sm font-medium text-amber-200"
            />
          </div>
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        等宽字符格按节拍整格替换（无子像素平移），最右 3 格经 ASCII 噪点翻滚后落定；悬停或暂停即刻定格清晰
      </p>
    </div>
  );
}
