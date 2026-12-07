import { addDays, format, startOfWeek } from "date-fns"

export type NlpEventColor = "coral" | "teal" | "amber"

export interface NlpEvent {
  id: string
  title: string
  /** YYYY-MM-DD */
  date: string
  /** minutes from midnight */
  startMin: number
  endMin: number
  color: NlpEventColor
  location?: string
  attendeeInitials?: string[]
}

export interface ParsedNlpDraft {
  title: string
  date: Date
  dateKey: string
  startMin: number
  endMin: number
  durationMin: number
  color: NlpEventColor
}

export const NLP_COLOR_STYLES: Record<
  NlpEventColor,
  {
    block: string
    dot: string
    bar: string
  }
> = {
  coral: {
    block:
      "bg-[#ffede4] border-l-[#f05228] text-zinc-900 hover:bg-[#ffe3d5] dark:bg-orange-950/70 dark:border-l-orange-500 dark:text-orange-50",
    dot: "bg-[#f05228]",
    bar: "bg-[#f05228]",
  },
  teal: {
    block:
      "bg-[#ddf2ef] border-l-[#149187] text-zinc-900 hover:bg-[#cfece8] dark:bg-teal-950/70 dark:border-l-teal-400 dark:text-teal-50",
    dot: "bg-[#149187]",
    bar: "bg-[#149187]",
  },
  amber: {
    block:
      "bg-[#fef4d4] border-l-[#eab308] text-zinc-900 hover:bg-[#fdecc0] dark:bg-amber-950/70 dark:border-l-amber-400 dark:text-amber-50",
    dot: "bg-[#eab308]",
    bar: "bg-[#eab308]",
  },
}

export const NLP_TODAY = new Date(2026, 9, 21) // Wed, Oct 21, 2026

export const INITIAL_NLP_EVENTS: NlpEvent[] = [
  {
    id: "n-1",
    title: "Morning run",
    date: "2026-10-19",
    startMin: 7 * 60,
    endMin: 8 * 60,
    color: "amber",
    location: "Embarcadero",
  },
  {
    id: "n-2",
    title: "Weekly planning",
    date: "2026-10-19",
    startMin: 9 * 60,
    endMin: 10 * 60,
    color: "teal",
    location: "Room 4B",
    attendeeInitials: ["AL", "MK"],
  },
  {
    id: "n-3",
    title: "Pricing page copy",
    date: "2026-10-20",
    startMin: 10 * 60,
    endMin: 12 * 60,
    color: "coral",
    location: "Figma + Slack",
    attendeeInitials: ["MR"],
  },
  {
    id: "n-4",
    title: "1:1 with Kim",
    date: "2026-10-20",
    startMin: 14 * 60,
    endMin: 14 * 60 + 30,
    color: "coral",
    location: "Coffee corner",
    attendeeInitials: ["KM"],
  },
  {
    id: "n-5",
    title: "Standup",
    date: "2026-10-21",
    startMin: 9 * 60 + 30,
    endMin: 10 * 60,
    color: "teal",
    location: "Huddle",
    attendeeInitials: ["AL", "KM", "MR"],
  },
  {
    id: "n-6",
    title: "Customer interview",
    date: "2026-10-21",
    startMin: 11 * 60,
    endMin: 12 * 60,
    color: "coral",
    location: "Video call",
    attendeeInitials: ["SC"],
  },
  {
    id: "n-7",
    title: "Roadmap sync",
    date: "2026-10-21",
    startMin: 11 * 60 + 30,
    endMin: 12 * 60 + 30,
    color: "teal",
    location: "Boardroom",
    attendeeInitials: ["AL", "MR"],
  },
  {
    id: "n-8",
    title: "Focus: onboarding flow",
    date: "2026-10-22",
    startMin: 9 * 60,
    endMin: 12 * 60,
    color: "coral",
    location: "Do not disturb",
  },
  {
    id: "n-9",
    title: "Pick up dry cleaning",
    date: "2026-10-22",
    startMin: 17 * 60 + 30,
    endMin: 18 * 60,
    color: "amber",
    location: "Valencia St",
  },
  {
    id: "n-10",
    title: "Demo day",
    date: "2026-10-23",
    startMin: 15 * 60,
    endMin: 16 * 60 + 30,
    color: "teal",
    location: "All-hands stage",
    attendeeInitials: ["AL", "KM", "SC"],
  },
  {
    id: "n-11",
    title: "Farmers market",
    date: "2026-10-24",
    startMin: 9 * 60 + 30,
    endMin: 11 * 60,
    color: "amber",
    location: "Ferry Building",
  },
]

