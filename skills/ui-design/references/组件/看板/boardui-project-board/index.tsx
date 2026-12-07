// 自建仿制：参考 https://www.boardui.com/templates/project-board，不是原作代码
// 迷你应用框（1500x560）内自建 BoardUI 苹果风高呼吸感五列容量计数看板、可折叠左侧导航、排序/筛选/通知工具条、@dnd-kit 卡片拖拽、右侧 Ticket Inspector 检查器及新建工单流。

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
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
  ArrowDownUp,
  ArrowUp,
  Bell,
  Bot,
  Calendar,
  ChevronDown,
  ChevronRight,
  Columns3,
  Folder,
  Headphones,
  Home,
  Image,
  Inbox,
  Landmark,
  Link2,
  Megaphone,
  Moon,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  UserCircle,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type Priority = "Low" | "Medium" | "High" | "Urgent";
type ProjectTag = "vibl" | "BoardUI" | "firstview";
type ColId = "backlog" | "todo" | "in-progress" | "review" | "done";

interface Person {
  id: string;
  name: string;
  initials: string;
  bg: string;
}

interface CommentItem {
  id: string;
  authorId: string;
  time: string;
  text: string;
}

interface Ticket {
  id: string;
  code: string;
  module: string;
  priority: Priority;
  project: ProjectTag;
  title: string;
  description: string;
  sinceLabel: string;
  assignees: string[];
  creatorId: string;
  starred?: boolean;
  tokensLabel: string;
  tokensDelta: string;
  comments: CommentItem[];
}

interface ColumnMeta {
  id: ColId;
  title: string;
  capacity: number;
}

const PEOPLE: Person[] = [
  { id: "p1", name: "Maya Chen", initials: "MC", bg: "#0ea5e9" },
  { id: "p2", name: "Noah Williams", initials: "NW", bg: "#6366f1" },
  { id: "p3", name: "Elif Kaya", initials: "EK", bg: "#ec4899" },
  { id: "p4", name: "Liam Brooks", initials: "LB", bg: "#10b981" },
  { id: "p5", name: "Hannah Kim", initials: "HK", bg: "#f59e0b" },
];

const COLUMNS_META: ColumnMeta[] = [
  { id: "backlog", title: "Backlog", capacity: 8 },
  { id: "todo", title: "To do", capacity: 5 },
  { id: "in-progress", title: "In progress", capacity: 4 },
  { id: "review", title: "Review", capacity: 3 },
  { id: "done", title: "Done", capacity: 6 },
];

const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-blue-100/90 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  Medium: "bg-amber-100/90 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  High: "bg-orange-100/90 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  Urgent: "bg-rose-100/90 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

const PRIORITY_RANK: Record<Priority, number> = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

