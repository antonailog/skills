// 自建仿制：参考 https://shadcnuikit.com/dashboard/apps/kanban，不是原作代码
// 迷你应用框（1500x560）内自建 Board / List / Table 三视图、@dnd-kit 列与卡片双轴拖拽、SVG 环形进度徽标、搜索筛选及框内新建/分配成员弹层。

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
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  Check,
  CircleDot,
  Flag,
  GripVertical,
  ListFilter,
  MessageSquare,
  Paperclip,
  Plus,
  PlusCircle,
  Search,
  Users,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type Priority = "High" | "Medium" | "Low";
type ViewMode = "board" | "list" | "table";

interface Member {
  id: string;
  name: string;
  email: string;
  initials: string;
  bg: string;
  fg: string;
}

interface TaskItem {
  id: string;
  title: string;
  description: string;
  progress: number;
  priority: Priority;
  dueDate: string;
  attachments: number;
  comments: number;
  assignees: string[];
}

interface ColumnDef {
  id: string;
  title: string;
  tasks: TaskItem[];
}

const MEMBERS: Member[] = [
  { id: "m1", name: "Emma Johnson", email: "emma.johnson@acme.com", initials: "EJ", bg: "#1e293b", fg: "#f8fafc" },
  { id: "m2", name: "Daniel Smith", email: "daniel.smith@acme.com", initials: "DS", bg: "#0f766e", fg: "#f0fdfa" },
  { id: "m3", name: "Lucas Brown", email: "lucas.brown@acme.com", initials: "LB", bg: "#1d4ed8", fg: "#eff6ff" },
  { id: "m4", name: "Sophia Reyes", email: "sophia.reyes@acme.com", initials: "SR", bg: "#9333ea", fg: "#faf5ff" },
  { id: "m5", name: "Mia Williams", email: "mia.williams@acme.com", initials: "MW", bg: "#be185d", fg: "#fdf2f8" },
  { id: "m6", name: "Jack Lewis", email: "jack.lewis@acme.com", initials: "JL", bg: "#b45309", fg: "#fffbeb" },
];

