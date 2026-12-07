// Source: https://zero-design.itdone.de | License: MIT (getitdone-gmbh/ui)
// Decoupled internal labels-context and recipes tokens into local shadcn/Tailwind v4 equivalents while preserving custom Pointer/Touch sensors, 16px auto-scroll arming, keyboard Space+Arrow move model, revertWatch focus restoration, and non-modal KanbanMoveToMenu.

import { Keyboard, RotateCcw, Undo2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Kanban,
  KanbanCard,
  KanbanColumn,
  type KanbanMove,
} from "./kanban";
import { applyKanbanMove, moveToColumn } from "./kanban-move";
import { KanbanMoveToMenu } from "./kanban-move-to-menu";

interface DealItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  amount: number;
  tag: string;
}

interface PipelineColumn {
  id: string;
  title: string;
  stage: 1 | 2 | 3 | 4 | 5;
  conversion: string;
  items: DealItem[];
}

const INITIAL_COLUMNS: PipelineColumn[] = [
  {
    id: "qualified",
    title: "Qualified",
    stage: 1,
    conversion: "20% probability",
    items: [
      {
        id: "deal-1",
        code: "DL-204",
        title: "Data platform pilot",
        subtitle: "Nordic Logistics GmbH",
        amount: 42000,
        tag: "Enterprise",
      },
      {
        id: "deal-2",
        code: "DL-209",
        title: "Compliance audit suite",
        subtitle: "AlpenBank AG",
        amount: 28500,
        tag: "Security",
      },
      {
        id: "deal-3",
        code: "DL-212",
        title: "Regional SSO rollout",
        subtitle: "RheinWerk Systems",
        amount: 19000,
        tag: "Identity",
      },
    ],
  },
  {
    id: "proposal",
    title: "Proposal",
    stage: 2,
    conversion: "45% probability",
    items: [
      {
        id: "deal-4",
        code: "DL-198",
        title: "Multi-region analytics",
        subtitle: "Kestrel Retail Group",
        amount: 64000,
        tag: "Enterprise",
      },
      {
        id: "deal-5",
        code: "DL-201",
        title: "Automated billing sync",
        subtitle: "Helios Energy",
        amount: 31000,
        tag: "Finance",
      },
    ],
  },
  {
    id: "negotiation",
    title: "Negotiation",
    stage: 3,
    conversion: "70% probability",
    items: [
      {
        id: "deal-6",
        code: "DL-187",
        title: "Global support portal",
        subtitle: "Vektor Mobility",
        amount: 85000,
        tag: "Platform",
      },
      {
        id: "deal-7",
        code: "DL-190",
        title: "Warehouse telemetry",
        subtitle: "Baltic Freight Co.",
        amount: 47000,
        tag: "IoT",
      },
    ],
  },
  {
    id: "legal",
    title: "Legal Review",
    stage: 4,
    conversion: "90% probability",
    items: [
      {
        id: "deal-8",
        code: "DL-175",
        title: "Core ERP connector",
        subtitle: "SüdTech Manufacturing",
        amount: 52000,
        tag: "Integration",
      },
    ],
  },
  {
    id: "won",
    title: "Closed Won",
    stage: 5,
    conversion: "100% probability",
    items: [
      {
        id: "deal-9",
        code: "DL-162",
        title: "Annual seat expansion",
        subtitle: "Clearview BioLabs",
        amount: 96000,
        tag: "Renewal",
      },
    ],
  },
];

const STATE_VARIANTS = [
  { key: "default", label: "Interactive" },
  { key: "loading", label: "Loading" },
  { key: "error", label: "Error" },
] as const;

type BoardState = (typeof STATE_VARIANTS)[number]["key"];

const formatEuro = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);

