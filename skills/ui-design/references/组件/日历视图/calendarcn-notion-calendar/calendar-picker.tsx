import * as React from "react"
import { DayPicker, type DayPickerProps } from "react-day-picker"
import { cn } from "@/lib/utils"

export function Calendar({ className, ...props }: DayPickerProps) {
  return <DayPicker className={cn("p-2", className)} {...props} />
}