const INITIAL_COLUMNS: ColumnDef[] = [
  {
    id: "backlog",
    title: "Backlog",
    tasks: [
      {
        id: "sk-1",
        title: "Integrate Stripe payment gateway",
        description: "Set up and configure Stripe API for handling credit card transactions.",
        progress: 33,
        priority: "High",
        dueDate: "Dec 21",
        attachments: 2,
        comments: 2,
        assignees: ["m1", "m2"],
      },
      {
        id: "sk-2",
        title: "Redesign marketing homepage",
        description: "Update the homepage with the new brand colors, typography, and hero section.",
        progress: 0,
        priority: "Medium",
        dueDate: "Dec 26",
        attachments: 1,
        comments: 1,
        assignees: ["m3", "m4"],
      },
      {
        id: "sk-3",
        title: "Set up automated backups",
        description: "Implement daily database backups with secure cloud storage.",
        progress: 33,
        priority: "Low",
        dueDate: "Dec 29",
        attachments: 0,
        comments: 3,
        assignees: ["m5", "m6"],
      },
      {
        id: "sk-4",
        title: "Implement blog search functionality",
        description: "Add a search bar to filter blog posts by title and tags.",
        progress: 0,
        priority: "Medium",
        dueDate: "Dec 30",
        attachments: 1,
        comments: 0,
        assignees: ["m2", "m3"],
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    tasks: [
      {
        id: "sk-5",
        title: "Dark mode toggle implementation",
        description: "Allow users to switch between light and dark themes in settings.",
        progress: 33,
        priority: "High",
        dueDate: "Dec 19",
        attachments: 1,
        comments: 2,
        assignees: ["m1", "m3"],
      },
      {
        id: "sk-6",
        title: "Database schema refactoring",
        description: "Normalize tables and improve query performance for large datasets.",
        progress: 67,
        priority: "Medium",
        dueDate: "Dec 20",
        attachments: 2,
        comments: 1,
        assignees: ["m6", "m1"],
      },
      {
        id: "sk-7",
        title: "Accessibility improvements",
        description: "Ensure the platform meets WCAG 2.1 AA accessibility standards.",
        progress: 50,
        priority: "Low",
        dueDate: "Dec 23",
        attachments: 1,
        comments: 1,
        assignees: ["m5", "m4"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        id: "sk-8",
        title: "Set up CI/CD pipeline",
        description: "Automate deployment process using GitHub Actions and Vercel.",
        progress: 100,
        priority: "High",
        dueDate: "Dec 13",
        attachments: 1,
        comments: 2,
        assignees: ["m4", "m5"],
      },
      {
        id: "sk-9",
        title: "Initial project setup",
        description: "Create project structure, install dependencies, and configure ESLint/Prettier.",
        progress: 100,
        priority: "Medium",
        dueDate: "Dec 11",
        attachments: 0,
        comments: 1,
        assignees: ["m2", "m1"],
      },
    ],
  },
];

const PRIORITY_DOT: Record<Priority, string> = {
  High: "bg-rose-500",
  Medium: "bg-amber-500",
  Low: "bg-slate-400",
};

function MemberAvatar({ memberId, size = "sm" }: { memberId: string; size?: "xs" | "sm" | "md" }) {
  const member = MEMBERS.find((m) => m.id === memberId) ?? MEMBERS[0];
  const dim = size === "xs" ? "size-5 text-[9px]" : size === "sm" ? "size-6 text-[10px]" : "size-7 text-[11px]";
  return (
    <span
      title={member.name}
      style={{ backgroundColor: member.bg, color: member.fg }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-background select-none",
        dim
      )}
    >
      {member.initials}
    </span>
  );
}

function ProgressRingPill({
  progress,
  onClick,
}: {
  progress: number;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const r = 6;
  const c = 2 * Math.PI * r;
  const offset = c - (progress / 100) * c;
  const isComplete = progress >= 100;

  return (
    <button
      type="button"
      onClick={onClick}
      title="点击步进进度"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors hover:bg-muted/60",
        isComplete
          ? "border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "border-border bg-background text-muted-foreground"
      )}
    >
      <svg className="size-3.5 -rotate-90" viewBox="0 0 16 16" aria-hidden="true">
        <circle
          cx="8"
          cy="8"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-muted-foreground/20"
        />
        {progress > 0 && (
          <circle
            cx="8"
            cy="8"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={isComplete ? "text-emerald-500" : "text-foreground"}
          />
        )}
      </svg>
      <span className="tabular-nums">{progress}%</span>
    </button>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground/85">
      <span className={cn("size-1.5 rounded-full", PRIORITY_DOT[priority])} />
      {priority}
    </span>
  );
}

function TaskCardContent({
  task,
  onCycleProgress,
  isDraggingOverlay,
}: {
  task: TaskItem;
  onCycleProgress?: (taskId: string) => void;
  isDraggingOverlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 bg-card text-card-foreground shadow-2xs transition-shadow",
        isDraggingOverlay ? "shadow-lg ring-2 ring-primary/20 rotate-[1deg]" : "hover:border-border hover:shadow-xs"
      )}
    >
      <div className="p-3.5 pb-3">
        <h4 className="text-[13.5px] font-semibold leading-snug text-foreground">{task.title}</h4>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
          {task.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex -space-x-1.5">
            {task.assignees.map((id) => (
              <MemberAvatar key={id} memberId={id} size="sm" />
            ))}
          </div>
          <ProgressRingPill
            progress={task.progress}
            onClick={(e) => {
              e.stopPropagation();
              onCycleProgress?.(task.id);
            }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border/70 px-3.5 py-2.5 text-[11.5px] text-muted-foreground">
        <div className="flex items-center gap-2.5">
          <PriorityBadge priority={task.priority} />
          <span className="inline-flex items-center gap-1 text-[11.5px]">
            <Calendar className="size-3.5 text-muted-foreground/80" />
            {task.dueDate}
          </span>
        </div>
        <div className="flex items-center gap-2.5 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Paperclip className="size-3.5 text-muted-foreground/75" />
            {task.attachments}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="size-3.5 text-muted-foreground/75" />
            {task.comments}
          </span>
        </div>
      </div>
    </div>
  );
}

function SortableTaskCard({
  task,
  columnId,
  onCycleProgress,
}: {
  task: TaskItem;
  columnId: string;
  onCycleProgress: (taskId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", task, columnId },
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
      <TaskCardContent task={task} onCycleProgress={onCycleProgress} />
    </div>
  );
}

function SortableColumn({
  column,
  tasks,
  onOpenAdd,
  onCycleProgress,
}: {
  column: ColumnDef;
  tasks: TaskItem[];
  onOpenAdd: (colId: string) => void;
  onCycleProgress: (taskId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: "column", column },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex h-full min-h-0 min-w-[300px] flex-1 flex-col rounded-xl border border-border/60 bg-muted/45 p-2.5 dark:bg-muted/25",
        isDragging && "opacity-45 ring-2 ring-primary/25"
      )}
    >
      <div className="mb-2.5 flex items-center justify-between px-1 py-0.5">
        <div className="flex items-center gap-2">
          <h3 className="text-[13.5px] font-semibold text-foreground">{column.title}</h3>
          <span className="text-[12px] font-medium text-muted-foreground tabular-nums">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Drag ${column.title} column`}
            {...attributes}
            {...listeners}
            className="inline-flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Add task to ${column.title}`}
            onClick={() => onOpenAdd(column.id)}
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              columnId={column.id}
              onCycleProgress={onCycleProgress}
            />
          ))}
          {tasks.length === 0 && (
            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border/80 text-xs text-muted-foreground">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export default function ShadcnUIKitKanbanAppDemo() {
  const [columns, setColumns] = React.useState<ColumnDef[]>(INITIAL_COLUMNS);
  const [view, setView] = React.useState<ViewMode>("board");
  const [search, setSearch] = React.useState("");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [filterStatus, setFilterStatus] = React.useState<string>("all");
  const [filterPriority, setFilterPriority] = React.useState<Priority | "all">("all");
  const [filterAssignee, setFilterAssignee] = React.useState<string>("all");

  const [assignModalOpen, setAssignModalOpen] = React.useState(false);
  const [memberSearch, setMemberSearch] = React.useState("");
  const [teamIds, setTeamIds] = React.useState<string[]>(["m1", "m2", "m3"]);

  const [addModalCol, setAddModalCol] = React.useState<string | null>(null);
  const [newTitle, setNewTitle] = React.useState("");
  const [newDesc, setNewDesc] = React.useState("");
  const [newPriority, setNewPriority] = React.useState<Priority>("Medium");
  const [newDue, setNewDue] = React.useState("Dec 28");

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [activeType, setActiveType] = React.useState<"column" | "task" | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findColumnByTaskId = React.useCallback(
    (id: string) => columns.find((col) => col.tasks.some((t) => t.id === id)),
    [columns]
  );

  const activeTask = React.useMemo(() => {
    if (!activeId || activeType !== "task") return null;
    for (const col of columns) {
      const found = col.tasks.find((t) => t.id === activeId);
      if (found) return found;
    }
    return null;
  }, [activeId, activeType, columns]);

  const activeColumn = React.useMemo(() => {
    if (!activeId || activeType !== "column") return null;
    return columns.find((c) => c.id === activeId) ?? null;
  }, [activeId, activeType, columns]);

  const handleDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type as "column" | "task" | undefined;
    setActiveId(String(event.active.id));
    setActiveType(type ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeData = active.data.current;
    if (activeData?.type !== "task") return;

    const aId = String(active.id);
    const oId = String(over.id);

    const sourceCol = findColumnByTaskId(aId);
    const targetCol = columns.find((c) => c.id === oId) ?? findColumnByTaskId(oId);
    if (!sourceCol || !targetCol || sourceCol.id === targetCol.id) return;

    setColumns((prev) => {
      const src = prev.find((c) => c.id === sourceCol.id);
      const dst = prev.find((c) => c.id === targetCol.id);
      if (!src || !dst) return prev;
      const taskIdx = src.tasks.findIndex((t) => t.id === aId);
      if (taskIdx === -1) return prev;
      const movingTask = src.tasks[taskIdx];
      const updatedTask: TaskItem = {
        ...movingTask,
        progress: dst.id === "done" ? 100 : movingTask.progress === 100 ? 50 : movingTask.progress,
      };
      const overTaskIdx = dst.tasks.findIndex((t) => t.id === oId);
      const insertAt = overTaskIdx >= 0 ? overTaskIdx : dst.tasks.length;

      return prev.map((col) => {
        if (col.id === src.id) {
          return { ...col, tasks: col.tasks.filter((t) => t.id !== aId) };
        }
        if (col.id === dst.id) {
          const nextTasks = [...col.tasks];
          nextTasks.splice(insertAt, 0, updatedTask);
          return { ...col, tasks: nextTasks };
        }
        return col;
      });
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveType(null);
    if (!over) return;

    const aId = String(active.id);
    const oId = String(over.id);
    if (aId === oId) return;

    if (active.data.current?.type === "column") {
      setColumns((prev) => {
        const oldIdx = prev.findIndex((c) => c.id === aId);
        const newIdx = prev.findIndex((c) => c.id === oId);
        if (oldIdx === -1 || newIdx === -1) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
      return;
    }

    const col = findColumnByTaskId(aId);
    const overCol = findColumnByTaskId(oId);
    if (col && overCol && col.id === overCol.id) {
      setColumns((prev) =>
        prev.map((c) => {
          if (c.id !== col.id) return c;
          const oldIdx = c.tasks.findIndex((t) => t.id === aId);
          const newIdx = c.tasks.findIndex((t) => t.id === oId);
          if (oldIdx === -1 || newIdx === -1) return c;
          return { ...c, tasks: arrayMove(c.tasks, oldIdx, newIdx) };
        })
      );
    }
  };

  const cycleProgress = (taskId: string) => {
    const steps = [0, 33, 50, 67, 100];
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        tasks: col.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const next = steps[(steps.indexOf(t.progress) + 1) % steps.length] ?? 0;
          return { ...t, progress: next };
        }),
      }))
    );
  };

  const moveTaskToColumn = (taskId: string, targetColId: string) => {
    setColumns((prev) => {
      let moved: TaskItem | null = null;
      const stripped = prev.map((col) => {
        const found = col.tasks.find((t) => t.id === taskId);
        if (found) moved = found;
        return { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) };
      });
      if (!moved) return prev;
      const finalTask: TaskItem = {
        ...(moved as TaskItem),
        progress: targetColId === "done" ? 100 : (moved as TaskItem).progress === 100 ? 50 : (moved as TaskItem).progress,
      };
      return stripped.map((col) =>
        col.id === targetColId ? { ...col, tasks: [...col.tasks, finalTask] } : col
      );
    });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModalCol || !newTitle.trim()) return;
    const task: TaskItem = {
      id: `sk-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || "Newly created task item for the sprint backlog.",
      progress: addModalCol === "done" ? 100 : 0,
      priority: newPriority,
      dueDate: newDue.trim() || "Dec 28",
      attachments: 0,
      comments: 0,
      assignees: [teamIds[0] ?? "m1", teamIds[1] ?? "m2"],
    };
    setColumns((prev) =>
      prev.map((col) => (col.id === addModalCol ? { ...col, tasks: [task, ...col.tasks] } : col))
    );
    setNewTitle("");
    setNewDesc("");
    setNewPriority("Medium");
    setAddModalCol(null);
  };

  const activeFilterCount =
    (filterStatus !== "all" ? 1 : 0) +
    (filterPriority !== "all" ? 1 : 0) +
    (filterAssignee !== "all" ? 1 : 0);

  const filteredColumns = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return columns
      .filter((col) => filterStatus === "all" || col.id === filterStatus)
      .map((col) => ({
        ...col,
        tasks: col.tasks.filter((t) => {
          if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
            return false;
          }
          if (filterPriority !== "all" && t.priority !== filterPriority) return false;
          if (filterAssignee !== "all" && !t.assignees.includes(filterAssignee)) return false;
          return true;
        }),
      }));
  }, [columns, search, filterStatus, filterPriority, filterAssignee]);

  const flatRows = React.useMemo(
    () => filteredColumns.flatMap((col) => col.tasks.map((task) => ({ col, task }))),
    [filteredColumns]
  );

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground shadow-xs">
      {/* Header Row */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2.5">
        <h2 className="text-[18px] font-semibold tracking-tight">Kanban Board</h2>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center">
            <div className="flex -space-x-2">
              {teamIds.slice(0, 3).map((id) => (
                <MemberAvatar key={id} memberId={id} size="md" />
              ))}
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-muted text-[10.5px] font-semibold text-muted-foreground ring-2 ring-background">
                +{10 + teamIds.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              title="Assign users"
              className="ml-1.5 inline-flex size-7 items-center justify-center rounded-full border border-border bg-background text-foreground/80 transition-colors hover:bg-muted"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setAddModalCol(columns[0]?.id ?? "backlog")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <PlusCircle className="size-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* View Switcher & Search/Filters Toolbar */}
      <div className="relative flex items-center justify-between gap-3 px-5 pb-3.5">
        <div className="inline-flex items-center rounded-lg bg-muted p-0.5">
          {(
            [
              { key: "board", label: "Board" },
              { key: "list", label: "List" },
              { key: "table", label: "Table" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setView(tab.key)}
              className={cn(
                "rounded-md px-3 py-1 text-[12.5px] font-medium transition-all",
                view === tab.key
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="h-8 w-full rounded-lg border border-input bg-background pr-7 pl-8 text-[12.5px] outline-none placeholder:text-muted-foreground focus:border-ring"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
                filterOpen || activeFilterCount > 0
                  ? "border-foreground/30 bg-muted text-foreground"
                  : "border-input bg-background text-foreground hover:bg-muted/60"
              )}
            >
              <ListFilter className="size-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] text-background">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filterOpen && (
              <div className="absolute top-9 right-0 z-30 w-64 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">Filter attributes</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterStatus("all");
                        setFilterPriority("all");
                        setFilterAssignee("all");
                      }}
                      className="text-[11px] font-medium text-primary hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="mb-1 flex items-center gap-1.5 font-medium text-muted-foreground">
                      <CircleDot className="size-3.5" /> Status
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setFilterStatus("all")}
                        className={cn(
                          "rounded-md border px-2 py-0.5",
                          filterStatus === "all" ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                        )}
                      >
                        All
                      </button>
                      {columns.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFilterStatus(c.id)}
                          className={cn(
                            "rounded-md border px-2 py-0.5",
                            filterStatus === c.id ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                          )}
                        >
                          {c.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center gap-1.5 font-medium text-muted-foreground">
                      <Flag className="size-3.5" /> Priority
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(["all", "High", "Medium", "Low"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setFilterPriority(p)}
                          className={cn(
                            "rounded-md border px-2 py-0.5",
                            filterPriority === p ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                          )}
                        >
                          {p === "all" ? "All" : p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center gap-1.5 font-medium text-muted-foreground">
                      <Users className="size-3.5" /> Assignee
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setFilterAssignee("all")}
                        className={cn(
                          "rounded-md border px-2 py-0.5",
                          filterAssignee === "all" ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                        )}
                      >
                        Anyone
                      </button>
                      {MEMBERS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setFilterAssignee(m.id)}
                          className={cn(
                            "rounded-md border px-2 py-0.5",
                            filterAssignee === m.id ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                          )}
                        >
                          {m.name.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="min-h-0 flex-1 overflow-hidden px-5 pb-4">
        {view === "board" && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredColumns.map((c) => c.id)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex h-full gap-4 overflow-x-auto pb-1">
                {filteredColumns.map((col) => (
                  <SortableColumn
                    key={col.id}
                    column={col}
                    tasks={col.tasks}
                    onOpenAdd={setAddModalCol}
                    onCycleProgress={cycleProgress}
                  />
                ))}
              </div>
            </SortableContext>
            <DragOverlay>
              {activeTask ? <TaskCardContent task={activeTask} isDraggingOverlay /> : null}
              {activeColumn ? (
                <div className="w-[332px] rounded-xl border bg-muted/85 p-3 shadow-xl backdrop-blur-xs">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                    {activeColumn.title}
                    <span className="text-xs text-muted-foreground">{activeColumn.tasks.length}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Moving column ({activeColumn.tasks.length} tasks)
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}

        {view === "list" && (
          <div className="h-full overflow-y-auto rounded-xl border border-border/80 bg-card">
            {filteredColumns.map((col, idx) => (
              <div key={col.id} className={cn(idx > 0 && "border-t border-border/70")}>
                <div className="flex items-center justify-between bg-muted/45 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold">{col.title}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{col.tasks.length}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddModalCol(col.id)}
                    className="text-muted-foreground hover:text-foreground"
                    title={`Add to ${col.title}`}
                  >
                    <PlusCircle className="size-4" />
                  </button>
                </div>
                <div className="divide-y divide-border/60">
                  {col.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/30"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={cn(
                            "mt-1.5 size-2 shrink-0 rounded-full",
                            PRIORITY_DOT[task.priority]
                          )}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-medium text-foreground">
                            {task.title}
                          </div>
                          <div className="truncate text-[12px] text-muted-foreground">
                            {task.description}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-3.5" />
                          {task.dueDate}
                        </span>
                        <div className="flex -space-x-1.5">
                          {task.assignees.map((id) => (
                            <MemberAvatar key={id} memberId={id} size="sm" />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => cycleProgress(task.id)}
                          className="w-10 text-right font-medium tabular-nums hover:text-foreground"
                        >
                          {task.progress}%
                        </button>
                      </div>
                    </div>
                  ))}
                  {col.tasks.length === 0 && (
                    <div className="px-4 py-4 text-xs text-muted-foreground">No matching tasks.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {view === "table" && (
          <div className="h-full overflow-auto rounded-xl border border-border/80 bg-card">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 z-10 border-b bg-muted/50 text-[12px] font-medium text-muted-foreground backdrop-blur-xs">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Task</th>
                  <th className="w-32 px-3 py-2.5 font-medium">Status</th>
                  <th className="w-28 px-3 py-2.5 font-medium">Priority</th>
                  <th className="w-28 px-3 py-2.5 font-medium">Assignees</th>
                  <th className="w-24 px-3 py-2.5 font-medium">Due date</th>
                  <th className="w-40 px-4 py-2.5 font-medium">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {flatRows.map(({ col, task }) => (
                  <tr key={task.id} className="transition-colors hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{task.title}</div>
                      <div className="max-w-md truncate text-[12px] text-muted-foreground">
                        {task.description}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={col.id}
                        onChange={(e) => moveTaskToColumn(task.id, e.target.value)}
                        className="rounded-md border border-transparent bg-transparent py-0.5 text-[12.5px] font-medium text-foreground outline-none hover:border-border focus:border-ring"
                      >
                        {columns.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex -space-x-1.5">
                        {task.assignees.map((id) => (
                          <MemberAvatar key={id} memberId={id} size="sm" />
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[12.5px] text-muted-foreground">{task.dueDate}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => cycleProgress(task.id)}
                        className="flex w-full items-center gap-2.5"
                      >
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-foreground transition-all"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-[12px] text-muted-foreground tabular-nums">
                          {task.progress}%
                        </span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Frame-scoped Assign Users Modal */}
      {assignModalOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-[2px]">
          <div className="w-[380px] rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">Assign Users</h3>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="relative mb-2.5">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search user..."
                className="h-8 w-full rounded-lg border border-input bg-muted/40 pr-3 pl-8 text-xs outline-none focus:border-ring"
              />
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {MEMBERS.filter((m) =>
                m.name.toLowerCase().includes(memberSearch.trim().toLowerCase())
              ).map((m) => {
                const selected = teamIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setTeamIds((prev) =>
                        prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id]
                      )
                    }
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-muted/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar memberId={m.id} size="md" />
                      <div>
                        <div className="text-[13px] font-medium leading-tight">{m.name}</div>
                        <div className="text-[11.5px] text-muted-foreground">{m.email}</div>
                      </div>
                    </div>
                    {selected && <Check className="size-4 text-foreground" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-3">
              <span className="text-xs text-muted-foreground">Select the users to add to this role.</span>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Frame-scoped Add Task Modal */}
      {addModalCol && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-[2px]">
          <form
            onSubmit={handleCreateTask}
            className="w-[400px] rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">Add Task</h3>
              <button
                type="button"
                onClick={() => setAddModalCol(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="mb-1 block font-medium">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Build webhook retry queue"
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-[13px] outline-none focus:border-ring"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short implementation details..."
                  className="w-full resize-none rounded-lg border border-input bg-background p-2.5 text-[12.5px] outline-none focus:border-ring"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block font-medium">Column</label>
                  <select
                    value={addModalCol}
                    onChange={(e) => setAddModalCol(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {columns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Due date</label>
                  <input
                    type="text"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalCol(null)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
              >
                Create task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
