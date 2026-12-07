"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface AspectRatioProps extends React.ComponentProps<"div"> {
  ratio?: number
  fallback?: React.ReactNode
}

export function AspectRatio({
  ratio = 1,
  fallback,
  className,
  style,
  children,
  onErrorCapture,
  ...props
}: AspectRatioProps) {
  const [hasError, setHasError] = React.useState(false)

  React.useEffect(() => {
    setHasError(false)
  }, [children])

  return (
    <div
      data-slot="aspect-ratio"
      style={{ aspectRatio: String(ratio), ...style }}
      className={cn(
        "relative flex items-center justify-center overflow-hidden [&_img]:size-full [&_img]:object-cover",
        className
      )}
      onErrorCapture={(event) => {
        if (event.target instanceof HTMLImageElement) {
          setHasError(true)
        }
        onErrorCapture?.(event)
      }}
      {...props}
    >
      {hasError && fallback ? (
        <span
          data-slot="aspect-ratio-fallback"
          className="flex size-full items-center justify-center text-muted-foreground"
        >
          {fallback}
        </span>
      ) : (
        children
      )}
    </div>
  )
}
