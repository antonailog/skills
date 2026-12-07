import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function Item({
  className,
  variant = "default",
  size = "default",
  ...props
}: ComponentProps<"div"> & {
  variant?: "default" | "outline" | "muted"
  size?: "default" | "sm" | "xs"
}) {
  return (
    <div
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(
        "flex items-center rounded-md border text-sm transition-colors",
        variant === "default" && "border-transparent bg-transparent",
        variant === "outline" && "border-border bg-card shadow-xs",
        variant === "muted" && "border-transparent bg-muted/50",
        size === "default" && "gap-3 p-4",
        size === "sm" && "gap-2.5 px-3 py-2.5",
        size === "xs" && "gap-2.5 px-2.5 py-1.5",
        className
      )}
      {...props}
    />
  )
}

export function ItemMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-media"
      className={cn(
        "flex shrink-0 items-center justify-center",
        className
      )}
      {...props}
    />
  )
}

export function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
      {...props}
    />
  )
}

export function ItemTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex min-w-0 items-center gap-2 text-sm leading-snug font-medium",
        className
      )}
      {...props}
    />
  )
}

export function ItemDescription({
  className,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn("text-muted-foreground text-xs leading-normal", className)}
      {...props}
    />
  )
}
