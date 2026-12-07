import * as React from "react"
import { Label } from "@/ui/label"
import { cn } from "@/lib/utils"

interface FieldProps extends React.ComponentProps<"div"> {
  orientation?: "vertical" | "horizontal"
}

function Field({
  className,
  orientation = "vertical",
  ...props
}: FieldProps) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(
        "group/field flex w-full gap-2 data-[invalid=true]:text-destructive",
        orientation === "horizontal"
          ? "flex-row items-center [&>[data-slot=field-label]]:w-36 [&>[data-slot=field-label]]:shrink-0"
          : "flex-col",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "text-xs font-medium text-muted-foreground group-data-[invalid=true]/field:text-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Field, FieldLabel }