export function formatShortTime(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const period = h >= 12 ? "pm" : "am"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12}${period}` : `${h12}:${String(m).padStart(2, "0")}${period}`
}

export function formatDurationLabel(mins: number): string {
  if (mins < 60) return `${mins} min`
  const hrs = mins / 60
  if (Number.isInteger(hrs)) return `${hrs} hr`
  return `${Number(hrs.toFixed(1))} hr`
}

const DAY_INDEX_MAP: Record<string, number> = {
  mon: 0,
  monday: 0,
  tue: 1,
  tues: 1,
  tuesday: 1,
  wed: 2,
  wednesday: 2,
  thu: 3,
  thur: 3,
  thurs: 3,
  thursday: 3,
  fri: 4,
  friday: 4,
  sat: 5,
  saturday: 5,
  sun: 6,
  sunday: 6,
}

/**
 * Lightweight natural language parser for quick-add scheduling phrases like:
 * "AI Meetup Thu 2pm 90m"
 * "Design sync Fri 3pm 45m"
 * "Lunch with Mariana tomorrow 12:30pm 1h"
 */
export function parseNaturalLanguageInput(
  raw: string,
  anchorWeekDate: Date,
  draftColor: NlpEventColor
): ParsedNlpDraft | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const weekStart = startOfWeek(anchorWeekDate, { weekStartsOn: 1 })
  let targetDate = anchorWeekDate
  let startMin = 14 * 60 // default 2pm
  let durationMin = 60 // default 1h

  let working = ` ${trimmed} `

  // 1. Duration: e.g. 90m, 45min, 1.5h, 1.5 hr, 2 hours
  const durRegex = /\b(\d+(?:\.\d+)?)\s*(?:(m|min|mins|minute|minutes)|(h|hr|hrs|hour|hours))\b/i
  const durMatch = working.match(durRegex)
  if (durMatch) {
    const val = parseFloat(durMatch[1])
    if (durMatch[2]) {
      durationMin = Math.max(15, Math.min(8 * 60, Math.round(val / 15) * 15))
    } else if (durMatch[3]) {
      durationMin = Math.max(15, Math.min(8 * 60, Math.round((val * 60) / 15) * 15))
    }
    working = working.replace(durMatch[0], " ")
  }

  // 2. Time: e.g. 2pm, 2:30pm, 11am, 14:30, noon
  const noonMatch = working.match(/\bnoon\b/i)
  if (noonMatch) {
    startMin = 12 * 60
    working = working.replace(noonMatch[0], " ")
  } else {
    const timeRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i
    const timeMatch = working.match(timeRegex)
    if (timeMatch) {
      if (timeMatch[3]) {
        let h = parseInt(timeMatch[1], 10)
        const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0
        const meridiem = timeMatch[3].toLowerCase()
        if (meridiem === "pm" && h < 12) h += 12
        if (meridiem === "am" && h === 12) h = 0
        startMin = Math.max(7 * 60, Math.min(21 * 60, h * 60 + m))
      } else if (timeMatch[4] !== undefined) {
        const h = parseInt(timeMatch[4], 10)
        const m = parseInt(timeMatch[5], 10)
        startMin = Math.max(7 * 60, Math.min(21 * 60, h * 60 + m))
      }
      working = working.replace(timeMatch[0], " ")
    }
  }

  // 3. Day: today, tomorrow, or weekday names
  const relDayMatch = working.match(/\b(today|tomorrow|tmrw)\b/i)
  if (relDayMatch) {
    const word = relDayMatch[1].toLowerCase()
    targetDate = word === "today" ? NLP_TODAY : addDays(NLP_TODAY, 1)
    working = working.replace(relDayMatch[0], " ")
  } else {
    const dayRegex =
      /\b(mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday)\b/i
    const dayMatch = working.match(dayRegex)
    if (dayMatch) {
      const idx = DAY_INDEX_MAP[dayMatch[1].toLowerCase()]
      if (idx !== undefined) {
        targetDate = addDays(weekStart, idx)
      }
      working = working.replace(dayMatch[0], " ")
    }
  }

  // Clean trailing connector words ("at", "on", "for") from extracted title
  const title = working
    .replace(/\b(at|on|for)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim()

  const endMin = Math.min(22 * 60, startMin + durationMin)

  return {
    title: title || "New event",
    date: targetDate,
    dateKey: format(targetDate, "yyyy-MM-dd"),
    startMin,
    endMin,
    durationMin: endMin - startMin,
    color: draftColor,
  }
}
