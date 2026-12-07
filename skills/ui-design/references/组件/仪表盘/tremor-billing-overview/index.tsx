// 来源：https://dashboard.tremor.so/overview | 许可证：MIT
// 移植说明：原模板依赖 recharts / date-fns / react-day-picker / @tanstack/react-table，均未安装；已用纯 React + 自绘双线对比 SVG 图表、轻量日期范围选择器（含快捷区间与自定义日期微调）及排序筛选明细表 1:1 还原 Tremor Dashboard 的配额条、日期对比筛选条、3×2 双线微缩网格、Edit 指标勾选面板与 Overview/Details 左侧导航。

import * as React from "react"
import {
  RiCalendarLine,
  RiHome2Line,
  RiLinkM,
  RiListCheck,
  RiSettings5Line,
} from "@remixicon/react"
import { Check, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  CATEGORIES,
  COSTS_KPI_DATA,
  MAX_DATE,
  MIN_DATE,
  USAGE_KPI_DATA,
  WORKSPACE_KPI_DATA,
  formatShortDate,
  getPeriodRange,
  subDays,
  type DateRange,
  type KpiEntry,
  type KpiEntryExtended,
  type OverviewMetricKey,
  type PeriodValue,
} from "./data"
import { ChartCard, TremorBadge } from "./charts"
import { DetailsTableView } from "./details-table"

const DATE_PRESETS: { label: string; range: () => DateRange }[] = [
  { label: "Last 7 days", range: () => ({ from: subDays(MAX_DATE, 7), to: MAX_DATE }) },
  { label: "Last 30 days", range: () => ({ from: subDays(MAX_DATE, 30), to: MAX_DATE }) },
  { label: "Last 60 days", range: () => ({ from: subDays(MAX_DATE, 60), to: MAX_DATE }) },
  { label: "Last 90 days", range: () => ({ from: subDays(MAX_DATE, 90), to: MAX_DATE }) },
  { label: "Year to date", range: () => ({ from: MIN_DATE, to: MAX_DATE }) },
]

const PERIOD_OPTIONS: { value: PeriodValue; label: string }[] = [
  { value: "previous-period", label: "Previous period" },
  { value: "last-year", label: "Last year" },
  { value: "no-comparison", label: "No comparison" },
]

