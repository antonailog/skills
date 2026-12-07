// 来源：https://design.helpmarq.com/components/diagram-ascii-flow | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留原作零依赖字符网格正交路由器、碰撞避障、拖拽与方向键微调；将样式与 CSS 变量隔离为 nsui-afr-* 前缀，包装进 1500×560 布局迷你应用框，并增加预设拓扑切换、实时纯文本 ASCII 导出/复制与重置按钮。
import { useState } from "react";
import { Check, Copy, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  AsciiFlowDiagram,
  DEFAULT_EDGES,
  DEFAULT_NODES,
  INITIAL_POS,
  type FlowEdge,
  type FlowNode,
  type GridPos,
} from "./diagram-ascii-flow";

const PRESETS = [
  { key: "default", label: "默认数据流（原作）" },
  { key: "gateway", label: "微服务路由拓扑" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

const GATEWAY_NODES: FlowNode[] = [
  { id: "edge", label: "Edge" },
  { id: "auth", label: "Auth" },
  { id: "api", label: "API" },
  { id: "queue", label: "Queue" },
  { id: "db", label: "DB" },
];

const GATEWAY_EDGES: FlowEdge[] = [
  { from: "edge", to: "auth" },
  { from: "edge", to: "api" },
  { from: "auth", to: "api" },
  { from: "api", to: "queue" },
  { from: "api", to: "db" },
  { from: "queue", to: "db" },
];

const GATEWAY_POS: Record<string, GridPos> = {
  edge: { col: 1, row: 4 },
  auth: { col: 11, row: 1 },
  api: { col: 11, row: 7 },
  queue: { col: 21, row: 1 },
  db: { col: 21, row: 7 },
};

export default function NsuiAsciiFlowRouterDemo() {
  const [preset, setPreset] = useState<PresetKey>("default");
  const [resetSeed, setResetSeed] = useState(0);
  const [asciiText, setAsciiText] = useState("");
  const [copied, setCopied] = useState(false);

  const activeConfig =
    preset === "default"
      ? { nodes: DEFAULT_NODES, edges: DEFAULT_EDGES, pos: INITIAL_POS }
      : { nodes: GATEWAY_NODES, edges: GATEWAY_EDGES, pos: GATEWAY_POS };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(asciiText);
    } catch {
      // ignore clipboard restrictions in headless environments
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="nsui-afr-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/70 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg border bg-muted/60 text-foreground">
            <Terminal className="size-4" />
          </span>
          <div>
            <div className="font-mono text-[13px] font-semibold leading-tight">
              ns-ui / diagram-ascii-flow
            </div>
            <div className="text-[11px] text-muted-foreground">
              拖拽任意节点或聚焦后按方向键，正交连线与交叉点（┼ ├ ┤ ┬ ┴）逐格实时重算
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs
            items={PRESETS}
            value={preset}
            onChange={(next) => {
              setPreset(next);
              setResetSeed((n) => n + 1);
            }}
          />
          <button
            type="button"
            onClick={() => setResetSeed((n) => n + 1)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重置位置
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? "已复制 ASCII" : "复制 ASCII"}
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 divide-y bg-muted/20 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left/Main: original AsciiFlowDiagram stage */}
        <div className="flex flex-col items-center justify-center gap-5 overflow-auto p-6 lg:col-span-7">
          <p className="nsui-afr-muted font-mono text-xs uppercase tracking-[0.2em]">
            ns-ui / diagram-ascii-flow
          </p>

          <div className="inline-block rounded-[12px] border border-border bg-background p-6 shadow-xs">
            <AsciiFlowDiagram
              key={`${preset}-${resetSeed}`}
              nodes={activeConfig.nodes}
              edges={activeConfig.edges}
              initialPositions={activeConfig.pos}
              onAsciiChange={setAsciiText}
            />
          </div>

          <p className="nsui-afr-muted max-w-md text-center text-xs">
            Drag a node (or focus it and use arrow keys) — every connector
            re-routes live. Click a node to inspect its connections.
          </p>
        </div>

        {/* Right: Live plain-text ASCII export preview */}
        <aside className="flex min-h-0 flex-col bg-card/50 p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-mono text-xs font-semibold text-foreground">
                Live Plain-Text ASCII Output
              </h3>
              <p className="text-[11px] text-muted-foreground">
                随节点拖动实时同步，可直接粘贴进 README / PR 注释
              </p>
            </div>
            <span className="rounded-md border bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              30 × 13 grid
            </span>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-lg border bg-background p-4">
            <pre className="font-mono text-[12px] leading-[1.45] text-foreground select-all">
              {asciiText}
            </pre>
          </div>
        </aside>
      </div>
    </div>
  );
}
