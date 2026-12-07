// 来源：https://design.helpmarq.com/components/feature-grid-ascii-rule （registry https://design.helpmarq.com/r/feature-grid-ascii-rule.json）· 许可证：MIT（nikolas-sapa/ns-ui）
// 移植：保留原作 Canvas 逐格 ASCII 框线（● ─ │ ┌ ┐ └ ┘）路由绘制与移出反向退绘；将原作 @theme 自定义色变量改为带 id 前缀的 CSS 变量与 Tailwind v4 bg-(--var) 写法，放入 560px 迷你落地页区块框中演示 6 项关联特性。
import {
  FeatureGridAsciiRule,
  type FeatureGridAsciiRuleItem,
} from "./feature-grid-ascii-rule";

const FEATURE_ITEMS: FeatureGridAsciiRuleItem[] = [
  {
    id: "edge-routing",
    title: "Edge Routing",
    description:
      "Anycast request dispatch across 38 regional PoPs with automatic regional failover in under 12 ms.",
    relatedIds: ["cache-mesh", "audit-log"],
  },
  {
    id: "schema-sync",
    title: "Schema Sync",
    description:
      "Declarative migrations validated against shadow branches before a single production table is touched.",
    relatedIds: ["type-codegen", "audit-log"],
  },
  {
    id: "live-telemetry",
    title: "Live Telemetry",
    description:
      "Structured traces and p99 latency histograms streamed directly from every worker isolate.",
    relatedIds: ["edge-routing", "cache-mesh"],
  },
  {
    id: "cache-mesh",
    title: "Cache Mesh",
    description:
      "Tag-based invalidation that propagates stale-while-revalidate rules globally within 150 ms.",
    relatedIds: ["edge-routing", "live-telemetry"],
  },
  {
    id: "type-codegen",
    title: "Type Codegen",
    description:
      "Zero-runtime TypeScript clients emitted straight from your contract graph on every commit.",
    relatedIds: ["schema-sync", "live-telemetry"],
  },
  {
    id: "audit-log",
    title: "Audit Trail",
    description:
      "Cryptographically chained event ledger capturing every deploy, config diff and secret rotation.",
    relatedIds: ["edge-routing", "schema-sync"],
  },
];

export default function NsuiFeatureAsciiRuleDemo() {
  return (
    <div className="relative flex h-[560px] w-full flex-col justify-center overflow-hidden rounded-xl border bg-background px-6 py-8 md:px-14">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Architecture · Connected Primitives
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Every subsystem wires into the next
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Hover or click any card to trace ASCII dependencies
          </p>
        </div>

        <FeatureGridAsciiRule items={FEATURE_ITEMS} cols={3} />
      </div>
    </div>
  );
}
