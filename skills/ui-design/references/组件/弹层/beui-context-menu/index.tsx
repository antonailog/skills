// 来源：https://beui.dev/components/motion/context-menu（starc007/ui-components）| 许可证：MIT
// 移植说明：完整保留 beUI ContextMenu 原语与指针原点 clip-path 展开、layoutId 滑轨高亮、复选/单选与键盘导航；通过 container 将 createPortal 关在预览卡片内（fixed 改为 absolute 并按卡片局部坐标 clamp）；原作源码本身未包含子菜单原语，演示覆盖全部已有原语。

import { useState } from "react";
import {
  Clipboard,
  Copy,
  Files,
  MousePointerClick,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "./context-menu";

export default function BeuiContextMenuDemo() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [snapPixel, setSnapPixel] = useState(true);
  const [exportFmt, setExportFmt] = useState("png");
  const [lastAction, setLastAction] = useState("右键画布任意位置唤出菜单");

  return (
    <div
      ref={setContainer}
      className="relative flex h-[430px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background"
    >
      <ContextMenu container={container}>
        <ContextMenuTrigger>
          <div
            tabIndex={0}
            className="relative flex flex-1 cursor-context-menu flex-col items-center justify-center gap-3 p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
            style={
              showGrid
                ? {
                    backgroundImage:
                      "radial-gradient(circle, color-mix(in oklab, var(--foreground) 14%, transparent) 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }
                : undefined
            }
          >
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card shadow-xs">
              <MousePointerClick className="size-5 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                在此画布任意位置右键（或 Shift + F10）
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                菜单从点击坐标做 clip-path 原点展开，悬停行带弹簧滑轨高亮
              </p>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="rounded-md border border-border bg-card px-2 py-0.5">
                Grid: {showGrid ? "On" : "Off"}
              </span>
              <span className="rounded-md border border-border bg-card px-2 py-0.5">
                Snap: {snapPixel ? "On" : "Off"}
              </span>
              <span className="rounded-md border border-border bg-card px-2 py-0.5">
                Export: {exportFmt.toUpperCase()}
              </span>
            </div>
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent ariaLabel="Canvas actions">
          <ContextMenuItem onSelect={() => setLastAction("已执行：Copy")}>
            <Copy className="size-3.5 text-muted-foreground" />
            Copy
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setLastAction("已执行：Duplicate")}>
            <Files className="size-3.5 text-muted-foreground" />
            Duplicate
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setLastAction("已执行：Rename")}>
            <Pencil className="size-3.5 text-muted-foreground" />
            Rename
            <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled>
            <Clipboard className="size-3.5 text-muted-foreground" />
            Paste in Place
            <ContextMenuShortcut>⇧⌘V</ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuSeparator />
          <ContextMenuLabel>Canvas</ContextMenuLabel>
          <ContextMenuCheckboxItem
            checked={showGrid}
            closeOnSelect={false}
            onCheckedChange={(v) => {
              setShowGrid(v);
              setLastAction(`Show Grid → ${v ? "On" : "Off"}`);
            }}
          >
            Show Grid
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            checked={snapPixel}
            closeOnSelect={false}
            onCheckedChange={(v) => {
              setSnapPixel(v);
              setLastAction(`Snap to Pixel → ${v ? "On" : "Off"}`);
            }}
          >
            Snap to Pixel
          </ContextMenuCheckboxItem>

          <ContextMenuSeparator />
          <ContextMenuLabel>Export Format</ContextMenuLabel>
          <ContextMenuRadioGroup
            value={exportFmt}
            onValueChange={(v) => {
              setExportFmt(v);
              setLastAction(`Export Format → ${v.toUpperCase()}`);
            }}
          >
            <ContextMenuRadioItem value="png" closeOnSelect={false}>
              PNG 2×
            </ContextMenuRadioItem>
            <ContextMenuRadioItem value="svg" closeOnSelect={false}>
              SVG Vector
            </ContextMenuRadioItem>
            <ContextMenuRadioItem value="webp" closeOnSelect={false}>
              WebP Lossless
            </ContextMenuRadioItem>
          </ContextMenuRadioGroup>

          <ContextMenuSeparator />
          <ContextMenuItem
            tone="destructive"
            onSelect={() => setLastAction("已执行：Delete Layer")}
          >
            <Trash2 className="size-3.5" />
            Delete Layer
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
        <span className="truncate">最近操作：{lastAction}</span>
        <span className="shrink-0">方向键 / 首字母检索 / Esc</span>
      </div>
    </div>
  );
}
