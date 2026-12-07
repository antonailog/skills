// 自建仿制：参考 https://reui.io/blocks/application/kanban-board，不是原作代码
// 迷你应用框（1500x560）内自建 ReUI Pro 8 列多状态工作流看板：支持任意列一键折叠/展开为 42px 纤细竖排纵轨、@dnd-kit 列与卡片双轴拖拽（可直接将卡片拖入折叠纵轨）、顶栏 Filters/Columns/+ New card。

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
  CheckCircle2,
  CheckSquare,
  Circle,
  CircleDot,
  CircleDollarSign,
  CirclePause,
  CircleX,
  Clock,
  Columns3,
  FileText,
  Filter,
  MessageSquare,
  PanelLeftClose,
  Pin,
  Plus,
  User,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type StageKey =
  | "backlog"
  | "todo"
  | "in-progress"
  | "blocked"
  | "reviewing"
  | "done"
  | "closed"
  | "cancelled";

interface Owner {
  id: string;
  name: string;
  initials: string;
  bg: string;
}

interface WorkflowCard {
  id: string;
  title: string;
  ownerId: string;
  amount: number;
  nextStep: string;
  docs: number;
  checks: number;
  comments: number;
  ageDays: number;
  collaborators: string[];
  pinned?: boolean;
}

interface StageColumn {
  id: StageKey;
  title: string;
  collapsed: boolean;
  visible: boolean;
  cards: WorkflowCard[];
}

const OWNERS: Owner[] = [
  { id: "o1", name: "Elena Torres", initials: "ET", bg: "#2563eb" },
  { id: "o2", name: "Omar Haddad", initials: "OH", bg: "#0f172a" },
  { id: "o3", name: "Nora Lee", initials: "NL", bg: "#be123c" },
  { id: "o4", name: "Priya Shah", initials: "PS", bg: "#0891b2" },
  { id: "o5", name: "Liam Carter", initials: "LC", bg: "#b45309" },
];

