// Lightweight TZDate shim (replaces @date-fns/tz when not installed)
// Uses native Intl.DateTimeFormat to project an instant into a target IANA timeZone.

function getOffsetMs(epochMs: number, timeZone?: string): number {
  if (!timeZone) return 0
  try {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    const parts = dtf.formatToParts(new Date(epochMs))
    const map: Record<string, number> = {}
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = Number(p.value)
    }
    const hour = map.hour === 24 ? 0 : (map.hour ?? 0)
    const asUtc = Date.UTC(
      map.year ?? 1970,
      (map.month ?? 1) - 1,
      map.day ?? 1,
      hour,
      map.minute ?? 0,
      map.second ?? 0
    )
    return asUtc - Math.floor(epochMs / 1000) * 1000
  } catch {
    return 0
  }
}

export class TZDate extends Date {
  readonly timeZone?: string
  private readonly _localOffsetMs: number

  constructor(
    yearOrValue?: number | string | Date,
    monthOrTz?: number | string,
    day?: number,
    hours = 0,
    minutes = 0,
    seconds = 0,
    msOrTz?: number | string,
    maybeTz?: string
  ) {
    if (typeof yearOrValue === "number" && typeof monthOrTz === "number") {
      const tz = typeof msOrTz === "string" ? msOrTz : maybeTz
      const ms = typeof msOrTz === "number" ? msOrTz : 0
      const localDate = new Date(yearOrValue, monthOrTz, day ?? 1, hours, minutes, seconds, ms)
      if (tz) {
        const utcGuess = Date.UTC(yearOrValue, monthOrTz, day ?? 1, hours, minutes, seconds, ms)
        const targetOffset = getOffsetMs(utcGuess, tz)
        const realEpoch = utcGuess - targetOffset
        const localOff = -new Date(realEpoch).getTimezoneOffset() * 60_000
        super(realEpoch + (targetOffset - localOff))
        this.timeZone = tz
        this._localOffsetMs = targetOffset - localOff
      } else {
        super(localDate.getTime())
        this._localOffsetMs = 0
      }
    } else if (yearOrValue !== undefined && typeof monthOrTz === "string") {
      const tz = monthOrTz
      const base =
        yearOrValue instanceof Date
          ? yearOrValue.getTime()
          : typeof yearOrValue === "number"
            ? yearOrValue
            : Date.parse(yearOrValue)
      const targetOffset = getOffsetMs(base, tz)
      const localOff = -new Date(base).getTimezoneOffset() * 60_000
      const delta = targetOffset - localOff
      super(base + delta)
      this.timeZone = tz
      this._localOffsetMs = delta
    } else if (yearOrValue !== undefined) {
      super(yearOrValue as number | string | Date)
      this._localOffsetMs = 0
    } else {
      super()
      this._localOffsetMs = 0
    }
  }

  get realTime(): number {
    return super.getTime() - this._localOffsetMs
  }

  withTimeZone(timeZone: string): TZDate {
    return new TZDate(this.realTime, timeZone)
  }
}
