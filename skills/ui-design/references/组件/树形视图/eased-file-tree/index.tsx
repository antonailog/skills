// 来源：https://eased.dev/components/tree （MIT，easedui/ui）
// 移植：按 eased-tokens.json 收窄 tokens 到 .eased-file-tree-scope（--eft-*），就地内联 _primitives（auto-height、indicator、scroll-fade、text-swap、motion）及 DemoFrame；补全禁用节点与 Git 状态变体。

import { useMemo, useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TextSwap } from "./text-swap";
import { Tree, type TreeNode } from "./tree";
import "./eased-file-tree.css";

const FILES: TreeNode[] = [
  {
    id: "app",
    label: "app",
    children: [
      {
        id: "app/(marketing)",
        label: "(marketing)",
        children: [
          { id: "app/(marketing)/page.tsx", label: "page.tsx", meta: "M" },
          {
            id: "app/(marketing)/pricing",
            label: "pricing",
            children: [{ id: "app/(marketing)/pricing/page.tsx", label: "page.tsx" }],
          },
        ],
      },
      {
        id: "app/dashboard",
        label: "dashboard",
        children: [
          { id: "app/dashboard/layout.tsx", label: "layout.tsx" },
          { id: "app/dashboard/page.tsx", label: "page.tsx" },
          { id: "app/dashboard/loading.tsx", label: "loading.tsx", meta: "U" },
        ],
      },
      { id: "app/layout.tsx", label: "layout.tsx" },
      { id: "app/globals.css", label: "globals.css" },
    ],
  },
  {
    id: "components",
    label: "components",
    children: [
      { id: "components/invoice-table.tsx", label: "invoice-table.tsx", meta: "M" },
      { id: "components/plan-picker.tsx", label: "plan-picker.tsx" },
      { id: "components/usage-chart.tsx", label: "usage-chart.tsx" },
    ],
  },
  {
    id: "lib",
    label: "lib",
    children: [
      { id: "lib/billing.ts", label: "billing.ts" },
      { id: "lib/db.ts", label: "db.ts" },
    ],
  },
  { id: "public", label: "public", children: [{ id: "public/og.png", label: "og.png" }] },
  { id: "next.config.ts", label: "next.config.ts" },
  { id: "package.json", label: "package.json" },
  { id: "README.md", label: "README.md" },
];

const FILES_WITH_DISABLED: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "src/index.ts", label: "index.ts", meta: "M" },
      { id: "src/router.ts", label: "router.ts", meta: "A" },
      { id: "src/schema.generated.ts", label: "schema.generated.ts", meta: "只读", disabled: true },
    ],
  },
  {
    id: "config",
    label: "config",
    children: [
      { id: "config/deploy.yaml", label: "deploy.yaml", meta: "M" },
      { id: "config/.env.production", label: ".env.production", meta: "锁定", disabled: true },
    ],
  },
  { id: "dist", label: "dist", children: [] },
  { id: "pnpm-lock.yaml", label: "pnpm-lock.yaml", meta: "忽略", disabled: true },
];

const VARIANTS = [
  { key: "repo", label: "Next.js 仓库" },
  { key: "states", label: "含禁用与 Git 标记" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function countFiles(nodes: TreeNode[]): number {
  return nodes.reduce((n, node) => n + (node.children ? countFiles(node.children) : 1), 0);
}

function DemoFrame({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className="eased-file-tree-scope flex h-[400px] w-full max-w-md flex-col overflow-hidden rounded-(--eft-radius-panel) border border-(--eft-line-subtle) bg-(--eft-surface) text-(--eft-text) shadow-xs">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-(--eft-line-subtle) px-4">
        <span className="eft-text-ui font-medium text-(--eft-text)">{title}</span>
        <span className="eft-text-ui-xs text-(--eft-text-muted) tabular-nums">{meta}</span>
      </div>
      {children}
    </div>
  );
}

export default function EasedFileTreeDemo() {
  const [variant, setVariant] = useState<Variant>("repo");
  const [repoSelected, setRepoSelected] = useState<string | null>("app/dashboard/page.tsx");
  const [stateSelected, setStateSelected] = useState<string | null>("src/router.ts");

  const repoCount = useMemo(() => countFiles(FILES), []);
  const stateCount = useMemo(() => countFiles(FILES_WITH_DISABLED), []);

  const isRepo = variant === "repo";
  const selected = isRepo ? repoSelected : stateSelected;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {isRepo ? (
        <DemoFrame key="repo" title="ledgerly-web" meta={`${repoCount} files`}>
          <Tree
            aria-label="Files in ledgerly-web"
            items={FILES}
            defaultExpanded={["app", "app/dashboard", "components"]}
            selected={repoSelected}
            onSelectedChange={(id) => setRepoSelected(id)}
            className="min-h-0 flex-1 px-2.5 py-2"
          />
          <div className="eft-text-ui-xs flex h-10 shrink-0 items-center border-t border-(--eft-line-subtle) px-4 font-mono text-(--eft-text-muted)">
            <span className="min-w-0 truncate">
              <TextSwap swapKey={selected ?? ""}>{selected ?? "No file selected"}</TextSwap>
            </span>
          </div>
        </DemoFrame>
      ) : (
        <DemoFrame key="states" title="api-gateway" meta={`${stateCount} files`}>
          <Tree
            aria-label="Files in api-gateway"
            items={FILES_WITH_DISABLED}
            defaultExpanded={["src", "config"]}
            selected={stateSelected}
            onSelectedChange={(id) => setStateSelected(id)}
            className="min-h-0 flex-1 px-2.5 py-2"
          />
          <div className="eft-text-ui-xs flex h-10 shrink-0 items-center border-t border-(--eft-line-subtle) px-4 font-mono text-(--eft-text-muted)">
            <span className="min-w-0 truncate">
              <TextSwap swapKey={selected ?? ""}>{selected ?? "No file selected"}</TextSwap>
            </span>
          </div>
        </DemoFrame>
      )}
    </div>
  );
}
