"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ScrollAreaProps extends React.ComponentProps<"div"> {
  scrollbars?: "vertical" | "horizontal" | "both"
}

export function ScrollArea({
  scrollbars = "vertical",
  className,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <div
        data-slot="scroll-area-viewport"
        className={cn(
          "hextaui-attachment-scroll-viewport size-full",
          scrollbars === "horizontal" && "overflow-x-auto overflow-y-hidden",
          scrollbars === "vertical" && "overflow-y-auto overflow-x-hidden",
          scrollbars === "both" && "overflow-auto"
        )}
      >
        {children}
      </div>
    </div>
  )
}
