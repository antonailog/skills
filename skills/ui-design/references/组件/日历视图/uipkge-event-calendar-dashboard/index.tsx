// Source: https://uipkge.dev/blocks/event-calendar-dashboard | License: MIT (uday-a/uipkge-registry)
// Ported into 560px mini app frame with static Tailwind v4 grid classes, OKLCH palette classes, ContextMenu primitive, loading toggle, and full CRUD overlays.
import * as React from "react"
import { Loader2, Plus, X } from "lucide-react"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { EventCalendar } from "./EventCalendar"
import { isoDate } from "./use-month-grid"
import { defaultEventTypes, type CalendarEvent } from "./types"

function buildInitialEvents(): CalendarEvent[] {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const today = now.getDate()
  const clamp = (d: number) => {
    const last = new Date(y, m + 1, 0).getDate()
    return isoDate(new Date(y, m, Math.max(1, Math.min(last, d))))
  }
  const offsetDay = (delta: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta)
    return isoDate(d)
  }

  return [
    {
      id: "ev-1",
      title: "AI Agent Architecture Sync",
      date: offsetDay(0),
      start: "10:00",
      end: "11:00",
      type: "meeting",
      location: "Zoom · Room A",
      status: "Confirmed",
      description: "Weekly multi-agent orchestration review and latency benchmarks.",
      attendees: ["Maya Lin", "Alex Rivera", "Sam Patel", "Elena Park", "Noah Kim"],
    },
    {
      id: "ev-2",
      title: "Publish SDK v2.4 Changelog",
      date: offsetDay(0),
      start: "14:00",
      end: "15:30",
      type: "task",
      location: "Linear #ENG-412",
      status: "In Progress",
      description: "Finalize migration notes and benchmark tables before release freeze.",
      attendees: ["Alex Rivera", "Chloe Wu"],
    },
    {
      id: "ev-3",
      title: "CFP Submission Deadline",
      date: offsetDay(1),
      start: "18:00",
      end: "18:30",
      type: "reminder",
      status: "High Priority",
      description: "Submit workshop proposal for AI Engineer Summit.",
    },
    {
      id: "ev-4",
      title: "Design Critique: Calendar UI",
      date: offsetDay(2),
      start: "11:00",
      end: "12:00",
      type: "meeting",
      location: "Studio B",
      attendees: ["Maya Lin", "Elena Park"],
    },
    {
      id: "ev-5",
      title: "Flight to San Francisco (AI Summit)",
      date: offsetDay(3),
      start: "08:15",
      end: "11:40",
      type: "travel",
      location: "SFO Terminal 2",
      status: "Booked",
      description: "Confirmation #UA-88412 · Boarding Group 2",
    },
    {
      id: "ev-6",
      title: "Founder Fireside Meetup",
      date: offsetDay(3),
      start: "18:30",
      end: "20:30",
      type: "meeting",
      location: "Dogpatch Loft, SF",
      attendees: ["Sam Patel", "Maya Lin", "Jordan Lee"],
    },
    {
      id: "ev-7",
      title: "Model Eval Regression Suite",
      date: offsetDay(4),
      start: "09:30",
      end: "11:00",
      type: "task",
      location: "CI Pipeline",
    },
    {
      id: "ev-8",
      title: "Quarterly Billing Renewal",
      date: offsetDay(-2),
      start: "09:00",
      end: "09:30",
      type: "reminder",
      description: "Verify GPU cluster reserved capacity invoice.",
    },
    {
      id: "ev-9",
      title: "Community Hackathon Kickoff",
      date: clamp(today > 20 ? 6 : 12),
      start: "13:00",
      end: "17:00",
      type: "meeting",
      location: "Main Auditorium",
      attendees: ["Chloe Wu", "Noah Kim", "Sam Patel"],
    },
    {
      id: "ev-10",
      title: "Ship Prompt Playground Beta",
      date: clamp(today > 20 ? 10 : 16),
      start: "15:00",
      end: "16:30",
      type: "task",
      location: "Vercel Prod",
    },
    {
      id: "ev-11",
      title: "Return Flight to Seattle",
      date: offsetDay(5),
      start: "16:20",
      end: "18:45",
      type: "travel",
      location: "SEA Gate C14",
    },
    {
      id: "ev-12",
      title: "Security Audit Sign-off",
      date: offsetDay(1),
      start: "13:30",
      end: "14:30",
      type: "meeting",
      location: "Google Meet",
      attendees: ["Alex Rivera", "Jordan Lee"],
    },
  ]
}

