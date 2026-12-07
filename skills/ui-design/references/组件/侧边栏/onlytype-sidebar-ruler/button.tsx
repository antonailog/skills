// 摘自 0nlyType（https://thedirectors.agency/ui/r/button.json，MIT）：侧栏和示例只用到 quiet，这里只留 Button 的 Label 结构；
// 去掉 busy（依赖未拉的 spinner）、space / ink 等变体的逻辑；@radix-ui/react-slot 换成 radix-ui 统一包
import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "quiet"
  size?: "m" | "l"
  asChild?: boolean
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

/** The label sits in a grid cell with an invisible copy of itself set at its widest, so nothing beside it moves. */
function Label({ children }: { children?: React.ReactNode }) {
  return (
    <span className="ot-btn-label" data-text={textOf(children) ?? undefined}>
      <span>{children}</span>
    </span>
  )
}

function Button({ className, variant = "quiet", size = "m", asChild = false, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const child = asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children : null
  const content = <Label>{child ? child.props.children : children}</Label>
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size === "m" ? undefined : size}
      className={cn("ot-btn", className)}
      {...(asChild ? {} : { type: "button" as const })}
      {...props}
    >
      {child ? React.cloneElement(child, undefined, content) : content}
    </Comp>
  )
}

export { Button, type ButtonProps }
