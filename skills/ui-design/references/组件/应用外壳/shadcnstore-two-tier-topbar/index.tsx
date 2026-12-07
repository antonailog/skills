// 自建仿制：参考 https://shadcnstore.com/blocks/application/app-shells#app-shell-3，不是原作代码
import * as React from "react"
import {
  Bell,
  Check,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

const WORKSPACES = ["ShadcnStore", "Atlas", "Sandbox"] as const

const PROJECT_SUBMENU = ["All projects", "Roadmaps", "Templates"] as const

const TOP_NAV = [
  { key: "Overview", label: "Overview" },
  { key: "Projects", label: "Projects", hasMenu: true },
  { key: "Deployments", label: "Deployments" },
  { key: "Analytics", label: "Analytics" },
  { key: "Settings", label: "Settings" },
] as const

const SUB_NAV_BY_SECTION: Record<string, readonly string[]> = {
  Overview: ["Overview", "Activity", "Settings", "Members", "Integrations", "Webhooks"],
  Projects: ["All projects", "Roadmaps", "Templates", "Archived", "Permissions"],
  Deployments: ["Production", "Preview", "Rollbacks", "Build logs", "Domains"],
  Analytics: ["Traffic", "Web vitals", "Conversion", "Funnels", "Exports"],
  Settings: ["General", "Billing", "API keys", "SSO", "Audit log"],
}

type SurfaceCard = {
  title: string
  description: string
}

const DEFAULT_CARDS: readonly SurfaceCard[] = [
  {
    title: "Release readiness",
    description: "Replace this demo surface with product content.",
  },
  {
    title: "Recent activity",
    description: "Replace this demo surface with product content.",
  },
  {
    title: "Team velocity",
    description: "Replace this demo surface with product content.",
  },
]

const SUBTAB_CONTENT: Record<
  string,
  { heading: string; subtitle: string; cards: readonly SurfaceCard[] }
> = {
  Overview: {
    heading: "Project overview",
    subtitle: "A top-navigation shell for shallow product hierarchies.",
    cards: DEFAULT_CARDS,
  },
  Activity: {
    heading: "Workspace activity",
    subtitle: "Audit recent updates, merges, and configuration changes.",
    cards: [
      { title: "Latest events", description: "Replace this demo surface with activity feeds." },
      { title: "Release milestones", description: "Replace this demo surface with release markers." },
      { title: "Active contributors", description: "Replace this demo surface with contributor metrics." },
    ],
  },
  Settings: {
    heading: "Project settings",
    subtitle: "Manage project visibility, environments, and access controls.",
    cards: [
      { title: "General configuration", description: "Replace this demo surface with general settings." },
      { title: "Environment variables", description: "Replace this demo surface with secret bindings." },
      { title: "Danger zone", description: "Replace this demo surface with archival controls." },
    ],
  },
  Members: {
    heading: "Team members",
    subtitle: "Invite collaborators and assign workspace roles.",
    cards: [
      { title: "Active seats", description: "Replace this demo surface with seat allocation." },
      { title: "Pending invitations", description: "Replace this demo surface with pending invites." },
      { title: "Role policies", description: "Replace this demo surface with RBAC defaults." },
    ],
  },
  Integrations: {
    heading: "Connected integrations",
    subtitle: "Link source control, monitoring, and notification providers.",
    cards: [
      { title: "Git providers", description: "Replace this demo surface with repository hooks." },
      { title: "Observability", description: "Replace this demo surface with telemetry sinks." },
      { title: "Slack & alerts", description: "Replace this demo surface with alert routing." },
    ],
  },
  Webhooks: {
    heading: "Webhook endpoints",
    subtitle: "Deliver signed event payloads to external services.",
    cards: [
      { title: "Configured endpoints", description: "Replace this demo surface with webhook targets." },
      { title: "Delivery success", description: "Replace this demo surface with response latency." },
      { title: "Retry queue", description: "Replace this demo surface with failed payloads." },
    ],
  },
}

const NOTIFICATIONS = [
  { id: "n1", title: "Production build #418 succeeded", time: "2m ago", unread: true },
  { id: "n2", title: "Webhook signing secret rotated", time: "34m ago", unread: true },
  { id: "n3", title: "Maya joined Atlas workspace", time: "3h ago", unread: false },
]

function CartBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M2.5 4h2.6l2.1 10.6a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.8-6.7H6.2" />
      <path d="M10.5 11.5 13 9" />
      <path d="M13.8 11.5 15.5 9.8" />
      <circle cx="9.2" cy="19.5" r="1.3" />
      <circle cx="17.2" cy="19.5" r="1.3" />
    </svg>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<string>("desktop")
  const [workspace, setWorkspace] = React.useState<(typeof WORKSPACES)[number]>("ShadcnStore")
  const [topSection, setTopSection] = React.useState<string>("Overview")
  const [subTab, setSubTab] = React.useState<string>("Overview")
  const [search, setSearch] = React.useState("")
  const [openMenu, setOpenMenu] = React.useState<"workspace" | "projects" | "bell" | "avatar" | null>(null)
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false)
  const [mobileProjectsOpen, setMobileProjectsOpen] = React.useState(false)
  const [unreadCount, setUnreadCount] = React.useState(2)
  const [statusNotice, setStatusNotice] = React.useState<string | null>(null)

  const frameRef = React.useRef<HTMLDivElement>(null)
  const mobile = view === "mobile"

  React.useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!openMenu) return
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-topbar-menu]")) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null)
        setMobileDrawerOpen(false)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [openMenu])

  const subTabs = SUB_NAV_BY_SECTION[topSection] ?? SUB_NAV_BY_SECTION.Overview

  const handleSelectSection = (section: string, nextSub?: string) => {
    setTopSection(section)
    const list = SUB_NAV_BY_SECTION[section] ?? SUB_NAV_BY_SECTION.Overview
    setSubTab(nextSub && list.includes(nextSub) ? nextSub : list[0])
    setOpenMenu(null)
    setMobileDrawerOpen(false)
  }

  const resolvedContent = React.useMemo(() => {
    if (topSection === "Overview" && SUBTAB_CONTENT[subTab]) {
      return SUBTAB_CONTENT[subTab]
    }
    return {
      heading: `${topSection} · ${subTab}`,
      subtitle: `Scoped to ${workspace} workspace across ${topSection.toLowerCase()} workflows.`,
      cards: [
        {
          title: `${subTab} summary`,
          description: "Replace this demo surface with product content.",
        },
        {
          title: "Recent changes",
          description: "Replace this demo surface with product content.",
        },
        {
          title: "Health & status",
          description: "Replace this demo surface with product content.",
        },
      ] as readonly SurfaceCard[],
    }
  }, [topSection, subTab, workspace])

  const filteredCards = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return resolvedContent.cards
    return resolvedContent.cards.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    )
  }, [resolvedContent.cards, search])

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VIEWS}
          value={view}
          onChange={(v) => {
            setView(v)
            setOpenMenu(null)
            setMobileDrawerOpen(false)
          }}
        />
      </div>

      <div
        ref={frameRef}
        className="relative isolate h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground"
      >
        <div className={cn("h-full", mobile && "bg-muted/40")}>
          <div
            className={cn(
              "relative flex h-full flex-col overflow-hidden bg-background",
              mobile && "mx-auto w-[390px] max-w-full border-x shadow-sm"
            )}
          >
            {/* Tier 1: Primary Top Navigation Bar */}
            <header className="relative z-30 h-14 shrink-0 border-b border-border bg-background">
              <div
                className={cn(
                  "mx-auto flex h-full max-w-[1260px] items-center gap-3",
                  mobile ? "px-4" : "px-8"
                )}
              >
                {mobile ? (
                  <>
                    <button
                      type="button"
                      aria-label="Open navigation menu"
                      onClick={() => setMobileDrawerOpen(true)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-accent"
                    >
                      <Menu className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("Overview", "Overview")}
                      className="inline-flex cursor-pointer items-center gap-2 text-foreground"
                    >
                      <CartBrandIcon className="size-5" />
                    </button>
                  </>
                ) : (
                  <>
                    {/* Brand */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("Overview", "Overview")}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-2 font-semibold tracking-tight text-foreground"
                    >
                      <CartBrandIcon className="size-5" />
                      <span className="text-[15px]">ShadcnStore</span>
                    </button>

                    {/* Workspace Switcher */}
                    <div className="relative" data-topbar-menu>
                      <button
                        type="button"
                        aria-expanded={openMenu === "workspace"}
                        onClick={() =>
                          setOpenMenu(openMenu === "workspace" ? null : "workspace")
                        }
                        className="inline-flex h-9 w-[144px] cursor-pointer items-center justify-between rounded-lg border border-border bg-background px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-accent/60"
                      >
                        <span className="truncate">{workspace}</span>
                        <ChevronDown
                          className={cn(
                            "size-3.5 text-muted-foreground transition-transform duration-150",
                            openMenu === "workspace" && "rotate-180"
                          )}
                        />
                      </button>
                      {openMenu === "workspace" && (
                        <div className="absolute top-[calc(100%+6px)] left-0 z-50 w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                          {WORKSPACES.map((ws) => (
                            <button
                              key={ws}
                              type="button"
                              onClick={() => {
                                setWorkspace(ws)
                                setOpenMenu(null)
                              }}
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors hover:bg-accent",
                                workspace === ws && "bg-accent/70 font-medium"
                              )}
                            >
                              <span>{ws}</span>
                              {workspace === ws && (
                                <Check className="size-3.5 text-foreground" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Top-level Navigation */}
                    <nav
                      aria-label="Primary"
                      className="ml-2 flex items-center gap-1"
                    >
                      {TOP_NAV.map((item) => {
                        const isActive = topSection === item.key
                        if ("hasMenu" in item && item.hasMenu) {
                          const isOpen = openMenu === "projects"
                          return (
                            <div key={item.key} className="relative" data-topbar-menu>
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() =>
                                  setOpenMenu(isOpen ? null : "projects")
                                }
                                className={cn(
                                  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-[13.5px] font-medium transition-colors hover:bg-accent",
                                  isOpen || isActive
                                    ? "bg-accent/70 text-foreground"
                                    : "text-foreground/90"
                                )}
                              >
                                <span>{item.label}</span>
                                <ChevronDown
                                  className={cn(
                                    "size-3.5 text-muted-foreground transition-transform duration-150",
                                    isOpen && "rotate-180"
                                  )}
                                />
                              </button>
                              {isOpen && (
                                <div className="absolute top-[calc(100%+6px)] left-0 z-50 w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                                  {PROJECT_SUBMENU.map((sub) => (
                                    <button
                                      key={sub}
                                      type="button"
                                      onClick={() =>
                                        handleSelectSection("Projects", sub)
                                      }
                                      className={cn(
                                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13.5px] transition-colors hover:bg-accent",
                                        topSection === "Projects" &&
                                          subTab === sub &&
                                          "bg-accent/70 font-medium"
                                      )}
                                    >
                                      <span>{sub}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        }

                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handleSelectSection(item.key)}
                            className={cn(
                              "inline-flex h-9 cursor-pointer items-center rounded-md px-3 text-[13.5px] font-medium transition-colors hover:bg-accent",
                              isActive ? "text-foreground" : "text-foreground/85"
                            )}
                          >
                            {item.label}
                          </button>
                        )
                      })}
                    </nav>
                  </>
                )}

                {/* Right Utilities */}
                <div className="ml-auto flex items-center gap-2">
                  {!mobile && (
                    <div className="relative w-56">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        aria-label="Search projects"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border bg-background pr-7 pl-8 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      />
                      {search && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => setSearch("")}
                          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Notification Bell */}
                  <div className="relative" data-topbar-menu>
                    <button
                      type="button"
                      aria-label="Notifications"
                      aria-expanded={openMenu === "bell"}
                      onClick={() => {
                        setOpenMenu(openMenu === "bell" ? null : "bell")
                        setUnreadCount(0)
                      }}
                      className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Bell className="size-4" />
                      {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 size-1.5 rounded-full bg-foreground" />
                      )}
                    </button>
                    {openMenu === "bell" && (
                      <div className="absolute top-[calc(100%+6px)] right-0 z-50 w-72 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                        <div className="px-2 py-1.5 text-xs font-semibold text-foreground">
                          Notifications
                        </div>
                        <div className="mt-1 space-y-1">
                          {NOTIFICATIONS.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-accent"
                            >
                              <div className="font-medium text-foreground">
                                {n.title}
                              </div>
                              <div className="mt-0.5 text-muted-foreground">
                                {n.time}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Avatar Dropdown */}
                  <div className="relative" data-topbar-menu>
                    <button
                      type="button"
                      aria-label="Account menu"
                      aria-expanded={openMenu === "avatar"}
                      onClick={() =>
                        setOpenMenu(openMenu === "avatar" ? null : "avatar")
                      }
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-muted text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    >
                      AL
                    </button>
                    {openMenu === "avatar" && (
                      <div className="absolute top-[calc(100%+6px)] right-0 z-50 w-36 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setStatusNotice("Opened Profile settings")
                            setOpenMenu(null)
                          }}
                          className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-accent"
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusNotice("Signed out (demo state)")
                            setOpenMenu(null)
                          }}
                          className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-accent"
                        >
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </header>

            {/* Tier 2: Horizontally Scrollable Sub-Navigation */}
            <div className="relative z-20 shrink-0 border-b border-border bg-background">
              <div
                className={cn(
                  "mx-auto flex max-w-[1260px] items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                  mobile ? "px-3" : "px-8"
                )}
              >
                <div role="tablist" aria-label="Section sub-navigation" className="flex items-center gap-1">
                  {subTabs.map((tab) => {
                    const active = subTab === tab
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSubTab(tab)}
                        className={cn(
                          "relative shrink-0 cursor-pointer px-3 py-3 text-[13.5px] whitespace-nowrap transition-colors",
                          active
                            ? "font-medium text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {tab}
                        {active && (
                          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-foreground" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
              {mobile && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent"
                />
              )}
            </div>

            {/* Main Content Surface */}
            <main className="flex-1 overflow-y-auto">
              <div
                className={cn(
                  "mx-auto max-w-[1260px]",
                  mobile ? "px-4 py-5" : "px-8 py-7"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="text-[22px] leading-tight font-bold tracking-tight text-foreground">
                      {resolvedContent.heading}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {resolvedContent.subtitle}
                    </p>
                  </div>
                  {statusNotice && (
                    <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
                      <span>{statusNotice}</span>
                      <button
                        type="button"
                        onClick={() => setStatusNotice(null)}
                        className="cursor-pointer hover:text-foreground"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  )}
                </div>

                {filteredCards.length === 0 ? (
                  <div className="mt-6 flex h-44 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
                    No surfaces match &ldquo;{search}&rdquo;.
                  </div>
                ) : (
                  <div
                    className={cn(
                      "mt-6 grid gap-5",
                      mobile ? "grid-cols-1" : "grid-cols-3"
                    )}
                  >
                    {filteredCards.map((card) => (
                      <section
                        key={card.title}
                        className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      >
                        <h2 className="text-[14.5px] font-semibold text-foreground">
                          {card.title}
                        </h2>
                        <p className="mt-1 text-[13px] text-muted-foreground">
                          {card.description}
                        </p>
                        <div className="mt-4 h-36 rounded-lg border border-dashed border-border/90 bg-muted/15" />
                      </section>
                    ))}
                  </div>
                )}
              </div>
            </main>

            {/* Mobile Drawer (inside frame) */}
            {mobile && (
              <>
                <div
                  aria-hidden
                  onClick={() => setMobileDrawerOpen(false)}
                  className={cn(
                    "absolute inset-0 z-40 bg-black/45 transition-opacity duration-200",
                    mobileDrawerOpen
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  )}
                />
                <aside
                  aria-label="Mobile navigation"
                  className={cn(
                    "absolute inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-background shadow-xl transition-transform duration-200 ease-out",
                    mobileDrawerOpen ? "translate-x-0" : "-translate-x-full"
                  )}
                >
                  <div className="flex h-14 items-center justify-between border-b border-border px-4">
                    <div className="flex items-center gap-2 font-semibold">
                      <CartBrandIcon className="size-5" />
                      <span className="text-sm">ShadcnStore</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Close menu"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="flex-1 space-y-4 overflow-y-auto p-4">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-8 text-[13px] outline-none focus:border-ring"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="px-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        Workspace
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {WORKSPACES.map((ws) => (
                          <button
                            key={ws}
                            type="button"
                            onClick={() => setWorkspace(ws)}
                            className={cn(
                              "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                              workspace === ws
                                ? "border-foreground bg-foreground text-background"
                                : "border-border text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {ws}
                          </button>
                        ))}
                      </div>
                    </div>
                    <nav className="space-y-1">
                      {TOP_NAV.map((item) => {
                        if ("hasMenu" in item && item.hasMenu) {
                          return (
                            <div key={item.key} className="space-y-1">
                              <button
                                type="button"
                                onClick={() => setMobileProjectsOpen((o) => !o)}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-accent"
                              >
                                <span>{item.label}</span>
                                <ChevronDown
                                  className={cn(
                                    "size-4 text-muted-foreground transition-transform",
                                    mobileProjectsOpen && "rotate-180"
                                  )}
                                />
                              </button>
                              {mobileProjectsOpen && (
                                <div className="ml-3 space-y-0.5 border-l border-border pl-2.5">
                                  {PROJECT_SUBMENU.map((sub) => (
                                    <button
                                      key={sub}
                                      type="button"
                                      onClick={() =>
                                        handleSelectSection("Projects", sub)
                                      }
                                      className="block w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
                                    >
                                      {sub}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        }
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handleSelectSection(item.key)}
                            className={cn(
                              "flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors hover:bg-accent",
                              topSection === item.key && "bg-accent text-foreground"
                            )}
                          >
                            {item.label}
                          </button>
                        )
                      })}
                    </nav>
                  </div>
                </aside>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
