// 来源: https://ui.minidev.pro/docs/saved-views | 许可证: MIT (amankaushik481/minidev-ui)
// 移植说明: 将 MiniDev 语义色变量（fg/fg-muted/sunken/accent）映射到工程 shadcn 主题变量，保留完整 listbox 键盘导航（↑/↓/Home/End）与受控切换，并联动本地议题数据演示条目计数实时刷新。

import * as React from "react"
import { CheckCircle2, Circle, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { SavedViews, type SavedView } from "./saved-views"

interface IssueItem {
  id: string
  key: string
  title: string
  assignee: "me" | "team"
  status: "open" | "review" | "done"
  priority: "high" | "normal"
}

const INITIAL_ISSUES: IssueItem[] = [
  {
    id: "i1",
    key: "ENG-104",
    title: "Fix roving tabindex on saved view listbox",
    assignee: "me",
    status: "open",
    priority: "high",
  },
  {
    id: "i2",
    key: "ENG-109",
    title: "Persist filter query params across page reload",
    assignee: "me",
    status: "open",
    priority: "normal",
  },
  {
    id: "i3",
    key: "ENG-112",
    title: "Add async pagination cursor to contact picker",
    assignee: "team",
    status: "review",
    priority: "high",
  },
  {
    id: "i4",
    key: "ENG-115",
    title: "Audit dark mode contrast for count badges",
    assignee: "me",
    status: "review",
    priority: "normal",
  },
  {
    id: "i5",
    key: "ENG-118",
    title: "Debounce facet search requests by 250ms",
    assignee: "team",
    status: "open",
    priority: "high",
  },
  {
    id: "i6",
    key: "ENG-121",
    title: "Update empty state recovery copy",
    assignee: "team",
    status: "done",
    priority: "normal",
  },
]

const STATUS_META: Record<IssueItem["status"], { label: string; dot: string }> =
  {
    open: { label: "Open", dot: "bg-sky-500" },
    review: { label: "In review", dot: "bg-amber-500" },
    done: { label: "Done", dot: "bg-emerald-500" },
  }

export default function MinidevSavedViewsDemo() {
  const [issues, setIssues] = React.useState<IssueItem[]>(INITIAL_ISSUES)
  const [activeView, setActiveView] = React.useState<string>("my-open")

  const views: SavedView[] = React.useMemo(
    () => [
      {
        id: "my-open",
        name: "My open",
        count: issues.filter(
          (item) => item.assignee === "me" && item.status !== "done"
        ).length,
      },
      {
        id: "needs-review",
        name: "Needs review",
        count: issues.filter((item) => item.status === "review").length,
      },
      {
        id: "high-priority",
        name: "High priority",
        count: issues.filter(
          (item) => item.priority === "high" && item.status !== "done"
        ).length,
      },
      {
        id: "all",
        name: "All issues",
        count: issues.length,
      },
    ],
    [issues]
  )

  const filteredIssues = React.useMemo(() => {
    switch (activeView) {
      case "my-open":
        return issues.filter(
          (item) => item.assignee === "me" && item.status !== "done"
        )
      case "needs-review":
        return issues.filter((item) => item.status === "review")
      case "high-priority":
        return issues.filter(
          (item) => item.priority === "high" && item.status !== "done"
        )
      default:
        return issues
    }
  }, [issues, activeView])

  const activeMeta = views.find((v) => v.id === activeView)
  const isDirty = issues !== INITIAL_ISSUES

  const toggleDone = (id: string) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const initial = INITIAL_ISSUES.find((src) => src.id === id)
        const nextStatus =
          item.status === "done"
            ? initial && initial.status !== "done"
              ? initial.status
              : "open"
            : "done"
        return { ...item, status: nextStatus }
      })
    )
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-[192px_1fr] sm:divide-x sm:divide-y-0">
        <aside className="flex flex-col gap-2 p-3">
          <div className="flex items-center justify-between px-2.5">
            <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Saved views
            </span>
          </div>
          <SavedViews
            views={views}
            value={activeView}
            onChange={setActiveView}
            aria-label="Issue saved views"
          />
          <p className="mt-auto hidden px-2.5 pt-2 text-[11px] text-muted-foreground/80 sm:block">
            Arrow ↑↓ · Home · End
          </p>
        </aside>

        <section className="flex min-w-0 flex-col">
          <div className="flex h-11 items-center justify-between gap-2 border-b border-border px-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-sm font-medium text-foreground">
                {activeMeta?.name}
              </span>
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
                {filteredIssues.length}
              </span>
            </div>
            {isDirty ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="text-muted-foreground"
                onClick={() => setIssues(INITIAL_ISSUES)}
              >
                <RotateCcw className="size-3" />
                Reset
              </Button>
            ) : null}
          </div>

          <div className="divide-y divide-border/70">
            {filteredIssues.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                No issues in this view.
              </div>
            ) : (
              filteredIssues.map((issue) => {
                const done = issue.status === "done"
                const meta = STATUS_META[issue.status]
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => toggleDone(issue.id)}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/50"
                  >
                    {done ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="size-4 shrink-0 text-muted-foreground/60" />
                    )}
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {issue.key}
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-sm text-foreground",
                        done && "text-muted-foreground line-through"
                      )}
                    >
                      {issue.title}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span
                        aria-hidden
                        className={cn("size-1.5 rounded-full", meta.dot)}
                      />
                      {meta.label}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
