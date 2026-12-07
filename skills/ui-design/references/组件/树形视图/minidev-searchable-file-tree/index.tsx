// 来源: https://ui.minidev.pro/docs/file-tree | 许可证: MIT（amankaushik481/minidev-ui 仓库 LICENSE）
// 移植调整: 将 MiniDev 的设计变量（surface / fg / accent / warning / success / danger / info）收敛到 .minidev-searchable-file-tree-scope 与带 id 前缀的 CSS 变量中，兼容浅色与深色模式；通过 VariantTabs 演示默认完整版（含搜索与 Git 状态）及简洁无状态版，并展示当前打开路径。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FileTree } from "./file-tree";
import "./minidev-searchable-file-tree.css";

const VARIANTS = [
  { key: "full", label: "完整 IDE 树" },
  { key: "minimal", label: "精简无状态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function MiniDevSearchableFileTreeDemo() {
  const [variant, setVariant] = useState<VariantKey>("full");
  const [selectedPath, setSelectedPath] = useState("app/dashboard/page.tsx");

  return (
    <div className="minidev-searchable-file-tree-scope flex w-full max-w-sm flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <FileTree
        key={variant}
        searchable={variant === "full"}
        showStatus={variant === "full"}
        selected={selectedPath}
        onSelect={setSelectedPath}
        className="max-w-xs"
      />
      <p className="font-mono text-xs text-muted-foreground">
        active: <span className="text-foreground">{selectedPath}</span>
      </p>
    </div>
  );
}
