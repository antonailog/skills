export type Usage = {
  owner: string
  status: "live" | "inactive" | "archived"
  costs: number
  region: string
  stability: number
  lastEdited: string
}

export type OverviewMetricKey =
  | "Rows written"
  | "Rows read"
  | "Queries"
  | "Payments completed"
  | "Sign ups"
  | "Logins"
  | "Sign outs"
  | "Support calls"

export type OverviewData = {
  date: string
} & Record<OverviewMetricKey, number>

export type PeriodValue = "previous-period" | "last-year" | "no-comparison"

export type DateRange = {
  from: Date
  to: Date
}

export type KpiEntry = {
  title: string
  percentage: number
  current: number
  allowed: number
  unit?: string
}

export type KpiEntryExtended = {
  title: string
  percentage: number
  value: string
  color: string
}

export const CATEGORIES: { title: OverviewMetricKey; type: "currency" | "unit" }[] = [
  { title: "Rows read", type: "unit" },
  { title: "Rows written", type: "unit" },
  { title: "Queries", type: "unit" },
  { title: "Payments completed", type: "currency" },
  { title: "Sign ups", type: "unit" },
  { title: "Logins", type: "unit" },
  { title: "Sign outs", type: "unit" },
  { title: "Support calls", type: "unit" },
]

export const USAGE_KPI_DATA: KpiEntry[] = [
  { title: "Rows read", percentage: 48.1, current: 48.1, allowed: 100, unit: "M" },
  { title: "Rows written", percentage: 78.3, current: 78.3, allowed: 100, unit: "M" },
  { title: "Storage", percentage: 26, current: 5.2, allowed: 20, unit: "GB" },
]

export const WORKSPACE_KPI_DATA: KpiEntry[] = [
  { title: "Weekly active users", percentage: 21.7, current: 21.7, allowed: 100, unit: "%" },
  { title: "Total users", percentage: 70, current: 28, allowed: 40 },
  { title: "Uptime", percentage: 98.3, current: 98.3, allowed: 100, unit: "%" },
]

export const COSTS_KPI_DATA: KpiEntryExtended[] = [
  { title: "Base tier", percentage: 68.1, value: "$200", color: "bg-indigo-600 dark:bg-indigo-500" },
  { title: "On-demand charges", percentage: 20.8, value: "$61.1", color: "bg-purple-600 dark:bg-purple-500" },
  { title: "Caching", percentage: 11.1, value: "$31.9", color: "bg-gray-400 dark:bg-gray-600" },
]