const INITIAL_TICKETS: Record<ColId, Ticket[]> = {
  backlog: [
    {
      id: "ds-38",
      code: "DS-38",
      module: "Agent handoff",
      priority: "Low",
      project: "vibl",
      title: "Explore approval cards for agent handoffs",
      description:
        "Design the approve, request changes, and declined states. The card should remain readable in a busy conversation and make the next step obvious without interrupting the flow.",
      sinceLabel: "Since 14 Sep",
      assignees: ["p1", "p2"],
      creatorId: "p1",
      tokensLabel: "111.9M tokens",
      tokensDelta: "+4.9%",
      comments: [
        {
          id: "c1",
          authorId: "p2",
          time: "2 hours ago",
          text: "I've added this to our next review. Let me know if anything is blocking progress.",
        },
        {
          id: "c2",
          authorId: "p3",
          time: "5 hours ago",
          text: "The initial direction is a compact summary with an expandable action preview. Let's validate the language before refining the visual states.",
        },
      ],
    },
    {
      id: "fe-86",
      code: "FE-86",
      module: "Project board",
      priority: "Low",
      project: "firstview",
      title: "Add saved views for each project team",
      description: "Allow teams to persist filter combinations, sort orders, and collapsed columns per workspace.",
      sinceLabel: "Since 13 Sep",
      assignees: ["p3"],
      creatorId: "p3",
      tokensLabel: "64.2M tokens",
      tokensDelta: "+2.1%",
      comments: [
        {
          id: "c3",
          authorId: "p1",
          time: "Yesterday",
          text: "Scoped to team-level presets first; personal views can follow in v2.",
        },
      ],
    },
    {
      id: "be-23",
      code: "BE-23",
      module: "Activity API",
      priority: "Medium",
      project: "vibl",
      title: "Record an audit trail for agent actions",
      description: "Persist structured actor, tool call, and approval metadata for every board mutation.",
      sinceLabel: "Since 12 Sep",
      assignees: ["p4"],
      creatorId: "p4",
      tokensLabel: "89.4M tokens",
      tokensDelta: "+6.4%",
      comments: [],
    },
  ],
  todo: [
    {
      id: "ds-34",
      code: "DS-34",
      module: "Foundations",
      priority: "High",
      project: "BoardUI",
      title: "Define semantic tokens for elevated surfaces",
      description: "Align surface-1, surface-2, and subtle borders across light and dark themes.",
      sinceLabel: "Since 12 Sep",
      assignees: ["p5"],
      creatorId: "p1",
      tokensLabel: "52.1M tokens",
      tokensDelta: "+1.8%",
      comments: [
        {
          id: "c4",
          authorId: "p5",
          time: "3 hours ago",
          text: "Contrast ratios checked against WCAG AA on both neutral and slate palettes.",
        },
      ],
    },
    {
      id: "fe-82",
      code: "FE-82",
      module: "Composer",
      priority: "Low",
      project: "firstview",
      title: "Add keyboard navigation to model picker",
      description: "Support arrow traversal, grouped headers, and quick search inside the model popover.",
      sinceLabel: "Since 11 Sep",
      assignees: ["p2", "p3"],
      creatorId: "p2",
      tokensLabel: "41.7M tokens",
      tokensDelta: "+3.2%",
      comments: [],
    },
    {
      id: "be-19",
      code: "BE-19",
      module: "Usage API",
      priority: "Low",
      project: "vibl",
      title: "Return rolling limits with reset timestamps",
      description: "Expose ISO reset windows and remaining quota per tenant key.",
      sinceLabel: "Since 10 Sep",
      assignees: ["p4"],
      creatorId: "p4",
      tokensLabel: "73.0M tokens",
      tokensDelta: "+2.7%",
      comments: [],
    },
  ],
  "in-progress": [
    {
      id: "fe-79",
      code: "FE-79",
      module: "Agent progress",
      priority: "Medium",
      project: "firstview",
      title: "Animate nested task groups as they stream",
      description: "Smooth height interpolation for expanding subtasks without shifting scroll position.",
      sinceLabel: "Since 9 Sep",
      assignees: ["p2", "p4"],
      creatorId: "p2",
      tokensLabel: "138.5M tokens",
      tokensDelta: "+7.5%",
      comments: [
        {
          id: "c5",
          authorId: "p4",
          time: "1 hour ago",
          text: "Tested with 40 streamed steps — zero layout jump.",
        },
      ],
    },
    {
      id: "ds-31",
      code: "DS-31",
      module: "Dark mode",
      priority: "Urgent",
      project: "BoardUI",
      title: "Tune chart contrast on dark dashboard cards",
      description: "Increase gridline subtlety and raise tooltip legibility on dark elevated surfaces.",
      sinceLabel: "Since 8 Sep",
      assignees: ["p5"],
      creatorId: "p5",
      tokensLabel: "96.2M tokens",
      tokensDelta: "+5.1%",
      comments: [],
    },
  ],
  review: [
    {
      id: "fe-76",
      code: "FE-76",
      module: "Questionnaire",
      priority: "Low",
      project: "vibl",
      title: "Polish the transition between plan questions",
      description: "Coordinate slide direction when moving forward and backward across multi-step prompts.",
      sinceLabel: "Since 7 Sep",
      assignees: ["p3"],
      creatorId: "p3",
      tokensLabel: "47.8M tokens",
      tokensDelta: "+1.4%",
      comments: [],
    },
  ],
  done: [
    {
      id: "ds-27",
      code: "DS-27",
      module: "Avatars",
      priority: "Low",
      project: "BoardUI",
      title: "Ship overlapping avatar groups for cards",
      description: "Standardized 20px and 24px overlapping avatar rings with automatic overflow counters.",
      sinceLabel: "Completed 6 Sep",
      assignees: ["p5"],
      creatorId: "p5",
      tokensLabel: "31.2M tokens",
      tokensDelta: "+0.9%",
      comments: [],
    },
    {
      id: "fe-71",
      code: "FE-71",
      module: "Studio canvas",
      priority: "Medium",
      project: "firstview",
      title: "Keep generated screens aligned while zooming",
      description: "Anchor viewport zoom around pointer origin with crisp subpixel rounding.",
      sinceLabel: "Completed 5 Sep",
      assignees: ["p2", "p4"],
      creatorId: "p2",
      tokensLabel: "102.6M tokens",
      tokensDelta: "+4.2%",
      comments: [],
    },
    {
      id: "be-16",
      code: "BE-16",
      module: "Registry",
      priority: "Low",
      project: "BoardUI",
      title: "Validate template dependencies during build",
      description: "Fail fast in CI whenever a template imports an unregistered UI primitive.",
      sinceLabel: "Completed 4 Sep",
      assignees: ["p4"],
      creatorId: "p4",
      tokensLabel: "28.4M tokens",
      tokensDelta: "+1.1%",
      comments: [],
    },
    {
      id: "ds-25",
      code: "DS-25",
      module: "Motion",
      priority: "Low",
      project: "BoardUI",
      title: "Document reduced-motion behavior for blocks",
      description: "Ensure all spring transitions honor prefers-reduced-motion cleanly.",
      sinceLabel: "Completed 3 Sep",
      assignees: ["p3"],
      creatorId: "p3",
      tokensLabel: "19.7M tokens",
      tokensDelta: "+0.6%",
      comments: [],
    },
  ],
};