const INITIAL_STAGES: StageColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    collapsed: false,
    visible: true,
    cards: [
      {
        id: "wf-1",
        title: "Draft partner intake workflow for multi-region implementation teams",
        ownerId: "o1",
        amount: 12800,
        nextStep: "Define approval path...",
        docs: 1,
        checks: 3,
        comments: 2,
        ageDays: 24,
        collaborators: ["o1", "o3"],
      },
      {
        id: "wf-2",
        title: "Map renewal risk signals",
        ownerId: "o2",
        amount: 32500,
        nextStep: "Choose data sources...",
        docs: 2,
        checks: 5,
        comments: 4,
        ageDays: 21,
        collaborators: ["o2", "o4"],
      },
    ],
  },
  {
    id: "todo",
    title: "Todo",
    collapsed: false,
    visible: true,
    cards: [
      {
        id: "wf-3",
        title: "Prepare workspace launch checklist for enterprise tenant provisioning",
        ownerId: "o3",
        amount: 24000,
        nextStep: "Set adoption target...",
        docs: 2,
        checks: 4,
        comments: 3,
        ageDays: 18,
        collaborators: ["o3", "o1"],
      },
      {
        id: "wf-4",
        title: "Create account health scorecard with renewal risk weighting",
        ownerId: "o4",
        amount: 16900,
        nextStep: "Confirm scoring weights...",
        docs: 3,
        checks: 6,
        comments: 2,
        ageDays: 14,
        collaborators: ["o4", "o5"],
      },
      {
        id: "wf-5",
        title: "Review procurement handoff notes for multi-region vendor approval",
        ownerId: "o5",
        amount: 9600,
        nextStep: "Attach vendor terms...",
        docs: 2,
        checks: 2,
        comments: 1,
        ageDays: 12,
        collaborators: ["o5", "o2"],
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    collapsed: false,
    visible: true,
    cards: [
      {
        id: "wf-6",
        title: "Automate invoice approval queue",
        ownerId: "o2",
        amount: 41200,
        nextStep: "Connect approval rules...",
        docs: 4,
        checks: 7,
        comments: 6,
        ageDays: 8,
        collaborators: ["o2", "o1"],
      },
      {
        id: "wf-7",
        title: "Build segment sync audit trail",
        ownerId: "o4",
        amount: 27400,
        nextStep: "Log sync failures...",
        docs: 2,
        checks: 5,
        comments: 4,
        ageDays: 5,
        collaborators: ["o4", "o3"],
      },
    ],
  },
  {
    id: "blocked",
    title: "Blocked",
    collapsed: true,
    visible: true,
    cards: [
      {
        id: "wf-8",
        title: "Resolve EU residency DPA redlines",
        ownerId: "o1",
        amount: 54000,
        nextStep: "Waiting on legal sign-off...",
        docs: 5,
        checks: 3,
        comments: 7,
        ageDays: 16,
        collaborators: ["o1", "o2"],
      },
      {
        id: "wf-9",
        title: "Unblock SSO SAML metadata exchange",
        ownerId: "o5",
        amount: 19500,
        nextStep: "Confirm IdP certificate...",
        docs: 2,
        checks: 4,
        comments: 3,
        ageDays: 9,
        collaborators: ["o5", "o4"],
      },
    ],
  },
  {
    id: "reviewing",
    title: "Reviewing",
    collapsed: true,
    visible: true,
    cards: [
      {
        id: "wf-10",
        title: "Validate usage-based billing tiers",
        ownerId: "o3",
        amount: 36800,
        nextStep: "Finance walkthrough...",
        docs: 3,
        checks: 8,
        comments: 5,
        ageDays: 6,
        collaborators: ["o3", "o4"],
      },
      {
        id: "wf-11",
        title: "Audit customer migration runbook",
        ownerId: "o2",
        amount: 22100,
        nextStep: "Approve rollback steps...",
        docs: 4,
        checks: 6,
        comments: 2,
        ageDays: 4,
        collaborators: ["o2", "o5"],
      },
      {
        id: "wf-12",
        title: "Review annual renewal playbook",
        ownerId: "o1",
        amount: 14700,
        nextStep: "Sign off Q4 messaging...",
        docs: 2,
        checks: 3,
        comments: 4,
        ageDays: 3,
        collaborators: ["o1", "o3"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    collapsed: true,
    visible: true,
    cards: [
      {
        id: "wf-13",
        title: "Launch partner onboarding portal",
        ownerId: "o4",
        amount: 48000,
        nextStep: "Published to production",
        docs: 6,
        checks: 9,
        comments: 8,
        ageDays: 2,
        collaborators: ["o4", "o1"],
      },
      {
        id: "wf-14",
        title: "Deploy webhook delivery metrics",
        ownerId: "o5",
        amount: 15200,
        nextStep: "Telemetry verified",
        docs: 2,
        checks: 4,
        comments: 2,
        ageDays: 1,
        collaborators: ["o5", "o2"],
      },
    ],
  },
  {
    id: "closed",
    title: "Closed",
    collapsed: true,
    visible: true,
    cards: [],
  },
  {
    id: "cancelled",
    title: "Cancelled",
    collapsed: true,
    visible: true,
    cards: [
      {
        id: "wf-15",
        title: "Legacy CSV import bridge",
        ownerId: "o3",
        amount: 6400,
        nextStep: "Superseded by API sync",
        docs: 1,
        checks: 1,
        comments: 2,
        ageDays: 31,
        collaborators: ["o3", "o5"],
      },
      {
        id: "wf-16",
        title: "Manual quarterly invoice batch",
        ownerId: "o2",
        amount: 8900,
        nextStep: "Replaced by automated queue",
        docs: 1,
        checks: 2,
        comments: 1,
        ageDays: 28,
        collaborators: ["o2", "o4"],
      },
    ],
  },
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function StageIcon({ stage }: { stage: StageKey }) {
  switch (stage) {
    case "backlog":
      return <CircleDot className="size-4 text-slate-500" />;
    case "todo":
      return <Circle className="size-4 text-sky-500" />;
    case "in-progress":
      return <CircleDot className="size-4 text-amber-500" />;
    case "blocked":
      return <CircleX className="size-4 text-rose-500" />;
    case "reviewing":
      return <Clock className="size-4 text-violet-500" />;
    case "done":
      return <CheckCircle2 className="size-4 text-emerald-500" />;
    case "closed":
      return <CircleX className="size-4 text-pink-500" />;
    case "cancelled":
      return <CirclePause className="size-4 text-orange-500" />;
  }
}

function OwnerAvatar({ ownerId, size = "sm" }: { ownerId: string; size?: "xs" | "sm" }) {
  const owner = OWNERS.find((o) => o.id === ownerId) ?? OWNERS[0];
  return (
    <span
      title={owner.name}
      style={{ backgroundColor: owner.bg }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-card select-none",
        size === "xs" ? "size-4.5 text-[8.5px]" : "size-5 text-[9px]"
      )}
    >
      {owner.initials}
    </span>
  );
}

function WorkflowCardVisual({
  card,
  onTogglePin,
  isOverlay,
}: {
  card: WorkflowCard;
  onTogglePin?: (cardId: string) => void;
  isOverlay?: boolean;
}) {
  const owner = OWNERS.find((o) => o.id === card.ownerId) ?? OWNERS[0];

  return (
    <div
      className={cn(
        "rounded-xl border border-border/80 bg-card p-3.5 text-card-foreground shadow-2xs transition-all",
        isOverlay
          ? "shadow-xl ring-2 ring-primary/20 rotate-[1deg]"
          : "hover:border-foreground/20 hover:shadow-xs"
      )}
    >
      {/* Title with Pin */}
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin?.(card.id);
          }}
          title={card.pinned ? "Unpin card" : "Pin card"}
          className={cn(
            "mt-0.5 shrink-0 transition-colors",
            card.pinned ? "text-amber-500" : "text-muted-foreground/70 hover:text-foreground"
          )}
        >
          <Pin className="size-3.5" />
        </button>
        <h4 className="truncate text-[13px] font-semibold leading-snug text-foreground">
          {card.title}
        </h4>
      </div>

      {/* Owner, Amount, Next Step */}
      <div className="mt-2.5 space-y-1.5 text-[12.5px]">
        <div className="flex items-center gap-2">
          <User className="size-3.5 shrink-0 text-muted-foreground/75" />
          <OwnerAvatar ownerId={card.ownerId} size="xs" />
          <span className="truncate font-medium text-foreground/90">{owner.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <CircleDollarSign className="size-3.5 shrink-0 text-muted-foreground/75" />
          <span className="font-semibold tabular-nums text-foreground">
            {formatCurrency(card.amount)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground">
          <CheckSquare className="size-3.5 shrink-0 opacity-75" />
          <span className="truncate text-[12px]">{card.nextStep}</span>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="mt-3 flex items-center justify-between pt-0.5 text-[11.5px] text-muted-foreground">
        <div className="flex items-center gap-2.5 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <FileText className="size-3.5 opacity-75" />
            {card.docs}
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckSquare className="size-3.5 opacity-75" />
            {card.checks}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="size-3.5 opacity-75" />
            {card.comments}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {card.collaborators.map((cid) => (
              <OwnerAvatar key={cid} ownerId={cid} size="sm" />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="size-3.5 opacity-75" />
            {card.ageDays}d
          </span>
        </div>
      </div>
    </div>
  );
}

function SortableWorkflowCard({
  card,
  stageId,
  onTogglePin,
}: {
  card: WorkflowCard;
  stageId: StageKey;
  onTogglePin: (cardId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card", card, stageId },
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
      <WorkflowCardVisual card={card} onTogglePin={onTogglePin} />
    </div>
  );
}

function SortableStageColumn({
  stage,
  filteredCards,
  isDraggingCard,
  onToggleCollapse,
  onTogglePin,
}: {
  stage: StageColumn;
  filteredCards: WorkflowCard[];
  isDraggingCard: boolean;
  onToggleCollapse: (id: StageKey) => void;
  onTogglePin: (cardId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } =
    useSortable({
      id: stage.id,
      data: { type: "stage", stage },
    });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (stage.collapsed) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        onClick={() => onToggleCollapse(stage.id)}
        title={`Expand ${stage.title} (${filteredCards.length})`}
        className={cn(
          "group flex h-full w-[42px] shrink-0 cursor-pointer flex-col items-center rounded-2xl border py-3 transition-all select-none",
          isOver && isDraggingCard
            ? "border-primary bg-primary/10 ring-2 ring-primary/30"
            : "border-border/75 bg-muted/45 hover:border-foreground/25 hover:bg-muted/75",
          isDragging && "opacity-45"
        )}
      >
        <span
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          title={`Drag ${stage.title} rail`}
          className="mb-2.5 inline-flex size-6 cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
        >
          <StageIcon stage={stage.id} />
        </span>

        <span
          style={{ writingMode: "vertical-rl" }}
          className="rotate-180 text-[12.5px] font-medium tracking-wide text-foreground/85"
        >
          {stage.title}
        </span>

        <span className="mt-3 text-[12px] font-semibold tabular-nums text-foreground/80">
          {filteredCards.length}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex h-full min-h-0 w-[306px] shrink-0 flex-col rounded-2xl border border-border/75 bg-background p-2.5 transition-all",
        isOver && isDraggingCard && "border-primary/60 bg-muted/25",
        isDragging && "opacity-45 ring-2 ring-primary/25"
      )}
    >
      <div className="mb-2.5 flex items-center justify-between px-1 py-0.5">
        <div
          {...attributes}
          {...listeners}
          className="flex cursor-grab items-center gap-2 active:cursor-grabbing"
        >
          <StageIcon stage={stage.id} />
          <h3 className="text-[13.5px] font-semibold text-foreground">{stage.title}</h3>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11.5px] font-medium text-muted-foreground tabular-nums">
            {filteredCards.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleCollapse(stage.id)}
          title={`Collapse ${stage.title} to vertical rail`}
          className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <PanelLeftClose className="size-3.5" />
        </button>
      </div>

      <SortableContext
        items={filteredCards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {filteredCards.map((card) => (
            <SortableWorkflowCard
              key={card.id}
              card={card}
              stageId={stage.id}
              onTogglePin={onTogglePin}
            />
          ))}
          {filteredCards.length === 0 && (
            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border/80 text-xs text-muted-foreground">
              Drop cards here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export default function ReUIProCollapsibleRailsDemo() {
  const [stages, setStages] = React.useState<StageColumn[]>(INITIAL_STAGES);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [columnsOpen, setColumnsOpen] = React.useState(false);
  const [newModalOpen, setNewModalOpen] = React.useState(false);

  const [ownerFilter, setOwnerFilter] = React.useState<string>("all");
  const [minAmount, setMinAmount] = React.useState<number>(0);

  const [newTitle, setNewTitle] = React.useState("");
  const [newOwner, setNewOwner] = React.useState("o1");
  const [newAmount, setNewAmount] = React.useState("18500");
  const [newNextStep, setNewNextStep] = React.useState("Align stakeholder sign-off...");
  const [newStage, setNewStage] = React.useState<StageKey>("backlog");

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [activeType, setActiveType] = React.useState<"stage" | "card" | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findStageByCard = React.useCallback(
    (cardId: string) => stages.find((s) => s.cards.some((c) => c.id === cardId)),
    [stages]
  );

  const activeCard = React.useMemo(() => {
    if (!activeId || activeType !== "card") return null;
    for (const s of stages) {
      const found = s.cards.find((c) => c.id === activeId);
      if (found) return found;
    }
    return null;
  }, [activeId, activeType, stages]);

  const activeStage = React.useMemo(() => {
    if (!activeId || activeType !== "stage") return null;
    return stages.find((s) => s.id === activeId) ?? null;
  }, [activeId, activeType, stages]);

  const handleDragStart = (e: DragStartEvent) => {
    const type = e.active.data.current?.type as "stage" | "card" | undefined;
    setActiveId(String(e.active.id));
    setActiveType(type ?? null);
  };

  const handleDragOver = (e: DragOverEvent) => {
    const { active, over } = e;
    if (!over) return;
    if (active.data.current?.type !== "card") return;

    const aId = String(active.id);
    const oId = String(over.id);

    const fromStage = findStageByCard(aId);
    const toStage = stages.find((s) => s.id === oId) ?? findStageByCard(oId);
    if (!fromStage || !toStage || fromStage.id === toStage.id) return;

    setStages((prev) => {
      const src = prev.find((s) => s.id === fromStage.id);
      const dst = prev.find((s) => s.id === toStage.id);
      if (!src || !dst) return prev;
      const moving = src.cards.find((c) => c.id === aId);
      if (!moving) return prev;
      const overIdx = dst.cards.findIndex((c) => c.id === oId);

      return prev.map((stage) => {
        if (stage.id === src.id) {
          return { ...stage, cards: stage.cards.filter((c) => c.id !== aId) };
        }
        if (stage.id === dst.id) {
          const next = [...stage.cards];
          next.splice(overIdx >= 0 ? overIdx : next.length, 0, moving);
          return { ...stage, cards: next };
        }
        return stage;
      });
    });
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    setActiveType(null);
    if (!over) return;

    const aId = String(active.id);
    const oId = String(over.id);
    if (aId === oId) return;

    if (active.data.current?.type === "stage") {
      setStages((prev) => {
        const oldIdx = prev.findIndex((s) => s.id === aId);
        const newIdx = prev.findIndex((s) => s.id === oId);
        if (oldIdx === -1 || newIdx === -1) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
      return;
    }

    const src = findStageByCard(aId);
    const dst = findStageByCard(oId);
    if (src && dst && src.id === dst.id) {
      setStages((prev) =>
        prev.map((s) => {
          if (s.id !== src.id) return s;
          const oldIdx = s.cards.findIndex((c) => c.id === aId);
          const newIdx = s.cards.findIndex((c) => c.id === oId);
          if (oldIdx === -1 || newIdx === -1) return s;
          return { ...s, cards: arrayMove(s.cards, oldIdx, newIdx) };
        })
      );
    }
  };

  const toggleCollapse = (stageId: StageKey) => {
    setStages((prev) =>
      prev.map((s) => (s.id === stageId ? { ...s, collapsed: !s.collapsed } : s))
    );
  };

  const toggleVisibility = (stageId: StageKey) => {
    setStages((prev) =>
      prev.map((s) => (s.id === stageId ? { ...s, visible: !s.visible } : s))
    );
  };

  const togglePin = (cardId: string) => {
    setStages((prev) =>
      prev.map((s) => ({
        ...s,
        cards: s.cards.map((c) => (c.id === cardId ? { ...c, pinned: !c.pinned } : c)),
      }))
    );
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const card: WorkflowCard = {
      id: `wf-${Date.now()}`,
      title: newTitle.trim(),
      ownerId: newOwner,
      amount: Number(newAmount) || 12000,
      nextStep: newNextStep.trim() || "Kick off workflow...",
      docs: 1,
      checks: 2,
      comments: 0,
      ageDays: 1,
      collaborators: [newOwner, newOwner === "o1" ? "o2" : "o1"],
    };
    setStages((prev) =>
      prev.map((s) =>
        s.id === newStage ? { ...s, collapsed: false, visible: true, cards: [card, ...s.cards] } : s
      )
    );
    setNewTitle("");
    setNewModalOpen(false);
  };

  const visibleStages = stages.filter((s) => s.visible);
  const activeFilterCount = (ownerFilter !== "all" ? 1 : 0) + (minAmount > 0 ? 1 : 0);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground shadow-xs">
      {/* Header */}
      <header className="relative flex h-13 shrink-0 items-center justify-between px-5">
        <h2 className="text-[15.5px] font-semibold tracking-tight">Workflow Board</h2>

        <div className="flex items-center gap-2">
          {/* Filters Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setFiltersOpen((o) => !o);
                setColumnsOpen(false);
              }}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
                filtersOpen || activeFilterCount > 0
                  ? "border-foreground/30 bg-muted text-foreground"
                  : "border-input bg-background text-foreground hover:bg-muted/60"
              )}
            >
              <Filter className="size-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] text-background">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filtersOpen && (
              <div className="absolute top-9 right-0 z-30 w-60 rounded-xl border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
                <div className="mb-2 flex items-center justify-between font-semibold">
                  <span>Filter cards</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setOwnerFilter("all");
                        setMinAmount(0);
                      }}
                      className="text-[11px] font-normal text-primary hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="mb-1 text-muted-foreground">Owner</div>
                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                  className="mb-2.5 h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                >
                  <option value="all">All owners</option>
                  {OWNERS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <div className="mb-1 text-muted-foreground">Minimum value</div>
                <div className="flex flex-wrap gap-1">
                  {[0, 15000, 25000, 35000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setMinAmount(v)}
                      className={cn(
                        "rounded-md border px-2 py-0.5 tabular-nums",
                        minAmount === v
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:bg-muted"
                      )}
                    >
                      {v === 0 ? "Any" : `$${v / 1000}K+`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columns Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setColumnsOpen((o) => !o);
                setFiltersOpen(false);
              }}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
                columnsOpen
                  ? "border-foreground/30 bg-muted text-foreground"
                  : "border-input bg-background text-foreground hover:bg-muted/60"
              )}
            >
              <Columns3 className="size-3.5" />
              Columns
            </button>

            {columnsOpen && (
              <div className="absolute top-9 right-0 z-30 w-56 rounded-xl border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="font-semibold">Workflow stages</span>
                  <button
                    type="button"
                    onClick={() =>
                      setStages((prev) =>
                        prev.map((s) => ({
                          ...s,
                          visible: true,
                          collapsed: !["backlog", "todo", "in-progress"].includes(s.id),
                        }))
                      )
                    }
                    className="text-[11px] text-primary hover:underline"
                  >
                    Default rails
                  </button>
                </div>
                <div className="space-y-0.5">
                  {stages.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-md px-1.5 py-1 hover:bg-muted/60"
                    >
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={s.visible}
                          onChange={() => toggleVisibility(s.id)}
                        />
                        <StageIcon stage={s.id} />
                        <span>{s.title}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(s.id)}
                        className="rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-background hover:text-foreground"
                      >
                        {s.collapsed ? "Rail" : "Open"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" />
            New card
          </button>
        </div>
      </header>

      {/* 8-Stage Collapsible Rails Board */}
      <div className="min-h-0 flex-1 overflow-x-auto px-5 pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={visibleStages.map((s) => s.id)}
            strategy={horizontalListSortingStrategy}
          >
            <div className="flex h-full gap-3">
              {visibleStages.map((stage) => {
                const filteredCards = stage.cards.filter((c) => {
                  if (ownerFilter !== "all" && c.ownerId !== ownerFilter) return false;
                  if (c.amount < minAmount) return false;
                  return true;
                });
                return (
                  <SortableStageColumn
                    key={stage.id}
                    stage={stage}
                    filteredCards={filteredCards}
                    isDraggingCard={activeType === "card"}
                    onToggleCollapse={toggleCollapse}
                    onTogglePin={togglePin}
                  />
                );
              })}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeCard ? <WorkflowCardVisual card={activeCard} isOverlay /> : null}
            {activeStage ? (
              <div className="rounded-2xl border bg-background/90 px-3.5 py-2.5 shadow-xl backdrop-blur-xs">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <StageIcon stage={activeStage.id} />
                  <span>{activeStage.title}</span>
                  <span className="rounded bg-muted px-1.5 text-xs text-muted-foreground">
                    {activeStage.cards.length}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Frame-scoped New Card Modal */}
      {newModalOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/20 backdrop-blur-[1.5px]">
          <form
            onSubmit={handleCreateCard}
            className="w-[390px] rounded-2xl border bg-popover p-4 text-popover-foreground shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">New workflow card</h3>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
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
                  placeholder="e.g. Automate enterprise renewal alerts"
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-[13px] outline-none focus:border-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-medium">Stage</label>
                  <select
                    value={newStage}
                    onChange={(e) => setNewStage(e.target.value as StageKey)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Owner</label>
                  <select
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {OWNERS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-medium">Value (USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium">Next step</label>
                  <input
                    type="text"
                    value={newNextStep}
                    onChange={(e) => setNewNextStep(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
              >
                Create card
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
