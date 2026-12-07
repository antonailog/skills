// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/filters-and-search/multi-sort-builder，不是原作代码

import * as React from "react"
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { motion } from "motion/react"
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Plus,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

type SortField = "priority" | "dueDate" | "created"
type SortDirection = "asc" | "desc"

interface SortRule {
  id: string
  field: SortField
  direction: SortDirection
}

interface BacklogIssue {
  id: string
  title: string
  priority: "High" | "Medium" | "Low"
  priorityRank: number
  dueLabel: string
  dueOrder: number
  createdOrder: number
}

const FIELD_LABELS: Record<SortField, string> = {
  priority: "Priority",
  dueDate: "Due date",
  created: "Created",
}

const FIELD_ORDER: SortField[] = ["priority", "dueDate", "created"]

const ORDINALS = ["1st", "2nd", "3rd", "4th"]

const BACKLOG_ISSUES: BacklogIssue[] = [
  {
    id: "ISS-241",
    title: "Checkout retries fail on slow networks",
    priority: "High",
    priorityRank: 3,
    dueLabel: "Jul 6",
    dueOrder: 6,
    createdOrder: 3,
  },
  {
    id: "ISS-238",
    title: "Export job stalls above 50k rows",
    priority: "High",
    priorityRank: 3,
    dueLabel: "Jul 10",
    dueOrder: 10,
    createdOrder: 2,
  },
  {
    id: "ISS-247",
    title: "Session list misses idle timeouts",
    priority: "Medium",
    priorityRank: 2,
    dueLabel: "Jul 5",
    dueOrder: 5,
    createdOrder: 5,
  },
  {
    id: "ISS-244",
    title: "Dashboard widgets ignore saved order",
    priority: "Medium",
    priorityRank: 2,
    dueLabel: "Jul 8",
    dueOrder: 8,
    createdOrder: 4,
  },
  {
    id: "ISS-232",
    title: "Webhook signature docs are outdated",
    priority: "Low",
    priorityRank: 1,
    dueLabel: "Jul 20",
    dueOrder: 20,
    createdOrder: 1,
  },
]

function compareByField(a: BacklogIssue, b: BacklogIssue, field: SortField) {
  switch (field) {
    case "priority":
      return a.priorityRank - b.priorityRank
    case "dueDate":
      return a.dueOrder - b.dueOrder
    case "created":
      return a.createdOrder - b.createdOrder
  }
}

