// 来源: https://github.com/ajittupe2548/react-draggable-fab | 许可证: MIT (ajittupe2548/react-draggable-fab)
// 移植改动: 转为 TypeScript，所有 CSS 类名加 id 前缀；将 window.innerWidth/innerHeight 和 position: fixed 收敛到演示卡片容器 ref 内，并移除对 document.body.style.overflow 的全局修改；统一用 left 计算保证松手吸边动画丝滑。

import { useCallback, useRef, useState } from "react";
import { Headphones, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DraggableButton } from "./draggable-button";

const DELAY_VARIANTS = [
  { key: "3000", label: "闲置 3s 退隐（默认）" },
  { key: "1200", label: "闲置 1.2s 快速体验" },
] as const;

type DelayKey = (typeof DELAY_VARIANTS)[number]["key"];

export default function DraggableFabSnapDismissDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [delayKey, setDelayKey] = useState<DelayKey>("3000");
  const [visible, setVisible] = useState(true);
  const [clickCount, setClickCount] = useState(0);
  const [status, setStatus] = useState<"active" | "idle" | "dragging" | "dismissed">("active");
  const [edge, setEdge] = useState<"left" | "right">("right");
  const [resetKey, setResetKey] = useState(0);

  const handleStateChange = useCallback(
    (next: { edge: "left" | "right"; status: "active" | "idle" | "dragging" | "dismissed" }) => {
      setEdge(next.edge);
      setStatus(next.status);
    },
    []
  );

  const handleReset = () => {
    setVisible(true);
    setStatus("active");
    setEdge("right");
    setResetKey((k) => k + 1);
  };

  const statusLabel: Record<typeof status, string> = {
    active: `激活态 · 贴靠${edge === "left" ? "左边" : "右边"}`,
    idle: `闲置半透 (0.5) · 贴靠${edge === "left" ? "左边" : "右边"}`,
    dragging: "拖拽中 · 拖入底部 × 可关闭",
    dismissed: "已拖入 × 销毁隐藏",
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={DELAY_VARIANTS}
          value={delayKey}
          onChange={(next) => {
            setDelayKey(next);
            setVisible(true);
            setStatus("active");
            setResetKey((k) => k + 1);
          }}
        />
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          恢复悬浮球
        </button>
      </div>

      <div
        ref={containerRef}
        className="relative h-[360px] w-full overflow-hidden rounded-xl border border-border bg-background"
      >
        {/* 顶部状态说明 */}
        <div className="pointer-events-none relative z-1 flex items-center justify-between border-b border-border/60 bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
          <span>自由拖拽松手自动吸边，拖至底部圆形 × 靶区销毁</span>
          <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px]">
            {statusLabel[status]} · 点击 {clickCount}
          </span>
        </div>

        {/* 背景模拟页面内容，突出半透退隐效果 */}
        <div className="pointer-events-none grid grid-cols-2 gap-3 p-5 opacity-60">
          <div className="h-24 rounded-lg border border-border bg-muted/40 p-3">
            <div className="h-2.5 w-20 rounded bg-muted-foreground/25" />
            <div className="mt-3 space-y-2">
              <div className="h-2 w-full rounded bg-muted-foreground/15" />
              <div className="h-2 w-3/4 rounded bg-muted-foreground/15" />
            </div>
          </div>
          <div className="h-24 rounded-lg border border-border bg-muted/40 p-3">
            <div className="h-2.5 w-24 rounded bg-muted-foreground/25" />
            <div className="mt-3 space-y-2">
              <div className="h-2 w-5/6 rounded bg-muted-foreground/15" />
              <div className="h-2 w-2/3 rounded bg-muted-foreground/15" />
            </div>
          </div>
        </div>

        {/* 销毁后居中恢复按钮 */}
        {!visible && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-[2px]">
            <p className="text-sm font-medium text-foreground">
              悬浮球已拖入底部 × 关闭
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#00857a] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
            >
              <RotateCcw className="size-3.5" />
              重新显示悬浮球
            </button>
          </div>
        )}

        <DraggableButton
          key={`${delayKey}-${resetKey}`}
          containerRef={containerRef}
          blurDelay={Number(delayKey)}
          stickyEdge="right"
          verticalThreshold={56}
          xOffset={12}
          yPosition={140}
          closeButtonBottom={28}
          isVisible={visible}
          onClick={() => setClickCount((c) => c + 1)}
          onClose={() => setVisible(false)}
          onStateChange={handleStateChange}
        >
          <Headphones className="size-4" />
          <span>Help</span>
        </DraggableButton>
      </div>
    </div>
  );
}