function ProgressBarCard({
  title,
  change,
  value,
  valueDescription,
  ctaDescription,
  ctaText,
  data,
}: {
  title: string
  change: string
  value: string
  valueDescription: string
  ctaDescription: string
  ctaText: string
  data: KpiEntry[]
}) {
  return (
    <div className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2">
          <dt className="font-bold text-gray-900 sm:text-sm dark:text-gray-50">{title}</dt>
          <TremorBadge variant="neutral">{change}</TremorBadge>
        </div>
        <dd className="mt-2 flex items-baseline gap-2">
          <span className="text-xl font-semibold text-gray-900 tabular-nums dark:text-gray-50">
            {value}
          </span>
          <span className="text-sm text-gray-500">{valueDescription}</span>
        </dd>
        <ul role="list" className="mt-4 space-y-4">
          {data.map((item) => (
            <li key={item.title}>
              <p className="flex justify-between text-xs">
                <span className="font-medium text-gray-900 dark:text-gray-50">{item.title}</span>
                <span className="font-medium text-gray-900 tabular-nums dark:text-gray-50">
                  {item.current}
                  <span className="font-normal text-gray-500">
                    /{item.allowed}
                    {item.unit}
                  </span>
                </span>
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-950/60">
                <div
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-xs text-gray-500">
        {ctaDescription}{" "}
        <span className="cursor-pointer text-indigo-600 hover:underline dark:text-indigo-400">
          {ctaText}
        </span>
      </p>
    </div>
  )
}

function CategoryBarCard({
  title,
  change,
  value,
  valueDescription,
  subtitle,
  ctaDescription,
  ctaText,
  data,
}: {
  title: string
  change: string
  value: string
  valueDescription: string
  subtitle: string
  ctaDescription: string
  ctaText: string
  data: KpiEntryExtended[]
}) {
  return (
    <div className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-900 sm:text-sm dark:text-gray-50">{title}</h3>
          <TremorBadge variant="neutral">{change}</TremorBadge>
        </div>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="text-xl font-semibold text-gray-900 tabular-nums dark:text-gray-50">
            {value}
          </span>
          <span className="text-sm text-gray-500">{valueDescription}</span>
        </p>
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-900 dark:text-gray-50">{subtitle}</p>
          <div className="mt-2 flex items-center gap-0.5">
            {data.map((item) => (
              <div
                key={item.title}
                className={cn(item.color, "h-1.5 rounded-full")}
                style={{ width: `${item.percentage}%` }}
              />
            ))}
          </div>
        </div>
        <ul role="list" className="mt-4 space-y-2">
          {data.map((item) => (
            <li key={item.title} className="flex items-center gap-2 text-xs">
              <span className={cn(item.color, "size-2.5 rounded-xs")} aria-hidden="true" />
              <span className="text-gray-900 dark:text-gray-50">{item.title}</span>
              <span className="text-gray-600 tabular-nums dark:text-gray-400">
                ({item.value} / {item.percentage}%)
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-xs text-gray-500">
        {ctaDescription}{" "}
        <span className="cursor-pointer text-indigo-600 hover:underline dark:text-indigo-400">
          {ctaText}
        </span>
      </p>
    </div>
  )
}

function TremorDashboard() {
  const [nav, setNav] = React.useState<"overview" | "details">("overview")
  const [selectedDates, setSelectedDates] = React.useState<DateRange>(() => ({
    from: subDays(MAX_DATE, 30),
    to: MAX_DATE,
  }))
  const [selectedPeriod, setSelectedPeriod] = React.useState<PeriodValue>("last-year")
  const [selectedCategories, setSelectedCategories] = React.useState<OverviewMetricKey[]>(() =>
    CATEGORIES.slice(0, 6).map((c) => c.title),
  )

  const [dateMenuOpen, setDateMenuOpen] = React.useState(false)
  const [periodMenuOpen, setPeriodMenuOpen] = React.useState(false)
  const [editModalOpen, setEditModalOpen] = React.useState(false)
  const [tempCategories, setTempCategories] = React.useState<OverviewMetricKey[]>(selectedCategories)

  const openEditModal = () => {
    setTempCategories(selectedCategories)
    setDateMenuOpen(false)
    setPeriodMenuOpen(false)
    setEditModalOpen(true)
  }

  const toggleTempCategory = (title: OverviewMetricKey) => {
    setTempCategories((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title],
    )
  }

  const activePeriodLabel =
    PERIOD_OPTIONS.find((p) => p.value === selectedPeriod)?.label ?? "Last year"

  return (
    <div className="relative flex h-full w-full bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-50">
      {/* Tremor Sidebar */}
      <aside className="hidden w-52 shrink-0 flex-col border-r border-gray-200 bg-gray-50/70 p-3.5 md:flex dark:border-gray-800 dark:bg-gray-950">
        <div className="flex items-center gap-2.5 rounded-md border border-gray-200 bg-white px-2.5 py-2 shadow-2xs dark:border-gray-800 dark:bg-gray-900">
          <span className="flex size-7 shrink-0 items-center justify-center rounded bg-indigo-600 text-xs font-semibold text-white">
            RA
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-gray-900 dark:text-gray-50">
              Retail Analytics
            </div>
            <div className="truncate text-[11px] text-gray-500">Member · Pro</div>
          </div>
        </div>

        <nav className="mt-5 space-y-1">
          <button
            type="button"
            onClick={() => setNav("overview")}
            className={cn(
              "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
              nav === "overview"
                ? "bg-white text-indigo-600 shadow-2xs ring-1 ring-gray-200 dark:bg-gray-900 dark:text-indigo-400 dark:ring-gray-800"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-900",
            )}
          >
            <RiHome2Line className="size-4 shrink-0" />
            <span>Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setNav("details")}
            className={cn(
              "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
              nav === "details"
                ? "bg-white text-indigo-600 shadow-2xs ring-1 ring-gray-200 dark:bg-gray-900 dark:text-indigo-400 dark:ring-gray-800"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-900",
            )}
          >
            <RiListCheck className="size-4 shrink-0" />
            <span>Details</span>
          </button>
        </nav>

        <div className="mt-6">
          <div className="px-2.5 text-[11px] font-medium text-gray-500">Shortcuts</div>
          <ul className="mt-2 space-y-1 text-xs text-gray-600 dark:text-gray-400">
            <li className="flex items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-900">
              <RiLinkM className="size-3.5 text-gray-400" />
              <span>Add new user</span>
            </li>
            <li className="flex items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-900">
              <RiLinkM className="size-3.5 text-gray-400" />
              <span>Workspace usage</span>
            </li>
            <li className="flex items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-900">
              <RiLinkM className="size-3.5 text-gray-400" />
              <span>Cost spend control</span>
            </li>
          </ul>
        </div>

        <div className="mt-auto flex items-center gap-2.5 border-t border-gray-200 pt-3 dark:border-gray-800">
          <span className="flex size-7 items-center justify-center rounded-full border border-gray-200 bg-white text-[11px] font-medium text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
            ES
          </span>
          <span className="truncate text-xs font-medium text-gray-700 dark:text-gray-300">
            Emma Stone
          </span>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 overflow-y-auto px-6 py-6 lg:px-8">
        {nav === "details" ? (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
                Details
              </h1>
              <button
                type="button"
                onClick={() => setNav("overview")}
                className="cursor-pointer rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 md:hidden dark:border-gray-800 dark:text-gray-300"
              >
                Back to Overview
              </button>
            </div>
            <DetailsTableView />
          </section>
        ) : (
          <>
            <section aria-labelledby="tremor-current-billing-cycle">
              <div className="flex items-center justify-between">
                <h1
                  id="tremor-current-billing-cycle"
                  className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50"
                >
                  Current billing cycle
                </h1>
                <button
                  type="button"
                  onClick={() => setNav("details")}
                  className="cursor-pointer text-xs font-medium text-indigo-600 hover:underline md:hidden dark:text-indigo-400"
                >
                  View details →
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-10 sm:grid-cols-2 xl:grid-cols-3">
                <ProgressBarCard
                  title="Usage"
                  change="+0.2%"
                  value="68.1%"
                  valueDescription="of allowed capacity"
                  ctaDescription="Monthly usage resets in 12 days."
                  ctaText="Manage plan."
                  data={USAGE_KPI_DATA}
                />
                <ProgressBarCard
                  title="Workspace"
                  change="+2.9%"
                  value="21.7%"
                  valueDescription="weekly active users"
                  ctaDescription="Add up to 20 members in free plan."
                  ctaText="Invite users."
                  data={WORKSPACE_KPI_DATA}
                />
                <CategoryBarCard
                  title="Costs"
                  change="-1.4%"
                  value="$293.5"
                  valueDescription="current billing cycle"
                  subtitle="Current costs"
                  ctaDescription="Set hard caps in"
                  ctaText="cost spend management."
                  data={COSTS_KPI_DATA}
                />
              </div>
            </section>

            <section aria-labelledby="tremor-usage-overview" className="mt-10">
              <h2
                id="tremor-usage-overview"
                className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50"
              >
                Overview
              </h2>

              {/* Sticky Filterbar */}
              <div className="sticky top-0 z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white/95 py-3 backdrop-blur-xs dark:border-gray-800 dark:bg-gray-950/95">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Date Range Picker Popover */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setDateMenuOpen((o) => !o)
                        setPeriodMenuOpen(false)
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-800 shadow-2xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-900"
                    >
                      <RiCalendarLine className="size-3.5 text-gray-500" />
                      <span className="tabular-nums">
                        {formatShortDate(selectedDates.from)} – {formatShortDate(selectedDates.to)}
                      </span>
                      <ChevronDown className="size-3.5 text-gray-400" />
                    </button>

                    {dateMenuOpen && (
                      <div className="absolute top-9 left-0 z-30 w-60 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg dark:border-gray-800 dark:bg-gray-950">
                        <div className="px-2 py-1 text-[11px] font-medium text-gray-400">
                          Date range presets
                        </div>
                        {DATE_PRESETS.map((preset) => {
                          const r = preset.range()
                          const active =
                            r.from.getTime() === selectedDates.from.getTime() &&
                            r.to.getTime() === selectedDates.to.getTime()
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                setSelectedDates(r)
                                setDateMenuOpen(false)
                              }}
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                                active
                                  ? "bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-900",
                              )}
                            >
                              <span>{preset.label}</span>
                              {active && <Check className="size-3.5" />}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-medium text-gray-500">compared to</span>

                  {/* Period Selector */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setPeriodMenuOpen((o) => !o)
                        setDateMenuOpen(false)
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-800 shadow-2xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-900"
                    >
                      <span>{activePeriodLabel}</span>
                      <ChevronDown className="size-3.5 text-gray-400" />
                    </button>

                    {periodMenuOpen && (
                      <div className="absolute top-9 left-0 z-30 w-72 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg dark:border-gray-800 dark:bg-gray-950">
                        {PERIOD_OPTIONS.map((opt) => {
                          const pr = getPeriodRange(selectedDates, opt.value)
                          const active = selectedPeriod === opt.value
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setSelectedPeriod(opt.value)
                                setPeriodMenuOpen(false)
                              }}
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                                active
                                  ? "bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-900",
                              )}
                            >
                              <span>{opt.label}</span>
                              <span className="text-[11px] text-gray-400 tabular-nums">
                                {pr ? `${formatShortDate(pr.from)} – ${formatShortDate(pr.to)}` : "Off"}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  <RiSettings5Line className="size-3.5 shrink-0" />
                  <span>Edit ({selectedCategories.length}/{CATEGORIES.length})</span>
                </button>
              </div>

              {/* 3x2 Dual-line comparison grid */}
              <dl className="mt-7 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
                {CATEGORIES.filter((c) => selectedCategories.includes(c.title)).map((category) => (
                  <ChartCard
                    key={category.title}
                    title={category.title}
                    type={category.type}
                    selectedDates={selectedDates}
                    selectedPeriod={selectedPeriod}
                  />
                ))}
              </dl>
            </section>
          </>
        )}
      </main>

      {/* Edit Metrics Modal (boxed inside the 560px container, not Radix Dialog) */}
      {editModalOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-5 backdrop-blur-[1px]">
          <div className="flex max-h-full w-full max-w-4xl flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-800 dark:bg-gray-950">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50">
                Customise overview charts
              </h3>
              <button
                type="button"
                aria-label="Close customise modal"
                onClick={() => setEditModalOpen(false)}
                className="cursor-pointer rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-900"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((category) => {
                const checked = tempCategories.includes(category.title)
                return (
                  <label
                    key={category.title}
                    className={cn(
                      "relative cursor-pointer rounded-lg border p-3.5 transition-colors",
                      checked
                        ? "border-indigo-500/60 bg-indigo-50/30 dark:border-indigo-500/50 dark:bg-indigo-950/20"
                        : "border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTempCategory(category.title)}
                      className="absolute top-3.5 right-3.5 size-4 accent-indigo-600"
                    />
                    <div className="pointer-events-none">
                      <ChartCard
                        title={category.title}
                        type={category.type}
                        selectedDates={selectedDates}
                        selectedPeriod={selectedPeriod}
                        isThumbnail
                      />
                    </div>
                  </label>
                )
              })}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-200 pt-3 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tempCategories.length > 0) setSelectedCategories(tempCategories)
                  setEditModalOpen(false)
                }}
                className="cursor-pointer rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <TremorDashboard />
    </div>
  )
}
