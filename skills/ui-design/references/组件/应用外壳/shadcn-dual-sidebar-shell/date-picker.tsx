import { SidebarGroup, SidebarGroupContent } from "@/ui/sidebar"

import { Calendar } from "./calendar"

export function DatePicker({
  selected,
  onSelect,
}: {
  selected?: Date
  onSelect?: (date: Date) => void
}) {
  return (
    <SidebarGroup className="px-0">
      <SidebarGroupContent>
        <Calendar
          selected={selected}
          onSelect={onSelect}
          className="[&_[role=gridcell]]:w-[33px] [&_[role=gridcell].bg-accent]:bg-sidebar-primary [&_[role=gridcell].bg-accent]:text-sidebar-primary-foreground"
        />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
