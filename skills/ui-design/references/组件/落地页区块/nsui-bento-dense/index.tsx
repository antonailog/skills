// 来源：https://design.helpmarq.com/components/grid-bento-dense （https://design.helpmarq.com/r/grid-bento-dense.json），许可证 MIT
// 移植：组件本体放在 grid-bento-dense.tsx，ns-ui 色彩变量加前缀放进 style.css；
// 演示：放进 560px 高迷你落地页框，提供 4 列 / 3 列切换，点击任意副卡或用方向键 + Enter 原地晋升 2×2 焦点并触发 FLIP 重排。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BentoGrid, type BentoCell } from "./grid-bento-dense";
import "./style.css";

const VARIANTS = [
  { key: "cols-4", label: "4 列（默认）" },
  { key: "cols-3", label: "3 列" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const CELLS: BentoCell[] = [
  {
    id: "edge-runtime",
    meta: "01 · RUNTIME",
    title: "Edge-native cold start",
    size: "1x1",
    body: (
      <p className="line-clamp-3 text-xs leading-relaxed">
        Isolate snapshots boot in under 12 ms across 38 regions with zero
        container warm-up tax.
      </p>
    ),
  },
  {
    id: "dense-pack",
    meta: "02 · ENGINE",
    title: "Deterministic replay",
    size: "2x1",
    body: (
      <p className="line-clamp-2 text-xs leading-relaxed">
        Capture every request trace and re-run production incidents locally with
        byte-identical state.
      </p>
    ),
  },
  {
    id: "schema-diff",
    meta: "03 · STORAGE",
    title: "Zero-lock migrations",
    size: "1x1",
    body: (
      <p className="line-clamp-2 text-xs leading-relaxed">
        Shadow tables validate schema diffs before cutting over live traffic.
      </p>
    ),
  },
  {
    id: "telemetry",
    meta: "04 · OBSERVABILITY",
    title: "Sub-millisecond traces",
    size: "1x2",
    body: (
      <div className="flex flex-col gap-2 text-xs leading-relaxed">
        <p className="line-clamp-3">
          Structured spans stream directly into columnar storage with live p99
          tail-latency breakdown.
        </p>
        <div className="mt-1 flex items-baseline gap-3 font-mono text-[11px]">
          <span className="text-foreground">p50 4.2ms</span>
          <span className="text-foreground">p99 18.7ms</span>
        </div>
      </div>
    ),
  },
  {
    id: "access",
    meta: "05 · SECURITY",
    title: "Scoped policy tokens",
    size: "1x1",
    body: (
      <p className="line-clamp-2 text-xs leading-relaxed">
        Short-lived mTLS credentials minted per job and revoked automatically.
      </p>
    ),
  },
  {
    id: "webhooks",
    meta: "06 · DELIVERY",
    title: "Ordered event fan-out",
    size: "1x1",
    body: (
      <p className="line-clamp-2 text-xs leading-relaxed">
        At-least-once delivery with exponential backoff and dead-letter replay.
      </p>
    ),
  },
  {
    id: "sdk",
    meta: "07 · DEVELOPER",
    title: "Typed client generation",
    size: "2x1",
    body: (
      <p className="line-clamp-2 text-xs leading-relaxed">
        End-to-end TypeScript inference from route schema to browser hook with
        zero codegen step.
      </p>
    ),
  },
];

export default function Demo() {
  const [v, setV] = useState<Variant>("cols-4");
  const cols = v === "cols-4" ? 4 : 3;

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="h-full overflow-y-auto px-8 py-6">
          <div className="mx-auto flex max-w-5xl flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  Platform Architecture
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                  Click any tile to promote it to 2×2 focus
                </h2>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                CSS grid-auto-flow: dense · Arrow keys + Enter
              </p>
            </div>
            <BentoGrid
              key={cols}
              cells={CELLS}
              cols={cols}
              defaultFeaturedId="edge-runtime"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
