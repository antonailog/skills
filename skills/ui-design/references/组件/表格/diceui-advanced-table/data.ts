import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Circle,
  CircleHelp,
  CircleX,
  Timer,
} from "lucide-react"

export type TaskStatus = "todo" | "in-progress" | "done" | "canceled"
export type TaskPriority = "low" | "medium" | "high"
export type TaskLabel = "bug" | "feature" | "enhancement" | "documentation"

export interface DiceTask {
  id: string
  code: string
  title: string
  status: TaskStatus
  label: TaskLabel
  priority: TaskPriority
  estimatedHours: number
  archived: boolean
  createdAt: string // YYYY-MM-DD
}

export const STATUS_OPTIONS: {
  label: string
  value: TaskStatus
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { label: "Todo", value: "todo", icon: Circle },
  { label: "In Progress", value: "in-progress", icon: Timer },
  { label: "Done", value: "done", icon: CheckCircle2 },
  { label: "Canceled", value: "canceled", icon: CircleX },
]

export const PRIORITY_OPTIONS: {
  label: string
  value: TaskPriority
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { label: "Low", value: "low", icon: ArrowDown },
  { label: "Medium", value: "medium", icon: ArrowRight },
  { label: "High", value: "high", icon: ArrowUp },
]

export const LABEL_OPTIONS: { label: string; value: TaskLabel }[] = [
  { label: "Bug", value: "bug" },
  { label: "Feature", value: "feature" },
  { label: "Enhancement", value: "enhancement" },
  { label: "Documentation", value: "documentation" },
]

export const STATUS_ICON_FALLBACK = CircleHelp