export default function GetItDoneKanbanA11yDemo() {
  const [columns, setColumns] = useState<PipelineColumn[]>(INITIAL_COLUMNS);
  const [boardState, setBoardState] = useState<BoardState>("default");
  const [columnWidth, setColumnWidth] = useState<"fixed" | "fluid">("fixed");
  const [simulateRollback, setSimulateRollback] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState(
    "Drag a card, use Move-To menu (⋯), or focus a card and press Space + Arrow keys.",
  );

  const targets = columns.map((col) => ({ id: col.id, label: col.title }));

  const scheduleRollbackIfNeeded = (prevSnapshot: PipelineColumn[]) => {
    if (!simulateRollback) return;
    setTimeout(() => {
      setColumns(prevSnapshot);
    }, 650);
  };

  const handleMove = (move: KanbanMove) => {
    const prevSnapshot = columns;
    setColumns((prev) => applyKanbanMove(prev, move));
    scheduleRollbackIfNeeded(prevSnapshot);
  };

  const handleMenuMove = (cardId: string, toColumnId: string) => {
    const prevSnapshot = columns;
    setColumns((prev) => moveToColumn(prev, cardId, toColumnId));
    scheduleRollbackIfNeeded(prevSnapshot);
  };

  const handleAdd = (columnId: string) => {
    const nextNum =
      columns.reduce((sum, col) => sum + col.items.length, 0) + 215;
    const newItem: DealItem = {
      id: `deal-${Date.now()}`,
      code: `DL-${nextNum}`,
      title: `New opportunity #${nextNum}`,
      subtitle: "Inbound prospect",
      amount: 24000,
      tag: "New",
    };
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, items: [...col.items, newItem] } : col,
      ),
    );
    setAnnouncement(`Added "${newItem.title}" to ${columnId}.`);
  };

  const handleReset = () => {
    setColumns(
      INITIAL_COLUMNS.map((c) => ({ ...c, items: [...c.items] })),
    );
    setBoardState("default");
    setSelectedId(null);
    setAnnouncement("Board reset to initial state.");
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <VariantTabs
            items={STATE_VARIANTS}
            value={boardState}
            onChange={setBoardState}
            ariaLabel="Board state"
          />
          <div className="hidden items-center gap-1 rounded-md border bg-background p-0.5 text-xs sm:flex">
            {(["fixed", "fluid"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setColumnWidth(mode)}
                className={cn(
                  "cursor-pointer rounded px-2 py-1 text-xs font-medium capitalize transition-colors",
                  columnWidth === mode
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulateRollback((v) => !v)}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
              simulateRollback
                ? "border-destructive/50 bg-destructive/10 text-destructive"
                : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            <Undo2 className="size-3" />
            {simulateRollback ? "Rollback: ON" : "Rollback: OFF"}
          </button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={handleReset}
          >
            <RotateCcw className="size-3" />
            Reset
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden p-4">
        <Kanban
          aria-label="Sales pipeline kanban board"
          state={boardState}
          columnWidth={columnWidth}
          overflowHint
          onMove={handleMove}
          onRetry={() => setBoardState("default")}
          onAnnouncement={setAnnouncement}
        >
          {columns.map((col) => {
            const total = col.items.reduce((sum, item) => sum + item.amount, 0);
            return (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                stage={col.stage}
                count={col.items.length}
                meta={formatEuro(total)}
                headerExtra={col.conversion}
                onAdd={() => handleAdd(col.id)}
              >
                {col.items.map((item) => (
                  <KanbanCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    subtitle={item.subtitle}
                    code={item.code}
                    selected={selectedId === item.id}
                    onClick={() =>
                      setSelectedId((cur) => (cur === item.id ? null : item.id))
                    }
                    actions={
                      <KanbanMoveToMenu
                        title={item.title}
                        targets={targets}
                        currentId={col.id}
                        onMove={(targetId) => handleMenuMove(item.id, targetId)}
                      />
                    }
                  >
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-[11px] font-normal"
                    >
                      {item.tag}
                    </Badge>
                    <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                      {formatEuro(item.amount)}
                    </span>
                  </KanbanCard>
                ))}
              </KanbanColumn>
            );
          })}
        </Kanban>
      </div>

      <footer className="flex shrink-0 items-center gap-2 border-t bg-muted/20 px-4 py-1.5 text-xs text-muted-foreground">
        <Keyboard className="size-3.5 shrink-0 text-foreground/70" />
        <span className="truncate font-mono text-[11px]">
          aria-live: {announcement}
        </span>
      </footer>
    </div>
  );
}
