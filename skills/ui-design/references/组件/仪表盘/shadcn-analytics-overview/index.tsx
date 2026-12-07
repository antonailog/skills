// 来源：https://github.com/shadcn-ui/ui/tree/v3/apps/www/app/(app)/examples/dashboard（演示页 https://v3.shadcn.com/examples/dashboard），许可证 MIT
// 移植：保留原版顶栏（TeamSwitcher + MainNav + Search + UserNav）、标题与双月 DateRangePicker + Download、Overview/Analytics/Reports/Notifications 页签、4 列 KPI 卡、Recharts 12 月柱状图与 Recent Sales 列表。
// 适配：包裹在 560px 迷你应用框内滚动；图表直接使用原版 recharts（BarChart + ResponsiveContainer + XAxis/YAxis/Bar + Tooltip）；因未装 react-day-picker，双月日历采用内置交互式 DateRangePicker；弹窗与弹层限制在框内非模态渲染，头像改为本地缩写避免外链失效。
import * as React from "react"
import {
  CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Download,
  PlusCircle,
} from "lucide-react"
import {
  DropdownMenu as DropdownMenuPrimitive,
  Popover as PopoverPrimitive,
} from "radix-ui"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import { Button } from "@/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/ui/command"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs"

// --- Local Card primitives (matching shadcn new-york) ---
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card text-card-foreground shadow-xs",
        className
      )}
      {...props}
    />
  )
}
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
}
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  )
}
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-6 pt-0", className)} {...props} />
}

// --- Data ---
type Team = { label: string; value: string; initials: string; factor: number }
type TeamGroup = { label: string; teams: Team[] }

const INITIAL_TEAM_GROUPS: TeamGroup[] = [
  {
    label: "Personal Account",
    teams: [
      { label: "Alicia Koch", value: "personal", initials: "AK", factor: 1 },
    ],
  },
  {
    label: "Teams",
    teams: [
      { label: "Acme Inc.", value: "acme-inc", initials: "AI", factor: 1.38 },
      { label: "Monsters Inc.", value: "monsters", initials: "MI", factor: 0.76 },
    ],
  },
]

const MONTHLY_BASE = [
  { name: "Jan", total: 4280 },
  { name: "Feb", total: 2150 },
  { name: "Mar", total: 3640 },
  { name: "Apr", total: 4890 },
  { name: "May", total: 3120 },
  { name: "Jun", total: 5420 },
  { name: "Jul", total: 2790 },
  { name: "Aug", total: 4510 },
  { name: "Sep", total: 3890 },
  { name: "Oct", total: 5180 },
  { name: "Nov", total: 2940 },
  { name: "Dec", total: 4630 },
]

const RECENT_SALES = [
  {
    name: "Olivia Martin",
    email: "olivia.martin@email.com",
    amount: 1999,
    initials: "OM",
    bg: "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900",
  },
  {
    name: "Jackson Lee",
    email: "jackson.lee@email.com",
    amount: 39,
    initials: "JL",
    bg: "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100",
  },
  {
    name: "Isabella Nguyen",
    email: "isabella.nguyen@email.com",
    amount: 299,
    initials: "IN",
    bg: "bg-zinc-700 text-zinc-50 dark:bg-zinc-300 dark:text-zinc-900",
  },
  {
    name: "William Kim",
    email: "will@email.com",
    amount: 99,
    initials: "WK",
    bg: "bg-zinc-300 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100",
  },
  {
    name: "Sofia Davis",
    email: "sofia.davis@email.com",
    amount: 39,
    initials: "SD",
    bg: "bg-zinc-800 text-zinc-50 dark:bg-zinc-200 dark:text-zinc-900",
  },
]

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]
const MONTH_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

function formatDate(d: Date) {
  const day = String(d.getDate()).padStart(2, "0")
  return `${MONTH_SHORT[d.getMonth()]} ${day}, ${d.getFullYear()}`
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function getMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevDays = new Date(year, month, 0).getDate()
  const cells: { date: Date; outside: boolean }[] = []

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, prevDays - i), outside: true })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), outside: false })
  }
  while (cells.length % 7 !== 0) {
    const nextDay = cells.length - (firstDay + daysInMonth) + 1
    cells.push({ date: new Date(year, month + 1, nextDay), outside: true })
  }
  return cells
}

