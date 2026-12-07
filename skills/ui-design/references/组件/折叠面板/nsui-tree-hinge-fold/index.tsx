// https://design.helpmarq.com/components/tree-hinge-fold | MIT
// 移植说明：完整保留 FoldingRule 零依赖 3D 铰链折尺展开、错峰旋展与不对称快速收起、可见轴点与纵线及完整树键盘导航；将原作 --ns-muted / --ns-accent / --surface 令牌加上 nsui-tree-hinge-fold- 前缀收进局部作用域 CSS。
import { useState } from "react";
import { FoldingRule, type RuleNode } from "./tree-hinge-fold";

const TREE_NODES: RuleNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "components",
        label: "components",
        children: [
          { id: "folding-rule", label: "folding-rule.tsx" },
          { id: "hasp-fold", label: "hasp-fold.tsx" },
          { id: "selvage-fold", label: "selvage-fold.tsx" },
        ],
      },
      {
        id: "primitives",
        label: "primitives",
        children: [
          { id: "pivot-joint", label: "pivot-joint.ts" },
          { id: "roving-focus", label: "roving-focus.ts" },
        ],
      },
      { id: "index-ts", label: "index.ts" },
    ],
  },
  {
    id: "tests",
    label: "tests",
    children: [
      { id: "keyboard-spec", label: "keyboard.spec.tsx" },
      { id: "reduced-motion-spec", label: "reduced-motion.spec.tsx" },
    ],
  },
  { id: "package-json", label: "package.json" },
  { id: "tsconfig-json", label: "tsconfig.json" },
];

const ALL_BRANCH_IDS = ["src", "components", "primitives", "tests"];

export default function NsuiTreeHingeFoldDemo() {
  const [preset, setPreset] = useState<{ key: number; expanded: string[] }>({
    key: 0,
    expanded: ["src", "components"],
  });

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="rounded-xl border border-border bg-background p-3">
        <div className="mb-2 flex items-center justify-between border-b border-border/70 px-2 pb-2">
          <span className="font-mono text-xs text-muted-foreground">
            workspace/
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setPreset((prev) => ({
                  key: prev.key + 1,
                  expanded: ALL_BRANCH_IDS,
                }))
              }
              className="cursor-pointer rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              全部展开
            </button>
            <button
              type="button"
              onClick={() =>
                setPreset((prev) => ({
                  key: prev.key + 1,
                  expanded: [],
                }))
              }
              className="cursor-pointer rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              全部收起
            </button>
          </div>
        </div>

        <FoldingRule
          key={preset.key}
          nodes={TREE_NODES}
          defaultExpanded={preset.expanded}
        />
      </div>

      <p className="text-center font-mono text-[11px] text-muted-foreground">
        点击目录体验折尺铰链旋展 · 支持 ↑ ↓ ← → / Home / End / Space 键盘遍历
      </p>
    </div>
  );
}
