// Source: https://ui.minidev.pro/docs/event-calendar | License: MIT (amankaushik481/minidev-ui)
// Ported into 560px mini app frame with scoped MiniDev CSS tokens, SegmentedControl, and in-frame quick create / event inspect overlays.
import * as React from "react"
import { Clock, MapPin, Trash2, X } from "lucide-react"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import {
  CALENDARS,
  EventCalendar,
  sampleEvents,
  type CalendarEvent,
} from "./event-calendar"
import "./styles.css"

const timeFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export default function MinidevTimeGridDemo() {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => sampleEvents())
  const [selectedEvent, setSelectedEvent] = React.useState<CalendarEvent | null>(null)
  const [draftRange, setDraftRange] = React.useState<{ start: Date; end: Date } | null>(null)
  const [newTitle, setNewTitle] = React.useState("")
  const [newCalendar, setNewCalendar] = React.useState("northwind")
  const [newLocation, setNewLocation] = React.useState("")

  const handleCreateSlot = (range: { start: Date; end: Date }) => {
    setSelectedEvent(null)
    setDraftRange(range)
    setNewTitle("")
    setNewLocation("")
  }

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftRange) return
    const created: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: newTitle.trim() || "New meeting",
      start: draftRange.start,
      end: draftRange.end,
      calendar: newCalendar,
      location: newLocation.trim() || undefined,
    }
    setEvents((prev) => [...prev, created])
    setDraftRange(null)
    setNewTitle("")
    setNewLocation("")
  }

  const handleDelete = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    setSelectedEvent(null)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <EventCalendar
        events={events}
        calendars={CALENDARS}
        defaultView="week"
        scrollToHour={8}
        draft={draftRange}
        onCreate={handleCreateSlot}
        onEventClick={(ev) => {
          setDraftRange(null)
          setSelectedEvent(ev)
        }}
      />

      {/* In-frame quick-create popover */}
      {draftRange && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 p-4"
          onClick={() => setDraftRange(null)}
        >
          <form
            onSubmit={handleSaveDraft}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border bg-background p-4 shadow-lg"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">New event</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDraftRange(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3.5" />
              {timeFmt.format(draftRange.start)} –{" "}
              {new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(
                draftRange.end
              )}
            </p>
            <div className="space-y-2.5">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Event title"
                className="h-8 text-xs"
              />
              <Input
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="Location (optional)"
                className="h-8 text-xs"
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {CALENDARS.map((cal) => (
                  <button
                    key={cal.id}
                    type="button"
                    onClick={() => setNewCalendar(cal.id)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      newCalendar === cal.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cal.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setDraftRange(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Add event
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* In-frame event detail popover */}
      {selectedEvent && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border bg-background p-4 shadow-lg"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">{selectedEvent.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {CALENDARS.find((c) => c.id === selectedEvent.calendar)?.label ?? "Calendar"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedEvent(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-1.5 py-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="size-3.5 shrink-0" />
                <span>
                  {selectedEvent.allDay
                    ? "All day"
                    : `${timeFmt.format(selectedEvent.start)} – ${new Intl.DateTimeFormat("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(selectedEvent.end)}`}
                </span>
              </div>
              {selectedEvent.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="gap-1.5"
                onClick={() => handleDelete(selectedEvent.id)}
              >
                <Trash2 className="size-3.5" />
                Delete
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
