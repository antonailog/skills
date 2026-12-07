// 来源: https://www.prompt-kit.com/c/text-shimmer.json | 许可证: MIT (https://github.com/ibelick/prompt-kit)
// 移植说明: 按 registry.json 还原 @keyframes shimmer 并加 promptkit-text-shimmer- 前缀防冲突；
// 保持纯 CSS + Tailwind 零依赖实现与 --muted-foreground / --foreground 主题变量适配。

import React from "react";
import { cn } from "@/lib/utils";
import "./text-shimmer.css";

export type TextShimmerProps = {
  as?: React.ElementType;
  duration?: number;
  spread?: number;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>;

export function TextShimmer({
  as = "span",
  className,
  duration = 4,
  spread = 20,
  children,
  style,
  ...props
}: TextShimmerProps) {
  const dynamicSpread = Math.min(Math.max(spread, 5), 45);
  const Component = as;

  return (
    <Component
      className={cn(
        "promptkit-text-shimmer-anim bg-size-[200%_auto] bg-clip-text font-medium text-transparent",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(to right, var(--muted-foreground) ${50 - dynamicSpread}%, var(--foreground) 50%, var(--muted-foreground) ${50 + dynamicSpread}%)`,
        backgroundSize: "200% auto",
        animationDuration: `${duration}s`,
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
}
