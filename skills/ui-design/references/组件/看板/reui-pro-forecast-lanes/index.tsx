// 自建仿制：参考 https://reui.io/blocks/application/kanban-board，不是原作代码
// 还原 ReUI Pro Sales Forecast Board（solution-crm-8）：顶部季度营收目标达成与多段进度条、销售代表与四类风险胶囊筛选、Display/Filter 弹层、Board/Table 联动切换、7 预测泳道拖拽重算与撤销、Closed won 财务锁定态与右侧商机详情抽屉，适配 560px 迷你应用框。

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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertTriangle,
  ArrowRight,
  CalendarOff,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Headphones,
  Kanban,
  LineChart,
  ListFilter,
  Lock,
  Mail,
  MapPin,
  Monitor,
  Plus,
  Search,
  SlidersHorizontal,
  Table2,
  TrendingUp,
  Undo2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Switch } from "@/ui/switch";
import {
  DEAL_STAGES,
  FORECAST_LANES,
  INITIAL_DEALS,
  LANE_MAP,
  PACE_AMOUNT,
  Q3_TARGET,
  REP_MAP,
  SALES_REPS,
  dealHasRisk,
  formatCompactCurrency,
  formatExactCurrency,
  type DealStage,
  type ForecastDeal,
  type ForecastLaneId,
  type NextStepIconType,
  type RiskKey,
} from "./data";
import { DealInspectorDrawer, NewDealDrawer } from "./drawers";
import { AccountGlyph, ForecastTableView, stageDotClass } from "./table-view";
import "./styles.css";

function NextStepIcon({
  type,
  className = "size-3 shrink-0",
}: {
  type: NextStepIconType;
  className?: string;
}) {
  switch (type) {
    case "call":
      return <Headphones className={className} />;
    case "mail":
      return <Mail className={className} />;
    case "users":
      return <Users className={className} />;
    case "pin":
      return <MapPin className={className} />;
    case "file":
      return <FileText className={className} />;
    case "monitor":
      return <Monitor className={className} />;
    case "none":
      return <CalendarOff className={className} />;
    case "check":
      return <CheckCircle2 className={className} />;
    case "x":
      return <XCircle className={className} />;
  }
}

