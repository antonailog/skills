export type ReuiColorKey =
  | "blue"
  | "purple"
  | "amber"
  | "emerald"
  | "rose"
  | "cyan"
  | "orange"
  | "teal"
  | "pink"
  | "indigo"
  | "sky"

export interface ReuiCalendarCategory {
  id: string
  name: string
  color: ReuiColorKey
  visible: boolean
}

export interface ReuiEvent {
  id: string
  title: string
  calendarId: string
  /** YYYY-MM-DD */
  date: string
  /** minutes from midnight, e.g. 9*60 + 30 = 570 */
  startMin: number
  endMin: number
  allDay?: boolean
  repeats?: string
  location?: string
  guests?: string[]
  description?: string
}

export const REUI_COLOR_PALETTE: Record<
  ReuiColorKey,
  {
    swatch: string
    dot: string
    block: string
    allDay: string
  }
> = {
  blue: {
    swatch: "#2563eb",
    dot: "bg-[#2563eb]",
    block:
      "bg-[#dbeafe] border-[#bfdbfe] text-[#1e3a8a] hover:bg-[#cfe3fe] dark:bg-blue-950/75 dark:border-blue-800/70 dark:text-blue-100",
    allDay: "bg-[#dbeafe] border-[#bfdbfe] text-[#1e3a8a] dark:bg-blue-950/80 dark:border-blue-800 dark:text-blue-200",
  },
  purple: {
    swatch: "#8b5cf6",
    dot: "bg-[#8b5cf6]",
    block:
      "bg-[#ede5ff] border-[#ddd0ff] text-[#4c1d95] hover:bg-[#e5d9ff] dark:bg-violet-950/75 dark:border-violet-800/70 dark:text-violet-100",
    allDay: "bg-[#ede5ff] border-[#ddd0ff] text-[#4c1d95] dark:bg-violet-950/80 dark:border-violet-800 dark:text-violet-200",
  },
  amber: {
    swatch: "#f59e0b",
    dot: "bg-[#f59e0b]",
    block:
      "bg-[#ffedd5] border-[#fed7aa] text-[#7c2d12] hover:bg-[#fee2c1] dark:bg-amber-950/75 dark:border-amber-800/70 dark:text-amber-100",
    allDay: "bg-[#ffedd5] border-[#fed7aa] text-[#7c2d12] dark:bg-amber-950/80 dark:border-amber-800 dark:text-amber-200",
  },
  emerald: {
    swatch: "#10b981",
    dot: "bg-[#10b981]",
    block:
      "bg-[#d1fae5] border-[#a7f3d0] text-[#064e3b] hover:bg-[#c1f6db] dark:bg-emerald-950/75 dark:border-emerald-800/70 dark:text-emerald-100",
    allDay: "bg-[#d1fae5] border-[#a7f3d0] text-[#064e3b] dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200",
  },
  rose: {
    swatch: "#f43f5e",
    dot: "bg-[#f43f5e]",
    block:
      "bg-[#ffe4e6] border-[#fecdd3] text-[#881337] hover:bg-[#ffd5da] dark:bg-rose-950/75 dark:border-rose-800/70 dark:text-rose-100",
    allDay: "bg-[#ffe4e6] border-[#fecdd3] text-[#881337] dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200",
  },
  cyan: {
    swatch: "#06b6d4",
    dot: "bg-[#06b6d4]",
    block: "bg-[#cffafe] border-[#a5f3fc] text-[#164e63] dark:bg-cyan-950/75 dark:border-cyan-800 dark:text-cyan-100",
    allDay: "bg-[#cffafe] border-[#a5f3fc] text-[#164e63] dark:bg-cyan-950/80 dark:border-cyan-800 dark:text-cyan-200",
  },
  orange: {
    swatch: "#f97316",
    dot: "bg-[#f97316]",
    block: "bg-[#ffedd5] border-[#fdba74] text-[#7c2d12] dark:bg-orange-950/75 dark:border-orange-800 dark:text-orange-100",
    allDay: "bg-[#ffedd5] border-[#fdba74] text-[#7c2d12] dark:bg-orange-950/80 dark:border-orange-800 dark:text-orange-200",
  },
  teal: {
    swatch: "#14b8a6",
    dot: "bg-[#14b8a6]",
    block: "bg-[#ccfbf1] border-[#99f6e4] text-[#134e4a] dark:bg-teal-950/75 dark:border-teal-800 dark:text-teal-100",
    allDay: "bg-[#ccfbf1] border-[#99f6e4] text-[#134e4a] dark:bg-teal-950/80 dark:border-teal-800 dark:text-teal-200",
  },
  pink: {
    swatch: "#ec4899",
    dot: "bg-[#ec4899]",
    block: "bg-[#fce7f3] border-[#fbcfe8] text-[#831843] dark:bg-pink-950/75 dark:border-pink-800 dark:text-pink-100",
    allDay: "bg-[#fce7f3] border-[#fbcfe8] text-[#831843] dark:bg-pink-950/80 dark:border-pink-800 dark:text-pink-200",
  },
  indigo: {
    swatch: "#6366f1",
    dot: "bg-[#6366f1]",
    block: "bg-[#e0e7ff] border-[#c7d2fe] text-[#312e81] dark:bg-indigo-950/75 dark:border-indigo-800 dark:text-indigo-100",
    allDay: "bg-[#e0e7ff] border-[#c7d2fe] text-[#312e81] dark:bg-indigo-950/80 dark:border-indigo-800 dark:text-indigo-200",
  },
  sky: {
    swatch: "#0ea5e9",
    dot: "bg-[#0ea5e9]",
    block: "bg-[#e0f2fe] border-[#bae6fd] text-[#0c4a6e] dark:bg-sky-950/75 dark:border-sky-800 dark:text-sky-100",
    allDay: "bg-[#e0f2fe] border-[#bae6fd] text-[#0c4a6e] dark:bg-sky-950/80 dark:border-sky-800 dark:text-sky-200",
  },
}

