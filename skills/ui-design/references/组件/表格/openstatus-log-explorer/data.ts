export type LogLevel = "success" | "warning" | "error"
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE"

export interface LogTiming {
  dns: number
  connection: number
  tls: number
  ttfb: number
  transfer: number
}

export interface LogRecord {
  uuid: string
  level: LogLevel
  date: Date
  status: number
  method: HttpMethod
  host: string
  pathname: string
  latency: number
  regions: string[]
  timing: LogTiming
  headers: Record<string, string>
  message?: string
}

export interface LogFilters {
  levels: LogLevel[]
  statuses: number[]
  regions: string[]
  methods: HttpMethod[]
  latency: [number, number] | null
  host: string
  timeRange: [number, number] | null
}

export const EMPTY_FILTERS: LogFilters = {
  levels: [],
  statuses: [],
  regions: [],
  methods: [],
  latency: null,
  host: "",
  timeRange: null,
}

export const ALL_LEVELS: LogLevel[] = ["success", "warning", "error"]
export const ALL_METHODS: HttpMethod[] = ["GET", "POST", "PUT", "DELETE"]
export const ALL_REGIONS = ["iad", "ams", "fra", "gru", "hkg", "syd"] as const
export const ALL_STATUSES = [200, 201, 400, 404, 429, 500, 503] as const

const HOSTS = [
  "api.openstatus.dev",
  "checker.openstatus.dev",
  "ingest.openstatus.dev",
  "edge.openstatus.dev",
]

const PATHNAMES = [
  "/v1/monitors",
  "/v1/checks/ping",
  "/v1/incidents/sync",
  "/v1/status-pages/summary",
  "/v1/webhooks/dispatch",
  "/v1/metrics/latency",
  "/v1/auth/session",
  "/v1/alerts/evaluate",
]

function makeRng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Fixed anchor timestamp so demo & screenshots stay deterministic
const BASE_NOW = new Date("2026-11-24T12:00:00Z").getTime()

export const ALL_LOGS: LogRecord[] = (() => {
  const rng = makeRng(20261124)
  const pick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(rng() * arr.length)]

  const rows: LogRecord[] = []
  for (let i = 0; i < 120; i++) {
    // Spread across 24 hours with denser recent cluster
    const offsetMs = Math.floor(i * 11.8 * 60 * 1000 + rng() * 5 * 60 * 1000)
    const date = new Date(BASE_NOW - offsetMs)
    const r = rng()
    let level: LogLevel = "success"
    let status = 200
    let message: string | undefined

    if (r < 0.14) {
      level = "error"
      status = rng() < 0.6 ? 500 : 503
      message =
        status === 503
          ? "Upstream replica timed out after 1800ms"
          : "Unhandled exception in webhook dispatcher"
    } else if (r < 0.34) {
      level = "warning"
      status = pick([400, 404, 429])
      message =
        status === 429
          ? "Rate limit threshold exceeded for region token"
          : status === 404
            ? "Monitor endpoint not found in cache"
            : "Validation warning on payload header"
    } else {
      level = "success"
      status = rng() < 0.85 ? 200 : 201
    }

    const baseLatency =
      level === "error"
        ? 620 + Math.floor(rng() * 1680)
        : level === "warning"
          ? 240 + Math.floor(rng() * 880)
          : 38 + Math.floor(rng() * 440)

    const dns = Math.max(4, Math.floor(baseLatency * (0.06 + rng() * 0.08)))
    const connection = Math.max(8, Math.floor(baseLatency * (0.12 + rng() * 0.1)))
    const tls = Math.max(10, Math.floor(baseLatency * (0.16 + rng() * 0.1)))
    const transfer = Math.max(6, Math.floor(baseLatency * (0.08 + rng() * 0.08)))
    const ttfb = Math.max(10, baseLatency - dns - connection - tls - transfer)

    const regionCount = rng() < 0.25 ? 2 : 1
    const r1 = pick(ALL_REGIONS)
    const r2 = pick(ALL_REGIONS)
    const regions = regionCount === 2 && r2 !== r1 ? [r1, r2] : [r1]

    const host = pick(HOSTS)
    const pathname = pick(PATHNAMES)
    const method = pick(ALL_METHODS)

    rows.push({
      uuid: `req_${String(100000 + i * 7919).slice(0, 6)}_${r1}`,
      level,
      date,
      status,
      method,
      host,
      pathname,
      latency: baseLatency,
      regions,
      timing: { dns, connection, tls, ttfb, transfer },
      headers: {
        "x-request-id": `os-${1000 + i}-${r1}`,
        "x-region": regions.join(", "),
        "content-type": "application/json",
        "user-agent": "OpenStatus-Checker/2.4",
      },
      message,
    })
  }
  return rows
})()

export const TIME_RANGE_PRESETS: {
  id: string
  label: string
  shortcut: string
  range: [number, number] | null
}[] = [
  { id: "all", label: "All (24h)", shortcut: "a", range: null },
  {
    id: "1h",
    label: "Last 1 hour",
    shortcut: "h",
    range: [BASE_NOW - 60 * 60 * 1000, BASE_NOW],
  },
  {
    id: "6h",
    label: "Last 6 hours",
    shortcut: "6",
    range: [BASE_NOW - 6 * 60 * 60 * 1000, BASE_NOW],
  },
  {
    id: "12h",
    label: "Last 12 hours",
    shortcut: "d",
    range: [BASE_NOW - 12 * 60 * 60 * 1000, BASE_NOW],
  },
]