function seededRandom(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Generate 502 daily rows from 2023-01-01 to 2024-05-16 matching Tremor's exact ranges and trends */
function buildOverviews(): OverviewData[] {
  const rand = seededRandom(20240516)
  const start = new Date(2023, 0, 1)
  const end = new Date(2024, 4, 16)
  const rows: OverviewData[] = []

  let rowsWritten = 3080
  let rowsRead = 22400
  let queries = 460
  let payments = 86
  let signUps = 68
  let logins = 1520
  let signOuts = 1110
  let support = 5

  for (let d = new Date(start), idx = 0; d <= end; d.setDate(d.getDate() + 1), idx++) {
    const yearBoost = d.getFullYear() === 2024 ? 1.09 : 1.0
    const wave = Math.sin(idx / 11) * 0.08 + Math.cos(idx / 29) * 0.06
    const weekendDip = d.getDay() === 0 || d.getDay() === 6 ? 0.88 : 1.04

    rowsWritten = Math.max(1900, Math.min(3900, rowsWritten + (rand() - 0.503) * 140))
    rowsRead = Math.max(14500, Math.min(31500, rowsRead + (rand() - 0.492) * 900))
    queries = Math.max(310, Math.min(680, queries + (rand() - 0.495) * 48))
    payments = Math.max(48, Math.min(165, payments + (rand() - 0.495) * 18))
    signUps = Math.max(35, Math.min(115, signUps + (rand() - 0.495) * 14))
    logins = Math.max(760, Math.min(2450, logins + (rand() - 0.493) * 240))
    signOuts = Math.max(680, Math.min(1550, signOuts + (rand() - 0.502) * 130))
    support = Math.max(1, Math.min(14, support + (rand() - 0.5) * 2.4))

    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")

    rows.push({
      date: `${yyyy}-${mm}-${dd}T00:00:00`,
      "Rows written": Math.round(rowsWritten * (1 + wave * 0.35) * (d.getFullYear() === 2024 ? 0.94 : 1)),
      "Rows read": Math.round(rowsRead * yearBoost * (1 + wave * 0.45)),
      Queries: Math.round(queries * (1 + wave * 0.5) * weekendDip * (d.getFullYear() === 2024 ? 1.06 : 1)),
      "Payments completed": Math.round(payments * yearBoost * (1 + wave * 0.6) * weekendDip),
      "Sign ups": Math.round(signUps * yearBoost * (1 + wave * 0.45)),
      Logins: Math.round(logins * (1 + wave * 0.7) * weekendDip * (d.getFullYear() === 2024 ? 1.12 : 1)),
      "Sign outs": Math.round(signOuts * (1 + wave * 0.35)),
      "Support calls": Math.max(1, Math.round(support * (d.getFullYear() === 2024 ? 0.88 : 1))),
    })
  }
  return rows
}

export const OVERVIEWS: OverviewData[] = buildOverviews()
export const MIN_DATE = new Date(2024, 0, 1)
export const MAX_DATE = new Date(2024, 4, 16)

export const USAGE_ROWS: Usage[] = [
  { owner: "John Doe", status: "live", costs: 5422.35, region: "US-West 1", stability: 99, lastEdited: "23/09/2023 13:00" },
  { owner: "Jane Smith", status: "live", costs: 6087.11, region: "US-East 2", stability: 91, lastEdited: "22/09/2023 10:45" },
  { owner: "Alejandro Garcia", status: "live", costs: 7234.56, region: "EU-West 1", stability: 12, lastEdited: "17/05/2021 08:32" },
  { owner: "Wei Zhang", status: "inactive", costs: 0, region: "US-West 2", stability: 0, lastEdited: "10/11/2022 15:24" },
  { owner: "Maria Rossi", status: "live", costs: 8190.77, region: "US-East 1", stability: 8, lastEdited: "05/06/2023 12:16" },
  { owner: "Nina Müller", status: "archived", costs: 7609.32, region: "EU-North 1", stability: 20, lastEdited: "23/01/2022 11:11" },
  { owner: "Liam O'Sullivan", status: "live", costs: 5204.98, region: "US-West 1", stability: 18, lastEdited: "14/03/2023 14:45" },
  { owner: "Amir Fleischlin", status: "inactive", costs: 0, region: "EU-Central 1", stability: 0, lastEdited: "12/02/2023 09:12" },
  { owner: "Yuki Tanaka", status: "live", costs: 9874.56, region: "US-East 1", stability: 6, lastEdited: "19/08/2022 16:03" },
  { owner: "Fatima Al-Farsi", status: "live", costs: 5486.99, region: "EU-West 1", stability: 12, lastEdited: "29/11/2021 17:25" },
  { owner: "Olga Ivanova", status: "live", costs: 6120.45, region: "US-West 2", stability: 9, lastEdited: "07/12/2023 07:14" },
  { owner: "Pierre Dubois", status: "live", costs: 4834.11, region: "EU-Central 1", stability: 15, lastEdited: "28/04/2023 10:45" },
  { owner: "Sara Johansson", status: "live", costs: 5302.22, region: "US-East 2", stability: 97, lastEdited: "03/10/2022 08:33" },
  { owner: "Ahmed Hassan", status: "live", costs: 6221.54, region: "US-West 1", stability: 11, lastEdited: "22/07/2022 14:16" },
  { owner: "Emily Brown", status: "archived", costs: 6129.99, region: "EU-North 1", stability: 22, lastEdited: "18/01/2022 12:45" },
  { owner: "Hannah Kim", status: "live", costs: 7902.11, region: "EU-West 1", stability: 91, lastEdited: "11/05/2023 11:00" },
  { owner: "David Johnson", status: "live", costs: 6789.77, region: "US-West 2", stability: 10, lastEdited: "19/09/2023 17:17" },
  { owner: "Sophia Lopez", status: "live", costs: 8921.34, region: "EU-North 1", stability: 16, lastEdited: "08/05/2023 08:56" },
]

export function subDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  d.setDate(d.getDate() - days)
  return d
}

export function subYears(date: Date, years: number): Date {
  return new Date(date.getFullYear() - years, date.getMonth(), date.getDate())
}

export function eachDayOfInterval(from: Date, to: Date): Date[] {
  const out: Date[] = []
  const cur = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate())
  while (cur <= end) {
    out.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return out
}

export function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export function formatDayMonth(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0")
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

export function dateKey(d: Date): string {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

export function getPeriodRange(
  dateRange: DateRange | undefined,
  value: PeriodValue,
): DateRange | undefined {
  if (!dateRange) return undefined
  const { from, to } = dateRange
  switch (value) {
    case "previous-period": {
      const days = eachDayOfInterval(from, to).length
      const prevTo = subDays(from, 1)
      const prevFrom = subDays(prevTo, days - 1)
      return { from: prevFrom, to: prevTo }
    }
    case "last-year":
      return { from: subYears(from, 1), to: subYears(to, 1) }
    case "no-comparison":
      return undefined
  }
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n)
}

export function formatUnit(n: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n)
}

export function formatPercentage(v: number): string {
  if (!Number.isFinite(v)) return "0.0%"
  const pct = v * 100
  return `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`
}
