import type { LucideIcon } from "lucide-react"
import { Video, CheckCircle2, AlertCircle, Plane } from "lucide-react"

export interface CalendarEvent {
  id: string
  title: string
  date: string
  start: string
  end: string
  type: string
  description?: string
  location?: string
  attendees?: string[]
  status?: string
}

export interface EventTypeMeta {
  label: string
  icon: LucideIcon
  chip: string
  bar: string
  dot: string
  glow: string
  text: string
  ring: string
}

export const defaultEventTypes: Record<string, EventTypeMeta> = {
  meeting: {
    label: "Meeting",
    icon: Video,
    chip: "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20",
    bar: "bg-blue-500",
    dot: "bg-blue-500",
    glow: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    ring: "hover:ring-blue-500/30",
  },
  task: {
    label: "Task",
    icon: CheckCircle2,
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    glow: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    ring: "hover:ring-emerald-500/30",
  },
  reminder: {
    label: "Reminder",
    icon: AlertCircle,
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20",
    bar: "bg-amber-500",
    dot: "bg-amber-500",
    glow: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    ring: "hover:ring-amber-500/30",
  },
  travel: {
    label: "Travel",
    icon: Plane,
    chip: "bg-violet-500/10 text-violet-600 dark:text-violet-400 ring-violet-500/20",
    bar: "bg-violet-500",
    dot: "bg-violet-500",
    glow: "bg-violet-500/10",
    text: "text-violet-600 dark:text-violet-400",
    ring: "hover:ring-violet-500/30",
  },
}
