// 摘自 0nlyType ui/button.tsx（https://thedirectors.agency/ui/r/button.json，MIT）：命令行的 Copy 只用 quiet，这里只留 Label 结构和 quiet；
// 去掉 asChild（@radix-ui/react-slot）、busy（依赖未带的 spinner）和 space / ink 等变体的逻辑；ot- 类名加 id 前缀
import * as React from "react"

import { cn } from "@/lib/utils"

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "quiet"
  size?: "m" | "l"
}

/** The words as plain text, or null when the label holds elements. */
function textOf(node: React.ReactNode) {
  let text = ""
  let plain = true
  React.Children.forEach(node, (c) => {
    if (typeof c === "string" || typeof c === "number") text += c
    else if (c != null && typeof c !== "boolean") plain = false
  })
  return plain ? text : null
}

/**
 * The label sits in a grid cell with an invisible copy of itself set at its widest
 * (the hover weight and width). The button is always as wide as its widest state,
 * so nothing beside it moves when the letters swell.
 */
function Label({ children }: { children?: React.ReactNode }) {
  return (
    <span className="onlytype-command-line-btn-label" data-text={textOf(children) ?? undefined}>
      <span>{children}</span>
    </span>
  )
}

function Button({ className, variant = "quiet", size = "m", children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      data-slot="button"
      data-variant={variant}
      data-size={size === "m" ? undefined : size}
      className={cn("onlytype-command-line-btn", className)}
      {...props}
    >
      <Label>{children}</Label>
    </button>
  )
}

export { Button, type ButtonProps }
