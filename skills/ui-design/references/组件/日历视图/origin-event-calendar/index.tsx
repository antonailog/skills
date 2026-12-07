// Source: https://originui.com/experiments/event-calendar (https://github.com/origin-space/event-calendar) | License: MIT
// Ported into 560px mini app frame; scoped M/W/D/A shortcuts to focused container (no global keydown), in-frame CRUD dialog & toast feedback, non-modal Popover.
import { useMemo, useState } from "react"
import { RiCalendarCheckLine } from "@remixicon/react"
import {
  addDays,
  addHours,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isSameMonth,
  setHours,
  setMinutes,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
import { Button } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import {
  AgendaDaysToShow,
  EventGap,
  EventHeight,
  WeekCellsHeight,
  type CalendarEvent,
  type CalendarView,
} from "./types"
import { CalendarDndProvider } from "./calendar-dnd"
import { AgendaView, DayView, MonthView, WeekView } from "./views"
import { EventDialog } from "./event-dialog"

function buildSampleEvents(): CalendarEvent[] {
  const now = new Date()
  const day = (offset: number, h: number, m = 0) =>
    setMinutes(setHours(addDays(now, offset), h), m)

  return [
    {
      id: "1",
      title: "Annual Planning",
      description: "Strategic planning for next year",
      start: subDays(now, 10),
      end: subDays(now, 8),
      allDay: true,
      color: "sky",
      location: "Main Conference Hall",
    },
    {
      id: "2",
      title: "Project Deadline",
      description: "Submission of final deliverables",
      start: setHours(addDays(now, 1), 13),
      end: setHours(addDays(now, 1), 15),
      color: "amber",
      location: "Office",
    },
    {
      id: "3",
      title: "Quarterly Budget Review",
      description: "Review Q4 numbers with finance",
      start: addDays(now, -2),
      end: addDays(now, 0),
      allDay: true,
      color: "orange",
      location: "Boardroom",
    },
    {
      id: "4",
      title: "Team Meeting",
      description: "Weekly team sync",
      start: day(0, 10, 0),
      end: day(0, 11, 0),
      color: "sky",
      location: "Conference Room A",
    },
    {
      id: "5",
      title: "Lunch with Client",
      description: "Discuss new partnership opportunities",
      start: day(0, 12, 0),
      end: day(0, 13, 15),
      color: "emerald",
      location: "Downtown Cafe",
    },
    {
      id: "6",
      title: "Product Launch",
      description: "New product release & keynote",
      start: addDays(now, 3),
      end: addDays(now, 5),
      allDay: true,
      color: "violet",
      location: "Main Auditorium",
    },
    {
      id: "7",
      title: "Sales Conference",
      description: "Discuss about new clients",
      start: day(1, 9, 30),
      end: day(1, 11, 0),
      color: "rose",
      location: "Big Conference Hall",
    },
    {
      id: "8",
      title: "Design Workshop",
      description: "Interactive session on new design tokens",
      start: day(0, 14, 30),
      end: day(0, 16, 0),
      color: "violet",
      location: "Design Studio",
    },
    {
      id: "9",
      title: "1:1 Check-in",
      description: "Career growth and sprint goals",
      start: day(0, 15, 0),
      end: day(0, 15, 45),
      color: "amber",
      location: "Zoom",
    },
    {
      id: "10",
      title: "Board Dinner",
      description: "Evening networking dinner",
      start: day(2, 18, 0),
      end: day(2, 20, 0),
      color: "emerald",
      location: "Harbor Bistro",
    },
    {
      id: "11",
      title: "Architecture Review",
      description: "API gateway migration plan",
      start: day(0, 16, 30),
      end: day(0, 17, 30),
      color: "rose",
      location: "Room 3B",
    },
  ]
}

export default function OriginEventCalendarDemo() {
  const [events, setEvents] = useState<CalendarEvent[]>(() => buildSampleEvents())
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<CalendarView>("month")
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const showNotice = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev))
    }, 2600)
  }

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      isEventDialogOpen ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      (e.target instanceof HTMLElement && e.target.isContentEditable)
    ) {
      return
    }
    switch (e.key.toLowerCase()) {
      case "m":
        setView("month")
        break
      case "w":
        setView("week")
        break
      case "d":
        setView("day")
        break
      case "a":
        setView("agenda")
        break
    }
  }

  const handlePrevious = () => {
    if (view === "month") setCurrentDate(subMonths(currentDate, 1))
    else if (view === "week") setCurrentDate(subWeeks(currentDate, 1))
    else if (view === "day") setCurrentDate(addDays(currentDate, -1))
    else setCurrentDate(addDays(currentDate, -AgendaDaysToShow))
  }

  const handleNext = () => {
    if (view === "month") setCurrentDate(addMonths(currentDate, 1))
    else if (view === "week") setCurrentDate(addWeeks(currentDate, 1))
    else if (view === "day") setCurrentDate(addDays(currentDate, 1))
    else setCurrentDate(addDays(currentDate, AgendaDaysToShow))
  }

  const handleToday = () => setCurrentDate(new Date())

  const handleEventSelect = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setIsEventDialogOpen(true)
  }

  const handleEventCreate = (startTime: Date) => {
    const minutes = startTime.getMinutes()
    const remainder = minutes % 15
    if (remainder !== 0) {
      if (remainder < 7.5) startTime.setMinutes(minutes - remainder)
      else startTime.setMinutes(minutes + (15 - remainder))
      startTime.setSeconds(0, 0)
    }
    setSelectedEvent({
      id: "",
      title: "",
      start: startTime,
      end: addHours(startTime, 1),
      allDay: false,
    })
    setIsEventDialogOpen(true)
  }

  const handleEventSave = (event: CalendarEvent) => {
    if (event.id) {
      setEvents((prev) => prev.map((e) => (e.id === event.id ? event : e)))
      showNotice(`Event "${event.title}" updated · ${format(new Date(event.start), "MMM d")}`)
    } else {
      const created = { ...event, id: Math.random().toString(36).substring(2, 11) }
      setEvents((prev) => [...prev, created])
      showNotice(`Event "${event.title}" added · ${format(new Date(event.start), "MMM d")}`)
    }
    setIsEventDialogOpen(false)
    setSelectedEvent(null)
  }

  const handleEventDelete = (eventId: string) => {
    const deleted = events.find((e) => e.id === eventId)
    setEvents((prev) => prev.filter((e) => e.id !== eventId))
    setIsEventDialogOpen(false)
    setSelectedEvent(null)
    if (deleted) {
      showNotice(`Event "${deleted.title}" deleted`)
    }
  }

  const handleEventUpdate = (updatedEvent: CalendarEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)))
    showNotice(`Event "${updatedEvent.title}" moved to ${format(new Date(updatedEvent.start), "MMM d, h:mm a")}`)
  }

  const viewTitle = useMemo(() => {
    if (view === "month") return format(currentDate, "MMMM yyyy")
    if (view === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 0 })
      const end = endOfWeek(currentDate, { weekStartsOn: 0 })
      return isSameMonth(start, end)
        ? format(start, "MMMM yyyy")
        : `${format(start, "MMM")} - ${format(end, "MMM yyyy")}`
    }
    if (view === "day") return format(currentDate, "EEE MMMM d, yyyy")
    const end = addDays(currentDate, AgendaDaysToShow - 1)
    return isSameMonth(currentDate, end)
      ? format(currentDate, "MMMM yyyy")
      : `${format(currentDate, "MMM")} - ${format(end, "MMM yyyy")}`
  }, [currentDate, view])

  return (
    <div
      tabIndex={0}
      onKeyDown={handleContainerKeyDown}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background outline-none"
      style={
        {
          "--event-height": `${EventHeight}px`,
          "--event-gap": `${EventGap}px`,
          "--week-cells-height": `${WeekCellsHeight}px`,
        } as React.CSSProperties
      }
    >
      <CalendarDndProvider onEventUpdate={handleEventUpdate}>
        {/* Header toolbar */}
        <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-1 sm:gap-3">
            <Button
              variant="outline"
              size="sm"
              className="max-[479px]:aspect-square max-[479px]:p-0!"
              onClick={handleToday}
            >
              <RiCalendarCheckLine className="min-[480px]:hidden" size={16} aria-hidden="true" />
              <span className="max-[479px]:sr-only">Today</span>
            </Button>
            <div className="flex items-center sm:gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handlePrevious}
                aria-label="Previous"
              >
                <ChevronLeftIcon size={16} aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={handleNext} aria-label="Next">
                <ChevronRightIcon size={16} aria-hidden="true" />
              </Button>
            </div>
            <h2 className="text-sm font-semibold sm:text-base md:text-lg">{viewTitle}</h2>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <span>{view.charAt(0).toUpperCase() + view.slice(1)}</span>
                  <ChevronDownIcon className="-me-1 opacity-60" size={15} aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-32">
                <DropdownMenuItem onClick={() => setView("month")}>
                  Month <DropdownMenuShortcut>M</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setView("week")}>
                  Week <DropdownMenuShortcut>W</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setView("day")}>
                  Day <DropdownMenuShortcut>D</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setView("agenda")}>
                  Agenda <DropdownMenuShortcut>A</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              size="sm"
              onClick={() => {
                setSelectedEvent(null)
                setIsEventDialogOpen(true)
              }}
            >
              <PlusIcon className="opacity-70 sm:-ms-1" size={15} aria-hidden="true" />
              <span className="max-sm:sr-only">New event</span>
            </Button>
          </div>
        </div>

        {/* Active View */}
        <div className="flex min-h-0 flex-1 flex-col">
          {view === "month" && (
            <MonthView
              currentDate={currentDate}
              events={events}
              onEventSelect={handleEventSelect}
              onEventCreate={handleEventCreate}
            />
          )}
          {view === "week" && (
            <WeekView
              currentDate={currentDate}
              events={events}
              onEventSelect={handleEventSelect}
              onEventCreate={handleEventCreate}
            />
          )}
          {view === "day" && (
            <DayView
              currentDate={currentDate}
              events={events}
              onEventSelect={handleEventSelect}
              onEventCreate={handleEventCreate}
            />
          )}
          {view === "agenda" && (
            <AgendaView
              currentDate={currentDate}
              events={events}
              onEventSelect={handleEventSelect}
            />
          )}
        </div>

        <EventDialog
          event={selectedEvent}
          isOpen={isEventDialogOpen}
          onClose={() => {
            setIsEventDialogOpen(false)
            setSelectedEvent(null)
          }}
          onSave={handleEventSave}
          onDelete={handleEventDelete}
        />

        {notice && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-40 rounded-lg border bg-popover px-3 py-1.5 text-xs font-medium text-popover-foreground shadow-md">
            {notice}
          </div>
        )}
      </CalendarDndProvider>
    </div>
  )
}
