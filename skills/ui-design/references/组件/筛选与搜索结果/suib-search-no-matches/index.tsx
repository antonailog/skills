// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/empty-states/search-no-matches，不是原作代码
// 交互补全：原站预览页为静态展示，此处补充了芯片逐条移除、单条件放宽解锁预览、全量清空、一键恢复零结果初始态的完整本地交互

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";

type FilterKey = "status" | "assignee" | "priority";

interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}

interface SampleTask {
  id: string;
  title: string;
  status: "Done" | "In Progress" | "In Review" | "Todo";
  assignee: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  updatedAt: string;
}

const TOTAL_ITEMS = 124;

const INITIAL_FILTERS: ActiveFilter[] = [
  { key: "status", label: "Status", value: "Done" },
  { key: "assignee", label: "Assignee", value: "Priya Nair" },
  { key: "priority", label: "Priority", value: "Critical" },
];

const SUGGESTION_META: Record<
  FilterKey,
  { unlockCount: number; description: string }
> = {
  status: {
    unlockCount: 38,
    description: "Opens up to 38 matching items across all statuses",
  },
  priority: {
    unlockCount: 11,
    description: "Opens up to 11 matching items at all priorities",
  },
  assignee: {
    unlockCount: 7,
    description: "Opens up to 7 matching items across all assignees",
  },
};

const SAMPLE_TASKS: SampleTask[] = [
  {
    id: "ENG-412",
    title: "Fix webhook retry storm on payment timeout",
    status: "In Progress",
    assignee: "Priya Nair",
    priority: "Critical",
    updatedAt: "18m ago",
  },
  {
    id: "ENG-409",
    title: "Patch OAuth token refresh race condition",
    status: "In Review",
    assignee: "Priya Nair",
    priority: "Critical",
    updatedAt: "1h ago",
  },
  {
    id: "ENG-404",
    title: "Restore invoice PDF rendering for multi-currency accounts",
    status: "Todo",
    assignee: "Priya Nair",
    priority: "Critical",
    updatedAt: "3h ago",
  },
  {
    id: "ENG-398",
    title: "Harden rate limiter burst bucket in EU region",
    status: "In Progress",
    assignee: "Priya Nair",
    priority: "Critical",
    updatedAt: "5h ago",
  },
  {
    id: "ENG-381",
    title: "Audit SSO SAML assertion clock skew handling",
    status: "Done",
    assignee: "Priya Nair",
    priority: "High",
    updatedAt: "Yesterday",
  },
  {
    id: "ENG-375",
    title: "Add idempotency key validation to payout API",
    status: "Done",
    assignee: "Priya Nair",
    priority: "High",
    updatedAt: "2d ago",
  },
  {
    id: "ENG-366",
    title: "Migrate billing ledger export to streaming CSV",
    status: "Done",
    assignee: "Priya Nair",
    priority: "Medium",
    updatedAt: "3d ago",
  },
  {
    id: "ENG-359",
    title: "Resolve deadlock on concurrent subscription cancel",
    status: "Done",
    assignee: "Marcus Chen",
    priority: "Critical",
    updatedAt: "2d ago",
  },
  {
    id: "ENG-352",
    title: "Roll back faulty TLS cipher suite on edge proxy",
    status: "Done",
    assignee: "Elena Gomez",
    priority: "Critical",
    updatedAt: "4d ago",
  },
  {
    id: "ENG-344",
    title: "Improve query planner index hint for audit logs",
    status: "In Review",
    assignee: "Marcus Chen",
    priority: "Medium",
    updatedAt: "5d ago",
  },
];

function computeMatchCount(activeKeys: Set<FilterKey>): number {
  const hasStatus = activeKeys.has("status");
  const hasAssignee = activeKeys.has("assignee");
  const hasPriority = activeKeys.has("priority");

  if (hasStatus && hasAssignee && hasPriority) return 0;
  if (!hasStatus && hasAssignee && hasPriority) return 38;
  if (hasStatus && hasAssignee && !hasPriority) return 11;
  if (hasStatus && !hasAssignee && hasPriority) return 7;
  if (hasStatus) return 54;
  if (hasAssignee) return 46;
  if (hasPriority) return 19;
  return TOTAL_ITEMS;
}

const STATUS_DOT: Record<SampleTask["status"], string> = {
  Done: "bg-emerald-500",
  "In Progress": "bg-amber-500",
  "In Review": "bg-sky-500",
  Todo: "bg-neutral-400",
};

const PRIORITY_STYLE: Record<SampleTask["priority"], string> = {
  Critical:
    "bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900/60",
  High: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900/60",
  Medium:
    "bg-muted text-muted-foreground border-border",
  Low: "bg-muted/60 text-muted-foreground border-border",
};

