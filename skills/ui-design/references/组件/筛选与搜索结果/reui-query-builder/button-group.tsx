import * as React from "react"
import { cn } from "@/lib/utils"

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        "flex w-fit items-stretch [&>*]:focus-visible:relative [&>*]:focus-visible:z-10",
        orientation === "horizontal"
          ? "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none"
          : "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
        className
      )}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  render,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  render?: React.ReactElement<Record<string, unknown>>
}) {
  const classes = cn(
    "flex items-center gap-2 rounded-md border bg-muted px-3 text-sm font-medium shadow-xs [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
    className
  )

  if (render) {
    return React.cloneElement(render, {
      ...props,
      "data-slot": "button-group-text",
      className: cn(classes, render.props.className as string | undefined),
      children: children ?? (render.props.children as React.ReactNode),
    })
  }

  return (
    <div data-slot="button-group-text" className={classes} {...props}>
      {children}
    </div>
  )
}

export { ButtonGroup, ButtonGroupText }
