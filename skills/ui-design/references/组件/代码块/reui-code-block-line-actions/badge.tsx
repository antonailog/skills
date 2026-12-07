// ReUI badge（reui.io/r/badge.json，MIT），只留演示用到的 destructive-light / warning-light / info-light / success-light 和 default 尺寸、圆角；
// 原作用 base-ui useRender，这里只渲染 span；bg-warning 这类主题色工具类本工程没有，改写成 bg-(--warning)
import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center w-fit border border-transparent font-medium whitespace-nowrap outline-none transition-shadow",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-3",
    "px-1.25 py-0.5 text-xs h-5 min-w-5 gap-1 rounded-sm",
  ],
  {
    variants: {
      variant: {
        "warning-light":
          "border-(--warning)/15 bg-(--warning)/10 text-(--warning-foreground) dark:border-(--warning)/25 dark:bg-(--warning)/15 dark:text-(--warning)",
        "success-light":
          "border-(--success)/15 bg-(--success)/10 text-(--success-foreground) dark:border-(--success)/25 dark:bg-(--success)/15 dark:text-(--success)",
        "info-light":
          "border-(--info)/15 bg-(--info)/10 text-(--info-foreground) dark:border-(--info)/25 dark:bg-(--info)/15 dark:text-(--info)",
        "destructive-light":
          "border-destructive/15 bg-destructive/10 text-(--destructive-foreground) dark:border-destructive/25 dark:bg-destructive/15 dark:text-destructive",
      },
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge }
