import { type LucideIcon } from "lucide-react"

import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/ui/sidebar"

export function NavMain({
  items,
  activeTitle,
  onSelect,
}: {
  items: {
    title: string
    url: string
    icon: LucideIcon
    isActive?: boolean
    badge?: string
  }[]
  activeTitle: string
  onSelect: (title: string) => void
}) {
  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={activeTitle === item.title}
          >
            <a
              href={item.url}
              onClick={(e) => {
                e.preventDefault()
                onSelect(item.title)
              }}
            >
              <item.icon />
              <span>{item.title}</span>
            </a>
          </SidebarMenuButton>
          {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}