export const INITIAL_REUI_CALENDARS: ReuiCalendarCategory[] = [
  { id: "work", name: "Work", color: "blue", visible: true },
  { id: "meetings", name: "Meetings", color: "purple", visible: true },
  { id: "focus", name: "Focus", color: "amber", visible: true },
  { id: "personal", name: "Personal", color: "emerald", visible: true },
  { id: "travel", name: "Travel", color: "rose", visible: true },
]

export const INITIAL_REUI_EVENTS: ReuiEvent[] = [
  // Week of Jul 6 - 12, 2026 (matches reference screenshot)
  {
    id: "r-1",
    title: "Weekly planning",
    calendarId: "meetings",
    date: "2026-07-06",
    startMin: 9 * 60 + 30,
    endMin: 10 * 60,
    repeats: "Repeats weekly on Monday",
    location: "Zoom",
    guests: ["Alex Chen", "Maya Lin"],
    description: "Align sprint goals and weekly milestones.",
  },
  {
    id: "r-2",
    title: "Design review",
    calendarId: "work",
    date: "2026-07-06",
    startMin: 14 * 60,
    endMin: 15 * 60,
    location: "Zoom",
    guests: ["Alex Chen", "Nora Park"],
    description: "Walk through the onboarding flow mockups.",
  },
  {
    id: "r-3",
    title: "1:1 with Leo",
    calendarId: "meetings",
    date: "2026-07-07",
    startMin: 11 * 60,
    endMin: 11 * 60 + 30,
    location: "Huddle Room B",
    guests: ["Leo Vance"],
    description: "Weekly check-in and project feedback.",
  },
  {
    id: "r-4",
    title: "Focus block",
    calendarId: "focus",
    date: "2026-07-07",
    startMin: 14 * 60,
    endMin: 16 * 60,
    description: "Deep work: prototype calendar grid interactions.",
  },
  {
    id: "r-5",
    title: "Lunch with Nora",
    calendarId: "personal",
    date: "2026-07-08",
    startMin: 12 * 60 + 30,
    endMin: 13 * 60 + 30,
    location: "Tartine Bakery",
    guests: ["Nora Park"],
    description: "Catch up over sandwiches and coffee.",
  },
  {
    id: "r-6",
    title: "Interview: System design",
    calendarId: "meetings",
    date: "2026-07-09",
    startMin: 10 * 60,
    endMin: 10 * 60 + 45,
    location: "Google Meet",
    guests: ["Samir Patel", "Hiring Panel"],
    description: "Senior frontend systems architecture loop.",
  },
  {
    id: "r-7",
    title: "Roadmap review",
    calendarId: "meetings",
    date: "2026-07-09",
    startMin: 13 * 60,
    endMin: 14 * 60 + 30,
    location: "Boardroom 3A",
    guests: ["Maya Lin", "Leo Vance", "Elena Cruz"],
    description: "Review Q3 priorities and capacity estimates.",
  },
  {
    id: "r-8",
    title: "Client call: Northstar",
    calendarId: "meetings",
    date: "2026-07-09",
    startMin: 13 * 60 + 30,
    endMin: 14 * 60,
    location: "Zoom",
    guests: ["Northstar Team"],
    description: "Demo new calendar workspace capabilities.",
  },
  {
    id: "r-9",
    title: "Offsite",
    calendarId: "travel",
    date: "2026-07-10",
    startMin: 0,
    endMin: 24 * 60,
    allDay: true,
    location: "Half Moon Bay",
    guests: ["Product Team"],
    description: "Summer team retreat and strategy workshop.",
  },
  // Additional July events so mini-month dots & navigation match reference screenshot
  {
    id: "r-10",
    title: "Q3 Kickoff",
    calendarId: "work",
    date: "2026-07-01",
    startMin: 10 * 60,
    endMin: 11 * 60,
    location: "Main Hall",
  },
  {
    id: "r-11",
    title: "Architecture sync",
    calendarId: "meetings",
    date: "2026-07-02",
    startMin: 14 * 60,
    endMin: 15 * 60,
  },
  {
    id: "r-12",
    title: "Sprint demo",
    calendarId: "work",
    date: "2026-07-03",
    startMin: 15 * 60,
    endMin: 16 * 60,
  },
  {
    id: "r-13",
    title: "Weekly planning",
    calendarId: "meetings",
    date: "2026-07-13",
    startMin: 9 * 60 + 30,
    endMin: 10 * 60,
    repeats: "Repeats weekly on Monday",
    location: "Zoom",
  },
  {
    id: "r-14",
    title: "Deep work: tokens",
    calendarId: "focus",
    date: "2026-07-14",
    startMin: 13 * 60,
    endMin: 15 * 60,
  },
  {
    id: "r-15",
    title: "Weekly planning",
    calendarId: "meetings",
    date: "2026-07-20",
    startMin: 9 * 60 + 30,
    endMin: 10 * 60,
    repeats: "Repeats weekly on Monday",
  },
  {
    id: "r-16",
    title: "Flight to NYC",
    calendarId: "travel",
    date: "2026-07-21",
    startMin: 0,
    endMin: 24 * 60,
    allDay: true,
    location: "SFO → JFK",
  },
  {
    id: "r-17",
    title: "Partner dinner",
    calendarId: "personal",
    date: "2026-07-23",
    startMin: 18 * 60,
    endMin: 20 * 60,
    location: "SoHo",
  },
]

export function formatMinutes12h(mins: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, mins))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  const period = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, "0")} ${period}`
}

export function formatDurationCompact(startMin: number, endMin: number): string {
  const diff = Math.max(15, endMin - startMin)
  const h = Math.floor(diff / 60)
  const m = diff % 60
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  return `${m}m`
}
