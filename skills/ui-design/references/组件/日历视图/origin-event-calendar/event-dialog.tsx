import { useEffect, useMemo, useState } from "react"
import { RiDeleteBinLine } from "@remixicon/react"
import { format, isBefore } from "date-fns"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { Textarea } from "@/ui/textarea"
import {
  DefaultEndHour,
  DefaultStartHour,
  EndHour,
  StartHour,
  type CalendarEvent,
  type EventColor,
} from "./types"

interface EventDialogProps {
  event: CalendarEvent | null
  isOpen: boolean
  onClose: () => void
  onSave: (event: CalendarEvent) => void
  onDelete: (eventId: string) => void
}

function toDateInputValue(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function fromDateInputValue(s: string): Date {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function EventDialog({
  event,
  isOpen,
  onClose,
  onSave,
  onDelete,
}: EventDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startDate, setStartDate] = useState<Date>(new Date())
  const [endDate, setEndDate] = useState<Date>(new Date())
  const [startTime, setStartTime] = useState(`${String(DefaultStartHour).padStart(2, "0")}:00`)
  const [endTime, setEndTime] = useState(`${String(DefaultEndHour).padStart(2, "0")}:00`)
  const [allDay, setAllDay] = useState(false)
  const [location, setLocation] = useState("")
  const [color, setColor] = useState<EventColor>("sky")
  const [error, setError] = useState<string | null>(null)

  const formatTimeForInput = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, "0")
    const minutes = Math.floor(date.getMinutes() / 15) * 15
    return `${hours}:${minutes.toString().padStart(2, "0")}`
  }

  useEffect(() => {
    if (event) {
      setTitle(event.title || "")
      setDescription(event.description || "")
      const start = new Date(event.start)
      const end = new Date(event.end)
      setStartDate(start)
      setEndDate(end)
      setStartTime(formatTimeForInput(start))
      setEndTime(formatTimeForInput(end))
      setAllDay(event.allDay || false)
      setLocation(event.location || "")
      setColor((event.color as EventColor) || "sky")
      setError(null)
    } else {
      setTitle("")
      setDescription("")
      setStartDate(new Date())
      setEndDate(new Date())
      setStartTime(`${String(DefaultStartHour).padStart(2, "0")}:00`)
      setEndTime(`${String(DefaultEndHour).padStart(2, "0")}:00`)
      setAllDay(false)
      setLocation("")
      setColor("sky")
      setError(null)
    }
  }, [event, isOpen])

  const timeOptions = useMemo(() => {
    const options: { value: string; label: string }[] = []
    for (let hour = StartHour; hour < EndHour; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const formattedHour = hour.toString().padStart(2, "0")
        const formattedMinute = minute.toString().padStart(2, "0")
        const value = `${formattedHour}:${formattedMinute}`
        const date = new Date(2000, 0, 1, hour, minute)
        options.push({ value, label: format(date, "h:mm a") })
      }
    }
    return options
  }, [])

  const colorOptions: Array<{
    value: EventColor
    label: string
    bgClass: string
    ringClass: string
  }> = [
    { value: "sky", label: "Sky", bgClass: "bg-sky-400", ringClass: "ring-sky-500" },
    { value: "amber", label: "Amber", bgClass: "bg-amber-400", ringClass: "ring-amber-500" },
    { value: "violet", label: "Violet", bgClass: "bg-violet-400", ringClass: "ring-violet-500" },
    { value: "rose", label: "Rose", bgClass: "bg-rose-400", ringClass: "ring-rose-500" },
    { value: "emerald", label: "Emerald", bgClass: "bg-emerald-400", ringClass: "ring-emerald-500" },
    { value: "orange", label: "Orange", bgClass: "bg-orange-400", ringClass: "ring-orange-500" },
  ]

  if (!isOpen) return null

  const handleSave = () => {
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (!allDay) {
      const [startHours = 0, startMinutes = 0] = startTime.split(":").map(Number)
      const [endHours = 0, endMinutes = 0] = endTime.split(":").map(Number)
      start.setHours(startHours, startMinutes, 0)
      end.setHours(endHours, endMinutes, 0)
    } else {
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
    }

    if (isBefore(end, start)) {
      setError("End date cannot be before start date")
      return
    }

    onSave({
      id: event?.id || "",
      title: title.trim() ? title : "(no title)",
      description,
      start,
      end,
      allDay,
      location,
      color,
    })
  }

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[520px] w-full max-w-[420px] flex-col overflow-hidden rounded-xl border bg-background shadow-xl"
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-sm font-semibold">
            {event?.id ? "Edit Event" : "Create Event"}
          </h3>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto px-4 py-3">
          {error && (
            <div className="rounded-md bg-destructive/15 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="oec-title" className="text-xs">Title</Label>
            <Input
              id="oec-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="oec-desc" className="text-xs">Description</Label>
            <Textarea
              id="oec-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="text-xs"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1 space-y-1">
              <Label htmlFor="oec-start-date" className="text-xs">Start Date</Label>
              <Input
                id="oec-start-date"
                type="date"
                value={toDateInputValue(startDate)}
                onChange={(e) => {
                  if (!e.target.value) return
                  const next = fromDateInputValue(e.target.value)
                  setStartDate(next)
                  if (isBefore(endDate, next)) setEndDate(next)
                  setError(null)
                }}
                className="h-8 text-xs"
              />
            </div>
            {!allDay && (
              <div className="w-28 space-y-1">
                <Label className="text-xs">Start Time</Label>
                <Select value={startTime} onValueChange={setStartTime}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <div className="flex-1 space-y-1">
              <Label htmlFor="oec-end-date" className="text-xs">End Date</Label>
              <Input
                id="oec-end-date"
                type="date"
                value={toDateInputValue(endDate)}
                onChange={(e) => {
                  if (!e.target.value) return
                  setEndDate(fromDateInputValue(e.target.value))
                  setError(null)
                }}
                className="h-8 text-xs"
              />
            </div>
            {!allDay && (
              <div className="w-28 space-y-1">
                <Label className="text-xs">End Time</Label>
                <Select value={endTime} onValueChange={setEndTime}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="oec-all-day"
              checked={allDay}
              onCheckedChange={(checked) => setAllDay(checked === true)}
            />
            <Label htmlFor="oec-all-day" className="text-xs">All day</Label>
          </div>

          <div className="space-y-1">
            <Label htmlFor="oec-location" className="text-xs">Location</Label>
            <Input
              id="oec-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="h-8 text-xs"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-foreground">Etiquette</legend>
            <div className="flex gap-2">
              {colorOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-label={opt.label}
                  onClick={() => setColor(opt.value)}
                  className={cn(
                    "size-6 rounded-full transition-all",
                    opt.bgClass,
                    color === opt.value && `ring-2 ring-offset-2 ring-offset-background ${opt.ringClass}`
                  )}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex items-center justify-between border-t px-4 py-2.5">
          {event?.id ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => onDelete(event.id)}
              aria-label="Delete event"
            >
              <RiDeleteBinLine size={15} aria-hidden="true" />
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
