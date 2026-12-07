// 来源: https://design.helpmarq.com/components/dock-shelf-lean | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植改动: 将原作 cssVars (--surface / --ns-muted / --ns-accent) 转为带 id 前缀的局部 CSS 变量并适配 Tailwind v4 语法，其余物理倾倒、FLIP 交换与无障碍逻辑完全保留。

import { useState } from "react";
import {
  Folder,
  GitBranch,
  Inbox,
  RotateCcw,
  Search,
  Settings,
  Terminal,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ShelfCant, type ShelfCantItem } from "./shelf-cant";
import "./nsui-dock-shelf-lean.css";

const ICON_ITEMS: ShelfCantItem[] = [
  { id: "terminal", label: "Terminal", icon: <Terminal className="size-4" /> },
  { id: "files", label: "Files", icon: <Folder className="size-4" /> },
  { id: "search", label: "Search", icon: <Search className="size-4" /> },
  { id: "git", label: "Git", icon: <GitBranch className="size-4" /> },
  { id: "inbox", label: "Inbox", icon: <Inbox className="size-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="size-4" /> },
];

const LETTER_ITEMS: ShelfCantItem[] = [
  { id: "terminal", label: "Terminal" },
  { id: "files", label: "Files" },
  { id: "search", label: "Search" },
  { id: "git", label: "Git" },
  { id: "inbox", label: "Inbox" },
  { id: "settings", label: "Settings" },
];

const VARIANTS = [
  { key: "icons", label: "图标模式" },
  { key: "letters", label: "字母缩略（原作默认）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function NsuiDockShelfLeanDemo() {
  const [variant, setVariant] = useState<Variant>("icons");
  const [items, setItems] = useState<ShelfCantItem[]>(ICON_ITEMS);

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    setItems(next === "icons" ? ICON_ITEMS : LETTER_ITEMS);
  };

  const handleReset = () => {
    setItems(variant === "icons" ? [...ICON_ITEMS] : [...LETTER_ITEMS]);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重置顺序
        </button>
      </div>

      <div className="flex h-[240px] w-full flex-col items-center justify-between rounded-xl border border-border bg-background p-5">
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xs text-muted-foreground">
            悬停看邻项倾倒让位；点击拿起后按 ← / → 交换，或直接拖拽重排
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1 font-mono text-[11px] text-muted-foreground/80">
            {items.map((item, idx) => (
              <span key={item.id} className="inline-flex items-center gap-1">
                <span className="rounded bg-muted px-1.5 py-0.5 text-foreground/80">
                  {item.label}
                </span>
                {idx < items.length - 1 && <span>·</span>}
              </span>
            ))}
          </div>
        </div>

        <ShelfCant
          items={items}
          label="Workspace tools"
          onReorder={setItems}
        />
      </div>
    </div>
  );
}
