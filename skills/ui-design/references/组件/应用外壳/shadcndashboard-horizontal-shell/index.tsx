// 来源：https://shadcndashboard.dev/blocks/dashboard-layout（shadcndashboard/shadcndashboard，dashboard-layout-03），许可证 MIT
// 移植：保留原版双层横向顶栏外壳（上层品牌 + 一级多菜单下拉 + 语言/用户菜单，主区双色背景 + 面包屑 + 搜索弹窗 + 全宽主内容卡）及窄屏汉堡按钮滑出左侧抽屉。
// 去掉 simplebar-react 依赖改用原生 overflow-y-auto，外链 logo/国旗/头像改为内联图形与文字缩写；搜索弹窗与移动端抽屉收口为框内 absolute 面板，避免抢占候选页焦点或 Esc。
import * as React from "react"
import {
  Bookmark,
  Calendar,
  Calendar1,
  ChevronDown,
  ClipboardList,
  Contact,
  Disc,
  Globe,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  House,
  Key,
  Languages,
  LaptopMinimalCheck,
  ListChecks,
  LogOut,
  Mail,
  MapPinCheckInside,
  Menu,
  MessageCircle,
  MousePointer2,
  Notebook,
  PieChart,
  Plug,
  ReceiptText,
  Search as SearchIcon,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
  TextCursorInput,
  Ticket,
  User,
  X,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/breadcrumb"
import { Button } from "@/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { Input } from "@/ui/input"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

type NavItem = {
  title: string
  icon: LucideIcon
}

type NavSection = {
  label: string
  items: NavItem[]
}

const NAV_DATA: NavSection[] = [
  {
    label: "Dashboards",
    items: [
      { title: "Analytics", icon: PieChart },
      { title: "CRM Dashboard", icon: ClipboardList },
      { title: "eCommerce", icon: ShoppingCart },
      { title: "Modern", icon: House },
      { title: "SaaS + AI Dashboard", icon: Sparkles },
      { title: "School Management", icon: GraduationCap },
      { title: "Health Management", icon: HeartPulse },
    ],
  },
  {
    label: "Pages",
    items: [
      { title: "Account Setting", icon: Settings },
      { title: "FAQ", icon: HelpCircle },
      { title: "Pricing", icon: Tag },
      { title: "Role Base Access", icon: ShieldCheck },
      { title: "Integrations", icon: Plug },
      { title: "API Keys", icon: Key },
    ],
  },
  {
    label: "Apps",
    items: [
      { title: "Notes", icon: Notebook },
      { title: "Tickets", icon: Ticket },
      { title: "Blogs", icon: Languages },
      { title: "Calendar", icon: Calendar },
      { title: "Chats", icon: MessageCircle },
      { title: "Email", icon: Mail },
      { title: "Contacts", icon: Contact },
    ],
  },
  {
    label: "Form Elements",
    items: [
      { title: "Input", icon: TextCursorInput },
      { title: "Select", icon: MousePointer2 },
      { title: "Checkbox", icon: ListChecks },
      { title: "Radio", icon: Disc },
      { title: "Datepicker", icon: Calendar1 },
      { title: "Autocomplete", icon: LaptopMinimalCheck },
      { title: "Dropzone", icon: MapPinCheckInside },
    ],
  },
]

const QUICK_LINKS = [
  { title: "Analytics", section: "Dashboards", path: "/dashboards/analytics" },
  { title: "Modern", section: "Dashboards", path: "/dashboards/modern" },
  { title: "eCommerce", section: "Dashboards", path: "/dashboards/ecommerce" },
  { title: "CRM Dashboard", section: "Dashboards", path: "/dashboards/crm" },
  { title: "Integrations", section: "Pages", path: "/pages/integrations" },
  { title: "API Keys", section: "Pages", path: "/pages/api-keys" },
  { title: "Tickets", section: "Apps", path: "/apps/tickets" },
]

const LANGUAGES = [
  { value: "english", label: "English (UK)", code: "EN" },
  { value: "chinese", label: "中文 (Chinese)", code: "ZH" },
  { value: "french", label: "Français (French)", code: "FR" },
  { value: "arabic", label: "العربية (Arabic)", code: "AR" },
]

function BrandLogo() {
  return (
    <div className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
        SD
      </span>
      <span className="text-sm">ShadcnDash</span>
    </div>
  )
}

function MobileSection({
  section,
  activePage,
  onSelect,
}: {
  section: NavSection
  activePage: string
  onSelect: (sectionLabel: string, pageTitle: string) => void
}) {
  const [open, setOpen] = React.useState(section.label === "Dashboards")

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase hover:bg-accent">
        <span>{section.label}</span>
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-0.5 pt-0.5 pb-2">
        {section.items.map((item) => {
          const Icon = item.icon
          const active = activePage === item.title
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelect(section.label, item.title)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-foreground/85 hover:bg-accent/60"
              )}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span>{item.title}</span>
            </button>
          )
        })}
      </CollapsibleContent>
    </Collapsible>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<string>("desktop")
  const [activeSection, setActiveSection] = React.useState("Dashboards")
  const [activePage, setActivePage] = React.useState("Analytics")
  const [openMenu, setOpenMenu] = React.useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [language, setLanguage] = React.useState("english")
  const navRef = React.useRef<HTMLDivElement>(null)
  const mobile = view === "mobile"

  React.useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [])

  const handleSelect = (section: string, page: string) => {
    setActiveSection(section)
    setActivePage(page)
    setOpenMenu(null)
    setMobileOpen(false)
    setSearchOpen(false)
  }

  const filteredLinks = QUICK_LINKS.filter(
    (link) =>
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.path.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VIEWS}
          value={view}
          onChange={(v) => {
            setView(v)
            setMobileOpen(false)
            setOpenMenu(null)
            setSearchOpen(false)
          }}
        />
      </div>

      <div className="relative isolate h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className={cn("h-full", mobile && "bg-muted/40")}>
          <div
            className={cn(
              "relative flex h-full flex-col overflow-hidden bg-background",
              mobile && "mx-auto w-[400px] max-w-full border-x"
            )}
          >
            {/* Top Header */}
            <div className="z-20 shrink-0 border-b border-border bg-background">
              <header className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-8 px-4">
                <button
                  type="button"
                  onClick={() => handleSelect("Dashboards", "Analytics")}
                  className="shrink-0 cursor-pointer"
                >
                  <BrandLogo />
                </button>

                {/* Desktop Horizontal Multi-Dropdown Nav */}
                {!mobile && (
                  <nav
                    ref={navRef}
                    aria-label="Primary navigation"
                    className="flex items-center gap-1"
                  >
                    {NAV_DATA.map((section) => {
                      const isOpen = openMenu === section.label
                      const isCurrentSection = activeSection === section.label
                      return (
                        <div key={section.label} className="relative">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenMenu(isOpen ? null : section.label)
                            }
                            className={cn(
                              "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                              (isOpen || isCurrentSection) &&
                                "bg-accent text-accent-foreground"
                            )}
                          >
                            <span>{section.label}</span>
                            <ChevronDown
                              className={cn(
                                "size-3.5 transition-transform duration-150",
                                isOpen && "rotate-180"
                              )}
                            />
                          </button>

                          {isOpen && (
                            <div className="absolute top-full left-0 z-30 mt-1.5 w-60 rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg">
                              <ul className="grid gap-0.5">
                                {section.items.map((item) => {
                                  const Icon = item.icon
                                  const active = activePage === item.title
                                  return (
                                    <li key={item.title}>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSelect(
                                            section.label,
                                            item.title
                                          )
                                        }
                                        className={cn(
                                          "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                                          active &&
                                            "bg-accent font-medium text-accent-foreground"
                                        )}
                                      >
                                        <Icon className="size-4 text-muted-foreground" />
                                        <span>{item.title}</span>
                                      </button>
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </nav>
                )}

                <div className="ms-auto flex shrink-0 items-center gap-2">
                  {/* Language Dropdown */}
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Switch language"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md p-2 text-xs font-medium hover:bg-accent"
                      >
                        <Globe className="size-4" />
                        <span className="hidden text-muted-foreground sm:inline">
                          {LANGUAGES.find((l) => l.value === language)?.code}
                        </span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-48" align="end">
                      <DropdownMenuRadioGroup
                        value={language}
                        onValueChange={setLanguage}
                      >
                        {LANGUAGES.map((lang) => (
                          <DropdownMenuRadioItem
                            key={lang.value}
                            value={lang.value}
                            className="cursor-pointer gap-2"
                          >
                            <span className="inline-flex size-5 items-center justify-center rounded bg-muted text-[10px] font-semibold">
                              {lang.code}
                            </span>
                            <span>{lang.label}</span>
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Profile Dropdown */}
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Open profile menu"
                        className="cursor-pointer rounded-full"
                      >
                        <Avatar className="size-7">
                          <AvatarFallback className="bg-primary text-[11px] font-medium text-primary-foreground">
                            DM
                          </AvatarFallback>
                        </Avatar>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64" align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel className="flex items-center gap-3 px-3 py-2 font-normal">
                          <div className="relative">
                            <Avatar className="size-9">
                              <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
                                DM
                              </AvatarFallback>
                            </Avatar>
                            <span className="absolute right-0 bottom-0 size-2 rounded-full bg-green-600 ring-2 ring-card" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-foreground">
                              David McMichael
                            </span>
                            <span className="text-xs text-muted-foreground">
                              david.mcmichael@example.com
                            </span>
                          </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={() => handleSelect("Pages", "Account Setting")}
                        >
                          <User className="size-4" />
                          <span>My Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => handleSelect("Pages", "Pricing")}
                        >
                          <Bookmark className="size-4" />
                          <span>My Subscription</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ReceiptText className="size-4" />
                          <span>My Invoice</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={() => handleSelect("Pages", "Account Setting")}
                        >
                          <Settings className="size-4" />
                          <span>Account Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive">
                          <LogOut className="size-4" />
                          <span>Signout</span>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Mobile Menu Trigger */}
                  {mobile && (
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8"
                      aria-label="Open navigation menu"
                      onClick={() => setMobileOpen(true)}
                    >
                      <Menu className="size-4" />
                    </Button>
                  )}
                </div>
              </header>
            </div>

            {/* Two-tone Main Area */}
            <main className="flex-1 overflow-y-auto bg-[linear-gradient(180deg,var(--primary)_0%,var(--primary)_36%,var(--secondary)_36%,var(--secondary)_100%)]">
              <div className="mx-auto max-w-[1440px] px-4 pb-6">
                <div className="flex items-center justify-between py-5">
                  <Breadcrumb>
                    <BreadcrumbList className="text-sm text-primary-foreground">
                      <BreadcrumbItem className={cn(mobile && "hidden")}>
                        <button
                          type="button"
                          onClick={() => handleSelect(activeSection, activePage)}
                          className="cursor-pointer hover:text-primary-foreground/80"
                        >
                          {activeSection}
                        </button>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator
                        className={cn(
                          "text-primary-foreground/60",
                          mobile && "hidden"
                        )}
                      />
                      <BreadcrumbItem>
                        <BreadcrumbPage className="font-medium text-primary-foreground/80">
                          {activePage}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>

                  <Button
                    variant="outline"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Open search"
                    className={cn(
                      "h-9 cursor-pointer border-primary-foreground/25 bg-transparent text-primary-foreground/85 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                      mobile
                        ? "w-9 justify-center p-0"
                        : "min-w-48 justify-start gap-2 px-3.5"
                    )}
                  >
                    <SearchIcon className="size-4 shrink-0" />
                    {!mobile && (
                      <span className="text-sm font-normal">
                        Type to search...
                      </span>
                    )}
                  </Button>
                </div>

                {/* Elevated Full-Width Workspace Card */}
                <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div>
                      <h1 className="text-lg font-semibold">{activePage}</h1>
                      <p className="text-xs text-muted-foreground">
                        {activeSection} · Full-width horizontal shell without a
                        permanent left sidebar
                      </p>
                    </div>
                    <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      100% Main Width
                    </span>
                  </div>
                  <div
                    className={cn(
                      "grid gap-3",
                      mobile ? "grid-cols-1" : "grid-cols-3"
                    )}
                  >
                    {[
                      { label: "Total Sessions", value: "28,410", delta: "+14.2%" },
                      { label: "Conversion Rate", value: "4.82%", delta: "+0.6%" },
                      { label: "Avg. Latency", value: "118 ms", delta: "-18 ms" },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-lg border bg-muted/30 p-3.5"
                      >
                        <div className="text-xs text-muted-foreground">
                          {kpi.label}
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="text-xl font-semibold tabular-nums">
                            {kpi.value}
                          </span>
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            {kpi.delta}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2.5 pt-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-10 w-full rounded-lg bg-muted/50"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </main>

            {/* In-frame Mobile Left Sheet Drawer */}
            {mobile && (
              <>
                <div
                  aria-hidden
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "absolute inset-0 z-40 bg-black/50 transition-opacity",
                    mobileOpen
                      ? "opacity-100 duration-300"
                      : "pointer-events-none opacity-0 duration-200"
                  )}
                />
                <div
                  role="dialog"
                  aria-label="Mobile navigation"
                  inert={!mobileOpen}
                  className={cn(
                    "absolute inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-background shadow-xl transition-transform ease-in-out",
                    mobileOpen
                      ? "translate-x-0 duration-300"
                      : "-translate-x-full duration-200"
                  )}
                >
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <span className="text-sm font-semibold">Menu</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      aria-label="Close menu"
                      onClick={() => setMobileOpen(false)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3">
                    {NAV_DATA.map((section) => (
                      <MobileSection
                        key={section.label}
                        section={section}
                        activePage={activePage}
                        onSelect={handleSelect}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* In-frame Global Search Modal */}
            {searchOpen && (
              <div className="absolute inset-0 z-50 flex items-start justify-center p-4 pt-14">
                <div
                  aria-hidden
                  onClick={() => setSearchOpen(false)}
                  className="absolute inset-0 bg-black/45"
                />
                <div
                  role="dialog"
                  aria-label="Quick search"
                  className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-xl border bg-background shadow-2xl"
                >
                  <div className="flex items-center gap-2 border-b px-4 py-3">
                    <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search links..."
                      aria-label="Search links"
                      className="h-8 border-0 px-0 shadow-none focus-visible:ring-0"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0"
                      aria-label="Close search"
                      onClick={() => setSearchOpen(false)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                  <div className="max-h-64 overflow-y-auto p-3">
                    <div className="px-2 pb-2 text-xs font-semibold text-muted-foreground">
                      Quick Page Links
                    </div>
                    {filteredLinks.length > 0 ? (
                      <div className="flex flex-col gap-0.5">
                        {filteredLinks.map((link) => (
                          <button
                            key={link.path}
                            type="button"
                            onClick={() =>
                              handleSelect(link.section, link.title)
                            }
                            className="group flex w-full cursor-pointer flex-col rounded-md px-3 py-2 text-left transition-colors hover:bg-accent"
                          >
                            <span className="text-sm font-medium group-hover:text-primary">
                              {link.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {link.path}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        No results found.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
