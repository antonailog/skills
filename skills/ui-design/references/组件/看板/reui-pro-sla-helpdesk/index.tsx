// 自建仿制：参考 https://reui.io/blocks/application/kanban-board，不是原作代码
// 还原 ReUI Pro Kanban Board 6（Support Escalations SLA 倒计时看板）：6 列双轴拖拽、按剩余时限/列状态自动切换红黄蓝/暂停/达标边框与计时胶囊、筛选弹层、列底快建与工单详情抽屉，适配 560px 迷你应用框。

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock,
  Filter,
  GripVertical,
  MessageSquare,
  Plus,
  RotateCcw,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  AGENT_MAP,
  COLUMNS_META,
  INITIAL_COLUMN_ORDER,
  INITIAL_TICKETS,
  SUPPORT_AGENTS,
  formatSlaDuration,
  getTicketSlaTier,
  type ColumnId,
  type SlaTier,
  type SupportTicket,
  type TicketPriority,
} from "./data";
import "./styles.css";

const PRIORITIES: TicketPriority[] = ["Urgent", "High", "Normal", "Low"];
const SLA_TIERS: { key: SlaTier; label: string }[] = [
  { key: "critical", label: "Critical (<45m)" },
  { key: "warning", label: "Warning (<2.5h)" },
  { key: "healthy", label: "Healthy" },
  { key: "paused", label: "Paused" },
  { key: "met", label: "Met" },
];

function ColumnIcon({ columnId }: { columnId: ColumnId }) {
  switch (columnId) {
    case "new":
      return <CircleDot className="size-3.5 shrink-0 text-sky-500" />;
    case "needs-reply":
      return <MessageSquare className="size-3.5 shrink-0 text-indigo-500" />;
    case "engineering":
      return <Wrench className="size-3.5 shrink-0 text-violet-500" />;
    case "waiting-customer":
      return <Clock className="size-3.5 shrink-0 text-sky-500" />;
    case "sla-risk":
      return <AlertTriangle className="size-3.5 shrink-0 text-red-500" />;
    case "resolved":
      return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />;
  }
}

function priorityDotClass(priority: TicketPriority): string {
  switch (priority) {
    case "Urgent":
      return "bg-rose-500";
    case "High":
      return "bg-amber-500";
    case "Normal":
      return "bg-sky-500";
    case "Low":
      return "bg-slate-400";
  }
}

function cardBorderClass(tier: SlaTier): string {
  switch (tier) {
    case "critical":
      return "border-rose-300/90 hover:border-rose-400 dark:border-rose-500/50 dark:hover:border-rose-400/70";
    case "warning":
      return "border-amber-300/90 hover:border-amber-400 dark:border-amber-500/45 dark:hover:border-amber-400/70";
    case "healthy":
    case "paused":
    case "met":
      return "border-border/80 hover:border-border dark:border-border/70";
  }
}

function slaPillClass(tier: SlaTier): string {
  switch (tier) {
    case "critical":
      return "border-rose-200 bg-rose-50/90 text-rose-600 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300";
    case "warning":
      return "border-amber-200 bg-amber-50/90 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300";
    case "healthy":
      return "border-sky-200 bg-sky-50/90 text-sky-600 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300";
    case "paused":
      return "border-border bg-muted/60 text-muted-foreground";
    case "met":
      return "border-emerald-200 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300";
  }
}

