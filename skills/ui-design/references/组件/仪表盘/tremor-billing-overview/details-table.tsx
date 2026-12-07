import * as React from "react"
import { ArrowDown, ArrowUp, Search } from "lucide-react"
import { USAGE_ROWS, formatCurrency, type Usage } from "./data"
import { TremorBadge } from "./charts"
import { cn } from "@/lib/utils"

type SortField = "owner" | "costs" | "stability" | "region"

const REGIONS = ["All regions", ...Array.from(new Set(USAGE_ROWS.map((r) => r.region)))]
const STATUSES = ["all", "live", "inactive", "archived"] as const

export function DetailsTableView() {
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<(typeof STATUSES)[number]>("all")
  const [regionFilter, setRegionFilter] = React.useState("All regions")
  const [sortField, setSortField] = React.useState<SortField>("costs")
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc")

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return USAGE_ROWS.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false
      if (regionFilter !== "All regions" && row.region !== regionFilter) return false
      if (q && !`${row.owner} ${row.region} ${row.status}`.toLowerCase().includes(q)) return false
      return true
    }).sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1
      const av = a[sortField]
      const bv = b[sortField]
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * mul
      return String(av).localeCompare(String(bv)) * mul
    })
  }, [search, statusFilter, regionFilter, sortField, sortDir])

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortField(field)
      setSortDir(field === "costs" || field === "stability" ? "desc" : "asc")
    }
  }

  const statusVariant = (s: Usage["status"]) =>
    s === "live" ? "success" : s === "archived" ? "warning" : "neutral"

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by owner..."
              className="h-8 w-52 rounded-md border border-gray-200 bg-white pr-3 pl-8 text-xs text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50"
            />
          </div>

          <div className="flex items-center gap-1 rounded-md border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-800 dark:bg-gray-900">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "cursor-pointer rounded px-2 py-1 text-xs font-medium capitalize transition-colors",
                  statusFilter === s
                    ? "bg-white text-gray-900 shadow-xs dark:bg-gray-800 dark:text-gray-50"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200",
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="h-8 rounded-md border border-gray-200 bg-white px-2.5 text-xs text-gray-700 outline-none focus:border-indigo-500 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-gray-500 tabular-nums">
          Showing {filtered.length} of {USAGE_ROWS.length} workspaces
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-gray-200 bg-gray-50/70 text-gray-500 dark:border-gray-800 dark:bg-gray-900/50">
            <tr>
              <th className="px-3.5 py-2.5 font-medium">
                <button type="button" onClick={() => toggleSort("owner")} className="inline-flex cursor-pointer items-center gap-1">
                  Owner
                  {sortField === "owner" && (sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                </button>
              </th>
              <th className="px-3.5 py-2.5 font-medium">Status</th>
              <th className="px-3.5 py-2.5 font-medium">
                <button type="button" onClick={() => toggleSort("region")} className="inline-flex cursor-pointer items-center gap-1">
                  Region
                  {sortField === "region" && (sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                </button>
              </th>
              <th className="px-3.5 py-2.5 font-medium">
                <button type="button" onClick={() => toggleSort("stability")} className="inline-flex cursor-pointer items-center gap-1">
                  Stability
                  {sortField === "stability" && (sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                </button>
              </th>
              <th className="px-3.5 py-2.5 text-right font-medium">
                <button type="button" onClick={() => toggleSort("costs")} className="inline-flex cursor-pointer items-center gap-1">
                  Costs
                  {sortField === "costs" && (sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                </button>
              </th>
              <th className="px-3.5 py-2.5 text-right font-medium">Last edited</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {filtered.map((row) => (
              <tr key={row.owner} className="hover:bg-gray-50/70 dark:hover:bg-gray-900/40">
                <td className="px-3.5 py-2.5 font-medium text-gray-900 dark:text-gray-50">{row.owner}</td>
                <td className="px-3.5 py-2.5">
                  <TremorBadge variant={statusVariant(row.status)}>
                    <span className="capitalize">{row.status}</span>
                  </TremorBadge>
                </td>
                <td className="px-3.5 py-2.5 text-gray-600 dark:text-gray-400">{row.region}</td>
                <td className="px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          row.stability >= 80
                            ? "bg-emerald-500"
                            : row.stability >= 15
                              ? "bg-amber-500"
                              : "bg-red-500",
                        )}
                        style={{ width: `${row.stability}%` }}
                      />
                    </div>
                    <span className="text-gray-600 tabular-nums dark:text-gray-400">{row.stability}%</span>
                  </div>
                </td>
                <td className="px-3.5 py-2.5 text-right font-medium text-gray-900 tabular-nums dark:text-gray-50">
                  {formatCurrency(row.costs)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-gray-500 tabular-nums">{row.lastEdited}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