function SortRuleRow({
  rule,
  index,
  usedFields,
  onChangeField,
  onToggleDirection,
  onRemove,
}: {
  rule: SortRule
  index: number
  usedFields: Set<SortField>
  onChangeField: (id: string, nextField: SortField) => void
  onToggleDirection: (id: string) => void
  onRemove: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const availableFields = FIELD_ORDER.filter(
    (f) => f === rule.field || !usedFields.has(f)
  )

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center justify-between gap-2 bg-card px-4 py-2.5 transition-colors",
        isDragging && "relative z-20 rounded-lg shadow-md ring-1 ring-border"
      )}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-label={`Reorder ${FIELD_LABELS[rule.field]} sort rule`}
          className="cursor-grab touch-none rounded-sm p-0.5 text-muted-foreground/60 transition-colors hover:text-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </button>

        <span className="w-7 text-xs text-muted-foreground tabular-nums">
          {ORDINALS[index] ?? `${index + 1}th`}
        </span>

        {availableFields.length > 1 ? (
          <select
            aria-label={`Sort field ${index + 1}`}
            value={rule.field}
            onChange={(e) =>
              onChangeField(rule.id, e.target.value as SortField)
            }
            className="h-7 cursor-pointer appearance-none rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted/60 focus:border-ring focus:outline-none"
          >
            {availableFields.map((field) => (
              <option key={field} value={field}>
                {FIELD_LABELS[field]}
              </option>
            ))}
          </select>
        ) : (
          <span className="inline-flex h-7 items-center rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs">
            {FIELD_LABELS[rule.field]}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleDirection(rule.id)}
          className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted/60"
        >
          {rule.direction === "desc" ? (
            <>
              <ArrowDown className="size-3 text-muted-foreground" />
              <span>Descending</span>
            </>
          ) : (
            <>
              <ArrowUp className="size-3 text-muted-foreground" />
              <span>Ascending</span>
            </>
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={() => onRemove(rule.id)}
        aria-label={`Remove ${FIELD_LABELS[rule.field]} sort rule`}
        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

export default function SuibMultiSortBuilderDemo() {
  const [rules, setRules] = React.useState<SortRule[]>([
    { id: "rule-priority", field: "priority", direction: "desc" },
    { id: "rule-dueDate", field: "dueDate", direction: "asc" },
  ])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const usedFields = React.useMemo(
    () => new Set(rules.map((r) => r.field)),
    [rules]
  )
  const nextUnusedField = FIELD_ORDER.find((f) => !usedFields.has(f))

  const handleAddRule = () => {
    if (!nextUnusedField) return
    setRules((prev) => [
      ...prev,
      {
        id: `rule-${nextUnusedField}-${Date.now()}`,
        field: nextUnusedField,
        direction: "asc",
      },
    ])
  }

  const handleToggleDirection = (id: string) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, direction: r.direction === "asc" ? "desc" : "asc" }
          : r
      )
    )
  }

  const handleChangeField = (id: string, nextField: SortField) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, field: nextField } : r))
    )
  }

  const handleRemoveRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setRules((prev) => {
      const oldIndex = prev.findIndex((r) => r.id === active.id)
      const newIndex = prev.findIndex((r) => r.id === over.id)
      if (oldIndex < 0 || newIndex < 0) return prev
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  const sortedIssues = React.useMemo(() => {
    if (rules.length === 0) return BACKLOG_ISSUES
    return [...BACKLOG_ISSUES].sort((a, b) => {
      for (const rule of rules) {
        const cmp = compareByField(a, b, rule.field)
        if (cmp !== 0) {
          return rule.direction === "asc" ? cmp : -cmp
        }
      }
      return 0
    })
  }, [rules])

  const summaryText = React.useMemo(() => {
    if (rules.length === 0) {
      return "Unsorted — showing default backlog order"
    }
    const parts = rules.map(
      (r) =>
        `${FIELD_LABELS[r.field]} ${
          r.direction === "desc" ? "descending" : "ascending"
        }`
    )
    return `Sorted by ${parts.join(", then ")}`
  }, [rules])

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 text-foreground">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Backlog
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Order issues by more than one column at once.
        </p>
      </div>

      {/* Sort Order Builder Card */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold text-foreground">Sort order</h3>
          <button
            type="button"
            onClick={handleAddRule}
            disabled={!nextUnusedField}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="size-3.5" />
            <span>Add sort</span>
          </button>
        </div>

        {rules.length === 0 ? (
          <div className="px-4 py-5 text-center text-xs text-muted-foreground">
            No sort rules active. Click{" "}
            <span className="font-medium text-foreground">+ Add sort</span> to
            order this list.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={rules.map((r) => r.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="divide-y divide-border/70">
                {rules.map((rule, idx) => (
                  <SortRuleRow
                    key={rule.id}
                    rule={rule}
                    index={idx}
                    usedFields={usedFields}
                    onChangeField={handleChangeField}
                    onToggleDirection={handleToggleDirection}
                    onRemove={handleRemoveRule}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Natural-Language Sort Summary */}
      <p className="text-[13px] text-muted-foreground" aria-live="polite">
        {summaryText}
      </p>

      {/* Live Sorted Issue List */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="divide-y divide-border/70">
          {sortedIssues.map((issue) => (
            <motion.div
              key={issue.id}
              layout
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="flex items-center gap-3 px-4 py-3 text-sm"
            >
              <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">
                {issue.id}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
                {issue.title}
              </span>
              <span
                className={cn(
                  "inline-flex min-w-[64px] shrink-0 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  issue.priority === "High" &&
                    "bg-foreground/10 text-foreground dark:bg-foreground/15",
                  issue.priority === "Medium" &&
                    "bg-muted text-muted-foreground",
                  issue.priority === "Low" &&
                    "bg-muted/55 text-muted-foreground/85"
                )}
              >
                {issue.priority}
              </span>
              <span className="w-11 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                {issue.dueLabel}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-xs text-muted-foreground">
        Rules apply top to bottom: ties on the first rule fall through to the
        next one.
      </p>
    </div>
  )
}
