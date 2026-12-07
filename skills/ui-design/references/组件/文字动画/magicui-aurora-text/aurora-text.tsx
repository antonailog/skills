// 来源: https://magicui.design/r/aurora-text.json | 许可证: MIT (https://github.com/magicuidesign/magicui/blob/main/LICENSE.md)
// 移植说明: 按 registry.json 还原 @keyframes aurora 并加 magicui-aurora-text- 前缀防冲突；
// 保留纯 CSS background-clip: text 流动效果与 sr-only 无障碍文本。

import React, { memo } from "react";
import "./aurora-text.css";

export interface AuroraTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  speed?: number;
}

export const AuroraText = memo(
  ({
    children,
    className = "",
    colors = ["#FF0080", "#7928CA", "#0070F3", "#38bdf8"],
    speed = 1,
  }: AuroraTextProps) => {
    const gradientStyle: React.CSSProperties = {
      backgroundImage: `linear-gradient(135deg, ${colors.join(", ")}, ${colors[0]})`,
      backgroundSize: "200% auto",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      animationDuration: `${10 / speed}s`,
    };

    return (
      <span className={`relative inline-block ${className}`}>
        <span className="sr-only">{children}</span>
        <span
          className="magicui-aurora-text-animate relative bg-clip-text text-transparent"
          style={gradientStyle}
          aria-hidden="true"
        >
          {children}
        </span>
      </span>
    );
  }
);

AuroraText.displayName = "AuroraText";
