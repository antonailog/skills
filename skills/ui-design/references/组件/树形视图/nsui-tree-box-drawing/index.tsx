// 来源：https://design.helpmarq.com/components/tree-box-drawing （MIT，nikolas-sapa/ns-ui）
// 移植：保留零依赖 BoughIndex 原语及 rAF 逐行收回与制表符（├─ / └─）动态改写机制；将内联样式提取为前缀化的 nsui-tree-box-drawing.css 并收窄 --nsui-tbd-* 令牌，修正收回/展开过渡直接作用于 .nsui-tbd-line 与直接子节点 parent 引用。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { BoughIndex, type BoughNode } from "./tree-box-drawing";

const REPO_TREE: BoughNode[] = [
  {
    id: "workspace",
    label: "ns-ui-cli",
    children: [
      {
        id: "src",
        label: "src",
        children: [
          {
            id: "src/commands",
            label: "commands",
            children: [
              { id: "src/commands/add.ts", label: "add.ts" },
              { id: "src/commands/diff.ts", label: "diff.ts" },
              { id: "src/commands/init.ts", label: "init.ts" },
            ],
          },
          {
            id: "src/registry",
            label: "registry",
            children: [
              { id: "src/registry/fetch.ts", label: "fetch.ts" },
              { id: "src/registry/schema.ts", label: "schema.ts" },
            ],
          },
          { id: "src/index.ts", label: "index.ts" },
        ],
      },
      {
        id: "tests",
        label: "tests",
        children: [
          { id: "tests/tree.spec.ts", label: "tree.spec.ts" },
          { id: "tests/resolver.spec.ts", label: "resolver.spec.ts" },
        ],
      },
      { id: "package.json", label: "package.json" },
      { id: "tsconfig.json", label: "tsconfig.json" },
      { id: "README.md", label: "README.md" },
    ],
  },
];

const INITIAL_EXPANDED = ["workspace", "src", "src/commands"];

export default function NsuiTreeBoxDrawingDemo() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-2xs">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
          <span className="font-mono text-xs text-muted-foreground">$ tree ns-ui-cli</span>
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
          <BoughIndex
            key={resetKey}
            label="Project files"
            nodes={REPO_TREE}
            defaultExpandedIds={INITIAL_EXPANDED}
          />
        </div>
        <div className="border-t border-border bg-muted/30 px-3.5 py-1.5 text-[11px] text-muted-foreground">
          点击目录或按 ↑↓ / ←→ 展开收起，观察末端 ├─ 自动翻转为 └─
        </div>
      </div>
    </div>
  );
}
