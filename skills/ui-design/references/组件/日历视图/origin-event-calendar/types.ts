export type CalendarView = "month" | "week" | "day" | "agenda"

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: Date
  end: Date
  allDay?: boolean
  color?: EventColor
  location?: string
}

export type EventColor =
  | "sky"
  | "amber"
  | "violet"
  | "rose"
  | "emerald"
  | "orange"

export const EventHeight = 24
export const EventGap = 4
export const WeekCellsHeight = 64
export const AgendaDaysToShow = 30
export const StartHour = 0
export const EndHour = 24
export const DefaultStartHour = 9
export const DefaultEndHour = 10