export const INITIAL_DICE_TASKS: DiceTask[] = [
  { id: "1", code: "TASK-8782", title: "Implement column pinning shadow and sticky header layout", status: "in-progress", label: "feature", priority: "high", estimatedHours: 14, archived: false, createdAt: "2026-10-02" },
  { id: "2", code: "TASK-7878", title: "Write filter operator serialization guide for tablecn docs", status: "todo", label: "documentation", priority: "medium", estimatedHours: 6, archived: false, createdAt: "2026-10-04" },
  { id: "3", code: "TASK-7839", title: "Fix multi-sort drag handle focus ring clipping in Safari", status: "todo", label: "bug", priority: "high", estimatedHours: 8, archived: false, createdAt: "2026-10-05" },
  { id: "4", code: "TASK-5562", title: "Add keyboard Escape handler to clear visible row selection", status: "done", label: "enhancement", priority: "medium", estimatedHours: 4, archived: false, createdAt: "2026-10-07" },
  { id: "5", code: "TASK-8686", title: "Support AND / OR join operator switching in filter list", status: "done", label: "feature", priority: "high", estimatedHours: 16, archived: false, createdAt: "2026-10-09" },
  { id: "6", code: "TASK-1280", title: "Resolve range slider input validation flicker on blur", status: "in-progress", label: "bug", priority: "high", estimatedHours: 5, archived: false, createdAt: "2026-10-10" },
  { id: "7", code: "TASK-7262", title: "Migrate faceted filter popover to Base UI composition", status: "done", label: "enhancement", priority: "medium", estimatedHours: 12, archived: false, createdAt: "2026-10-12" },
  { id: "8", code: "TASK-1138", title: "Expose floating bulk action bar portal for selected rows", status: "in-progress", label: "feature", priority: "medium", estimatedHours: 9, archived: false, createdAt: "2026-10-14" },
  { id: "9", code: "TASK-7184", title: "Optimize skeleton shimmer layout widths per column type", status: "todo", label: "enhancement", priority: "low", estimatedHours: 3, archived: false, createdAt: "2026-10-15" },
  { id: "10", code: "TASK-5160", title: "Document client-side vs server-side pagination trade-offs", status: "done", label: "documentation", priority: "low", estimatedHours: 5, archived: false, createdAt: "2026-10-17" },
  { id: "11", code: "TASK-5618", title: "Fix date range filter inclusive end-of-day boundary", status: "in-progress", label: "bug", priority: "high", estimatedHours: 7, archived: false, createdAt: "2026-10-18" },
  { id: "12", code: "TASK-6699", title: "Add CSV export action to floating bulk selection bar", status: "todo", label: "feature", priority: "medium", estimatedHours: 6, archived: false, createdAt: "2026-10-19" },
  { id: "13", code: "TASK-2858", title: "Deprecate legacy v8 column visibility helper wrappers", status: "canceled", label: "enhancement", priority: "low", estimatedHours: 2, archived: true, createdAt: "2026-10-20" },
  { id: "14", code: "TASK-9864", title: "Prevent command input blur when clicking faceted checkboxes", status: "done", label: "bug", priority: "high", estimatedHours: 4, archived: false, createdAt: "2026-10-22" },
  { id: "15", code: "TASK-8404", title: "Support RTL inset-inline pinning offsets on sticky columns", status: "in-progress", label: "enhancement", priority: "medium", estimatedHours: 11, archived: false, createdAt: "2026-10-23" },
  { id: "16", code: "TASK-5365", title: "Add unit suffix support inside numeric filter inputs", status: "done", label: "feature", priority: "low", estimatedHours: 3, archived: false, createdAt: "2026-10-25" },
  { id: "17", code: "TASK-1780", title: "Fix empty state colSpan calculation when columns hidden", status: "done", label: "bug", priority: "medium", estimatedHours: 2, archived: false, createdAt: "2026-10-26" },
  { id: "18", code: "TASK-6938", title: "Create interactive storybook examples for filter operators", status: "todo", label: "documentation", priority: "medium", estimatedHours: 10, archived: false, createdAt: "2026-10-28" },
  { id: "19", code: "TASK-9885", title: "Guard NaN values in numeric between filter comparator", status: "in-progress", label: "bug", priority: "high", estimatedHours: 4, archived: false, createdAt: "2026-10-29" },
  { id: "20", code: "TASK-3216", title: "Add batch priority updater inside selection action bar", status: "todo", label: "feature", priority: "medium", estimatedHours: 8, archived: false, createdAt: "2026-11-01" },
  { id: "21", code: "TASK-9285", title: "Reduce table re-renders with granular Subscribe selectors", status: "done", label: "enhancement", priority: "high", estimatedHours: 18, archived: false, createdAt: "2026-11-03" },
  { id: "22", code: "TASK-1024", title: "Add archived boolean filter pill with true/false options", status: "todo", label: "feature", priority: "low", estimatedHours: 3, archived: false, createdAt: "2026-11-05" },
  { id: "23", code: "TASK-7068", title: "Cancel obsolete filter draft syncing on unmount", status: "canceled", label: "bug", priority: "low", estimatedHours: 2, archived: true, createdAt: "2026-11-06" },
  { id: "24", code: "TASK-6502", title: "Preserve sort order priority when dragging sort list items", status: "done", label: "feature", priority: "high", estimatedHours: 9, archived: false, createdAt: "2026-11-08" },
  { id: "25", code: "TASK-5326", title: "Align column header sort chevron spacing across densities", status: "done", label: "enhancement", priority: "low", estimatedHours: 2, archived: false, createdAt: "2026-11-10" },
  { id: "26", code: "TASK-6274", title: "Write migration checklist for TanStack Table v9 features", status: "in-progress", label: "documentation", priority: "medium", estimatedHours: 7, archived: false, createdAt: "2026-11-12" },
  { id: "27", code: "TASK-1571", title: "Add column reset button to view options popover", status: "todo", label: "enhancement", priority: "low", estimatedHours: 4, archived: false, createdAt: "2026-11-15" },
  { id: "28", code: "TASK-9518", title: "Verify keyboard accessibility on pinned header dropdowns", status: "in-progress", label: "bug", priority: "medium", estimatedHours: 6, archived: false, createdAt: "2026-11-18" },
]
