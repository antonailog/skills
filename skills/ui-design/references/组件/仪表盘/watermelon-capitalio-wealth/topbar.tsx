import * as React from "react"
import { Moon, PanelLeft, Sun } from "lucide-react"
import { TopbarCalendarIcon, TopbarChevronIcon, TopbarExportIcon } from "./icons"
import { useDashboardNavigation } from "./navigation"
import { Button } from "@/ui/button"
import {
  dashboardPeriods,
  dashboardTopbarData,
  defaultDashboardPeriod,
  getPageTitle,
  type PeriodValue,
} from "./data"
import { cn } from "@/lib/utils"

function isPeriodValue(value: string | null): value is PeriodValue {
  return dashboardPeriods.some((periodOption) => periodOption.value === value)
}

export function DashboardTopbar() {
  const { pathname, period, setPeriod, theme, toggleTheme, sidebarOpen, setSidebarOpen } =
    useDashboardNavigation()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [exported, setExported] = React.useState(false)
  const title = getPageTitle(pathname)
  const selectedPeriodValue = isPeriodValue(period) ? period : defaultDashboardPeriod
  const selectedPeriod =
    dashboardPeriods.find((periodOption) => periodOption.value === selectedPeriodValue) ??
    dashboardPeriods[0]

  const handleExport = () => {
    setExported(true)
    setTimeout(() => setExported(false), 1600)
  }

  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Toggle sidebar"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="size-8 shrink-0"
        >
          <PanelLeft className="size-4" />
        </Button>

        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="truncate text-lg leading-none font-semibold text-foreground">{title}</h1>
          <div className="flex shrink-0 items-center gap-2 text-xs text-foreground">
            <span className="whitespace-nowrap">
              <span className="text-muted-foreground">Last updates </span>
              {dashboardTopbarData.lastUpdated}
            </span>
            <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
            <span className="shrink-0 font-medium">
              <span className="font-normal text-muted-foreground">All values in </span>
              {dashboardTopbarData.currency}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex items-center">
          <div className="flex h-8 items-center gap-2 rounded-l-md border border-r-0 border-border bg-background px-2.5 text-xs text-muted-foreground">
            <TopbarCalendarIcon className="size-3.5 shrink-0" />
            <span className="whitespace-nowrap">{dashboardTopbarData.dateRange}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMenuOpen((o) => !o)}
            className="h-8 shrink-0 gap-1.5 rounded-l-none bg-card px-2.5 text-xs font-normal text-muted-foreground hover:bg-card hover:text-foreground"
          >
            <span>{selectedPeriod.label}</span>
            <TopbarChevronIcon className={cn("h-auto w-2.5 transition-transform", !menuOpen && "rotate-180")} />
          </Button>

          {menuOpen && (
            <div className="absolute top-9 right-0 z-30 w-36 rounded-md border border-border bg-popover p-1 shadow-lg">
              {dashboardPeriods.map((periodOption) => (
                <button
                  key={periodOption.value}
                  type="button"
                  onClick={() => {
                    setPeriod(periodOption.value)
                    setMenuOpen(false)
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center rounded px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent",
                    periodOption.value === selectedPeriodValue && "bg-accent font-medium text-foreground",
                  )}
                >
                  {periodOption.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Toggle Capitalio theme"
          onClick={toggleTheme}
          className="size-8"
        >
          {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
        </Button>

        <Button type="button" size="sm" className="h-8 text-xs" onClick={handleExport}>
          <span>{exported ? "Exported ✓" : "Export"}</span>
          {!exported && <TopbarExportIcon className="size-3 rotate-180" />}
        </Button>
      </div>
    </header>
  )
}
