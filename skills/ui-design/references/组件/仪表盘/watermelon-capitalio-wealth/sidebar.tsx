import { Collapsible } from "@base-ui/react/collapsible"
import { SidebarChevronIcon, SidebarLogoutIcon } from "./icons"
import { CapitalioLogo } from "./logo"
import { DashboardLink, useDashboardNavigation } from "./navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar"
import { Button } from "@/ui/button"
import {
  currentUser,
  sidebarSections,
  type NavigationItem,
  type NavigationSection,
} from "./data"
import { cn } from "@/lib/utils"

function Brand() {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary bg-linear-to-t from-[color-mix(in_oklab,var(--primary)_80%,black)] to-primary">
        <CapitalioLogo className="size-5 shrink-0 text-white" />
      </div>
      <span className="truncate text-base font-semibold text-sidebar-accent-foreground">
        Capitalio
      </span>
    </div>
  )
}

function NavLinkButton({ item }: { item: NavigationItem }) {
  const { pathname } = useDashboardNavigation()
  const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  const Icon = item.icon

  return (
    <li>
      <DashboardLink
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm leading-5 text-muted-foreground transition-colors hover:text-sidebar-accent-foreground",
          isActive && "active-sidebar-item font-medium text-sidebar-accent-foreground",
        )}
      >
        <Icon className="size-4 shrink-0" />
        <span className="truncate">{item.name}</span>
      </DashboardLink>
    </li>
  )
}

function SidebarNavSection({ section }: { section: NavigationSection }) {
  if (section.collapsible) {
    return (
      <Collapsible.Root defaultOpen={section.defaultOpen ?? true}>
        <div className="space-y-1">
          {section.label ? (
            <Collapsible.Trigger className="flex w-full cursor-pointer items-center justify-between px-2 py-2 text-xs font-medium tracking-tight text-muted-foreground/75 transition-colors hover:text-muted-foreground [&>svg]:size-2.5 [&>svg]:transition-transform [&>svg]:duration-200 data-[panel-open]:[&>svg]:rotate-180">
              <span>{section.label}</span>
              <SidebarChevronIcon className="shrink-0" />
            </Collapsible.Trigger>
          ) : null}
          <Collapsible.Panel>
            <ul className="space-y-1">
              {section.items.map((item) => (
                <NavLinkButton key={item.name} item={item} />
              ))}
            </ul>
          </Collapsible.Panel>
        </div>
      </Collapsible.Root>
    )
  }

  return (
    <div className="space-y-1">
      {section.label ? (
        <div className="px-2 py-2 text-xs font-medium tracking-tight text-muted-foreground/75">
          {section.label}
        </div>
      ) : null}
      <ul className="space-y-1">
        {section.items.map((item) => (
          <NavLinkButton key={item.name} item={item} />
        ))}
      </ul>
    </div>
  )
}

export function DashboardSidebar() {
  const { sidebarOpen } = useDashboardNavigation()

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200",
        sidebarOpen ? "w-56" : "w-0 overflow-hidden border-r-0",
      )}
    >
      <div className="flex items-center px-4 pt-5 pb-4">
        <Brand />
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-3">
        {sidebarSections.main.map((section) => (
          <SidebarNavSection key={section.label} section={section} />
        ))}
      </div>

      <div className="space-y-2.5 px-3 pt-2 pb-4">
        <ul className="space-y-1">
          {sidebarSections.footer.items.map((item) => (
            <NavLinkButton key={item.name} item={item} />
          ))}
        </ul>
        <div className="border-t border-sidebar-border" />
        <div className="flex min-w-0 items-center gap-2.5 pt-1">
          <Avatar className="size-9 rounded-lg">
            <AvatarImage src={currentUser.avatar} className="rounded-lg" />
            <AvatarFallback className="rounded-lg">{currentUser.initials}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="truncate text-xs leading-none font-medium text-sidebar-accent-foreground">
              {currentUser.name}
            </span>
            <span className="premium-badge">Premium</span>
          </div>

          <Button size="icon" variant="ghost" className="size-7 text-muted-foreground hover:text-destructive">
            <SidebarLogoutIcon className="size-3.5" />
          </Button>
        </div>
      </div>
    </aside>
  )
}