function PersonAvatar({ id, size = "sm" }: { id: string; size?: "xs" | "sm" }) {
  const person = PEOPLE.find((p) => p.id === id) ?? PEOPLE[0];
  return (
    <span
      title={person.name}
      style={{ backgroundColor: person.bg }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-card select-none",
        size === "xs" ? "size-5 text-[9px]" : "size-5.5 text-[9.5px]"
      )}
    >
      {person.initials}
    </span>
  );
}

function TicketCardVisual({
  ticket,
  selected,
  onClick,
  isOverlay,
}: {
  ticket: Ticket;
  selected?: boolean;
  onClick?: () => void;
  isOverlay?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl border bg-card p-3 text-card-foreground transition-all",
        isOverlay
          ? "border-blue-400 shadow-xl ring-2 ring-blue-500/20 rotate-[1deg]"
          : selected
            ? "border-blue-500/70 shadow-sm ring-1 ring-blue-500/25"
            : "border-border/60 shadow-2xs hover:border-border hover:shadow-xs"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1 text-[11.5px] text-muted-foreground">
          <span className="font-medium">{ticket.code}</span>
          <ChevronRight className="size-3 shrink-0 opacity-60" />
          <span className="truncate">{ticket.module}</span>
        </div>
        <div className="flex shrink-0 -space-x-1.5">
          {ticket.assignees.map((id) => (
            <PersonAvatar key={id} id={id} size="xs" />
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium",
            PRIORITY_STYLES[ticket.priority]
          )}
        >
          {ticket.priority}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          <Folder className="size-3 opacity-75" />
          {ticket.project}
        </span>
      </div>

      <h4 className="mt-2 text-[13px] font-medium leading-snug text-foreground">{ticket.title}</h4>
      <div className="mt-2 text-[11.5px] text-muted-foreground">{ticket.sinceLabel}</div>
    </div>
  );
}

function SortableTicketCard({
  ticket,
  selected,
  onSelect,
}: {
  ticket: Ticket;
  selected: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: ticket.id,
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
      <TicketCardVisual ticket={ticket} selected={selected} onClick={onSelect} />
    </div>
  );
}

function DroppableBoardColumn({
  meta,
  tickets,
  selectedId,
  onSelectTicket,
  onQuickAdd,
  onAdjustCap,
}: {
  meta: ColumnMeta;
  tickets: Ticket[];
  selectedId: string | null;
  onSelectTicket: (ticket: Ticket, colId: ColId) => void;
  onQuickAdd: (colId: ColId) => void;
  onAdjustCap: (colId: ColId, delta: number) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: meta.id });
  const [menuOpen, setMenuOpen] = React.useState(false);
  const overCapacity = tickets.length > meta.capacity;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex h-full min-h-0 w-[256px] shrink-0 flex-col rounded-2xl p-2.5 transition-colors",
        overCapacity
          ? "bg-rose-50/75 ring-1 ring-rose-300/80 dark:bg-rose-950/25 dark:ring-rose-800/70"
          : isOver
            ? "bg-blue-50/70 ring-1 ring-blue-300/70 dark:bg-blue-950/25 dark:ring-blue-700/70"
            : "bg-muted/55 dark:bg-muted/30"
      )}
    >
      <div className="relative mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[13px] font-semibold text-foreground">{meta.title}</h3>
          <span
            className={cn(
              "text-[12.5px] font-medium tabular-nums",
              overCapacity ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground"
            )}
          >
            {tickets.length}/{meta.capacity}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={`${meta.title} options`}
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-background/80 hover:text-foreground"
          >
            <MoreHorizontal className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd(meta.id)}
            aria-label={`Add ticket to ${meta.title}`}
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-background/80 hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </button>
        </div>

        {menuOpen && (
          <div className="absolute top-7 right-0 z-20 w-40 rounded-xl border bg-popover p-1.5 text-xs text-popover-foreground shadow-lg">
            <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              WIP Capacity: {meta.capacity}
            </div>
            <button
              type="button"
              onClick={() => {
                onAdjustCap(meta.id, 1);
                setMenuOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted"
            >
              <span>Increase limit</span>
              <span>+1</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAdjustCap(meta.id, -1);
                setMenuOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted"
            >
              <span>Decrease limit</span>
              <span>-1</span>
            </button>
          </div>
        )}
      </div>

      <SortableContext
        id={meta.id}
        items={tickets.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
          {tickets.map((t) => (
            <SortableTicketCard
              key={t.id}
              ticket={t}
              selected={selectedId === t.id}
              onSelect={() => onSelectTicket(t, meta.id)}
            />
          ))}
          {tickets.length === 0 && (
            <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-border/80 text-xs text-muted-foreground">
              Empty column
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

const SIDEBAR_ITEMS = [
  { id: "home", label: "Home", icon: Home, badge: "152" },
  { id: "board", label: "Project board", icon: Columns3 },
  { id: "marketing", label: "Marketing", icon: Megaphone },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "finance", label: "Finance", icon: Landmark },
  { id: "medical", label: "Medical Report", icon: Sparkles },
  { id: "ai-chat", label: "AI Chat", icon: Bot },
  { id: "ai-image", label: "AI Image Generation", icon: Image },
  { id: "profile", label: "Profile", icon: UserCircle },
];

export default function BoardUIProjectBoardDemo() {
  const [columnsMeta, setColumnsMeta] = React.useState<ColumnMeta[]>(COLUMNS_META);
  const [ticketsByCol, setTicketsByCol] = React.useState<Record<ColId, Ticket[]>>(INITIAL_TICKETS);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [localDark, setLocalDark] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [sortMode, setSortMode] = React.useState<"manual" | "priority">("manual");
  const [filterProject, setFilterProject] = React.useState<ProjectTag | "all">("all");
  const [filterPriority, setFilterPriority] = React.useState<Priority | "all">("all");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);

  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(null);
  const [commentDraft, setCommentDraft] = React.useState("");

  const [newModalCol, setNewModalCol] = React.useState<ColId | null>(null);
  const [newTitle, setNewTitle] = React.useState("");
  const [newModule, setNewModule] = React.useState("Foundations");
  const [newPriority, setNewPriority] = React.useState<Priority>("Medium");
  const [newProject, setNewProject] = React.useState<ProjectTag>("BoardUI");

  const [activeDragId, setActiveDragId] = React.useState<string | null>(null);
  const [ticketSeq, setTicketSeq] = React.useState(90);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findCol = React.useCallback(
    (id: string): ColId | undefined => {
      if (id in ticketsByCol) return id as ColId;
      return (Object.keys(ticketsByCol) as ColId[]).find((c) =>
        ticketsByCol[c].some((t) => t.id === id)
      );
    },
    [ticketsByCol]
  );

  const selectedEntry = React.useMemo(() => {
    if (!selectedTicketId) return null;
    for (const meta of columnsMeta) {
      const found = ticketsByCol[meta.id].find((t) => t.id === selectedTicketId);
      if (found) return { ticket: found, col: meta };
    }
    return null;
  }, [selectedTicketId, columnsMeta, ticketsByCol]);

  const activeTicket = React.useMemo(() => {
    if (!activeDragId) return null;
    for (const colId of Object.keys(ticketsByCol) as ColId[]) {
      const found = ticketsByCol[colId].find((t) => t.id === activeDragId);
      if (found) return found;
    }
    return null;
  }, [activeDragId, ticketsByCol]);

  const handleDragStart = (e: DragStartEvent) => {
    setActiveDragId(String(e.active.id));
  };

  const handleDragOver = (e: DragOverEvent) => {
    const { active, over } = e;
    if (!over) return;
    const aId = String(active.id);
    const oId = String(over.id);
    const from = findCol(aId);
    const to = findCol(oId);
    if (!from || !to || from === to) return;

    setTicketsByCol((prev) => {
      const moving = prev[from].find((t) => t.id === aId);
      if (!moving) return prev;
      const nextFrom = prev[from].filter((t) => t.id !== aId);
      const overIdx = prev[to].findIndex((t) => t.id === oId);
      const nextTo = [...prev[to]];
      nextTo.splice(overIdx >= 0 ? overIdx : nextTo.length, 0, {
        ...moving,
        sinceLabel: to === "done" ? "Completed today" : moving.sinceLabel,
      });
      return { ...prev, [from]: nextFrom, [to]: nextTo };
    });
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveDragId(null);
    if (!over) return;
    const aId = String(active.id);
    const oId = String(over.id);
    if (aId === oId) return;
    const col = findCol(aId);
    const overCol = findCol(oId);
    if (col && overCol && col === overCol) {
      setTicketsByCol((prev) => {
        const oldIdx = prev[col].findIndex((t) => t.id === aId);
        const newIdx = prev[col].findIndex((t) => t.id === oId);
        if (oldIdx === -1 || newIdx === -1) return prev;
        return { ...prev, [col]: arrayMove(prev[col], oldIdx, newIdx) };
      });
    }
  };

  const adjustCapacity = (colId: ColId, delta: number) => {
    setColumnsMeta((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, capacity: Math.max(1, c.capacity + delta) } : c))
    );
  };

  const updateSelectedTicket = (patch: Partial<Ticket>, moveToCol?: ColId) => {
    if (!selectedEntry) return;
    const { ticket, col } = selectedEntry;
    const updated: Ticket = { ...ticket, ...patch };
    const target = moveToCol ?? col.id;
    setTicketsByCol((prev) => {
      if (target === col.id) {
        return { ...prev, [col.id]: prev[col.id].map((t) => (t.id === ticket.id ? updated : t)) };
      }
      return {
        ...prev,
        [col.id]: prev[col.id].filter((t) => t.id !== ticket.id),
        [target]: [updated, ...prev[target]],
      };
    });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntry || !commentDraft.trim()) return;
    const nextComment: CommentItem = {
      id: `cm-${Date.now()}`,
      authorId: "p1",
      time: "Just now",
      text: commentDraft.trim(),
    };
    updateSelectedTicket({ comments: [...selectedEntry.ticket.comments, nextComment] });
    setCommentDraft("");
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModalCol || !newTitle.trim()) return;
    const created: Ticket = {
      id: `fe-${ticketSeq}`,
      code: `FE-${ticketSeq}`,
      module: newModule.trim() || "Project board",
      priority: newPriority,
      project: newProject,
      title: newTitle.trim(),
      description: "Created directly from BoardUI project board.",
      sinceLabel: newModalCol === "done" ? "Completed today" : "Since today",
      assignees: ["p1"],
      creatorId: "p1",
      tokensLabel: "18.4M tokens",
      tokensDelta: "+1.2%",
      comments: [],
    };
    setTicketsByCol((prev) => ({ ...prev, [newModalCol]: [created, ...prev[newModalCol]] }));
    setTicketSeq((n) => n + 1);
    setNewTitle("");
    setNewModalCol(null);
    setSelectedTicketId(created.id);
  };

  const getFilteredTickets = (colId: ColId) => {
    const q = search.trim().toLowerCase();
    let list = ticketsByCol[colId].filter((t) => {
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.code.toLowerCase().includes(q) &&
        !t.module.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filterProject !== "all" && t.project !== filterProject) return false;
      if (filterPriority !== "all" && t.priority !== filterPriority) return false;
      return true;
    });
    if (sortMode === "priority") {
      list = [...list].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    }
    return list;
  };

  return (
    <div
      className={cn(
        "relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-xs",
        localDark && "dark"
      )}
    >
      {/* Left Sidebar */}
      {sidebarOpen && (
        <aside className="flex w-[204px] shrink-0 flex-col border-r border-border/70 bg-muted/35 p-2.5 text-[12.5px]">
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                M
              </span>
              <span className="truncate font-semibold text-[12.5px]">Mertcan Esmergul</span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              title="Collapse sidebar"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <PanelLeft className="size-3.5" />
            </button>
          </div>

          <div className="relative mt-2">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Quick Search"
              className="h-7.5 w-full rounded-lg bg-muted/80 pr-9 pl-7.5 text-[12px] outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-blue-500/40"
            />
            <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded bg-background/80 px-1 text-[10px] text-muted-foreground">
              ⌘L
            </span>
          </div>

          <nav className="mt-2.5 flex-1 space-y-0.5 overflow-y-auto">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.id === "board";
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-foreground/75 hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon className="size-3.5 shrink-0 opacity-85" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-2 space-y-1.5 border-t border-border/60 pt-2">
            <div className="flex items-center justify-between px-1">
              <div className="inline-flex rounded-full bg-muted p-0.5">
                <button
                  type="button"
                  onClick={() => setLocalDark(false)}
                  title="Light preview"
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full",
                    !localDark ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground"
                  )}
                >
                  <Sun className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setLocalDark(true)}
                  title="Dark preview"
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full",
                    localDark ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground"
                  )}
                >
                  <Moon className="size-3" />
                </button>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Headphones className="size-3.5" />
                <Settings className="size-3.5" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-muted/70 px-2 py-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10.5px] font-bold text-white">
                  B
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11.5px] font-semibold">Board team</div>
                  <div className="truncate text-[10px] text-muted-foreground">hi@boardui.com</div>
                </div>
              </div>
              <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
            </div>
          </div>
        </aside>
      )}

      {/* Main Workspace */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-background">
        {/* Top Breadcrumb + Toolbar */}
        <header className="shrink-0 px-4 pt-3 pb-2.5">
          <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                className="mr-1 rounded-md p-1 hover:bg-muted hover:text-foreground"
              >
                <PanelLeft className="size-3.5" />
              </button>
            )}
            <span className="inline-flex size-4 items-center justify-center rounded-full bg-blue-500 text-[9px] font-bold text-white">
              B
            </span>
            <span>Board team</span>
            <ChevronRight className="size-3 opacity-60" />
            <span className="inline-flex size-4 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground">
              M
            </span>
            <span>Mertcan</span>
            <ChevronRight className="size-3 opacity-60" />
            <Columns3 className="size-3" />
            <span className="font-medium text-foreground">Project board</span>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold tracking-tight">BoardUI Design Tasks</h2>

            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setFilterOpen(false);
                }}
                title="Notifications"
                className="relative inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Bell className="size-3.5" />
                <span className="absolute -top-1 -right-1 inline-flex size-4 items-center justify-center rounded-full bg-rose-500 text-[9.5px] font-bold text-white">
                  5
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTicketId("ds-38")}
                title="Open inbox item"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Inbox className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setSortMode((m) => (m === "manual" ? "priority" : "manual"))}
                title={sortMode === "priority" ? "Sorted by priority" : "Sort by priority"}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-lg border transition-colors",
                  sortMode === "priority"
                    ? "border-blue-500/50 bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"
                    : "border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <ArrowDownUp className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilterOpen((o) => !o);
                  setNotifOpen(false);
                }}
                title="Filter tickets"
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-lg border transition-colors",
                  filterProject !== "all" || filterPriority !== "all"
                    ? "border-blue-500/50 bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"
                    : "border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <SlidersHorizontal className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedTicketId((curr) => (curr ? null : ticketsByCol.backlog[0]?.id ?? "ds-38"))
                }
                title="Toggle ticket inspector"
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-lg border transition-colors",
                  selectedTicketId
                    ? "border-blue-500/50 bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"
                    : "border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <PanelRight className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setNewModalCol("backlog")}
                className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[12.5px] font-medium text-white shadow-xs transition-colors hover:bg-blue-700"
              >
                <Plus className="size-3.5" />
                New ticket
              </button>

              {notifOpen && (
                <div className="absolute top-9 right-24 z-30 w-64 rounded-xl border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg">
                  <div className="mb-1.5 flex items-center justify-between font-semibold">
                    <span>Notifications (5)</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5 text-[11.5px]">
                    <div className="rounded-lg bg-muted/50 p-2">
                      <strong>Noah Williams</strong> commented on <strong>DS-38</strong>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-2">
                      <strong>DS-31</strong> marked as <span className="text-rose-600">Urgent</span>
                    </div>
                  </div>
                </div>
              )}

              {filterOpen && (
                <div className="absolute top-9 right-12 z-30 w-60 rounded-xl border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
                  <div className="mb-2 flex items-center justify-between font-semibold">
                    <span>Filter board</span>
                    {(filterProject !== "all" || filterPriority !== "all") && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterProject("all");
                          setFilterPriority("all");
                        }}
                        className="text-[11px] font-normal text-blue-600 hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="mb-1.5 text-muted-foreground">Project</div>
                  <div className="mb-2.5 flex flex-wrap gap-1">
                    {(["all", "vibl", "BoardUI", "firstview"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFilterProject(p)}
                        className={cn(
                          "rounded-md border px-2 py-0.5",
                          filterProject === p
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        {p === "all" ? "All" : p}
                      </button>
                    ))}
                  </div>
                  <div className="mb-1.5 text-muted-foreground">Priority</div>
                  <div className="flex flex-wrap gap-1">
                    {(["all", "Urgent", "High", "Medium", "Low"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFilterPriority(p)}
                        className={cn(
                          "rounded-md border px-2 py-0.5",
                          filterPriority === p
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        {p === "all" ? "All" : p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Five Capacity Columns */}
        <div className="min-h-0 flex-1 overflow-x-auto px-4 pb-3.5">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex h-full gap-3">
              {columnsMeta.map((meta) => (
                <DroppableBoardColumn
                  key={meta.id}
                  meta={meta}
                  tickets={getFilteredTickets(meta.id)}
                  selectedId={selectedTicketId}
                  onSelectTicket={(t) => setSelectedTicketId(t.id)}
                  onQuickAdd={(colId) => setNewModalCol(colId)}
                  onAdjustCap={adjustCapacity}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTicket ? <TicketCardVisual ticket={activeTicket} isOverlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>

        {/* Floating Ticket Inspector Panel (Frame-scoped) */}
        {selectedEntry && (
          <div className="absolute top-2.5 right-2.5 bottom-2.5 z-30 flex w-[386px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-card-foreground shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 text-[11.5px] text-muted-foreground">
              <div className="flex min-w-0 items-center gap-1 truncate">
                <span className="truncate">BoardUI Design Tasks</span>
                <ChevronRight className="size-3 shrink-0" />
                <span className="font-medium text-foreground">{selectedEntry.ticket.code}</span>
                <ChevronRight className="size-3 shrink-0" />
                <span className="truncate">{selectedEntry.ticket.module}</span>
              </div>
              <div className="ml-2 flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    updateSelectedTicket({ starred: !selectedEntry.ticket.starred })
                  }
                  className={cn(
                    "rounded-md p-1 hover:bg-muted",
                    selectedEntry.ticket.starred && "text-amber-500"
                  )}
                >
                  <Star className="size-3.5" fill={selectedEntry.ticket.starred ? "currentColor" : "none"} />
                </button>
                <span className="rounded-md p-1 text-muted-foreground">
                  <Link2 className="size-3.5" />
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTicketId(null)}
                  className="rounded-full bg-muted p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Created by</span>
                <PersonAvatar id={selectedEntry.ticket.creatorId} size="xs" />
                <span className="font-medium text-foreground">
                  {PEOPLE.find((p) => p.id === selectedEntry.ticket.creatorId)?.name}
                </span>
              </div>

              <div>
                <h3 className="text-[15px] font-semibold leading-snug text-foreground">
                  {selectedEntry.ticket.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {selectedEntry.ticket.description}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-18 shrink-0 text-muted-foreground">Properties</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={selectedEntry.col.id}
                      onChange={(e) => updateSelectedTicket({}, e.target.value as ColId)}
                      className="rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11.5px] font-medium outline-none"
                    >
                      {columnsMeta.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedEntry.ticket.priority}
                      onChange={(e) =>
                        updateSelectedTicket({ priority: e.target.value as Priority })
                      }
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[11.5px] font-medium outline-none",
                        PRIORITY_STYLES[selectedEntry.ticket.priority]
                      )}
                    >
                      {(["Low", "Medium", "High", "Urgent"] as const).map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <span className="inline-flex items-center gap-1 rounded-md border border-border/70 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      <Folder className="size-3" />
                      {selectedEntry.ticket.project}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-18 shrink-0 text-muted-foreground">Resources</span>
                  <span className="inline-flex items-center rounded-md bg-blue-100/80 px-2 py-0.5 text-[11.5px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    figma.com
                  </span>
                </div>
              </div>

              {/* Tokens Burned Sparkline Card */}
              <div className="rounded-xl bg-muted/55 p-3">
                <div className="text-[11px] text-muted-foreground">Tokens burned</div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-[16px] font-semibold tracking-tight">
                    {selectedEntry.ticket.tokensLabel}
                  </span>
                  <span className="rounded-md bg-fuchsia-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300">
                    {selectedEntry.ticket.tokensDelta}
                  </span>
                </div>
                <svg viewBox="0 0 280 54" className="mt-2 h-12 w-full overflow-visible">
                  <defs>
                    <linearGradient id="boardui-tok-grad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,40 C40,34 65,45 100,32 C135,19 165,28 205,16 C235,8 258,14 280,6 L280,54 L0,54 Z"
                    fill="url(#boardui-tok-grad)"
                  />
                  <path
                    d="M0,40 C40,34 65,45 100,32 C135,19 165,28 205,16 C235,8 258,14 280,6"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Sep 1</span>
                  <span>Sep 16</span>
                </div>
              </div>

              {/* Comments */}
              <div className="space-y-2.5 pt-1">
                {selectedEntry.ticket.comments.map((cm) => {
                  const author = PEOPLE.find((p) => p.id === cm.authorId) ?? PEOPLE[0];
                  return (
                    <div key={cm.id} className="flex items-start gap-2.5">
                      <PersonAvatar id={cm.authorId} size="sm" />
                      <div className="min-w-0 flex-1 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-foreground">{author.name}</span>
                          <span className="text-[11px] text-muted-foreground">{cm.time}</span>
                        </div>
                        <p className="mt-0.5 leading-relaxed text-muted-foreground">{cm.text}</p>
                      </div>
                    </div>
                  );
                })}
                {selectedEntry.ticket.comments.length === 0 && (
                  <div className="text-xs text-muted-foreground">No comments yet.</div>
                )}
              </div>
            </div>

            <form
              onSubmit={handleAddComment}
              className="border-t border-border/60 bg-muted/35 p-2.5"
            >
              <div className="flex items-center gap-2 rounded-xl bg-background px-3 py-1.5 ring-1 ring-border/70 focus-within:ring-blue-500/50">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Enter your comment"
                  className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  aria-label="Send comment"
                  className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-blue-600 hover:text-white"
                >
                  <ArrowUp className="size-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Frame-scoped New Ticket Modal */}
      {newModalCol && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/20 backdrop-blur-[1.5px]">
          <form
            onSubmit={handleCreateTicket}
            className="w-[380px] rounded-2xl border bg-popover p-4 text-popover-foreground shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">New ticket</h3>
              <button
                type="button"
                onClick={() => setNewModalCol(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="mb-1 block font-medium">Ticket title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Refine drag shadow on high-DPI displays"
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-[13px] outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-medium">Module</label>
                  <input
                    type="text"
                    value={newModule}
                    onChange={(e) => setNewModule(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium">Column</label>
                  <select
                    value={newModalCol}
                    onChange={(e) => setNewModalCol(e.target.value as ColId)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {columnsMeta.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-medium">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Project</label>
                  <select
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value as ProjectTag)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    <option value="BoardUI">BoardUI</option>
                    <option value="vibl">vibl</option>
                    <option value="firstview">firstview</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewModalCol(null)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              >
                Create ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