type DateRange = { from: Date; to?: Date }

function CalendarDateRangePicker({
  range,
  onChange,
  portalContainer,
}: {
  range: DateRange
  onChange: (r: DateRange) => void
  portalContainer: HTMLElement | null
}) {
  const [open, setOpen] = React.useState(false)
  const [viewYear, setViewYear] = React.useState(range.from.getFullYear())
  const [viewMonth, setViewMonth] = React.useState(range.from.getMonth())

  const nextMonthDate = new Date(viewYear, viewMonth + 1, 1)

  const handleDayClick = (clicked: Date) => {
    const day = startOfDay(clicked)
    if (!range.from || (range.from && range.to)) {
      onChange({ from: day, to: undefined })
    } else if (day < range.from) {
      onChange({ from: day, to: range.from })
    } else {
      onChange({ from: range.from, to: day })
    }
  }

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(d.getFullYear())
    setViewMonth(d.getMonth())
  }

  const renderMonth = (year: number, month: number, showPrev: boolean, showNext: boolean) => {
    const cells = getMonthGrid(year, month)
    return (
      <div className="w-[244px] p-3">
        <div className="relative mb-2 flex items-center justify-center">
          {showPrev && (
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="absolute left-0 inline-flex size-7 items-center justify-center rounded-md border bg-transparent opacity-60 transition-opacity hover:opacity-100"
            >
              <ChevronLeft className="size-4" />
            </button>
          )}
          <span className="text-sm font-medium">
            {MONTH_FULL[month]} {year}
          </span>
          {showNext && (
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="absolute right-0 inline-flex size-7 items-center justify-center rounded-md border bg-transparent opacity-60 transition-opacity hover:opacity-100"
            >
              <ChevronRight className="size-4" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-[11px] font-normal text-muted-foreground">
              {w}
            </div>
          ))}
          {cells.map((cell, idx) => {
            const isStart = sameDay(cell.date, range.from)
            const isEnd = range.to ? sameDay(cell.date, range.to) : false
            const inRange =
              range.to &&
              cell.date > startOfDay(range.from) &&
              cell.date < startOfDay(range.to)
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleDayClick(cell.date)}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center text-xs transition-colors",
                  cell.outside && "text-muted-foreground/40",
                  inRange && "bg-accent text-accent-foreground",
                  isStart && "rounded-l-md bg-primary font-medium text-primary-foreground",
                  isEnd && "rounded-r-md bg-primary font-medium text-primary-foreground",
                  isStart && isEnd && "rounded-md",
                  !isStart && !isEnd && !inRange && "rounded-md hover:bg-accent"
                )}
              >
                {cell.date.getDate()}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <PopoverPrimitive.Root modal={false} open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-[250px] justify-start text-left text-xs font-normal sm:w-[260px] sm:text-sm"
          )}
        >
          <CalendarIcon className="mr-2 size-4" />
          {range.from ? (
            range.to ? (
              <>
                {formatDate(range.from)} - {formatDate(range.to)}
              </>
            ) : (
              formatDate(range.from)
            )
          ) : (
            <span>Pick a date</span>
          )}
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer}>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={6}
          className="z-50 rounded-md border bg-popover text-popover-foreground shadow-md outline-none"
        >
          <div className="flex flex-col divide-y sm:flex-row sm:divide-x sm:divide-y-0">
            {renderMonth(viewYear, viewMonth, true, false)}
            {renderMonth(
              nextMonthDate.getFullYear(),
              nextMonthDate.getMonth(),
              false,
              true
            )}
          </div>
          <div className="flex items-center justify-between border-t px-3 py-2 text-xs">
            <div className="flex gap-1.5">
              {[
                { label: "Jan 20 – Feb 09", from: new Date(2023, 0, 20), to: new Date(2023, 1, 9) },
                { label: "Q1 2023", from: new Date(2023, 0, 1), to: new Date(2023, 2, 31) },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onChange({ from: preset.from, to: preset.to })
                    setViewYear(preset.from.getFullYear())
                    setViewMonth(preset.from.getMonth())
                  }}
                  className="rounded border px-2 py-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <Button size="sm" className="h-7 px-2.5 text-xs" onClick={() => setOpen(false)}>
              Apply
            </Button>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

