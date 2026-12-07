// Source: https://ui.bazza.dev/docs/data-table-filter | License: MIT (bazzalabs/ui)
// Ported: wired Popovers as non-modal container-portaled inside Demo box, added local Radix Slider & @daypicker/react Calendar, fixed QuickSearchFilters hook order & date range check, added Desktop / Mobile scroll variant toggle with live filtered Linear-style issues list.

import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarIcon,
  CheckCircle2,
  Circle,
  CircleDashed,
  Clock,
  Hash,
  Heading1Icon,
  SignalHigh,
  Tag,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DataTableFilter } from "./components/data-table-filter";
import { createColumnConfigHelper } from "./core/filters";
import type { FiltersState } from "./core/types";
import { useDataTableFilters } from "./hooks/use-data-table-filters";
import {
  dateFilterFn,
  multiOptionFilterFn,
  numberFilterFn,
  optionFilterFn,
  textFilterFn,
} from "./lib/filter-fns";
import { PopoverContainerProvider } from "./ui/popover";

interface Issue {
  id: string;
  title: string;
  status: "backlog" | "todo" | "in-progress" | "done";
  priority: "urgent" | "high" | "medium" | "low";
  labels: string[];
  points: number;
  dueDate: Date;
}

const ISSUES: Issue[] = [
  {
    id: "ENG-412",
    title: "Add keyboard navigation to filter operator menu",
    status: "in-progress",
    priority: "high",
    labels: ["frontend", "a11y"],
    points: 5,
    dueDate: new Date(2026, 10, 28),
  },
  {
    id: "ENG-415",
    title: "Fix range slider debouncing on fast pointer drag",
    status: "todo",
    priority: "urgent",
    labels: ["frontend", "bug"],
    points: 3,
    dueDate: new Date(2026, 10, 26),
  },
  {
    id: "ENG-419",
    title: "Support server-side faceted counts in query API",
    status: "in-progress",
    priority: "high",
    labels: ["backend", "api"],
    points: 8,
    dueDate: new Date(2026, 11, 4),
  },
  {
    id: "ENG-421",
    title: "Document multi-option operator semantics",
    status: "done",
    priority: "low",
    labels: ["docs"],
    points: 2,
    dueDate: new Date(2026, 10, 20),
  },
  {
    id: "ENG-424",
    title: "Persist active filter pills in URL search params",
    status: "todo",
    priority: "medium",
    labels: ["frontend", "api"],
    points: 5,
    dueDate: new Date(2026, 11, 10),
  },
  {
    id: "ENG-428",
    title: "Audit mobile horizontal fade blur in Safari",
    status: "backlog",
    priority: "medium",
    labels: ["frontend", "bug"],
    points: 3,
    dueDate: new Date(2026, 11, 15),
  },
  {
    id: "ENG-431",
    title: "Optimize faceted count cache invalidation",
    status: "in-progress",
    priority: "urgent",
    labels: ["backend", "perf"],
    points: 13,
    dueDate: new Date(2026, 11, 2),
  },
  {
    id: "ENG-434",
    title: "Add date range presets for sprint cycles",
    status: "done",
    priority: "low",
    labels: ["frontend", "docs"],
    points: 4,
    dueDate: new Date(2026, 10, 18),
  },
];

const STATUS_META: Record<
  Issue["status"],
  { label: string; color: string; icon: React.ReactElement }
> = {
  backlog: {
    label: "Backlog",
    color: "text-muted-foreground",
    icon: <CircleDashed className="size-3.5 text-muted-foreground" />,
  },
  todo: {
    label: "Todo",
    color: "text-sky-600 dark:text-sky-400",
    icon: <Circle className="size-3.5 text-sky-500" />,
  },
  "in-progress": {
    label: "In Progress",
    color: "text-amber-600 dark:text-amber-400",
    icon: <Clock className="size-3.5 text-amber-500" />,
  },
  done: {
    label: "Done",
    color: "text-emerald-600 dark:text-emerald-400",
    icon: <CheckCircle2 className="size-3.5 text-emerald-500" />,
  },
};

const PRIORITY_META: Record<
  Issue["priority"],
  { label: string; icon: React.ReactElement }
> = {
  urgent: {
    label: "Urgent",
    icon: <AlertCircle className="size-3.5 text-red-500" />,
  },
  high: {
    label: "High",
    icon: <ArrowUp className="size-3.5 text-orange-500" />,
  },
  medium: {
    label: "Medium",
    icon: <ArrowRight className="size-3.5 text-amber-500" />,
  },
  low: {
    label: "Low",
    icon: <ArrowDown className="size-3.5 text-muted-foreground" />,
  },
};