export default function UipkgeEventCalendarDashboardDemo() {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => buildInitialEvents())
  const [loading, setLoading] = React.useState(false)
  const [editorState, setEditorState] = React.useState<{
    mode: "create" | "edit"
    event: CalendarEvent
  } | null>(null)

  const openCreate = (dateKey: string) => {
    setEditorState({
      mode: "create",
      event: {
        id: `ev-${Date.now()}`,
        title: "",
        date: dateKey,
        start: "10:00",
        end: "11:00",
        type: "meeting",
        location: "",
        description: "",
      },
    })
  }

  const openEdit = (ev: CalendarEvent) => {
    setEditorState({ mode: "edit", event: { ...ev } })
  }

  const handleDuplicate = (ev: CalendarEvent) => {
    setEvents((prev) => [
      ...prev,
      { ...ev, id: `ev-${Date.now()}`, title: `${ev.title} (Copy)` },
    ])
  }

  const handleDelete = (ev: CalendarEvent) => {
    setEvents((prev) => prev.filter((item) => item.id !== ev.id))
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editorState) return
    const nextEvent: CalendarEvent = {
      ...editorState.event,
      title: editorState.event.title.trim() || "Untitled event",
    }
    if (editorState.mode === "create") {
      setEvents((prev) => [...prev, nextEvent])
    } else {
      setEvents((prev) => prev.map((item) => (item.id === nextEvent.id ? nextEvent : item)))
    }
    setEditorState(null)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto p-4">
        <EventCalendar
          events={events}
          onEventsChange={setEvents}
          loading={loading}
          title="Event Calendar Dashboard"
          description="Drag or shift-click dates to summarize a range. Click a KPI tile to filter."
          onEventCreate={openCreate}
          onEventEdit={openEdit}
          onEventDuplicate={handleDuplicate}
          onEventDelete={handleDelete}
          headerActions={
            <div className="flex items-center gap-2">
              <Button
                variant={loading ? "secondary" : "outline"}
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={() => setLoading((v) => !v)}
              >
                <Loader2 className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
                {loading ? "Loading..." : "Skeleton"}
              </Button>
              <Button
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={() => openCreate(isoDate(new Date()))}
              >
                <Plus className="size-3.5" />
                New event
              </Button>
            </div>
          }
        />
      </div>

      {/* In-frame Create / Edit Event Overlay */}
      {editorState && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setEditorState(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border bg-background p-5 shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editorState.mode === "create" ? "Create event" : "Edit event"}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEditorState(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Title</Label>
                <Input
                  value={editorState.event.title}
                  onChange={(e) =>
                    setEditorState((s) =>
                      s ? { ...s, event: { ...s.event, title: e.target.value } } : s
                    )
                  }
                  placeholder="AI Summit Keynote"
                  className="h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Date</Label>
                  <Input
                    type="date"
                    value={editorState.event.date}
                    onChange={(e) =>
                      setEditorState((s) =>
                        s ? { ...s, event: { ...s.event, date: e.target.value } } : s
                      )
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Start</Label>
                  <Input
                    type="time"
                    value={editorState.event.start}
                    onChange={(e) =>
                      setEditorState((s) =>
                        s ? { ...s, event: { ...s.event, start: e.target.value } } : s
                      )
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">End</Label>
                  <Input
                    type="time"
                    value={editorState.event.end}
                    onChange={(e) =>
                      setEditorState((s) =>
                        s ? { ...s, event: { ...s.event, end: e.target.value } } : s
                      )
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(defaultEventTypes).map(([key, meta]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setEditorState((s) =>
                          s ? { ...s, event: { ...s.event, type: key } } : s
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                        editorState.event.type === key
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className={`size-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Location</Label>
                <Input
                  value={editorState.event.location ?? ""}
                  onChange={(e) =>
                    setEditorState((s) =>
                      s ? { ...s, event: { ...s.event, location: e.target.value } } : s
                    )
                  }
                  placeholder="Room or link"
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditorState(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editorState.mode === "create" ? "Create" : "Save changes"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
