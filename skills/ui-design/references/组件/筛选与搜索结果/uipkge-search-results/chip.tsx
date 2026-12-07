"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline"
  size?: "sm" | "default"
  closable?: boolean
  onClose?: () => void
}

export function Chip({
  variant = "outline",
  size = "default",
  closable = false,
  onClose,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <span
      data-slot="chip"
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium transition-colors",
        size === "sm" ? "h-6 px-2.5 text-xs" : "h-7 px-3 text-xs",
        variant === "outline" &&
          "border border-border bg-background text-foreground",
        variant === "secondary" && "bg-secondary text-secondary-foreground",
        variant === "default" && "bg-primary text-primary-foreground",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      {closable && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Remove filter"
          className="-mr-1 inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </span>
  )
}