function TicketCardSurface({
  ticket,
  isDraggingOverlay = false,
  onClick,
}: {
  ticket: SupportTicket;
  isDraggingOverlay?: boolean;
  onClick?: () => void;
}) {
  const tier = getTicketSlaTier(ticket);
  const agent = AGENT_MAP[ticket.assigneeId] ?? SUPPORT_AGENTS[0];
  const slaLabel =
    tier === "paused"
      ? "Paused"
      : tier === "met"
        ? "Met"
        : formatSlaDuration(ticket.slaMinutes);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group/card select-none rounded-[10px] border bg-card p-3 text-left transition-all",
        cardBorderClass(tier),
        isDraggingOverlay
          ? "rotate-[1.2deg] shadow-xl ring-1 ring-foreground/10"
          : "shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
      )}
    >
      {/* Top row: ticket code + priority badge */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-tight text-muted-foreground tabular-nums">
          {ticket.code}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background px-1.5 py-0.5 text-[11px] font-medium leading-none text-foreground">
          <span
            className={cn(
              "size-1.5 rounded-full",
              priorityDotClass(ticket.priority)
            )}
          />
          {ticket.priority}
        </span>
      </div>

      {/* Title & customer */}
      <h4 className="mt-1.5 line-clamp-2 text-[13px] font-semibold leading-[1.35] text-foreground">
        {ticket.title}
      </h4>
      <p className="mt-1 truncate text-[12px] text-muted-foreground">
        {ticket.requester}
      </p>

      {/* Bottom row: assignee + SLA timer pill */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ring-1",
              agent.avatarBg,
              agent.avatarRing
            )}
          >
            {agent.initials}
          </span>
          <span className="truncate text-[12px] font-medium text-foreground">
            {agent.name}
          </span>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight tabular-nums",
            slaPillClass(tier)
          )}
        >
          <Clock className="size-3 shrink-0 opacity-85" />
          {slaLabel}
        </span>
      </div>
    </div>
  );
}

function SortableTicketCard({
  ticket,
  onSelect,
}: {
  ticket: SupportTicket;
  onSelect: (ticket: SupportTicket) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: ticket.id,
    data: { type: "ticket", ticket },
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
      className={cn(
        "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-35"
      )}
    >
      <TicketCardSurface ticket={ticket} onClick={() => onSelect(ticket)} />
    </div>
  );
}

function HelpdeskColumn({
  columnId,
  tickets,
  onSelectTicket,
  onQuickAdd,
  onOpenComposer,
  isOverlay = false,
}: {
  columnId: ColumnId;
  tickets: SupportTicket[];
  onSelectTicket: (ticket: SupportTicket) => void;
  onQuickAdd: (columnId: ColumnId, title: string, priority: TicketPriority) => void;
  onOpenComposer: (columnId: ColumnId) => void;
  isOverlay?: boolean;
}) {
  const meta = COLUMNS_META[columnId];
  const [addingInline, setAddingInline] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftPriority, setDraftPriority] =
    React.useState<TicketPriority>("High");

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `col:${columnId}`,
    data: { type: "column", columnId },
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop:${columnId}`,
    data: { type: "column-drop", columnId },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSubmitInline = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    onQuickAdd(columnId, trimmed, draftPriority);
    setDraftTitle("");
    setAddingInline(false);
  };

  return (
    <section
      ref={setSortableRef}
      style={style}
      aria-label={`${meta.title}: ${meta.subtitle}`}
      className={cn(
        "group/col flex max-h-full w-[274px] shrink-0 flex-col rounded-xl border border-border/70 bg-muted/35 p-2 transition-colors dark:bg-muted/20",
        isOver && "border-primary/40 bg-muted/60",
        isDragging && "opacity-40",
        isOverlay && "shadow-xl ring-1 ring-foreground/10"
      )}
    >
      {/* Column header */}
      <div className="mb-2 flex items-center justify-between gap-1.5 px-1.5 pt-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <ColumnIcon columnId={columnId} />
          <h3 className="truncate text-[13px] font-semibold text-foreground">
            {meta.title}
          </h3>
          <span className="ml-0.5 text-[12px] font-medium text-muted-foreground tabular-nums">
            {tickets.length}
          </span>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/col:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            aria-label={`Add ticket to ${meta.title}`}
            onClick={() => onOpenComposer(columnId)}
            className="inline-flex size-6 items-center justify-center rounded-md border border-transparent text-muted-foreground hover:border-border hover:bg-background hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Drag ${meta.title} column`}
            {...attributes}
            {...listeners}
            className="inline-flex size-6 cursor-grab items-center justify-center rounded-md border border-transparent text-muted-foreground hover:border-border hover:bg-background hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Cards container */}
      <div
        ref={setDropRef}
        className="reui-pro-sla-helpdesk-scroll flex min-h-[60px] flex-1 flex-col gap-2 overflow-y-auto px-0.5 pb-1"
      >
        <SortableContext
          items={tickets.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tickets.map((ticket) => (
            <SortableTicketCard
              key={ticket.id}
              ticket={ticket}
              onSelect={onSelectTicket}
            />
          ))}
        </SortableContext>

        {tickets.length === 0 && (
          <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/70 text-xs text-muted-foreground">
            Drop tickets here
          </div>
        )}
      </div>

      {/* Footer quick add */}
      <div className="mt-1.5 shrink-0">
        {addingInline ? (
          <form
            onSubmit={handleSubmitInline}
            className="space-y-2 rounded-lg border bg-card p-2 shadow-xs"
          >
            <Input
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Ticket subject..."
              className="h-7 text-xs"
            />
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDraftPriority(p)}
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                      draftPriority === p
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-1">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setAddingInline(false);
                  setDraftTitle("");
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="xs">
                Add
              </Button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingInline(true)}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-transparent text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground"
          >
            <Plus className="size-3.5" />
            Add ticket
          </button>
        )}
      </div>
    </section>
  );
}