export default function SuibSearchNoMatchesDemo() {
  const [activeFilters, setActiveFilters] =
    useState<ActiveFilter[]>(INITIAL_FILTERS);

  const activeKeys = useMemo(
    () => new Set(activeFilters.map((f) => f.key)),
    [activeFilters],
  );

  const matchCount = useMemo(
    () => computeMatchCount(activeKeys),
    [activeKeys],
  );

  const visibleTasks = useMemo(() => {
    if (matchCount === 0) return [];
    return SAMPLE_TASKS.filter((task) => {
      if (activeKeys.has("status") && task.status !== "Done") return false;
      if (activeKeys.has("assignee") && task.assignee !== "Priya Nair")
        return false;
      if (activeKeys.has("priority") && task.priority !== "Critical")
        return false;
      return true;
    });
  }, [activeKeys, matchCount]);

  const removedFilters = useMemo(
    () => INITIAL_FILTERS.filter((f) => !activeKeys.has(f.key)),
    [activeKeys],
  );

  const removeFilter = (key: FilterKey) => {
    setActiveFilters((prev) => prev.filter((f) => f.key !== key));
  };

  const restoreFilter = (filter: ActiveFilter) => {
    setActiveFilters((prev) => {
      if (prev.some((f) => f.key === filter.key)) return prev;
      const next = [...prev, filter];
      return INITIAL_FILTERS.filter((f) =>
        next.some((item) => item.key === f.key),
      );
    });
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
  };

  const resetToZeroMatches = () => {
    setActiveFilters(INITIAL_FILTERS);
  };

  const topSuggestions: ActiveFilter[] = useMemo(
    () =>
      (["status", "priority"] as FilterKey[])
        .map((k) => activeFilters.find((f) => f.key === k))
        .filter((f): f is ActiveFilter => Boolean(f)),
    [activeFilters],
  );

  return (
    <div className="mx-auto w-full max-w-[680px]">
      {/* Active filter chips toolbar */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal
            className="mr-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />

          {activeFilters.length > 0 ? (
            activeFilters.map((filter) => (
              <span
                key={filter.key}
                className="inline-flex items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-1 text-[13px] leading-none text-foreground dark:bg-muted"
              >
                <span className="text-muted-foreground">{filter.label}:</span>
                <span className="font-medium text-foreground">
                  {filter.value}
                </span>
                <button
                  type="button"
                  onClick={() => removeFilter(filter.key)}
                  aria-label={`Remove ${filter.label}: ${filter.value}`}
                  className="ml-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))
          ) : (
            <span className="text-[13px] text-muted-foreground">
              No active filters
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="cursor-pointer text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear all filters
            </button>
          )}
          {activeFilters.length < INITIAL_FILTERS.length && (
            <button
              type="button"
              onClick={resetToZeroMatches}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main panel */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
        <AnimatePresence mode="wait" initial={false}>
          {matchCount === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
            >
              {/* Zero-result hero */}
              <div className="px-6 py-11 text-center sm:py-12">
                <div className="mx-auto mb-4 flex size-10 items-center justify-center rounded-full bg-muted text-foreground">
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                </div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                  0 of {TOTAL_ITEMS} items match all {activeFilters.length}{" "}
                  filters
                </h3>
                <p className="mx-auto mt-1.5 max-w-[390px] text-[13.5px] leading-relaxed text-muted-foreground">
                  No tasks assigned to Priya Nair with Critical priority are
                  marked Done. Try loosening one filter to see results.
                </p>
              </div>

              {/* Suggested recovery rows */}
              <div className="border-t border-border px-5 py-4 sm:px-6 sm:py-5">
                <p className="mb-3 text-xs font-medium text-muted-foreground">
                  Suggested: remove one filter
                </p>

                <div className="space-y-2.5">
                  {topSuggestions.map((filter) => {
                    const meta = SUGGESTION_META[filter.key];
                    return (
                      <div
                        key={filter.key}
                        className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3 transition-colors hover:bg-muted/30"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-medium text-foreground">
                            Remove &ldquo;{filter.label}: {filter.value}&rdquo;
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                            {meta.description}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeFilter(filter.key)}
                          className="h-8 shrink-0 cursor-pointer rounded-md px-3 text-xs font-medium shadow-2xs"
                        >
                          Remove
                        </Button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="cursor-pointer px-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Clear all {activeFilters.length} filters and show all{" "}
                    {TOTAL_ITEMS} items
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
            >
              {/* Unlocked results header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/25 px-5 py-3">
                <div className="flex items-center gap-2 text-[13px]">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="font-medium text-foreground">
                    {matchCount} of {TOTAL_ITEMS} items
                  </span>
                  <span className="text-muted-foreground">
                    {activeFilters.length === 0
                      ? "showing all tasks"
                      : `matching ${activeFilters.length} ${activeFilters.length === 1 ? "filter" : "filters"}`}
                  </span>
                </div>

                {removedFilters.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {removedFilters.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => restoreFilter(f)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-border bg-background px-2 py-0.5 text-[11.5px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                      >
                        + {f.label}: {f.value}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sample matching tasks */}
              <ul className="divide-y divide-border">
                {visibleTasks.slice(0, 5).map((task) => (
                  <li
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[13px] transition-colors hover:bg-muted/25"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          STATUS_DOT[task.status],
                        )}
                        title={task.status}
                      />
                      <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                        {task.id}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {task.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
                          PRIORITY_STYLE[task.priority],
                        )}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[12px] text-muted-foreground">
                        {task.status}
                      </span>
                      <span className="hidden text-[12px] text-muted-foreground/80 sm:inline">
                        · {task.assignee}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer note */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/15 px-5 py-3 text-[12.5px] text-muted-foreground">
                <span>
                  Showing {Math.min(5, visibleTasks.length)} of {matchCount}{" "}
                  unlocked items
                </span>
                <button
                  type="button"
                  onClick={resetToZeroMatches}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-foreground transition-colors hover:text-foreground/80"
                >
                  <RotateCcw className="size-3.5" />
                  Restore 0-match state
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
