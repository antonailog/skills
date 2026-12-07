// 摘自 0nlyType ui/button.tsx（https://thedirectors.agency/ui/r/button.json，MIT）
// 移植：保留 Toast 及其演示用到的 statement / bracket / quiet 三种变体与 Label 占位防抖动结构，类名加 onlytype-toast-fermata- 前缀。
import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "statement" | "bracket" | "quiet";
  size?: "m" | "l";
};

function textOf(node: React.ReactNode) {
  let text = "";
  let plain = true;
  React.Children.forEach(node, (c) => {
    if (typeof c === "string" || typeof c === "number") text += c;
    else if (c != null && typeof c !== "boolean") plain = false;
  });
  return plain ? text : null;
}

function Label({ children }: { children?: React.ReactNode }) {
  return (
    <span className="onlytype-toast-fermata-btn-label" data-text={textOf(children) ?? undefined}>
      <span>{children}</span>
    </span>
  );
}

function Button({ className, variant = "bracket", size = "m", children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      data-slot="button"
      data-variant={variant}
      data-size={size === "m" ? undefined : size}
      className={cn("onlytype-toast-fermata-btn", className)}
      {...props}
    >
      <Label>{children}</Label>
    </button>
  );
}

export { Button, type ButtonProps };