const LABEL_OPTIONS = [
  { value: "frontend", label: "Frontend", icon: <Tag className="size-3.5 text-indigo-500" /> },
  { value: "backend", label: "Backend", icon: <Tag className="size-3.5 text-emerald-500" /> },
  { value: "bug", label: "Bug", icon: <Tag className="size-3.5 text-red-500" /> },
  { value: "a11y", label: "A11y", icon: <Tag className="size-3.5 text-violet-500" /> },
  { value: "api", label: "API", icon: <Tag className="size-3.5 text-sky-500" /> },
  { value: "perf", label: "Perf", icon: <Tag className="size-3.5 text-amber-500" /> },
  { value: "docs", label: "Docs", icon: <Tag className="size-3.5 text-muted-foreground" /> },
];

const dtf = createColumnConfigHelper<Issue>();

const COLUMNS_CONFIG = [
  dtf
    .text()
    .id("title")
    .accessor((row) => row.title)
    .displayName("Title")
    .icon(Heading1Icon)
    .build(),
  dtf
    .option()
    .id("status")
    .accessor((row) => row.status)
    .displayName("Status")
    .icon(CircleDashed)
    .options(
      Object.entries(STATUS_META).map(([value, meta]) => ({
        value,
        label: meta.label,
        icon: meta.icon,
      }))
    )
    .build(),
  dtf
    .option()
    .id("priority")
    .accessor((row) => row.priority)
    .displayName("Priority")
    .icon(SignalHigh)
    .options(
      Object.entries(PRIORITY_META).map(([value, meta]) => ({
        value,
        label: meta.label,
        icon: meta.icon,
      }))
    )
    .build(),
  dtf
    .multiOption()
    .id("labels")
    .accessor((row) => row.labels)
    .displayName("Labels")
    .icon(Tag)
    .options(LABEL_OPTIONS)
    .build(),
  dtf
    .number()
    .id("points")
    .accessor((row) => row.points)
    .displayName("Points")
    .icon(Hash)
    .min(1)
    .max(13)
    .build(),
  dtf
    .date()
    .id("dueDate")
    .accessor((row) => row.dueDate)
    .displayName("Due date")
    .icon(CalendarIcon)
    .build(),
] as const;

const DEFAULT_FILTERS: FiltersState = [
  {
    columnId: "status",
    type: "option",
    operator: "is any of",
    values: ["in-progress", "todo"],
  },
  {
    columnId: "points",
    type: "number",
    operator: "is between",
    values: [3, 8],
  },
];

const VARIANTS = [
  { key: "desktop", label: "Desktop wrap" },
  { key: "mobile", label: "Mobile scroll fade" },
] as const;

export default function BazzaLinearFilterBarDemo() {
  const [view, setView] = useState<(typeof VARIANTS)[number]["key"]>("desktop");
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);

  const { columns, filters, actions, strategy } = useDataTableFilters({
    strategy: "client",
    data: ISSUES,
    columnsConfig: COLUMNS_CONFIG,
    defaultFilters: DEFAULT_FILTERS,
  });

  const filteredIssues = useMemo(() => {
    return ISSUES.filter((issue) =>
      filters.every((filter) => {
        switch (filter.columnId) {
          case "title":
            return textFilterFn(issue.title, filter);
          case "status":
            return optionFilterFn(issue.status, filter);
          case "priority":
            return optionFilterFn(issue.priority, filter);
          case "labels":
            return multiOptionFilterFn(issue.labels, filter);
          case "points":
            return numberFilterFn(issue.points, filter);
          case "dueDate":
            return dateFilterFn(issue.dueDate, filter);
          default:
            return true;
        }
      })
    );
  }, [filters]);

  const isMobilePreview = view === "mobile";

  return (
    <div
      ref={setPortalEl}
      className="relative flex w-full max-w-[600px] flex-col gap-3"
    >
      <PopoverContainerProvider container={portalEl}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <VariantTabs items={VARIANTS} value={view} onChange={setView} />
          <span className="text-xs text-muted-foreground tabular-nums">
            {filteredIssues.length} / {ISSUES.length} issues
          </span>
        </div>

        <div
          className={
            isMobilePreview
              ? "mx-auto w-full max-w-[360px] rounded-xl border bg-background p-3 shadow-xs transition-all"
              : "w-full rounded-xl border bg-background p-3.5 shadow-xs transition-all"
          }
        >
          <DataTableFilter
            columns={columns}
            filters={filters}
            actions={actions}
            strategy={strategy}
            forceMobile={isMobilePreview}
          />

          <div className="mt-3 divide-y rounded-lg border bg-card/50">
            {filteredIssues.length === 0 ? (
              <div className="py-7 text-center text-xs text-muted-foreground">
                No issues match the current filters.
              </div>
            ) : (
              filteredIssues.map((issue) => {
                const status = STATUS_META[issue.status];
                const priority = PRIORITY_META[issue.priority];
                return (
                  <div
                    key={issue.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0" title={status.label}>
                        {status.icon}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        {issue.id}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {issue.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!isMobilePreview && (
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">
                          {format(issue.dueDate, "MMM d")}
                        </span>
                      )}
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                        {issue.points}pt
                      </span>
                      <span title={priority.label}>{priority.icon}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </PopoverContainerProvider>
    </div>
  );
}
