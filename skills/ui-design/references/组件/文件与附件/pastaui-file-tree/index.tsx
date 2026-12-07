// 来源：https://pastaui.com/docs/component/file-tree （Pasta UI，syeddhasnainn/pastaui） | 许可证：MIT（仓库 LICENSE）
// 移植说明：完整保留 Pasta UI FileTree 的扁平 depth 建树、Git 变更徽标（A / M / D）与折叠父目录变更数自动汇总、ResizeObserver 滑移指示条、@solar-icons/react/linear 图标与完整键盘树导航；将 shadow-card / card-heading 样式收窄并加 pastaui-file-tree- 前缀。

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FileTree, type FileTreeItem } from "./file-tree";
import "./pastaui-file-tree.css";

const VARIANTS = [
  { key: "changes", label: "Git 变更视图" },
  { key: "clean", label: "常规目录树" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const DIFF_ITEMS: FileTreeItem[] = [
  { id: "src", name: "src", kind: "folder", depth: 0, expanded: true },
  { id: "components", name: "components", kind: "folder", depth: 1, expanded: true },
  { id: "file-tree.tsx", name: "file-tree.tsx", kind: "file", depth: 2, status: "added" },
  { id: "attachment.tsx", name: "attachment.tsx", kind: "file", depth: 2, status: "modified" },
  { id: "legacy-list.tsx", name: "legacy-list.tsx", kind: "file", depth: 2, status: "deleted" },
  { id: "hooks", name: "hooks", kind: "folder", depth: 1, expanded: false },
  { id: "use-upload.ts", name: "use-upload.ts", kind: "file", depth: 2, status: "modified" },
  { id: "use-shortcuts.ts", name: "use-shortcuts.ts", kind: "file", depth: 2, status: "added" },
  { id: "styles", name: "styles", kind: "folder", depth: 1, expanded: false },
  { id: "tokens.css", name: "tokens.css", kind: "file", depth: 2, status: "modified" },
  { id: "README.md", name: "README.md", kind: "file", depth: 0 },
  { id: "package.json", name: "package.json", kind: "file", depth: 0, status: "modified" },
];

const CLEAN_ITEMS: FileTreeItem[] = DIFF_ITEMS.map(({ status: _s, ...item }) => item);

export default function PastaUIFileTreeDemo() {
  const [variant, setVariant] = React.useState<Variant>("changes");
  const [selectedId, setSelectedId] = React.useState<string>("file-tree.tsx");

  const items = variant === "changes" ? DIFF_ITEMS : CLEAN_ITEMS;
  const selectedItem = items.find((item) => item.id === selectedId);

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <FileTree
        key={variant}
        title={variant === "changes" ? "Workspace" : "Project files"}
        items={items}
        selectedId={selectedId}
        onSelect={setSelectedId}
        className="w-full"
      />

      <p className="text-center text-xs text-muted-foreground">
        {selectedItem
          ? `已选中：${selectedItem.name}${selectedItem.status ? `（${selectedItem.status}）` : ""} · 支持方向键导航`
          : "点击目录展开/折叠，悬停观察滑移指示条"}
      </p>
    </div>
  );
}
