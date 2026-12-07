// 来源：https://ui.tripled.work/components/native-morphing-button ｜ 许可证：MIT（moumen-soliman/uitripled LICENSE.md）
// 移植改动：framer-motion 改为 motion/react；将全屏 fixed 遮罩改为容器外 pointerdown 侦听以严格关在演示卡片内，并补齐四角对齐锚点与防按钮遮挡底边距。

import { useState } from "react";
import { FilePlus2, FolderPlus, ImagePlus, Share2, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  NativeMorphingButton,
  type MorphingButtonAction,
} from "./native-morphing-button";

const POSITIONS = [
  { key: "bottom-right", label: "右下角" },
  { key: "bottom-left", label: "左下角" },
  { key: "top-right", label: "右上角" },
] as const;

type PosKey = (typeof POSITIONS)[number]["key"];

export default function UitripledMorphingFabDemo() {
  const [position, setPosition] = useState<PosKey>("bottom-right");
  const [lastAction, setLastAction] = useState<string | null>(null);

  const actions: MorphingButtonAction[] = [
    {
      label: "New Document",
      icon: <FilePlus2 className="h-4 w-4" />,
      onClick: () => setLastAction("New Document"),
    },
    {
      label: "Create Folder",
      icon: <FolderPlus className="h-4 w-4" />,
      onClick: () => setLastAction("Create Folder"),
    },
    {
      label: "Upload Media",
      icon: <ImagePlus className="h-4 w-4" />,
      onClick: () => setLastAction("Upload Media"),
    },
    {
      label: "Share Workspace",
      icon: <Share2 className="h-4 w-4" />,
      onClick: () => setLastAction("Share Workspace"),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={POSITIONS}
          value={position}
          onChange={setPosition}
          ariaLabel="停靠角落"
        />
        {lastAction && (
          <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
            已执行：{lastAction}
          </span>
        )}
      </div>

      <div className="relative h-[360px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-6 text-center">
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Morphing FAB</span>
          </div>
          <p className="text-sm font-medium text-foreground">
            点击角落圆钮，原地弹簧形变为操作菜单卡
          </p>
          <p className="text-xs text-muted-foreground">
            支持 ↑ / ↓ 方向键切换焦点、Esc 或点击空白处收起
          </p>
        </div>

        <NativeMorphingButton
          key={position}
          actions={actions}
          position={position}
          fixed={false}
        />
      </div>
    </div>
  );
}
