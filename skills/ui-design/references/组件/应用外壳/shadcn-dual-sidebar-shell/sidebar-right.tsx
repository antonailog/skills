import * as React from "react"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Sidebar as UISidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/ui/sidebar"

import { Calendars } from "./calendars"
import { DatePicker } from "./date-picker"
import { NavUser } from "./nav-user"

const initialData = {
  user: {
    name: "shadcn",
    email: "m@example.com",
  },
  calendars: [
    { name: "My Calendars", items: ["Personal", "Work", "Family"] },
    { name: "Favorites", items: ["Holidays", "Birthdays"] },
    { name: "Other", items: ["Travel", "Reminders", "Deadlines"] },
  ],
}

export function SidebarRight({
  mobile,
  selectedDate,
  onSelectDate,
  className,
  ...props
}: React.ComponentProps<typeof UISidebar> & {
  mobile: boolean
  selectedDate: Date
  onSelectDate: (date: Date) => void
}) {
  const [calendars, setCalendars] = React.useState(initialData.calendars)
  const [extraCount, setExtraCount] = React.useState(0)

  const addCalendar = () => {
    const next = extraCount + 1
    setExtraCount(next)
    setCalendars((prev) =>
      prev.map((group, idx) =>
        idx === 0
          ? { ...group, items: [...group.items, `Custom ${next}`] }
          : group
      )
    )
  }

  return (
    <UISidebar
      collapsible="none"
      className={cn(
        "h-full shrink-0 border-l",
        mobile ? "hidden" : "flex",
        className
      )}
      {...props}
    >
      <SidebarHeader className="h-16 border-b border-sidebar-border">
        <NavUser user={initialData.user} />
      </SidebarHeader>
      <SidebarContent>
        <DatePicker selected={selectedDate} onSelect={onSelectDate} />
        <SidebarSeparator className="mx-0" />
        <Calendars calendars={calendars} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={addCalendar}>
              <Plus />
              <span>New Calendar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </UISidebar>
  )
}
