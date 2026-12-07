// 自建仿制：参考 https://www.shadcnblocks.com/block/kanban2，不是原作代码
// 迷你应用框（1500x560）内自建 Renewal Forecast Console 顶栏、四枚联动 KPI 统计卡、五列 @dnd-kit 议题看板及右侧 Create Issue / 详情抽屉。

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertCircle,
  CheckCircle2,
  CircleDot,
  FolderKanban,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type StatusId = "backlog" | "todo" | "in-progress" | "review" | "done";
type Priority = "No priority" | "Low" | "Medium" | "High" | "Urgent";
type NavTab = "Issues" | "Cycles" | "Modules" | "Views" | "Pages";

interface Assignee {
  id: string;
  name: string;
  initials: string;
  bg: string;
}

interface IssueItem {
  id: string;
  code: string;
  title: string;
  description?: string;
  updatedLabel: string;
  priority: Priority;
  blocked?: boolean;
  subtasks: number;
  assigneeId: string | null;
}

interface StatusConfig {
  id: StatusId;
  label: string;
  dotClass: string;
  pillClass: string;
}

const STATUS_CONFIGS: StatusConfig[] = [
  {
    id: "backlog",
    label: "Backlog",
    dotClass: "bg-slate-400",
    pillClass: "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
  },
  {
    id: "todo",
    label: "Todo",
    dotClass: "bg-sky-500",
    pillClass: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300",
  },
  {
    id: "in-progress",
    label: "In Progress",
    dotClass: "bg-amber-500",
    pillClass: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  },
  {
    id: "review",
    label: "Review",
    dotClass: "bg-fuchsia-500",
    pillClass: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-800 dark:bg-fuchsia-950/50 dark:text-fuchsia-300",
  },
  {
    id: "done",
    label: "Done",
    dotClass: "bg-emerald-500",
    pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
];

const ASSIGNEES: Assignee[] = [
  { id: "a1", name: "Arjun Mehta", initials: "AM", bg: "#dc2626" },
  { id: "a2", name: "Samira Patel", initials: "SP", bg: "#0284c7" },
  { id: "a3", name: "Devon Brooks", initials: "DB", bg: "#059669" },
  { id: "a4", name: "Clara Chen", initials: "CC", bg: "#7c3aed" },
];

const INITIAL_BOARD: Record<StatusId, IssueItem[]> = {
  backlog: [
    {
      id: "rfc-104",
      code: "RFC-104",
      title: "Document drag and resize behavior",
      updatedLabel: "Blocked",
      priority: "High",
      blocked: true,
      subtasks: 0,
      assigneeId: null,
    },
    {
      id: "rfc-108",
      code: "RFC-108",
      title: "Prepare issue calendar follow-up screen",
      updatedLabel: "No owner yet",
      priority: "No priority",
      subtasks: 0,
      assigneeId: null,
    },
    {
      id: "rfc-109",
      code: "RFC-109",
      title: "Map unresolved import states",
      description: "Cover empty, delayed, and failed dependency states.",
      updatedLabel: "Queued yesterday",
      priority: "Medium",
      subtasks: 2,
      assigneeId: null,
    },
    {
      id: "rfc-116",
      code: "RFC-116",
      title: "Archive legacy CSV export adapters",
      updatedLabel: "Updated 3d ago",
      priority: "Low",
      subtasks: 0,
      assigneeId: null,
    },
  ],
  todo: [
    {
      id: "rfc-102",
      code: "RFC-102",
      title: "Review gantt interaction states",
      updatedLabel: "Updated today",
      priority: "Medium",
      subtasks: 1,
      assigneeId: null,
    },
    {
      id: "rfc-105",
      code: "RFC-105",
      title: "Create empty and loading timeline states",
      updatedLabel: "Updated today",
      priority: "Medium",
      subtasks: 2,
      assigneeId: null,
    },
    {
      id: "rfc-111",
      code: "RFC-111",
      title: "Define compact issue row actions",
      description: "Confirm the small-screen action set for issue cards.",
      updatedLabel: "Updated today",
      priority: "Medium",
      subtasks: 1,
      assigneeId: "a2",
    },
    {
      id: "rfc-112",
      code: "RFC-112",
      title: "Normalize milestone date picker ranges",
      updatedLabel: "Blocked",
      priority: "High",
      blocked: true,
      subtasks: 2,
      assigneeId: null,
    },
  ],
  "in-progress": [
    {
      id: "rfc-101",
      code: "RFC-101",
      title: "Finalize issue timeline architecture",
      updatedLabel: "Updated 2h ago",
      priority: "High",
      subtasks: 3,
      assigneeId: "a1",
    },
    {
      id: "rfc-113",
      code: "RFC-113",
      title: "Wire activity stream pagination",
      description: "Keep the activity panel responsive with larger histories.",
      updatedLabel: "Updated 30m ago",
      priority: "High",
      subtasks: 4,
      assigneeId: "a2",
    },
    {
      id: "rfc-114",
      code: "RFC-114",
      title: "Tune drag preview affordances",
      description: "Make card drop slots crisp across keyboard and pointer drags.",
      updatedLabel: "Updated 1h ago",
      priority: "Medium",
      subtasks: 1,
      assigneeId: "a3",
    },
  ],
  review: [
    {
      id: "rfc-103",
      code: "RFC-103",
      title: "Sync issue filters with project views",
      updatedLabel: "Updated yesterday",
      priority: "High",
      subtasks: 2,
      assigneeId: "a4",
    },
    {
      id: "rfc-107",
      code: "RFC-107",
      title: "Polish the quarter view density",
      updatedLabel: "Updated today",
      priority: "Medium",
      subtasks: 1,
      assigneeId: "a3",
    },
    {
      id: "rfc-115",
      code: "RFC-115",
      title: "Review dependency warning variants",
      description: "Check blocked, stale, and missing owner states.",
      updatedLabel: "Updated 4h ago",
      priority: "High",
      subtasks: 3,
      assigneeId: "a1",
    },
    {
      id: "rfc-117",
      code: "RFC-117",
      title: "Audit keyboard focus order in sheets",
      updatedLabel: "Updated yesterday",
      priority: "Low",
      subtasks: 0,
      assigneeId: null,
    },
  ],
  done: [
    {
      id: "rfc-098",
      code: "RFC-098",
      title: "Ship renewal cohort rollups",
      updatedLabel: "Completed 2d ago",
      priority: "High",
      subtasks: 4,
      assigneeId: "a4",
    },
    {
      id: "rfc-099",
      code: "RFC-099",
      title: "Unify badge spacing tokens",
      updatedLabel: "Completed 3d ago",
      priority: "Low",
      subtasks: 1,
      assigneeId: "a2",
    },
    {
      id: "rfc-100",
      code: "RFC-100",
      title: "Publish cycle velocity snapshot",
      updatedLabel: "Completed 4d ago",
      priority: "Medium",
      subtasks: 2,
      assigneeId: "a3",
    },
  ],
};

function IssueCardView({
  issue,
  statusConfig,
  onClick,
  isOverlay,
}: {
  issue: IssueItem;
  statusConfig: StatusConfig;
  onClick?: () => void;
  isOverlay?: boolean;
}) {
  const assignee = ASSIGNEES.find((a) => a.id === issue.assigneeId);

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-xl border border-border/80 bg-card p-3 text-card-foreground shadow-2xs transition-all",
        isOverlay
          ? "shadow-lg ring-2 ring-primary/20 rotate-[1deg]"
          : "hover:border-foreground/20 hover:shadow-xs"
      )}
    >
      <div className="text-[11px] font-medium tracking-wide text-muted-foreground">{issue.code}</div>
      <h4 className="mt-1 text-[13px] font-semibold leading-snug text-foreground">{issue.title}</h4>
      {issue.description && (
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {issue.description}
        </p>
      )}

      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        {issue.blocked ? (
          <span className="font-medium text-rose-600 dark:text-rose-400">Blocked / Blocked</span>
        ) : issue.updatedLabel === "No owner yet" ? (
          <span>No owner yet</span>
        ) : (
          <>
            <span>{issue.updatedLabel}</span>
            {issue.priority !== "No priority" && (
              <>
                <span className="text-border">/</span>
                <span>{issue.priority}</span>
              </>
            )}
          </>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium",
            statusConfig.pillClass
          )}
        >
          <span className={cn("size-1.5 rounded-full", statusConfig.dotClass)} />
          {statusConfig.label}
        </span>

        <div className="flex items-center gap-2">
          {issue.subtasks > 0 && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {issue.subtasks} sub
            </span>
          )}
          {assignee ? (
            <span
              title={assignee.name}
              style={{ backgroundColor: assignee.bg }}
              className="inline-flex size-6 items-center justify-center rounded-full text-[10px] font-semibold text-white"
            >
              {assignee.initials}
            </span>
          ) : (
            <span
              title="Unassigned"
              className="inline-flex size-6 items-center justify-center rounded-full border border-dashed border-border text-muted-foreground"
            >
              <Users className="size-3" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function SortableIssueCard({
  issue,
  statusConfig,
  onSelect,
}: {
  issue: IssueItem;
  statusConfig: StatusConfig;
  onSelect: (issue: IssueItem, status: StatusId) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    data: { status: statusConfig.id, issue },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn("cursor-grab active:cursor-grabbing touch-none", isDragging && "opacity-35")}
    >
      <IssueCardView
        issue={issue}
        statusConfig={statusConfig}
        onClick={() => onSelect(issue, statusConfig.id)}
      />
    </div>
  );
}

export default function ShadcnBlocksKanbanStatsDemo() {
  const [board, setBoard] = React.useState<Record<StatusId, IssueItem[]>>(INITIAL_BOARD);
  const [activeNav, setActiveNav] = React.useState<NavTab>("Issues");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [onlyBlocked, setOnlyBlocked] = React.useState(false);
  const [priorityFilter, setPriorityFilter] = React.useState<Priority | "All">("All");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [createStatus, setCreateStatus] = React.useState<StatusId>("backlog");
  const [formTitle, setFormTitle] = React.useState("");
  const [formDesc, setFormDesc] = React.useState("");
  const [formPriority, setFormPriority] = React.useState<Priority>("No priority");
  const [formBlocked, setFormBlocked] = React.useState(false);
  const [formAssignee, setFormAssignee] = React.useState<string>("");

  const [selectedIssue, setSelectedIssue] = React.useState<{ issue: IssueItem; status: StatusId } | null>(null);
  const [activeDragId, setActiveDragId] = React.useState<string | null>(null);
  const [nextNum, setNextNum] = React.useState(118);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Live KPI rollups
  const stats = React.useMemo(() => {
    const all = Object.values(board).flat();
    const total = all.length;
    const doneCount = board.done.length;
    const openCount = total - doneCount;
    const activeWork = board["in-progress"].length + board.review.length;
    const blockedCount = all.filter((i) => i.blocked).length;
    const completionPct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
    const assignedPct =
      total === 0 ? 0 : Math.round((all.filter((i) => i.assigneeId !== null).length / total) * 100);
    return { total, openCount, activeWork, blockedCount, completionPct, assignedPct };
  }, [board]);

  const findContainer = React.useCallback(
    (id: string): StatusId | undefined => {
      if (id in board) return id as StatusId;
      return (Object.keys(board) as StatusId[]).find((k) => board[k].some((item) => item.id === id));
    },
    [board]
  );

  const activeDragData = React.useMemo(() => {
    if (!activeDragId) return null;
    for (const cfg of STATUS_CONFIGS) {
      const found = board[cfg.id].find((i) => i.id === activeDragId);
      if (found) return { issue: found, cfg };
    }
    return null;
  }, [activeDragId, board]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const aId = String(active.id);
    const oId = String(over.id);
    const fromCol = findContainer(aId);
    const toCol = findContainer(oId);
    if (!fromCol || !toCol || fromCol === toCol) return;

    setBoard((prev) => {
      const item = prev[fromCol].find((i) => i.id === aId);
      if (!item) return prev;
      const nextFrom = prev[fromCol].filter((i) => i.id !== aId);
      const overIdx = prev[toCol].findIndex((i) => i.id === oId);
      const nextTo = [...prev[toCol]];
      const movedItem: IssueItem = {
        ...item,
        blocked: toCol === "done" ? false : item.blocked,
        updatedLabel: toCol === "done" ? "Completed just now" : "Updated just now",
      };
      nextTo.splice(overIdx >= 0 ? overIdx : nextTo.length, 0, movedItem);
      return { ...prev, [fromCol]: nextFrom, [toCol]: nextTo };
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over) return;
    const aId = String(active.id);
    const oId = String(over.id);
    if (aId === oId) return;
    const col = findContainer(aId);
    const overCol = findContainer(oId);
    if (col && overCol && col === overCol) {
      setBoard((prev) => {
        const oldIdx = prev[col].findIndex((i) => i.id === aId);
        const newIdx = prev[col].findIndex((i) => i.id === oId);
        if (oldIdx === -1 || newIdx === -1) return prev;
        return { ...prev, [col]: arrayMove(prev[col], oldIdx, newIdx) };
      });
    }
  };

  const openCreateDrawer = (status: StatusId = "backlog") => {
    setSelectedIssue(null);
    setCreateStatus(status);
    setCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const newItem: IssueItem = {
      id: `rfc-${nextNum}`,
      code: `RFC-${nextNum}`,
      title: formTitle.trim(),
      description: formDesc.trim() || undefined,
      updatedLabel: formBlocked ? "Blocked" : formAssignee ? "Updated just now" : "No owner yet",
      priority: formPriority,
      blocked: formBlocked,
      subtasks: 0,
      assigneeId: formAssignee || null,
    };
    setBoard((prev) => ({
      ...prev,
      [createStatus]: [newItem, ...prev[createStatus]],
    }));
    setNextNum((n) => n + 1);
    setFormTitle("");
    setFormDesc("");
    setFormPriority("No priority");
    setFormBlocked(false);
    setFormAssignee("");
    setCreateOpen(false);
  };

  const updateSelectedIssue = (patch: Partial<IssueItem>, nextStatus?: StatusId) => {
    if (!selectedIssue) return;
    const { issue, status } = selectedIssue;
    const targetStatus = nextStatus ?? status;
    const updated: IssueItem = { ...issue, ...patch };
    setBoard((prev) => {
      if (targetStatus === status) {
        return {
          ...prev,
          [status]: prev[status].map((i) => (i.id === issue.id ? updated : i)),
        };
      }
      return {
        ...prev,
        [status]: prev[status].filter((i) => i.id !== issue.id),
        [targetStatus]: [updated, ...prev[targetStatus]],
      };
    });
    setSelectedIssue({ issue: updated, status: targetStatus });
  };

  const filterIssue = (item: IssueItem) => {
    if (onlyBlocked && !item.blocked) return false;
    if (priorityFilter !== "All" && item.priority !== priorityFilter) return false;
    return true;
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground shadow-xs">
      {/* Top Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-md border bg-muted/50 text-foreground">
              <FolderKanban className="size-3.5" />
            </span>
            <span className="text-[13.5px] font-semibold">Renewal Forecast Console</span>
            <MoreHorizontal className="size-4 text-muted-foreground" />
          </div>
          <span className="h-4 w-px bg-border" />
          <nav className="flex items-center gap-1">
            {(["Issues", "Cycles", "Modules", "Views", "Pages"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveNav(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[12.5px] font-medium transition-colors",
                  activeNav === tab
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            title="Filter issues"
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-lg border transition-colors",
              onlyBlocked || priorityFilter !== "All"
                ? "border-foreground/30 bg-muted text-foreground"
                : "border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <SlidersHorizontal className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => openCreateDrawer("backlog")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" />
            Add issue
          </button>

          {filterOpen && (
            <div className="absolute top-9 right-0 z-30 w-60 rounded-xl border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
              <div className="mb-2 flex items-center justify-between font-semibold">
                <span>Filters</span>
                {(onlyBlocked || priorityFilter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyBlocked(false);
                      setPriorityFilter("All");
                    }}
                    className="text-[11px] font-normal text-primary hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <label className="mb-2.5 flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-1.5 hover:bg-muted/50">
                <span>Blocked only</span>
                <input
                  type="checkbox"
                  checked={onlyBlocked}
                  onChange={(e) => setOnlyBlocked(e.target.checked)}
                />
              </label>
              <div className="mb-1 text-muted-foreground">Priority</div>
              <div className="flex flex-wrap gap-1">
                {(["All", "High", "Medium", "Low"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriorityFilter(p)}
                    className={cn(
                      "rounded-md border px-2 py-0.5",
                      priorityFilter === p
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:bg-muted"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Subheader + 4 Live KPI Summary Cards */}
      <div className="shrink-0 px-4 pt-2.5 pb-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold">{stats.total} Issues</span>
            {activeNav !== "Issues" && (
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                Viewing {activeNav} scope
              </span>
            )}
            {(onlyBlocked || priorityFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setOnlyBlocked(false);
                  setPriorityFilter("All");
                }}
                className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
              >
                Filtered ×
              </button>
            )}
          </div>
          <span className="text-muted-foreground">Grouped by status</span>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {/* Open issues */}
          <div className="flex items-start justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2.5 shadow-2xs">
            <div>
              <div className="text-[11.5px] font-medium text-muted-foreground">Open issues</div>
              <div className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {stats.openCount}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {stats.total} total on board
              </div>
            </div>
            <span className="inline-flex size-8 items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50/70 text-sky-600 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-400">
              <CircleDot className="size-4" />
            </span>
          </div>

          {/* Active work */}
          <div className="flex items-start justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2.5 shadow-2xs">
            <div>
              <div className="text-[11.5px] font-medium text-muted-foreground">Active work</div>
              <div className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {stats.activeWork}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">In progress or review</div>
            </div>
            <span className="inline-flex size-8 items-center justify-center rounded-lg border border-amber-200/80 bg-amber-50/70 text-amber-600 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-400">
              <TrendingUp className="size-4" />
            </span>
          </div>

          {/* Blocked (clickable quick filter) */}
          <button
            type="button"
            onClick={() => setOnlyBlocked((b) => !b)}
            className={cn(
              "flex items-start justify-between rounded-xl border bg-card px-3.5 py-2.5 text-left shadow-2xs transition-colors",
              onlyBlocked
                ? "border-rose-400 ring-1 ring-rose-400/40"
                : "border-border/80 hover:border-rose-300"
            )}
          >
            <div>
              <div className="text-[11.5px] font-medium text-muted-foreground">Blocked</div>
              <div className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {stats.blockedCount}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">Needs attention</div>
            </div>
            <span className="inline-flex size-8 items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/70 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-400">
              <AlertCircle className="size-4" />
            </span>
          </button>

          {/* Completion */}
          <div className="flex items-start justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2.5 shadow-2xs">
            <div>
              <div className="text-[11.5px] font-medium text-muted-foreground">Completion</div>
              <div className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {stats.completionPct}%
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {stats.assignedPct}% assigned
              </div>
            </div>
            <span className="inline-flex size-8 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50/70 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="min-h-0 flex-1 overflow-x-auto px-4 pb-3.5">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-full gap-3">
            {STATUS_CONFIGS.map((cfg) => {
              const items = board[cfg.id].filter(filterIssue);
              return (
                <div
                  key={cfg.id}
                  className="flex h-full min-h-0 w-[274px] shrink-0 flex-col rounded-xl border border-border/70 bg-muted/35 p-2.5"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={cn("size-2 rounded-full", cfg.dotClass)} />
                      <span className="text-[13px] font-semibold">{cfg.label}</span>
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                        {items.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCreateDrawer(cfg.id)}
                      aria-label={`Add issue to ${cfg.label}`}
                      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <SortableContext
                    id={cfg.id}
                    items={items.map((i) => i.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
                      {items.map((issue) => (
                        <SortableIssueCard
                          key={issue.id}
                          issue={issue}
                          statusConfig={cfg}
                          onSelect={(it, st) => {
                            setCreateOpen(false);
                            setSelectedIssue({ issue: it, status: st });
                          }}
                        />
                      ))}
                      {items.length === 0 && (
                        <div className="flex h-20 items-center justify-center rounded-xl border border-dashed text-xs text-muted-foreground">
                          Drop issue here
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </div>
              );
            })}
          </div>
          <DragOverlay>
            {activeDragData ? (
              <IssueCardView
                issue={activeDragData.issue}
                statusConfig={activeDragData.cfg}
                isOverlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Frame-scoped Create Issue Sheet */}
      {createOpen && (
        <div className="absolute inset-0 z-40 flex justify-end bg-black/20 backdrop-blur-[1.5px]">
          <form
            onSubmit={handleCreateSubmit}
            className="flex h-full w-[380px] flex-col border-l bg-background p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[15px] font-semibold">Create Issue</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Capture the issue details once, then drop it into the current project view with
                  the right defaults already filled in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
              <div>
                <label className="mb-1 block font-medium">Issue title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Summarize the work that needs to happen"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-[13px] outline-none focus:border-ring"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Description</label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Add the issue context, expected behavior, edge cases, or handoff notes"
                  className="w-full resize-none rounded-lg border border-input bg-background p-2.5 text-[12.5px] outline-none focus:border-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium">Status</label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value as StatusId)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  >
                    {STATUS_CONFIGS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as Priority)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="No priority">No priority</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-medium">Assignee</label>
                <select
                  value={formAssignee}
                  onChange={(e) => setFormAssignee(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                >
                  <option value="">Unassigned</option>
                  {ASSIGNEES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 hover:bg-muted/40">
                <span className="font-medium">Mark as Blocked</span>
                <input
                  type="checkbox"
                  checked={formBlocked}
                  onChange={(e) => setFormBlocked(e.target.checked)}
                />
              </label>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
              >
                Create issue
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Frame-scoped Quick Issue Edit Sheet */}
      {selectedIssue && (
        <div className="absolute inset-0 z-40 flex justify-end bg-black/15 backdrop-blur-[1px]">
          <div className="flex h-full w-[350px] flex-col border-l bg-background p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                {selectedIssue.issue.code}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIssue(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <h3 className="mt-2 text-[15px] font-semibold leading-snug">
              {selectedIssue.issue.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {selectedIssue.issue.description ?? "No extra description attached to this issue yet."}
            </p>

            <div className="mt-5 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-muted-foreground">Status</label>
                <select
                  value={selectedIssue.status}
                  onChange={(e) => updateSelectedIssue({}, e.target.value as StatusId)}
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                >
                  {STATUS_CONFIGS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-muted-foreground">Assignee</label>
                <select
                  value={selectedIssue.issue.assigneeId ?? ""}
                  onChange={(e) =>
                    updateSelectedIssue({
                      assigneeId: e.target.value || null,
                      updatedLabel: e.target.value ? "Updated just now" : "No owner yet",
                    })
                  }
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                >
                  <option value="">Unassigned</option>
                  {ASSIGNEES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 hover:bg-muted/40">
                <span className="font-medium">Blocked flag</span>
                <input
                  type="checkbox"
                  checked={Boolean(selectedIssue.issue.blocked)}
                  onChange={(e) =>
                    updateSelectedIssue({
                      blocked: e.target.checked,
                      updatedLabel: e.target.checked ? "Blocked" : "Updated just now",
                    })
                  }
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