export default function ReuiProSlaHelpdeskDemo() {
  const [columnOrder, setColumnOrder] =
    React.useState<ColumnId[]>(INITIAL_COLUMN_ORDER);
  const [tickets, setTickets] =
    React.useState<SupportTicket[]>(INITIAL_TICKETS);
  const [nextCodeNum, setNextCodeNum] = React.useState(10484);

  // Filters state
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [priorityFilter, setPriorityFilter] = React.useState<TicketPriority[]>(
    []
  );
  const [slaFilter, setSlaFilter] = React.useState<SlaTier[]>([]);
  const [assigneeFilter, setAssigneeFilter] = React.useState<string | null>(
    null
  );

  // Selected ticket inspector & New Ticket drawer (both in-frame absolute panels)
  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(
    null
  );
  const [composerColumn, setComposerColumn] = React.useState<ColumnId | null>(
    null
  );
  const [newTitle, setNewTitle] = React.useState("");
  const [newRequester, setNewRequester] = React.useState(
    "Claire Lin at Horizon Corp"
  );
  const [newPriority, setNewPriority] = React.useState<TicketPriority>("High");
  const [newAssignee, setNewAssignee] = React.useState("maya");
  const [newSlaMins, setNewSlaMins] = React.useState("60");

  // Active DnD entity
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeFilterCount =
    priorityFilter.length + slaFilter.length + (assigneeFilter ? 1 : 0);

  const filteredTickets = React.useMemo(() => {
    return tickets.filter((t) => {
      if (priorityFilter.length > 0 && !priorityFilter.includes(t.priority)) {
        return false;
      }
      if (slaFilter.length > 0 && !slaFilter.includes(getTicketSlaTier(t))) {
        return false;
      }
      if (assigneeFilter && t.assigneeId !== assigneeFilter) {
        return false;
      }
      return true;
    });
  }, [tickets, priorityFilter, slaFilter, assigneeFilter]);

  const ticketsByColumn = React.useMemo(() => {
    const map: Record<ColumnId, SupportTicket[]> = {
      new: [],
      "needs-reply": [],
      engineering: [],
      "waiting-customer": [],
      "sla-risk": [],
      resolved: [],
    };
    for (const t of filteredTickets) {
      map[t.columnId].push(t);
    }
    return map;
  }, [filteredTickets]);

  const selectedTicket = React.useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const resolveColumnId = (id: string): ColumnId | null => {
    if (id.startsWith("col:")) return id.slice(4) as ColumnId;
    if (id.startsWith("drop:")) return id.slice(5) as ColumnId;
    const found = tickets.find((t) => t.id === id);
    return found ? found.columnId : null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeStr = String(active.id);
    const overStr = String(over.id);

    if (activeStr.startsWith("col:")) return;

    const sourceCol = resolveColumnId(activeStr);
    const targetCol = resolveColumnId(overStr);
    if (!sourceCol || !targetCol || sourceCol === targetCol) return;

    setTickets((prev) => {
      const movingIdx = prev.findIndex((t) => t.id === activeStr);
      if (movingIdx === -1) return prev;
      const updated = [...prev];
      const [moving] = updated.splice(movingIdx, 1);
      const nextTicket: SupportTicket = { ...moving, columnId: targetCol };
      const overTicketIdx = updated.findIndex((t) => t.id === overStr);
      if (overTicketIdx >= 0) {
        updated.splice(overTicketIdx, 0, nextTicket);
      } else {
        updated.push(nextTicket);
      }
      return updated;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const activeStr = String(active.id);
    const overStr = String(over.id);

    // Column reordering
    if (activeStr.startsWith("col:")) {
      const fromCol = activeStr.slice(4) as ColumnId;
      const toCol = resolveColumnId(overStr);
      if (toCol && fromCol !== toCol) {
        setColumnOrder((prev) => {
          const oldIdx = prev.indexOf(fromCol);
          const newIdx = prev.indexOf(toCol);
          if (oldIdx === -1 || newIdx === -1) return prev;
          return arrayMove(prev, oldIdx, newIdx);
        });
      }
      return;
    }

    // Within-column ticket reordering
    if (activeStr !== overStr && !overStr.startsWith("col:") && !overStr.startsWith("drop:")) {
      setTickets((prev) => {
        const oldIdx = prev.findIndex((t) => t.id === activeStr);
        const newIdx = prev.findIndex((t) => t.id === overStr);
        if (oldIdx === -1 || newIdx === -1) return prev;
        if (prev[oldIdx].columnId !== prev[newIdx].columnId) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
    }
  };

  const handleQuickAdd = (
    columnId: ColumnId,
    title: string,
    priority: TicketPriority
  ) => {
    const defaultMins =
      columnId === "sla-risk"
        ? 25
        : priority === "Urgent"
          ? 35
          : priority === "High"
            ? 95
            : 210;
    const code = `SUP-${nextCodeNum}`;
    setNextCodeNum((n) => n + 1);
    const created: SupportTicket = {
      id: `t-${Date.now()}`,
      code,
      title,
      requester: "New escalation request",
      priority,
      assigneeId: "maya",
      slaMinutes: defaultMins,
      columnId,
    };
    setTickets((prev) => [...prev, created]);
  };

  const handleCreateFromComposer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerColumn) return;
    const title = newTitle.trim();
    if (!title) return;
    const mins = Math.max(5, Number.parseInt(newSlaMins, 10) || 60);
    const code = `SUP-${nextCodeNum}`;
    setNextCodeNum((n) => n + 1);
    setTickets((prev) => [
      {
        id: `t-${Date.now()}`,
        code,
        title,
        requester: newRequester.trim() || "Enterprise Customer",
        priority: newPriority,
        assigneeId: newAssignee,
        slaMinutes: mins,
        columnId: composerColumn,
        summary: "Created via Support Escalations board composer.",
      },
      ...prev,
    ]);
    setNewTitle("");
    setComposerColumn(null);
  };

  const updateSelectedTicket = (patch: Partial<SupportTicket>) => {
    if (!selectedTicket) return;
    setTickets((prev) =>
      prev.map((t) => (t.id === selectedTicket.id ? { ...t, ...patch } : t))
    );
  };

  const deleteSelectedTicket = () => {
    if (!selectedTicket) return;
    setTickets((prev) => prev.filter((t) => t.id !== selectedTicket.id));
    setSelectedTicketId(null);
  };

  const handleReset = () => {
    setColumnOrder(INITIAL_COLUMN_ORDER);
    setTickets(INITIAL_TICKETS);
    setPriorityFilter([]);
    setSlaFilter([]);
    setAssigneeFilter(null);
    setSelectedTicketId(null);
    setComposerColumn(null);
  };

  const activeTicket =
    activeId && !activeId.startsWith("col:")
      ? tickets.find((t) => t.id === activeId) ?? null
      : null;
  const activeColId =
    activeId && activeId.startsWith("col:")
      ? (activeId.slice(4) as ColumnId)
      : null;

  const togglePriority = (p: TicketPriority) =>
    setPriorityFilter((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  const toggleSlaTier = (tier: SlaTier) =>
    setSlaFilter((prev) =>
      prev.includes(tier) ? prev.filter((x) => x !== tier) : [...prev, tier]
    );

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Bar */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
            Support Escalations
          </h2>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {filteredTickets.length} / {tickets.length} shown
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {tickets !== INITIAL_TICKETS || columnOrder !== INITIAL_COLUMN_ORDER ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs text-muted-foreground"
              onClick={handleReset}
              title="Reset demo state"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          ) : null}

          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-8 gap-1.5 rounded-lg px-2.5 text-xs font-medium shadow-none",
                activeFilterCount > 0 &&
                  "border-foreground/30 bg-muted/60 text-foreground"
              )}
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <Filter className="size-3.5 text-muted-foreground" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            {filtersOpen && (
              <div className="absolute right-0 top-10 z-30 w-72 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold">Filter tickets</span>
                  <div className="flex items-center gap-1.5">
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPriorityFilter([]);
                          setSlaFilter([]);
                          setAssigneeFilter(null);
                        }}
                        className="text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Clear all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(false)}
                      className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                      Priority
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PRIORITIES.map((p) => {
                        const active = priorityFilter.includes(p);
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => togglePriority(p)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background text-foreground hover:bg-muted"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                priorityDotClass(p)
                              )}
                            />
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                      SLA Status
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SLA_TIERS.map((s) => {
                        const active = slaFilter.includes(s.key);
                        return (
                          <button
                            key={s.key}
                            type="button"
                            onClick={() => toggleSlaTier(s.key)}
                            className={cn(
                              "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background text-foreground hover:bg-muted"
                            )}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                      Assignee
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SUPPORT_AGENTS.map((a) => {
                        const active = assigneeFilter === a.id;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() =>
                              setAssigneeFilter(active ? null : a.id)
                            }
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background text-foreground hover:bg-muted"
                            )}
                          >
                            <span
                              className={cn(
                                "inline-flex size-4 items-center justify-center rounded-full text-[8px] font-semibold",
                                a.avatarBg
                              )}
                            >
                              {a.initials}
                            </span>
                            {a.name.split(" ")[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1 rounded-lg px-2.5 text-xs font-medium shadow-none"
            onClick={() => {
              setFiltersOpen(false);
              setComposerColumn("new");
            }}
          >
            <Plus className="size-3.5" />
            Ticket
          </Button>
        </div>
      </header>

      {/* Horizontal Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="reui-pro-sla-helpdesk-scroll flex min-h-0 flex-1 items-start gap-3 overflow-x-auto px-5 pb-3.5">
          <SortableContext
            items={columnOrder.map((c) => `col:${c}`)}
            strategy={horizontalListSortingStrategy}
          >
            {columnOrder.map((colId) => (
              <HelpdeskColumn
                key={colId}
                columnId={colId}
                tickets={ticketsByColumn[colId]}
                onSelectTicket={(t) => {
                  setFiltersOpen(false);
                  setSelectedTicketId(t.id);
                }}
                onQuickAdd={handleQuickAdd}
                onOpenComposer={(c) => {
                  setFiltersOpen(false);
                  setComposerColumn(c);
                }}
              />
            ))}
          </SortableContext>
        </div>

        <DragOverlay>
          {activeTicket ? (
            <div className="w-[258px]">
              <TicketCardSurface ticket={activeTicket} isDraggingOverlay />
            </div>
          ) : activeColId ? (
            <HelpdeskColumn
              columnId={activeColId}
              tickets={ticketsByColumn[activeColId]}
              onSelectTicket={() => {}}
              onQuickAdd={() => {}}
              onOpenComposer={() => {}}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* In-frame Ticket Detail Drawer */}
      {selectedTicket && (
        <div className="absolute inset-0 z-30 flex justify-end bg-black/20 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setSelectedTicketId(null)}
          />
          <aside className="flex h-full w-[340px] max-w-full flex-col border-l bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {selectedTicket.code}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium",
                    slaPillClass(getTicketSlaTier(selectedTicket))
                  )}
                >
                  <Clock className="size-3" />
                  {getTicketSlaTier(selectedTicket) === "paused"
                    ? "Paused"
                    : getTicketSlaTier(selectedTicket) === "met"
                      ? "Met"
                      : formatSlaDuration(selectedTicket.slaMinutes)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
              <div>
                <h3 className="text-sm font-semibold leading-snug text-foreground">
                  {selectedTicket.title}
                </h3>
                <p className="mt-1 text-muted-foreground">
                  {selectedTicket.requester}
                </p>
                {selectedTicket.summary && (
                  <p className="mt-2.5 rounded-lg bg-muted/50 p-2.5 leading-relaxed text-muted-foreground">
                    {selectedTicket.summary}
                  </p>
                )}
              </div>

              <div className="space-y-3 border-t pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Stage</span>
                  <select
                    value={selectedTicket.columnId}
                    onChange={(e) =>
                      updateSelectedTicket({
                        columnId: e.target.value as ColumnId,
                      })
                    }
                    className="h-7 rounded-md border bg-background px-2 text-xs font-medium"
                  >
                    {columnOrder.map((cid) => (
                      <option key={cid} value={cid}>
                        {COLUMNS_META[cid].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Priority</span>
                  <div className="flex gap-1">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateSelectedTicket({ priority: p })}
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                          selectedTicket.priority === p
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Assignee</span>
                  <select
                    value={selectedTicket.assigneeId}
                    onChange={(e) =>
                      updateSelectedTicket({ assigneeId: e.target.value })
                    }
                    className="h-7 rounded-md border bg-background px-2 text-xs font-medium"
                  >
                    {SUPPORT_AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">SLA Clock</span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() =>
                        updateSelectedTicket({
                          slaMinutes: Math.max(
                            5,
                            selectedTicket.slaMinutes - 30
                          ),
                        })
                      }
                    >
                      -30m
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() =>
                        updateSelectedTicket({
                          slaMinutes: selectedTicket.slaMinutes + 60,
                        })
                      }
                    >
                      +1h
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t px-4 py-2.5">
              <Button
                variant="ghost"
                size="xs"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={deleteSelectedTicket}
              >
                <Trash2 className="size-3.5" />
                Delete
              </Button>
              <Button
                size="xs"
                onClick={() => setSelectedTicketId(null)}
              >
                Done
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* In-frame New Ticket Drawer */}
      {composerColumn && (
        <div className="absolute inset-0 z-30 flex justify-end bg-black/20 backdrop-blur-[1px]">
          <div className="flex-1" onClick={() => setComposerColumn(null)} />
          <form
            onSubmit={handleCreateFromComposer}
            className="flex h-full w-[340px] max-w-full flex-col border-l bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-sm font-semibold">New Escalation Ticket</h3>
              <button
                type="button"
                onClick={() => setComposerColumn(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
              <div className="space-y-1">
                <label className="font-medium text-foreground">Subject</label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. EU webhook delivery delayed >10m"
                  className="h-8 text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-foreground">Requester</label>
                <Input
                  value={newRequester}
                  onChange={(e) => setNewRequester(e.target.value)}
                  placeholder="Name at Company"
                  className="h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-medium text-foreground">Column</label>
                  <select
                    value={composerColumn}
                    onChange={(e) =>
                      setComposerColumn(e.target.value as ColumnId)
                    }
                    className="h-8 w-full rounded-md border bg-background px-2 text-xs"
                  >
                    {columnOrder.map((cid) => (
                      <option key={cid} value={cid}>
                        {COLUMNS_META[cid].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-foreground">
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) =>
                      setNewPriority(e.target.value as TicketPriority)
                    }
                    className="h-8 w-full rounded-md border bg-background px-2 text-xs"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-medium text-foreground">
                    Assignee
                  </label>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="h-8 w-full rounded-md border bg-background px-2 text-xs"
                  >
                    {SUPPORT_AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-foreground">
                    SLA (minutes)
                  </label>
                  <Input
                    type="number"
                    min={5}
                    max={720}
                    value={newSlaMins}
                    onChange={(e) => setNewSlaMins(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t px-4 py-2.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setComposerColumn(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="xs">
                Create ticket
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
