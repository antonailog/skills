// 来源: https://github.com/prabhuignoto/react-float-menu | 许可证: MIT (prabhuignoto/react-float-menu)
// 移植改动: 将原作 4 份 SCSS Module（含 Vite 打包不兼容的 composes）转为带 id 前缀的纯 CSS；将 window.innerWidth/innerHeight 和固定视口定位收敛到容器 ref 内；二级子菜单按剩余宽度自动左右翻转防裁切；图标改用 lucide-react。

import { useCallback, useRef, useState } from "react";
import {
  Copy,
  Download,
  FilePlus,
  FolderOpen,
  LayoutGrid,
  Menu,
  Scissors,
  Settings,
  Share2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  FloatMenu,
  type MenuItemProps,
  type Position,
} from "./float-menu";

const MENU_ITEMS: MenuItemProps[] = [
  {
    name: "File",
    icon: <FolderOpen className="size-4" />,
    items: [
      { name: "New Document", icon: <FilePlus className="size-3.5" /> },
      { name: "Export PDF", icon: <Download className="size-3.5" /> },
      { name: "Share Link", icon: <Share2 className="size-3.5" /> },
    ],
  },
  {
    name: "Edit",
    icon: <Scissors className="size-4" />,
    items: [
      { name: "Copy", icon: <Copy className="size-3.5" /> },
      { name: "Cut", icon: <Scissors className="size-3.5" /> },
    ],
  },
  {
    name: "View",
    icon: <LayoutGrid className="size-4" />,
    items: [
      { name: "Zoom In", icon: <ZoomIn className="size-3.5" /> },
      { name: "Zoom Out", icon: <ZoomOut className="size-3.5" /> },
    ],
  },
  {
    name: "Settings",
    icon: <Settings className="size-4" />,
  },
];

const CORNERS = [
  { key: "top left", label: "左上" },
  { key: "top right", label: "右上" },
  { key: "bottom left", label: "左下" },
  { key: "bottom right", label: "右下" },
] as const;

export default function FloatMenuEdgeSmartDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [corner, setCorner] = useState<Position>("bottom right");
  const [shape, setShape] = useState<"circle" | "square">("circle");
  const [selectedPath, setSelectedPath] = useState("拖拽圆球到任意角落再点击展开");
  const [quadrant, setQuadrant] = useState<{
    vertical: "down" | "up";
    horizontal: "left" | "center" | "right";
    submenuDir: "right" | "left";
  }>({ vertical: "up", horizontal: "right", submenuDir: "left" });

  const handleQuadrantChange = useCallback(
    (info: {
      vertical: "down" | "up";
      horizontal: "left" | "center" | "right";
      submenuDir: "right" | "left";
    }) => {
      setQuadrant((prev) =>
        prev.vertical === info.vertical &&
        prev.horizontal === info.horizontal &&
        prev.submenuDir === info.submenuDir
          ? prev
          : info
      );
    },
    []
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={CORNERS}
          value={corner}
          onChange={(next) => setCorner(next)}
          ariaLabel="初始停靠象限"
        />
        <button
          type="button"
          onClick={() => setShape((s) => (s === "circle" ? "square" : "circle"))}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          形状：{shape === "circle" ? "圆形" : "方形"}
        </button>
      </div>

      <div
        ref={containerRef}
        className="relative h-[400px] w-full overflow-hidden rounded-xl border border-border bg-background"
      >
        {/* 四象限辅助十字虚线，方便直观观察自动判边翻转 */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 right-0 left-0 border-t border-dashed border-border/50" />
          <div className="absolute top-0 bottom-0 left-1/2 border-l border-dashed border-border/50" />
        </div>

        {/* 居中状态指示卡 */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="rounded-lg border border-border/80 bg-muted/40 px-4 py-3 text-center backdrop-blur-xs">
            <p className="text-xs font-medium text-foreground">{selectedPath}</p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              展开方向：{quadrant.vertical === "up" ? "向上翻转 ↑" : "向下展开 ↓"} · 水平：
              {quadrant.horizontal === "left"
                ? "靠左对齐"
                : quadrant.horizontal === "right"
                  ? "靠右对齐"
                  : "居中"}
              {" · "}子菜单：{quadrant.submenuDir === "left" ? "向左 ←" : "向右 →"}
            </p>
          </div>
        </div>

        <FloatMenu
          key={corner}
          containerRef={containerRef}
          items={MENU_ITEMS}
          startPosition={corner}
          startOffset={16}
          dimension={44}
          width={200}
          shape={shape}
          autoFlipMenu
          bringMenuToFocus
          onSelect={(path) => setSelectedPath(`已选择：${path}`)}
          onQuadrantChange={handleQuadrantChange}
        >
          <Menu className="size-5" />
        </FloatMenu>
      </div>
    </div>
  );
}