function Overview({
  data,
}: {
  data: { name: string; total: number }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <XAxis
          dataKey="name"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null
            const val = payload[0]?.value
            return (
              <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md">
                <div className="font-medium">{label}</div>
                <div className="font-mono tabular-nums text-muted-foreground">
                  ${Number(val ?? 0).toLocaleString("en-US")}
                </div>
              </div>
            )
          }}
        />
        <Bar
          dataKey="total"
          fill="currentColor"
          radius={[4, 4, 0, 0]}
          className="fill-primary"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function Demo() {
  const frameRef = React.useRef<HTMLDivElement>(null)
  const [groups, setGroups] = React.useState<TeamGroup[]>(INITIAL_TEAM_GROUPS)
  const [selectedTeam, setSelectedTeam] = React.useState<Team>(
    INITIAL_TEAM_GROUPS[0].teams[0]
  )
  const [teamOpen, setTeamOpen] = React.useState(false)
  const [showNewTeamDialog, setShowNewTeamDialog] = React.useState(false)
  const [newTeamName, setNewTeamName] = React.useState("")
  const [newTeamPlan, setNewTeamPlan] = React.useState("pro")
  const [activeNav, setActiveNav] = React.useState("Overview")
  const [activeTab, setActiveTab] = React.useState("overview")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [downloaded, setDownloaded] = React.useState(false)
  const [dateRange, setDateRange] = React.useState<DateRange>({
    from: new Date(2023, 0, 20),
    to: new Date(2023, 1, 9),
  })

  const rangeDays = React.useMemo(() => {
    if (!dateRange.to) return 21
    const diff = Math.round(
      (startOfDay(dateRange.to).getTime() - startOfDay(dateRange.from).getTime()) /
        86400000
    )
    return Math.max(1, diff + 1)
  }, [dateRange])

  const scale = selectedTeam.factor * (0.75 + Math.min(rangeDays, 90) / 84)

  const chartData = React.useMemo(
    () =>
      MONTHLY_BASE.map((m) => ({
        name: m.name,
        total: Math.min(5850, Math.round(m.total * scale)),
      })),
    [scale]
  )

  const filteredSales = RECENT_SALES.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newTeamName.trim()
    if (!trimmed) return
    const created: Team = {
      label: trimmed,
      value: trimmed.toLowerCase().replace(/\s+/g, "-"),
      initials: trimmed
        .split(/\s+/)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2),
      factor: newTeamPlan === "pro" ? 1.25 : 0.9,
    }
    setGroups((prev) =>
      prev.map((g, i) => (i === 1 ? { ...g, teams: [...g.teams, created] } : g))
    )
    setSelectedTeam(created)
    setNewTeamName("")
    setShowNewTeamDialog(false)
  }

  const handleDownload = () => {
    setDownloaded(true)
    window.setTimeout(() => setDownloaded(false), 1600)
  }

  return (
    <div
      ref={frameRef}
      className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground"
    >
      <div className="flex h-full flex-col overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur-xs">
          <div className="flex h-14 items-center px-4">
            {/* TeamSwitcher */}
            <PopoverPrimitive.Root
              modal={false}
              open={teamOpen}
              onOpenChange={setTeamOpen}
            >
              <PopoverPrimitive.Trigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={teamOpen}
                  aria-label="Select a team"
                  className="w-[196px] justify-between"
                >
                  <span className="flex items-center truncate">
                    <Avatar className="mr-2 size-5">
                      <AvatarFallback className="bg-zinc-900 text-[10px] text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
                        {selectedTeam.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{selectedTeam.label}</span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
                </Button>
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Portal container={frameRef.current}>
                <PopoverPrimitive.Content
                  align="start"
                  sideOffset={4}
                  className="z-50 w-[200px] rounded-md border bg-popover p-0 text-popover-foreground shadow-md outline-none"
                >
                  <Command>
                    <CommandInput placeholder="Search team..." />
                    <CommandList>
                      <CommandEmpty>No team found.</CommandEmpty>
                      {groups.map((group) => (
                        <CommandGroup key={group.label} heading={group.label}>
                          {group.teams.map((team) => (
                            <CommandItem
                              key={team.value}
                              onSelect={() => {
                                setSelectedTeam(team)
                                setTeamOpen(false)
                              }}
                              className="text-sm"
                            >
                              <Avatar className="mr-2 size-5">
                                <AvatarFallback className="bg-zinc-800 text-[10px] text-zinc-50 dark:bg-zinc-200 dark:text-zinc-900">
                                  {team.initials}
                                </AvatarFallback>
                              </Avatar>
                              <span className="truncate">{team.label}</span>
                              <Check
                                className={cn(
                                  "ml-auto size-4",
                                  selectedTeam.value === team.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      ))}
                    </CommandList>
                    <CommandSeparator />
                    <CommandList>
                      <CommandGroup>
                        <CommandItem
                          onSelect={() => {
                            setTeamOpen(false)
                            setShowNewTeamDialog(true)
                          }}
                        >
                          <PlusCircle className="mr-1 size-4" />
                          Create Team
                        </CommandItem>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverPrimitive.Content>
              </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>

            {/* MainNav */}
            <nav className="mx-6 hidden items-center space-x-4 md:flex lg:space-x-6">
              {["Overview", "Customers", "Products", "Settings"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(item)}
                  className={cn(
                    "cursor-pointer text-sm font-medium transition-colors hover:text-primary",
                    activeNav === item
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {item}
                </button>
              ))}
            </nav>

            <div className="ml-auto flex items-center space-x-3">
              <Input
                type="search"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-[140px] lg:w-[240px]"
              />
              {/* UserNav */}
              <DropdownMenuPrimitive.Root modal={false}>
                <DropdownMenuPrimitive.Trigger asChild>
                  <Button
                    variant="ghost"
                    className="relative size-8 rounded-full p-0"
                    aria-label="User menu"
                  >
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-zinc-900 text-xs text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
                        SC
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuPrimitive.Trigger>
                <DropdownMenuPrimitive.Portal container={frameRef.current}>
                  <DropdownMenuPrimitive.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 w-56 rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none"
                  >
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium leading-none">shadcn</p>
                      <p className="mt-1 text-xs leading-none text-muted-foreground">
                        m@example.com
                      </p>
                    </div>
                    <div className="-mx-1 my-1 h-px bg-border" />
                    {[
                      { label: "Profile", shortcut: "⇧⌘P" },
                      { label: "Billing", shortcut: "⌘B" },
                      { label: "Settings", shortcut: "⌘S" },
                      { label: "New Team", shortcut: "" },
                    ].map((entry) => (
                      <DropdownMenuPrimitive.Item
                        key={entry.label}
                        onSelect={() => {
                          if (entry.label === "New Team")
                            setShowNewTeamDialog(true)
                        }}
                        className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground"
                      >
                        {entry.label}
                        {entry.shortcut && (
                          <span className="ml-auto text-xs tracking-widest opacity-60">
                            {entry.shortcut}
                          </span>
                        )}
                      </DropdownMenuPrimitive.Item>
                    ))}
                    <div className="-mx-1 my-1 h-px bg-border" />
                    <DropdownMenuPrimitive.Item className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground">
                      Log out
                      <span className="ml-auto text-xs tracking-widest opacity-60">
                        ⇧⌘Q
                      </span>
                    </DropdownMenuPrimitive.Item>
                  </DropdownMenuPrimitive.Content>
                </DropdownMenuPrimitive.Portal>
              </DropdownMenuPrimitive.Root>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-4 p-6 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <div className="flex items-center space-x-2">
              <CalendarDateRangePicker
                range={dateRange}
                onChange={setDateRange}
                portalContainer={frameRef.current}
              />
              <Button onClick={handleDownload}>
                {downloaded ? (
                  <>
                    <Check className="mr-1.5 size-4" />
                    Exported
                  </>
                ) : (
                  <>
                    <Download className="mr-1.5 size-4" />
                    Download
                  </>
                )}
              </Button>
            </div>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
          >
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* 4 KPI cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Total Revenue
                    </CardTitle>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="size-4 text-muted-foreground"
                    >
                      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tabular-nums">
                      $
                      {(45231.89 * scale).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +20.1% from last month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Subscriptions
                    </CardTitle>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="size-4 text-muted-foreground"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tabular-nums">
                      +{Math.round(2350 * scale).toLocaleString("en-US")}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +180.1% from last month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sales</CardTitle>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="size-4 text-muted-foreground"
                    >
                      <rect width="20" height="14" x="2" y="5" rx="2" />
                      <path d="M2 10h20" />
                    </svg>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tabular-nums">
                      +{Math.round(12234 * scale).toLocaleString("en-US")}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +19% from last month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Active Now
                    </CardTitle>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      className="size-4 text-muted-foreground"
                    >
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                    </svg>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tabular-nums">
                      +{Math.round(573 * selectedTeam.factor)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +201 since last hour
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Chart + Recent Sales */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                  <CardHeader className="pb-2">
                    <CardTitle>Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="pl-2">
                    <Overview data={chartData} />
                  </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                  <CardHeader>
                    <CardTitle>Recent Sales</CardTitle>
                    <CardDescription>
                      You made {Math.round(265 * scale)} sales this month.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {filteredSales.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                          No matching sales for &ldquo;{searchQuery}&rdquo;.
                        </p>
                      ) : (
                        filteredSales.map((sale) => (
                          <div key={sale.email} className="flex items-center">
                            <Avatar className="size-9 border">
                              <AvatarFallback
                                className={cn("text-xs font-medium", sale.bg)}
                              >
                                {sale.initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="ml-4 min-w-0 space-y-1">
                              <p className="truncate text-sm font-medium leading-none">
                                {sale.name}
                              </p>
                              <p className="truncate text-sm text-muted-foreground">
                                {sale.email}
                              </p>
                            </div>
                            <div className="ml-auto pl-2 font-medium tabular-nums">
                              +${sale.amount.toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="analytics">
              <Card>
                <CardHeader>
                  <CardTitle>Analytics</CardTitle>
                  <CardDescription>
                    Conversion funnel and channel attribution for {selectedTeam.label} ({rangeDays} days).
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-3">
                  {[
                    { label: "Avg. Session Duration", value: "4m 18s", delta: "+8.4%" },
                    { label: "Bounce Rate", value: "31.2%", delta: "-3.1%" },
                    { label: "Checkout Conversion", value: "3.84%", delta: "+0.6%" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border p-4">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="mt-1 text-2xl font-bold tabular-nums">{item.value}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.delta} vs prior range</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports">
              <Card>
                <CardHeader>
                  <CardTitle>Reports</CardTitle>
                  <CardDescription>
                    Scheduled CSV & PDF summaries for {selectedTeam.label}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {[
                    { name: "Monthly Revenue Ledger", updated: "Generated 2h ago", size: "1.4 MB" },
                    { name: "Subscription Cohort Retention", updated: "Generated yesterday", size: "820 KB" },
                    { name: "Tax & Payout Reconciliation", updated: "Generated 3d ago", size: "2.1 MB" },
                  ].map((rep) => (
                    <div
                      key={rep.name}
                      className="flex items-center justify-between rounded-lg border px-4 py-3"
                    >
                      <div>
                        <p className="font-medium">{rep.name}</p>
                        <p className="text-xs text-muted-foreground">{rep.updated}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{rep.size}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>
                    Recent account alerts and revenue milestones.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {[
                    { title: "Monthly revenue crossed $45,000", time: "14 minutes ago" },
                    { title: "265 orders settled into Stripe payout", time: "2 hours ago" },
                    { title: "New team member invited to Acme Inc.", time: "Yesterday" },
                  ].map((n) => (
                    <div
                      key={n.title}
                      className="flex items-center justify-between rounded-lg border px-4 py-3"
                    >
                      <span>{n.title}</span>
                      <span className="text-xs text-muted-foreground">{n.time}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* In-frame Create Team modal (avoids global Radix Dialog Esc conflict) */}
      {showNewTeamDialog && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-label="Create team"
            className="w-full max-w-[420px] rounded-xl border bg-background p-6 shadow-lg"
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold leading-none tracking-tight">
                Create team
              </h3>
              <p className="text-sm text-muted-foreground">
                Add a new team to manage products and customers.
              </p>
            </div>
            <form onSubmit={handleCreateTeam} className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="shadcn-overview-team-name">Team name</Label>
                <Input
                  id="shadcn-overview-team-name"
                  placeholder="Acme Inc."
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shadcn-overview-team-plan">
                  Subscription plan
                </Label>
                <select
                  id="shadcn-overview-team-plan"
                  value={newTeamPlan}
                  onChange={(e) => setNewTeamPlan(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="free">Free - Trial for two weeks</option>
                  <option value="pro">Pro - $9/month per user</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowNewTeamDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Continue</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
