"use client"

import * as React from "react"
import { Progress as BaseProgress } from "@base-ui/react/progress"
import { cn } from "@/lib/utils"

export interface ProgressProps
  extends Omit<React.ComponentProps<typeof BaseProgress.Root>, "value"> {
  value?: number | null
  size?: "xs" | "sm" | "default"
}

const trackSizeClass: Record<NonNullable<ProgressProps["size"]>, string> = {
  xs: "h-[3px]",
  sm: "h-1.5",
  default: "h-2",
}

export function Progress({
  value = 0,
  size = "default",
  className,
  ...props
}: ProgressProps) {
  return (
    <BaseProgress.Root
      data-slot="progress"
      value={value}
      className={cn("w-full", className)}
      {...props}
    >
      <BaseProgress.Track
        data-slot="progress-track"
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-muted",
          trackSizeClass[size]
        )}
      >
        <BaseProgress.Indicator
          data-slot="progress-indicator"
          className="h-full bg-primary transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
