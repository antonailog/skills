// 来源：https://shadcnspace.com/components/shine-border（https://shadcnspace.com/r/shine-border-06.json），许可证：MIT（shadcnspace/shadcnspace）
// 移植说明：完整提取原作 FocusFrameBorder 核心四角脉动对焦框组件，将内联 keyframes 移入独立前缀化 CSS 文件避免全局冲突。

import React, { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./focus-frame-border.css";

export type FocusFrameBorderProps = {
  children: ReactNode;
  className?: string;
  duration?: number;
  color?: string;
};

const corners = [
  {
    position: "top-0 left-0",
    edges: "border-t-2 border-l-2 rounded-tl-xl",
    delay: 0,
  },
  {
    position: "top-0 right-0",
    edges: "border-t-2 border-r-2 rounded-tr-xl",
    delay: 0.3,
  },
  {
    position: "bottom-0 left-0",
    edges: "border-b-2 border-l-2 rounded-bl-xl",
    delay: 0.6,
  },
  {
    position: "bottom-0 right-0",
    edges: "border-b-2 border-r-2 rounded-br-xl",
    delay: 0.9,
  },
];

export const FocusFrameBorder = ({
  children,
  className,
  duration = 2.4,
  color = "var(--color-blue-500)",
}: FocusFrameBorderProps) => {
  return (
    <div className={cn("relative rounded-2xl", className)}>
      {/* Pulsing corner brackets */}
      {corners.map((corner) => (
        <div
          key={corner.position}
          className={cn(
            "pointer-events-none absolute z-20 size-10 shadcnspace-focus-lock-border-pulse",
            corner.position,
            corner.edges,
          )}
          style={
            {
              borderColor: color,
              filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 12px ${color})`,
              animationDelay: `${corner.delay}s`,
              "--shadcnspace-focus-lock-border-duration": `${duration}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Content Layer */}
      <div className="relative z-10 h-full overflow-hidden rounded-xl border border-border/80 bg-card">
        {children}
      </div>
    </div>
  );
};
