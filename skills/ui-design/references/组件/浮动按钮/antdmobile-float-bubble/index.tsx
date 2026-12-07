// 来源: https://mobile.ant.design/components/floating-bubble | 许可证: MIT (ant-design/ant-design-mobile)
// 移植改动: 将 @react-spring/web 改为已安装的 react-spring（同源 API）；将 .adm-floating-bubble-boundary-outer 与按钮的 fixed 改为容器内 absolute；CSS 类加 id 前缀防冲突。

import { useState } from "react";
import { MessageCircle, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FloatingBubble, type Offset } from "./floating-bubble";

const VARIANTS = [
  { key: "magnetic-x", label: "磁吸贴边 (magnetic=x)" },
  { key: "free-xy", label: "自由拖拽 (xy)" },
  { key: "lock", label: "锁轴拖动 (lock)" },
  { key: "controlled", label: "受控坐标 (offset)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function AntdMobileFloatBubbleDemo() {
  const [variant, setVariant] = useState<Variant>("magnetic-x");
  const [clickCount, setClickCount] = useState(0);
  const [offset, setOffset] = useState<Offset>({ x: -24, y: -24 });
  const [lastPos, setLastPos] = useState<Offset>({ x: 0, y: 0 });

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    setLastPos({ x: 0, y: 0 });
    if (next === "controlled") {
      setOffset({ x: 0, y: 0 });
    }
  };

  const hintMap: Record<Variant, string> = {
    "magnetic-x": "任意方向拖出，松手后自动弹簧磁吸到最近的左或右边沿",
    "free-xy": "在虚线安全边界内双轴自由拖拽停放，轻点触发点击事件",
    lock: "单次拖动自动锁定横向或纵向，不会斜向漂移",
    controlled: "外部受控 offset 驱动，拖动实时同步坐标，支持一键复位",
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        {variant === "controlled" && (
          <button
            type="button"
            onClick={() => setOffset({ x: 0, y: 0 })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            复位 (0, 0)
          </button>
        )}
      </div>

      <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-border bg-background">
        {/* 标出 edge-distance = 24px 的安全活动区边界 */}
        <div className="pointer-events-none absolute inset-6 rounded-lg border border-dashed border-border/80" />

        {/* 顶部状态栏 */}
        <div className="pointer-events-none relative z-1 flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
          <span>{hintMap[variant]}</span>
          <span className="shrink-0 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[11px] tabular-nums">
            {variant === "controlled"
              ? `offset: (${Math.round(offset.x)}, ${Math.round(offset.y)})`
              : `x:${Math.round(lastPos.x)} y:${Math.round(lastPos.y)} · 点击 ${clickCount}`}
          </span>
        </div>

        {/* Ant Design Mobile FloatingBubble */}
        {variant === "magnetic-x" && (
          <FloatingBubble
            key="magnetic-x"
            axis="xy"
            magnetic="x"
            onOffsetChange={setLastPos}
            onClick={() => setClickCount((c) => c + 1)}
            style={{
              "--initial-position-bottom": "24px",
              "--initial-position-right": "24px",
              "--edge-distance": "24px",
            }}
          >
            <MessageCircle className="size-6" />
          </FloatingBubble>
        )}

        {variant === "free-xy" && (
          <FloatingBubble
            key="free-xy"
            axis="xy"
            onOffsetChange={setLastPos}
            onClick={() => setClickCount((c) => c + 1)}
            style={{
              "--initial-position-bottom": "24px",
              "--initial-position-right": "24px",
              "--edge-distance": "24px",
            }}
          >
            <MessageCircle className="size-6" />
          </FloatingBubble>
        )}

        {variant === "lock" && (
          <FloatingBubble
            key="lock"
            axis="lock"
            onOffsetChange={setLastPos}
            onClick={() => setClickCount((c) => c + 1)}
            style={{
              "--initial-position-bottom": "24px",
              "--initial-position-right": "24px",
              "--edge-distance": "24px",
            }}
          >
            <MessageCircle className="size-6" />
          </FloatingBubble>
        )}

        {variant === "controlled" && (
          <FloatingBubble
            key="controlled"
            axis="xy"
            magnetic="x"
            offset={offset}
            onOffsetChange={(val) => {
              setOffset(val);
              setLastPos(val);
            }}
            onClick={() => setClickCount((c) => c + 1)}
            style={{
              "--initial-position-bottom": "24px",
              "--initial-position-right": "24px",
              "--edge-distance": "24px",
            }}
          >
            <MessageCircle className="size-6" />
          </FloatingBubble>
        )}
      </div>
    </div>
  );
}
