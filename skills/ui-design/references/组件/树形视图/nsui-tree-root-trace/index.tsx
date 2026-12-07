// 来源：https://design.helpmarq.com/components/tree-root-trace （MIT，nikolas-sapa/ns-ui）
// 移植：保留零依赖 TaprootTrace 原语、ResizeObserver 实时测量与 ease-out-expo 反函数延迟编排；将内联样式收窄为前缀化的 nsui-tree-root-trace.css（--nsui-trt-*），并将子节点中心测量精确到 .nsui-trt-row 以保证多层嵌套展开时连线精准对齐。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { TaprootTrace, type TaprootNode } from "./tree-root-trace";

const DOCS_TREE: TaprootNode[] = [
  {
    id: "root",
    label: "design-system",
    children: [
      {
        id: "primitives",
        label: "primitives",
        children: [
          {
            id: "primitives/tree",
            label: "tree",
            children: [
              { id: "primitives/tree/root-trace.tsx", label: "root-trace.tsx" },
              { id: "primitives/tree/geometry.ts", label: "geometry.ts" },
              { id: "primitives/tree/keyboard.ts", label: "keyboard.ts" },
            ],
          },
          { id: "primitives/popover.tsx", label: "popover.tsx" },
          { id: "primitives/dialog.tsx", label: "dialog.tsx" },
        ],
      },
      {
        id: "tokens",
        label: "tokens",
        children: [
          { id: "tokens/color.css", label: "color.css" },
          { id: "tokens/motion.css", label: "motion.css" },
          { id: "tokens/typography.css", label: "typography.css" },
        ],
      },
      {
        id: "hooks",
        label: "hooks",
        children: [
          { id: "hooks/use-reduced-motion.ts", label: "use-reduced-motion.ts" },
          { id: "hooks/use-typeahead.ts", label: "use-typeahead.ts" },
        ],
      },
      { id: "index.ts", label: "index.ts" },
    ],
  },
];

const INITIAL_EXPANDED = ["root", "primitives"];

export default function NsuiTreeRootTraceDemo() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-2xs">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
          <span className="font-mono text-xs text-muted-foreground">design-system / root trace</span>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            重置
          </button>
        </div>
        <div className="p-3.5">
          <TaprootTrace
            key={resetKey}
            label="Design system files"
            nodes={DOCS_TREE}
            defaultExpandedIds={INITIAL_EXPANDED}
          />
        </div>
        <div className="border-t border-border bg-muted/30 px-3.5 py-1.5 text-[11px] text-muted-foreground">
          点击目录触发连续 SVG 根系路径描边生长与回缩，支持方向键与首字母跳转
        </div>
      </div>
    </div>
  );
}