export function filterLogs(logs: LogRecord[], f: LogFilters): LogRecord[] {
  const hostQ = f.host.trim().toLowerCase()
  return logs.filter((row) => {
    if (f.levels.length > 0 && !f.levels.includes(row.level)) return false
    if (f.statuses.length > 0 && !f.statuses.includes(row.status)) return false
    if (
      f.regions.length > 0 &&
      !row.regions.some((r) => f.regions.includes(r))
    ) {
      return false
    }
    if (f.methods.length > 0 && !f.methods.includes(row.method)) return false
    if (f.latency) {
      if (row.latency < f.latency[0] || row.latency > f.latency[1]) return false
    }
    if (
      hostQ &&
      !row.host.toLowerCase().includes(hostQ) &&
      !row.pathname.toLowerCase().includes(hostQ)
    ) {
      return false
    }
    if (f.timeRange) {
      const t = row.date.getTime()
      if (t < f.timeRange[0] || t > f.timeRange[1]) return false
    }
    return true
  })
}

export function serializeFiltersToCommand(f: LogFilters): string {
  const parts: string[] = []
  if (f.levels.length) parts.push(`level:${f.levels.join(",")}`)
  if (f.statuses.length) parts.push(`status:${f.statuses.join(",")}`)
  if (f.regions.length) parts.push(`regions:${f.regions.join(",")}`)
  if (f.methods.length) parts.push(`method:${f.methods.join(",")}`)
  if (f.latency) parts.push(`latency:${f.latency[0]}-${f.latency[1]}`)
  if (f.host.trim()) parts.push(`host:${f.host.trim()}`)
  return parts.join(" ")
}

export function parseCommandToFilters(
  input: string,
  preserveTimeRange: [number, number] | null
): LogFilters {
  const next: LogFilters = {
    ...EMPTY_FILTERS,
    timeRange: preserveTimeRange,
  }
  const tokens = input.trim().split(/\s+/).filter(Boolean)
  for (const token of tokens) {
    const idx = token.indexOf(":")
    if (idx < 1) {
      next.host = next.host ? `${next.host} ${token}` : token
      continue
    }
    const key = token.slice(0, idx).toLowerCase()
    const val = token.slice(idx + 1).trim()
    if (!val) continue

    if (key === "level" || key === "l") {
      next.levels = val
        .split(",")
        .filter((v): v is LogLevel =>
          (ALL_LEVELS as string[]).includes(v.toLowerCase())
        )
    } else if (key === "status" || key === "s") {
      next.statuses = val
        .split(",")
        .map(Number)
        .filter((n) => !Number.isNaN(n))
    } else if (key === "regions" || key === "region" || key === "r") {
      next.regions = val
        .split(",")
        .map((v) => v.toLowerCase())
        .filter(Boolean)
    } else if (key === "method" || key === "m") {
      next.methods = val
        .toUpperCase()
        .split(",")
        .filter((v): v is HttpMethod =>
          (ALL_METHODS as string[]).includes(v)
        )
    } else if (key === "latency") {
      const parts = val.split("-").map(Number)
      if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
        next.latency = [Math.min(parts[0], parts[1]), Math.max(parts[0], parts[1])]
      } else if (parts.length === 1 && !Number.isNaN(parts[0])) {
        next.latency = [0, parts[0]]
      }
    } else if (key === "host" || key === "path") {
      next.host = val
    }
  }
  return next
}

export function hasAnyFilters(f: LogFilters): boolean {
  return (
    f.levels.length > 0 ||
    f.statuses.length > 0 ||
    f.regions.length > 0 ||
    f.methods.length > 0 ||
    f.latency !== null ||
    f.host.trim() !== "" ||
    f.timeRange !== null
  )
}

export function formatLatency(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`
  return `${ms}ms`
}

export interface TimelineBucket {
  timestamp: number
  label: string
  success: number
  warning: number
  error: number
}

export function buildTimelineBuckets(
  logs: LogRecord[],
  timeRange: [number, number] | null,
  bucketCount = 36
): TimelineBucket[] {
  if (logs.length === 0 && !timeRange) return []
  let minTs = timeRange ? timeRange[0] : Infinity
  let maxTs = timeRange ? timeRange[1] : -Infinity
  if (!timeRange) {
    for (const l of logs) {
      const t = l.date.getTime()
      if (t < minTs) minTs = t
      if (t > maxTs) maxTs = t
    }
  }
  if (!Number.isFinite(minTs) || !Number.isFinite(maxTs)) return []
  const span = Math.max(maxTs - minTs, 60_000)
  const step = span / bucketCount

  const buckets: TimelineBucket[] = Array.from({ length: bucketCount }, (_, i) => {
    const ts = Math.round(minTs + i * step)
    const d = new Date(ts)
    const label = `${String(d.getUTCHours()).padStart(2, "0")}:${String(
      d.getUTCMinutes()
    ).padStart(2, "0")}`
    return { timestamp: ts, label, success: 0, warning: 0, error: 0 }
  })

  for (const log of logs) {
    const offset = log.date.getTime() - minTs
    if (offset < 0 || offset > span) continue
    const idx = Math.min(bucketCount - 1, Math.floor(offset / step))
    buckets[idx][log.level] += 1
  }
  return buckets
}
