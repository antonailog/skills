import * as React from "react"
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  RepeatIcon,
  Settings2Icon,
} from "lucide-react"
import { cn } from "@/lib/utils"

const ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  PlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  CalendarIcon,
  RepeatIcon,
  Settings2Icon,
}

export function IconPlaceholder({
  lucide,
  className,
  ...props
}: {
  lucide?: string
  tabler?: string
  hugeicons?: string
  phosphor?: string
  remixicon?: string
  className?: string
  "aria-hidden"?: boolean | "true" | "false"
}) {
  const Comp = (lucide && ICON_MAP[lucide]) || CalendarIcon
  return <Comp className={className} {...props} />
}

export function IconStack({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex size-10 items-center justify-center rounded-xl border bg-muted/50 text-muted-foreground shadow-xs",
        className
      )}
    >
      {children}
    </div>
  )
}
