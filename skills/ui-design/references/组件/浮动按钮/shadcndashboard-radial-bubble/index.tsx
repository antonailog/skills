// 来源：https://shadcndashboard.dev/components/context-menu ｜ 许可证：MIT（shadcndashboard/shadcndashboard LICENSE）
// 移植改动：将遮罩层 fixed inset-0 改为容器内 absolute inset-0，并为卫星圆钮补齐 bg-background 以适配演示卡片背景；移除原作未使用的局部坐标变量。

import { useState } from "react";
import {
  Bookmark,
  Copy,
  Download,
  Edit,
  Share2,
  Trash2,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ContextMenuBubble,
  type ContextMenuBubbleItem,
} from "./context-menu-bubble";

const VARIANTS = [
  { key: "four", label: "4 项（原作默认）" },
  { key: "six", label: "6 项（完整环）" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function ShadcndashboardRadialBubbleDemo() {
  const [variant, setVariant] = useState<VariantKey>("four");
  const [lastAction, setLastAction] = useState<string | null>(null);

  const fourItems: ContextMenuBubbleItem[] = [
    { icon: Edit, label: "Edit", onClick: () => setLastAction("Edit") },
    { icon: Copy, label: "Copy", onClick: () => setLastAction("Copy") },
    { icon: Share2, label: "Share", onClick: () => setLastAction("Share") },
    { icon: Trash2, label: "Delete", onClick: () => setLastAction("Delete") },
  ];

  const sixItems: ContextMenuBubbleItem[] = [
    ...fourItems.slice(0, 3),
    {
      icon: Bookmark,
      label: "Bookmark",
      onClick: () => setLastAction("Bookmark"),
    },
    {
      icon: Download,
      label: "Download",
      onClick: () => setLastAction("Download"),
    },
    fourItems[3],
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="气泡项数"
        />
        {lastAction ? (
          <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
            已点击：{lastAction}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">
            左键点击或右键中央按钮展开螺旋气泡环
          </span>
        )}
      </div>

      <ContextMenuBubble
        key={variant}
        items={variant === "four" ? fourItems : sixItems}
      />
    </div>
  );
}