function ConfidenceDots({ confidence }: { confidence: number }) {
  const filledCount = Math.round((confidence / 100) * 5);
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-[3px]">
        {[0, 1, 2, 3, 4].map((idx) => (
          <span
            key={idx}
            className={cn(
              "size-[5px] rounded-full",
              idx < filledCount
                ? "bg-zinc-600 dark:bg-zinc-300"
                : "bg-zinc-200 dark:bg-zinc-700"
            )}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
        {confidence}%
      </span>
    </div>
  );
}

function DealCardSurface({
  deal,
  colorBy,
  isOverlay = false,
  onClick,
}: {
  deal: ForecastDeal;
  colorBy: "stage" | "forecast";
  isOverlay?: boolean;
  onClick?: () => void;
}) {
  const rep = REP_MAP[deal.ownerId] ?? SALES_REPS[SALES_REPS.length - 1];
  const isClosedMuted =
    deal.forecast === "closed-won" || deal.forecast === "closed-lost";
  const badgeDot =
    colorBy === "stage"
      ? stageDotClass(deal.stage)
      : LANE_MAP[deal.forecast].dotClass;

  return (
    <div
      onClick={onClick}
      className={cn(
        "select-none rounded-[10px] border bg-card p-3 text-left transition-all",
        isClosedMuted
          ? "border-border/60 bg-card/75 opacity-75 hover:opacity-95"
          : "border-border/80 hover:border-border",
        isOverlay
          ? "rotate-[1deg] opacity-100 shadow-xl ring-1 ring-foreground/10"
          : "shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      )}
    >
      {/* Amount */}
      <div
        className={cn(
          "text-[14px] font-semibold tracking-tight tabular-nums",
          isClosedMuted ? "text-muted-foreground" : "text-foreground"
        )}
      >
        {formatExactCurrency(deal.amount)}
      </div>

      {/* Account icon + Title + Company ticker */}
      <div className="mt-2 flex items-start gap-2">
        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/30 text-muted-foreground">
          <AccountGlyph type={deal.accountIcon} className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span
              className={cn(
                "truncate text-[12.5px] font-semibold leading-snug",
                isClosedMuted ? "text-muted-foreground" : "text-foreground"
              )}
            >
              {deal.title}
            </span>
            {deal.locked && (
              <span
                title={deal.lockNote ?? "Locked by finance"}
                className="shrink-0 text-muted-foreground"
              >
                <Lock className="size-3" />
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="truncate">{deal.account}</span>
            <span className="shrink-0 text-[10px] font-medium tracking-wide text-muted-foreground/75">
              {deal.accountTicker}
            </span>
          </div>
        </div>
      </div>

      {/* Stage pill + 5-dot confidence */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none",
            deal.stage === "Closed won"
              ? "border-emerald-200 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
              : deal.stage === "Closed lost"
                ? "border-rose-200 bg-rose-50/90 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                : "border-border/80 bg-muted/40 text-foreground"
          )}
        >
          <span className={cn("size-1.5 rounded-full", badgeDot)} />
          {deal.stage}
        </span>
        <ConfidenceDots confidence={deal.confidence} />
      </div>

      {/* Close date + risk badges + rep avatar */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1 text-[11px]">
          {deal.stage === "Closed won" && (
            <Check className="size-3 shrink-0 text-emerald-600" />
          )}
          {deal.stage === "Closed lost" && (
            <X className="size-3 shrink-0 text-muted-foreground" />
          )}
          <span
            className={cn(
              "tabular-nums",
              deal.closeOverdue
                ? "font-medium text-rose-600 dark:text-rose-400"
                : "text-muted-foreground"
            )}
          >
            {deal.closeDateLabel}
          </span>
          {deal.daysUntilLabel && (
            <span
              className={cn(
                "tabular-nums",
                deal.closeOverdue
                  ? "font-medium text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground"
              )}
            >
              · {deal.daysUntilLabel}
            </span>
          )}
          {deal.slipped && (
            <span
              title={deal.slipDetail ?? "Close date pushed"}
              className="inline-flex items-center text-amber-500"
            >
              <ArrowRight className="size-3" />
            </span>
          )}
          {deal.rotting && (
            <span
              title={deal.rottingDetail ?? "Rotting deal"}
              className="inline-flex items-center text-amber-500"
            >
              <AlertTriangle className="size-3" />
            </span>
          )}
        </div>

        <span
          title={rep.name}
          className={cn(
            "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold",
            rep.avatarBg
          )}
        >
          {rep.initials}
        </span>
      </div>

      {/* Footer next step */}
      <div className="mt-2.5 border-t border-border/60 pt-2">
        <div
          className={cn(
            "flex items-center gap-1.5 truncate text-[11px]",
            deal.overdueActivity
              ? "font-medium text-rose-600 dark:text-rose-400"
              : deal.noNextStep
                ? "font-medium text-amber-600 dark:text-amber-400"
                : "text-muted-foreground"
          )}
        >
          <NextStepIcon type={deal.nextStepIcon} className="size-3 shrink-0" />
          <span
            className={cn(
              "truncate",
              !deal.overdueActivity &&
                !deal.noNextStep &&
                !isClosedMuted &&
                "text-foreground"
            )}
          >
            {deal.nextStepText}
          </span>
          {deal.nextStepDate && (
            <>
              <span className="shrink-0 opacity-60">·</span>
              <span className="shrink-0 tabular-nums">{deal.nextStepDate}</span>
            </>
          )}
          {deal.overdueActivity && (
            <Clock className="size-3 shrink-0 text-rose-500" />
          )}
        </div>
      </div>
    </div>
  );
}

function SortableDealCard({
  deal,
  colorBy,
  onSelect,
}: {
  deal: ForecastDeal;
  colorBy: "stage" | "forecast";
  onSelect: (deal: ForecastDeal) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
    disabled: Boolean(deal.locked),
    data: { deal },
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
        deal.locked
          ? "cursor-pointer"
          : "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-35"
      )}
    >
      <DealCardSurface
        deal={deal}
        colorBy={colorBy}
        onClick={() => onSelect(deal)}
      />
    </div>
  );
}

function ForecastLaneColumn({
  laneKey,
  title,
  dotClass,
  barClass,
  isOutsideCall,
  canQuickAdd,
  deals,
  showLaneTotals,
  colorBy,
  onSelectDeal,
  onQuickAdd,
}: {
  laneKey: string;
  title: string;
  dotClass: string;
  barClass: string;
  isOutsideCall?: boolean;
  canQuickAdd?: boolean;
  deals: ForecastDeal[];
  showLaneTotals: boolean;
  colorBy: "stage" | "forecast";
  onSelectDeal: (deal: ForecastDeal) => void;
  onQuickAdd: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `lane:${laneKey}`,
    data: { laneKey },
  });

  const inQuarterTotal = deals
    .filter((d) => !d.outsideQuarter)
    .reduce((sum, d) => sum + d.amount, 0);
  const laterTotal = deals
    .filter((d) => d.outsideQuarter)
    .reduce((sum, d) => sum + d.amount, 0);
  const pctOfTarget = Math.min(100, Math.round((inQuarterTotal / Q3_TARGET) * 100));

  return (
    <section
      className={cn(
        "flex max-h-full w-[262px] shrink-0 flex-col rounded-xl transition-colors",
        isOver && "bg-muted/40 ring-1 ring-primary/30"
      )}
    >
      {/* Lane Header */}
      <div className="shrink-0 px-1 pb-2">
        <div className="flex items-center gap-1.5">
          <span className={cn("size-2 shrink-0 rounded-full", dotClass)} />
          <h3 className="text-[12.5px] font-semibold text-foreground">
            {title}
          </h3>
          <span className="text-[11.5px] font-medium text-muted-foreground tabular-nums">
            {deals.length}
          </span>
        </div>

        {showLaneTotals && (
          <>
            <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] tabular-nums">
              <span className="font-semibold text-foreground">
                {formatCompactCurrency(inQuarterTotal)}
              </span>
              <span className="text-muted-foreground">·</span>
              {isOutsideCall ? (
                <span className="text-muted-foreground">Outside the call</span>
              ) : (
                <span className="text-muted-foreground">
                  {pctOfTarget}% of target
                </span>
              )}
              {laterTotal > 0 && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">
                    +{formatCompactCurrency(laterTotal)} later
                  </span>
                </>
              )}
            </div>

            {!isOutsideCall && (
              <div className="mt-1.5 h-[4px] w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all duration-300", barClass)}
                  style={{ width: `${pctOfTarget}%` }}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Lane Card Stack */}
      <div
        ref={setNodeRef}
        className="reui-pro-forecast-lanes-scroll flex min-h-[70px] flex-1 flex-col gap-2 overflow-y-auto px-0.5 pb-1"
      >
        <SortableContext
          items={deals.map((d) => d.id)}
          strategy={verticalListSortingStrategy}
        >
          {deals.map((deal) => (
            <SortableDealCard
              key={deal.id}
              deal={deal}
              colorBy={colorBy}
              onSelect={onSelectDeal}
            />
          ))}
        </SortableContext>

        {deals.length === 0 && (
          <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/70 text-[11px] text-muted-foreground">
            Drop deals here
          </div>
        )}

        {canQuickAdd && (
          <button
            type="button"
            onClick={onQuickAdd}
            className="mt-0.5 flex h-8 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted/50 hover:text-foreground"
          >
            <Plus className="size-3.5" />
            Add deal
          </button>
        )}
      </div>
    </section>
  );
}

export default function ReuiProForecastLanesDemo() {
  const [deals, setDeals] = React.useState<ForecastDeal[]>(INITIAL_DEALS);
  const [history, setHistory] = React.useState<ForecastDeal[][]>([]);
  const [nextDealNum, setNextDealNum] = React.useState(4970);

  // Filters & view state
  const [viewMode, setViewMode] = React.useState<"board" | "table">("board");
  const [selectedRepId, setSelectedRepId] = React.useState<string | null>(null);
  const [activeRisks, setActiveRisks] = React.useState<RiskKey[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState<DealStage | "all">("all");

  // Display options
  const [groupBy, setGroupBy] = React.useState<"forecast" | "stage">("forecast");
  const [colorBy, setColorBy] = React.useState<"stage" | "forecast">("stage");
  const [showLaneTotals, setShowLaneTotals] = React.useState(true);

  // Popovers & Drawers (all in-frame!)
  const [openMenu, setOpenMenu] = React.useState<
    "reps" | "filter" | "display" | null
  >(null);
  const [selectedDealId, setSelectedDealId] = React.useState<string | null>(null);
  const [newDealLane, setNewDealLane] = React.useState<ForecastLaneId | null>(
    null
  );

  // DnD
  const [activeDragId, setActiveDragId] = React.useState<string | null>(null);
  const preDragSnapshotRef = React.useRef<ForecastDeal[] | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const pushHistory = (prev: ForecastDeal[]) => {
    setHistory((h) => [...h.slice(-14), prev]);
  };

  const handleUndo = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setDeals(previous);
      return h.slice(0, -1);
    });
  };

  // KPI aggregations (computed over rep-filtered or full deals like original)
  const kpiScopeDeals = React.useMemo(() => {
    return selectedRepId
      ? deals.filter((d) => d.ownerId === selectedRepId)
      : deals;
  }, [deals, selectedRepId]);

  const metrics = React.useMemo(() => {
    const won = kpiScopeDeals
      .filter((d) => d.forecast === "closed-won" && !d.outsideQuarter)
      .reduce((s, d) => s + d.amount, 0);
    const commit = kpiScopeDeals
      .filter((d) => d.forecast === "commit" && !d.outsideQuarter)
      .reduce((s, d) => s + d.amount, 0);
    const bestCase = kpiScopeDeals
      .filter((d) => d.forecast === "best-case" && !d.outsideQuarter)
      .reduce((s, d) => s + d.amount, 0);

    const called = won + commit;
    const attainmentPct = Math.round((called / Q3_TARGET) * 100);
    const gap = Math.max(0, Q3_TARGET - called);
    const gapStatus =
      called >= Q3_TARGET
        ? "target-met"
        : called + bestCase >= Q3_TARGET
          ? "covered"
          : "uncovered";

    const wonWidth = Math.min(100, (won / Q3_TARGET) * 100);
    const commitWidth = Math.min(100 - wonWidth, (commit / Q3_TARGET) * 100);
    const bestCaseWidth = Math.min(
      100 - wonWidth - commitWidth,
      (bestCase / Q3_TARGET) * 100
    );

    return {
      won,
      commit,
      bestCase,
      called,
      attainmentPct,
      gap,
      gapStatus,
      wonWidth,
      commitWidth,
      bestCaseWidth,
    };
  }, [kpiScopeDeals]);

  // Risk counts across current rep scope
  const riskCounts = React.useMemo(() => {
    const counts: Record<RiskKey, number> = {
      slipped: 0,
      "no-next-step": 0,
      rotting: 0,
      overdue: 0,
    };
    for (const d of kpiScopeDeals) {
      if (d.slipped) counts.slipped += 1;
      if (d.noNextStep) counts["no-next-step"] += 1;
      if (d.rotting) counts.rotting += 1;
      if (d.overdueActivity) counts.overdue += 1;
    }
    return counts;
  }, [kpiScopeDeals]);

  // Filtered deals shown on board/table
  const filteredDeals = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deals.filter((d) => {
      if (selectedRepId && d.ownerId !== selectedRepId) return false;
      if (stageFilter !== "all" && d.stage !== stageFilter) return false;
      if (
        activeRisks.length > 0 &&
        !activeRisks.some((r) => dealHasRisk(d, r))
      ) {
        return false;
      }
      if (
        q &&
        !d.title.toLowerCase().includes(q) &&
        !d.account.toLowerCase().includes(q) &&
        !d.accountTicker.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [deals, selectedRepId, stageFilter, activeRisks, searchQuery]);

  // Lane buckets (by Forecast or Stage)
  const columns = React.useMemo(() => {
    if (groupBy === "forecast") {
      return FORECAST_LANES.map((lane) => ({
        key: lane.id,
        title: lane.title,
        dotClass: lane.dotClass,
        barClass: lane.barClass,
        isOutsideCall: lane.isOutsideCall,
        canQuickAdd: lane.canQuickAdd,
        deals: filteredDeals.filter((d) => d.forecast === lane.id),
      }));
    }
    return DEAL_STAGES.map((stage) => ({
      key: stage,
      title: stage,
      dotClass: stageDotClass(stage),
      barClass:
        stage === "Closed won"
          ? "bg-emerald-500"
          : stage === "Closed lost"
            ? "bg-rose-500"
            : "bg-blue-500",
      isOutsideCall: stage === "Closed lost",
      canQuickAdd: stage !== "Closed won" && stage !== "Closed lost",
      deals: filteredDeals.filter((d) => d.stage === stage),
    }));
  }, [filteredDeals, groupBy]);

  const toggleRisk = (risk: RiskKey) =>
    setActiveRisks((prev) =>
      prev.includes(risk) ? prev.filter((r) => r !== risk) : [...prev, risk]
    );

  const resolveContainer = (id: string): string | null => {
    if (id.startsWith("lane:")) return id.slice(5);
    const deal = deals.find((d) => d.id === id);
    if (!deal) return null;
    return groupBy === "forecast" ? deal.forecast : deal.stage;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    setActiveDragId(id);
    preDragSnapshotRef.current = deals;
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeIdStr = String(active.id);
    const overIdStr = String(over.id);

    const sourceLane = resolveContainer(activeIdStr);
    const targetLane = resolveContainer(overIdStr);
    if (!sourceLane || !targetLane || sourceLane === targetLane) return;

    setDeals((prev) => {
      const idx = prev.findIndex((d) => d.id === activeIdStr);
      if (idx === -1 || prev[idx].locked) return prev;
      const next = [...prev];
      const [moving] = next.splice(idx, 1);

      let updatedDeal: ForecastDeal;
      if (groupBy === "forecast") {
        const nextForecast = targetLane as ForecastLaneId;
        updatedDeal = {
          ...moving,
          forecast: nextForecast,
          stage:
            nextForecast === "closed-won"
              ? "Closed won"
              : nextForecast === "closed-lost"
                ? "Closed lost"
                : moving.stage === "Closed won" || moving.stage === "Closed lost"
                  ? "Negotiation"
                  : moving.stage,
          confidence:
            nextForecast === "closed-won"
              ? 100
              : nextForecast === "closed-lost"
                ? 0
                : moving.confidence === 100 || moving.confidence === 0
                  ? 60
                  : moving.confidence,
        };
      } else {
        const nextStage = targetLane as DealStage;
        updatedDeal = {
          ...moving,
          stage: nextStage,
          forecast:
            nextStage === "Closed won"
              ? "closed-won"
              : nextStage === "Closed lost"
                ? "closed-lost"
                : moving.forecast,
        };
      }

      const overIdx = next.findIndex((d) => d.id === overIdStr);
      if (overIdx >= 0) {
        next.splice(overIdx, 0, updatedDeal);
      } else {
        next.push(updatedDeal);
      }
      return next;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over) {
      preDragSnapshotRef.current = null;
      return;
    }

    const activeIdStr = String(active.id);
    const overIdStr = String(over.id);

    if (activeIdStr !== overIdStr && !overIdStr.startsWith("lane:")) {
      setDeals((prev) => {
        const oldIdx = prev.findIndex((d) => d.id === activeIdStr);
        const newIdx = prev.findIndex((d) => d.id === overIdStr);
        if (oldIdx === -1 || newIdx === -1) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
    }

    if (preDragSnapshotRef.current && preDragSnapshotRef.current !== deals) {
      pushHistory(preDragSnapshotRef.current);
    }
    preDragSnapshotRef.current = null;
  };

  const handleUpdateDeal = (id: string, patch: Partial<ForecastDeal>) => {
    pushHistory(deals);
    setDeals((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  const handleDeleteDeal = (id: string) => {
    pushHistory(deals);
    setDeals((prev) => prev.filter((d) => d.id !== id));
    setSelectedDealId(null);
  };

  const handleDuplicateDeal = (deal: ForecastDeal) => {
    pushHistory(deals);
    const code = `DEAL-${nextDealNum}`;
    setNextDealNum((n) => n + 1);
    const clone: ForecastDeal = {
      ...deal,
      id: `deal-${Date.now()}`,
      code,
      title: `${deal.title} (Copy)`,
      locked: false,
      lockNote: undefined,
    };
    setDeals((prev) => [clone, ...prev]);
    setSelectedDealId(clone.id);
  };

  const handleCreateDeal = (payload: Omit<ForecastDeal, "id" | "code">) => {
    pushHistory(deals);
    const code = `DEAL-${nextDealNum}`;
    setNextDealNum((n) => n + 1);
    const created: ForecastDeal = {
      ...payload,
      id: `deal-${Date.now()}`,
      code,
    };
    setDeals((prev) => [created, ...prev]);
    setNewDealLane(null);
  };

  const activeDragDeal = activeDragId
    ? deals.find((d) => d.id === activeDragId) ?? null
    : null;
  const selectedDeal = selectedDealId
    ? deals.find((d) => d.id === selectedDealId) ?? null
    : null;
  const selectedRep = selectedRepId ? REP_MAP[selectedRepId] : null;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Row 1: Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex size-6 items-center justify-center rounded-md border bg-muted/40 text-foreground">
            <LineChart className="size-3.5" />
          </span>
          <span className="text-[13.5px] font-semibold text-foreground">
            Q3 Forecast
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">Team call, ends Sep 30</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-xs"
            className="size-7 rounded-md shadow-none"
            disabled={history.length === 0}
            onClick={handleUndo}
            title={
              history.length > 0
                ? "Undo last change"
                : "Drag a deal to enable Undo"
            }
          >
            <Undo2 className="size-3.5" />
          </Button>
          <Button
            size="xs"
            className="h-7 gap-1 rounded-md bg-foreground px-2.5 text-xs font-medium text-background hover:bg-foreground/90"
            onClick={() => {
              setOpenMenu(null);
              setNewDealLane("not-called");
            }}
          >
            <Plus className="size-3.5" />
            New deal
          </Button>
        </div>
      </header>

      {/* Row 2: Quota Attainment Summary & Stacked Bar */}
      <section className="flex shrink-0 flex-wrap items-end justify-between gap-4 px-4 pb-2.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-[22px] leading-none font-bold tracking-tight tabular-nums">
              <span className="text-foreground">
                {formatCompactCurrency(metrics.called)}
              </span>{" "}
              <span className="font-normal text-muted-foreground">
                called of
              </span>{" "}
              <span className="text-foreground">
                {formatCompactCurrency(Q3_TARGET)}
              </span>
            </div>

            {metrics.gapStatus === "covered" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/80 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                <TrendingUp className="size-3" />
                Gap covered by best case
              </span>
            )}
            {metrics.gapStatus === "target-met" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100/90 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Check className="size-3" />
                Quota target met
              </span>
            )}
            {metrics.gapStatus === "uncovered" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-100/90 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                <AlertTriangle className="size-3" />
                Gap uncovered
              </span>
            )}
          </div>
          <div className="mt-1 text-[11.5px] tabular-nums">
            <span className="font-semibold text-foreground">
              {metrics.attainmentPct}% attainment
            </span>
            <span className="mx-1.5 text-muted-foreground">·</span>
            <span className="text-muted-foreground">Week 2 of 13</span>
          </div>
        </div>

        {/* Right multi-segment target bar */}
        <div className="w-[340px] max-w-full">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-muted-foreground">Won</span>
              <span className="font-semibold text-foreground">
                {formatCompactCurrency(metrics.won)}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-2.5 rounded-full bg-blue-600" />
              <span className="text-muted-foreground">Commit</span>
              <span className="font-semibold text-foreground">
                {formatCompactCurrency(metrics.commit)}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-2.5 rounded-full bg-blue-400" />
              <span className="text-muted-foreground">Best case</span>
              <span className="font-semibold text-foreground">
                +{formatCompactCurrency(metrics.bestCase)}
              </span>
            </span>
          </div>

          <div className="flex h-[5px] w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${metrics.wonWidth}%` }}
            />
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${metrics.commitWidth}%` }}
            />
            <div
              className="h-full bg-blue-400/80 transition-all duration-300"
              style={{ width: `${metrics.bestCaseWidth}%` }}
            />
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-muted-foreground">
              Pace{" "}
              <strong className="font-semibold text-foreground">
                {formatCompactCurrency(PACE_AMOUNT)}
              </strong>
            </span>
            <span className="text-muted-foreground">
              Gap{" "}
              <strong className="font-semibold text-foreground">
                {formatCompactCurrency(metrics.gap)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Row 3: Rep Selector, Risk Pills, Search, Filter, Display, Board/Table Toggle */}
      <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-y bg-background px-4 py-2">
        {/* Left group: All reps + Risk filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Rep dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "reps" ? null : "reps"))
              }
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors hover:bg-muted/60",
                selectedRepId
                  ? "border-foreground/30 bg-muted/60 text-foreground"
                  : "border-border bg-background text-foreground"
              )}
            >
              {selectedRep ? (
                <span
                  className={cn(
                    "inline-flex size-4 items-center justify-center rounded-full text-[8px] font-semibold",
                    selectedRep.avatarBg
                  )}
                >
                  {selectedRep.initials}
                </span>
              ) : (
                <span className="flex -space-x-1.5">
                  {SALES_REPS.slice(0, 3).map((r) => (
                    <span
                      key={r.id}
                      className={cn(
                        "inline-flex size-4 items-center justify-center rounded-full text-[7px] font-semibold ring-1 ring-background",
                        r.avatarBg
                      )}
                    >
                      {r.initials}
                    </span>
                  ))}
                </span>
              )}
              <span>{selectedRep ? selectedRep.name : "All reps"}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>

            {openMenu === "reps" && (
              <div className="absolute left-0 top-9 z-30 w-64 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
                <div className="flex items-center justify-between px-2 py-1 text-[11px] font-medium text-muted-foreground">
                  <span>Filter by Rep</span>
                  {selectedRepId && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRepId(null);
                        setOpenMenu(null);
                      }}
                      className="text-foreground hover:underline"
                    >
                      Show all
                    </button>
                  )}
                </div>
                <div className="mt-0.5 space-y-0.5">
                  {SALES_REPS.map((rep) => {
                    const repOpenDeals = deals.filter(
                      (d) =>
                        d.ownerId === rep.id &&
                        d.forecast !== "closed-won" &&
                        d.forecast !== "closed-lost"
                    );
                    const repSum = repOpenDeals.reduce(
                      (s, d) => s + d.amount,
                      0
                    );
                    const active = selectedRepId === rep.id;
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setSelectedRepId(active ? null : rep.id);
                          setOpenMenu(null);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors",
                          active ? "bg-muted font-semibold" : "hover:bg-muted/60"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold",
                              rep.avatarBg
                            )}
                          >
                            {rep.initials}
                          </span>
                          <span>{rep.name}</span>
                        </span>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          {repOpenDeals.length} open,{" "}
                          {formatCompactCurrency(repSum)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Risk Filter Segmented Strip */}
          <div className="inline-flex h-7 items-center divide-x rounded-lg border bg-background text-[11.5px]">
            {(
              [
                {
                  key: "slipped",
                  label: "Slipped",
                  icon: <ArrowRight className="size-3 text-amber-500" />,
                },
                {
                  key: "no-next-step",
                  label: "No next step",
                  icon: <CalendarOff className="size-3 text-amber-500" />,
                },
                {
                  key: "rotting",
                  label: "Rotting",
                  icon: <AlertTriangle className="size-3 text-amber-500" />,
                },
                {
                  key: "overdue",
                  label: "Overdue activity",
                  icon: <Clock className="size-3 text-rose-500" />,
                },
              ] as const
            ).map((item) => {
              const active = activeRisks.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleRisk(item.key)}
                  className={cn(
                    "inline-flex h-full items-center gap-1.5 px-2.5 font-medium transition-colors first:rounded-l-[7px] last:rounded-r-[7px]",
                    active
                      ? "bg-foreground text-background"
                      : "text-foreground hover:bg-muted/60"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      "tabular-nums",
                      active ? "text-background/80" : "text-muted-foreground"
                    )}
                  >
                    {riskCounts[item.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right group: Search, Filter, Display, Board/Table */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deals"
              className="h-7 w-40 rounded-lg border bg-background pl-8 pr-2 text-xs outline-none placeholder:text-muted-foreground focus:border-ring"
            />
          </div>

          {/* Filter popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "filter" ? null : "filter"))
              }
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-muted/60",
                stageFilter !== "all"
                  ? "border-foreground/30 bg-muted/60"
                  : "border-border bg-background"
              )}
            >
              <ListFilter className="size-3.5 text-muted-foreground" />
              Filter
              {stageFilter !== "all" && (
                <span className="size-1.5 rounded-full bg-blue-600" />
              )}
            </button>

            {openMenu === "filter" && (
              <div className="absolute right-0 top-9 z-30 w-64 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span>Filter by Stage</span>
                  {stageFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => setStageFilter("all")}
                      className="text-[11px] font-normal text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStageFilter("all")}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[11px] font-medium",
                      stageFilter === "all"
                        ? "border-foreground bg-foreground text-background"
                        : "hover:bg-muted"
                    )}
                  >
                    All stages
                  </button>
                  {DEAL_STAGES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStageFilter(st)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium",
                        stageFilter === st
                          ? "border-foreground bg-foreground text-background"
                          : "hover:bg-muted"
                      )}
                    >
                      <span
                        className={cn("size-1.5 rounded-full", stageDotClass(st))}
                      />
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Display popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "display" ? null : "display"))
              }
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:bg-muted/60"
            >
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              Display
            </button>

            {openMenu === "display" && (
              <div className="absolute right-0 top-9 z-30 w-60 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Layout
                </div>
                <div className="mt-2 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span>Group by</span>
                    <select
                      value={groupBy}
                      onChange={(e) =>
                        setGroupBy(e.target.value as "forecast" | "stage")
                      }
                      className="h-7 rounded-md border bg-background px-2 text-xs font-medium"
                    >
                      <option value="forecast">Forecast</option>
                      <option value="stage">Stage</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Color by</span>
                    <select
                      value={colorBy}
                      onChange={(e) =>
                        setColorBy(e.target.value as "stage" | "forecast")
                      }
                      className="h-7 rounded-md border bg-background px-2 text-xs font-medium"
                    >
                      <option value="stage">Stage</option>
                      <option value="forecast">Forecast</option>
                    </select>
                  </div>
                </div>

                <div className="mt-3 border-t pt-2.5">
                  <div className="text-[11px] font-medium text-muted-foreground">
                    Board
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span>Lane totals</span>
                    <Switch
                      checked={showLaneTotals}
                      onCheckedChange={setShowLaneTotals}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Board / Table Segmented Switch */}
          <div className="inline-flex h-7 items-center rounded-lg border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-md px-2 font-medium transition-colors",
                viewMode === "board"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Kanban className="size-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-md px-2 font-medium transition-colors",
                viewMode === "table"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Table2 className="size-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Board or Table */}
      {viewMode === "board" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="reui-pro-forecast-lanes-scroll flex min-h-0 flex-1 items-start gap-3 overflow-x-auto bg-muted/20 px-4 pt-3 pb-3">
            {columns.map((col) => (
              <ForecastLaneColumn
                key={col.key}
                laneKey={col.key}
                title={col.title}
                dotClass={col.dotClass}
                barClass={col.barClass}
                isOutsideCall={col.isOutsideCall}
                canQuickAdd={col.canQuickAdd}
                deals={col.deals}
                showLaneTotals={showLaneTotals}
                colorBy={colorBy}
                onSelectDeal={(d) => {
                  setOpenMenu(null);
                  setSelectedDealId(d.id);
                }}
                onQuickAdd={() => {
                  setOpenMenu(null);
                  setNewDealLane(
                    groupBy === "forecast"
                      ? (col.key as ForecastLaneId)
                      : "pipeline"
                  );
                }}
              />
            ))}
          </div>

          <DragOverlay>
            {activeDragDeal ? (
              <div className="w-[258px]">
                <DealCardSurface
                  deal={activeDragDeal}
                  colorBy={colorBy}
                  isOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <ForecastTableView
          deals={filteredDeals}
          onSelectDeal={(d) => {
            setOpenMenu(null);
            setSelectedDealId(d.id);
          }}
        />
      )}

      {/* In-frame Deal Inspector Drawer */}
      {selectedDeal && (
        <DealInspectorDrawer
          deal={selectedDeal}
          onClose={() => setSelectedDealId(null)}
          onUpdate={handleUpdateDeal}
          onDelete={handleDeleteDeal}
          onDuplicate={handleDuplicateDeal}
        />
      )}

      {/* In-frame New Deal Drawer */}
      {newDealLane && (
        <NewDealDrawer
          defaultLane={newDealLane}
          onClose={() => setNewDealLane(null)}
          onCreate={handleCreateDeal}
        />
      )}
    </div>
  );
}
