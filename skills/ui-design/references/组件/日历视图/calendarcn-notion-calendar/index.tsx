// Source: https://calendarcn.xyz (https://github.com/vmnog/calendarcn) | License: MIT (Copyright 2026 Victor Nogueira)
// Ported into 560px mini app frame with scoped Notion Calendar light/dark tokens, in-frame absolute sidebars, disabled global shortcuts to avoid page collisions, and local theme shim.
import * as React from "react"
import { CalendarApp } from "./src/components/calendar-app"
import type { CalendarInfo } from "./src/components/calendar-types"
import { createSampleEvents } from "./src/lib/sample-events"
import "./styles.css"

const SAMPLE_CALENDARS: CalendarInfo[] = [
  { id: "work", name: "Work", color: "blue", email: "alex@calendarcn.xyz" },
  { id: "design", name: "Design Team", color: "purple", email: "alex@calendarcn.xyz" },
  { id: "personal", name: "Personal", color: "green", email: "alex@personal.dev" },
  { id: "launches", name: "Launches", color: "orange", email: "alex@calendarcn.xyz" },
]

export default function CalendarcnNotionCalendarDemo() {
  const defaultEvents = React.useMemo(() => {
    const raw = createSampleEvents(new Date(), 0)
    const calMap: Record<string, string> = {
      blue: "work",
      purple: "design",
      green: "personal",
      orange: "launches",
      yellow: "personal",
      red: "launches",
    }
    return raw.map((ev) => ({
      ...ev,
      calendarId: ev.calendarId ?? calMap[ev.color ?? "blue"] ?? "work",
    }))
  }, [])

  return (
    <div className="calendarcn-notion-calendar-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
      <CalendarApp
        defaultEvents={defaultEvents}
        calendars={SAMPLE_CALENDARS}
        defaultView="week"
        scrollToHour={8}
        shortcuts={false}
        settingsDialog
      />
    </div>
  )
}
