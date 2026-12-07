// Source: https://reui.io/docs/kanban | License: MIT (keenthemes/reui free component)
// Ported c-kanban-6 (Optimistic + Rollback), c-kanban-5 (Roadmap Progress), and c-kanban-1 (Basic) with VariantTabs inside 560px mini app frame.
// Added simulated failure mode selector so rollback can be triggered deterministically; replaced external Unsplash avatars with local initials badges to prevent offline errors.

import {
  AlertTriangle,
  ArrowUpIcon,
  CheckCircle2,
  GripVerticalIcon,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Toaster, toast } from "sonner";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  type KanbanCommitMeta,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "./kanban";
import {
  Card,
  CardContent,
  CardHeader,
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Progress,
  ReuiBadge as Badge,
} from "./reui-primitives";

const VARIANTS = [
  { key: "optimistic", label: "Optimistic Rollback" },
  { key: "roadmap", label: "Feature Roadmap" },
  { key: "basic", label: "Basic Board" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

/* ---------------- Optimistic Board (c-kanban-6) ---------------- */

interface OptimisticTask {
  id: string;
  title: string;
  priority: "low" | "medium" | "high";
}

const OPT_COLUMN_TITLES: Record<string, string> = {
  todo: "To Do",
  inProgress: "In Progress",
  done: "Done",
};

const INITIAL_OPT_COLUMNS: Record<string, OptimisticTask[]> = {
  todo: [
    { id: "1", title: "Add authentication", priority: "high" },
    { id: "2", title: "Create API endpoints", priority: "medium" },
    { id: "3", title: "Write documentation", priority: "low" },
  ],
  inProgress: [
    { id: "4", title: "Design system updates", priority: "high" },
    { id: "5", title: "Implement dark mode", priority: "medium" },
  ],
  done: [{ id: "6", title: "Setup project", priority: "low" }],
};

type FailMode = "auto" | "fail" | "pass";

function persistBoard(mode: FailMode): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const shouldFail =
        mode === "fail" ? true : mode === "pass" ? false : Math.random() < 0.25;
      if (shouldFail) {
        reject(new Error("Network error"));
      } else {
        resolve();
      }
    }, 650);
  });
}

function OptTaskCard({
  task,
  asHandle,
  isOverlay,
  ...props
}: {
  task: OptimisticTask;
  asHandle?: boolean;
  isOverlay?: boolean;
} & Omit<ComponentProps<typeof KanbanItem>, "value" | "children">) {
  const cardContent = (
    <Card>
      <CardContent className="flex items-center justify-between gap-2">
        <span className="line-clamp-1 text-sm font-medium">{task.title}</span>
        <Badge
          variant={
            task.priority === "high"
              ? "destructive-light"
              : task.priority === "medium"
                ? "primary-light"
                : "warning-light"
          }
          className="pointer-events-none h-5 shrink-0 rounded-sm px-1.5 text-xs capitalize"
        >
          {task.priority}
        </Badge>
      </CardContent>
    </Card>
  );

  return (
    <KanbanItem value={task.id} {...props}>
      {asHandle && !isOverlay ? (
        <KanbanItemHandle>{cardContent}</KanbanItemHandle>
      ) : (
        cardContent
      )}
    </KanbanItem>
  );
}

function OptTaskColumn({
  value,
  tasks,
  isOverlay,
  ...props
}: {
  tasks: OptimisticTask[];
  isOverlay?: boolean;
} & Omit<ComponentProps<typeof KanbanColumn>, "children">) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className="mb-2.5 bg-muted/30">
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold">
              {OPT_COLUMN_TITLES[value]}
            </span>
            <Badge variant="outline">{tasks.length}</Badge>
          </div>
          <KanbanColumnHandle
            render={(handleProps) => (
              <Button
                {...(handleProps as ComponentProps<typeof Button>)}
                size="icon-xs"
                variant="ghost"
                aria-label={`Reorder ${OPT_COLUMN_TITLES[value]} column`}
              >
                <GripVerticalIcon className="size-3.5" />
              </Button>
            )}
          />
        </CardHeader>
        <CardContent className="pt-0">
          <KanbanColumnContent value={value} className="flex flex-col gap-2.5">
            {tasks.map((task) => (
              <OptTaskCard
                key={task.id}
                task={task}
                asHandle={!isOverlay}
                isOverlay={isOverlay}
              />
            ))}
          </KanbanColumnContent>
        </CardContent>
      </Card>
    </KanbanColumn>
  );
}

function OptimisticBoardView({
  failMode,
  onStatusChange,
}: {
  failMode: FailMode;
  onStatusChange: (status: {
    kind: "idle" | "saving" | "saved" | "reverted";
    message: string;
  }) => void;
}) {
  const [columns, setColumns] =
    useState<Record<string, OptimisticTask[]>>(INITIAL_OPT_COLUMNS);

  const handleValueCommit = (
    _next: Record<string, OptimisticTask[]>,
    meta: KanbanCommitMeta<OptimisticTask>,
  ) => {
    const previous = meta.previousValue;
    const label =
      meta.kind === "column"
        ? `Reordered "${OPT_COLUMN_TITLES[meta.activeContainer] ?? meta.activeContainer}"`
        : `Moved to "${OPT_COLUMN_TITLES[meta.overContainer] ?? meta.overContainer}"`;

    onStatusChange({ kind: "saving", message: "Saving board..." });

    const req = persistBoard(failMode);
    req.then(
      () => onStatusChange({ kind: "saved", message: label }),
      () => {
        setColumns(previous);
        onStatusChange({
          kind: "reverted",
          message: "Could not save. Board restored.",
        });
      },
    );

    toast.promise(req, {
      toasterId: "reui-kanban-optimistic",
      loading: "Saving board...",
      success: () => label,
      error: () => "Could not save. Board restored.",
    });
  };

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemValue={(item) => item.id}
      onValueCommit={handleValueCommit}
      restoreOnCancel
    >
      <KanbanBoard className="grid auto-rows-fr grid-cols-3">
        {Object.entries(columns).map(([columnValue, tasks]) => (
          <OptTaskColumn key={columnValue} value={columnValue} tasks={tasks} />
        ))}
      </KanbanBoard>
      <KanbanOverlay className="rounded-md border-2 border-dashed bg-muted/10" />
    </Kanban>
  );
}

/* ---------------- Feature Roadmap Board (c-kanban-5) ---------------- */

interface Feature {
  id: string;
  title: string;
  description: string;
  progress: number;
  votes: number;
}

const ROADMAP_COLUMNS: Record<string, { title: string; color: string }> = {
  planned: { title: "Planned", color: "bg-blue-500" },
  building: { title: "Building", color: "bg-yellow-500" },
  shipped: { title: "Shipped", color: "bg-green-500" },
};

const INITIAL_ROADMAP: Record<string, Feature[]> = {
  planned: [
    {
      id: "f1",
      title: "AI-powered search",
      description: "Natural language search across all content",
      progress: 0,
      votes: 142,
    },
    {
      id: "f2",
      title: "Custom webhooks",
      description: "User-configurable webhook endpoints",
      progress: 0,
      votes: 98,
    },
  ],
  building: [
    {
      id: "f3",
      title: "Real-time collaboration",
      description: "Multi-user editing with presence indicators",
      progress: 65,
      votes: 234,
    },
    {
      id: "f4",
      title: "API v2 migration",
      description: "RESTful API with OpenAPI 3.0 spec",
      progress: 40,
      votes: 176,
    },
  ],
  shipped: [
    {
      id: "f6",
      title: "Dark mode",
      description: "System-aware theme with manual override",
      progress: 100,
      votes: 456,
    },
    {
      id: "f7",
      title: "Export to CSV",
      description: "Bulk data export with custom fields",
      progress: 100,
      votes: 189,
    },
  ],
};

function FeatureCard({
  feature,
  asHandle,
  ...props
}: { feature: Feature; asHandle?: boolean } & Omit<
  ComponentProps<typeof KanbanItem>,
  "value" | "children"
>) {
  const content = (
    <Frame variant="ghost" spacing="sm" className="p-0">
      <FramePanel className="p-3">
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-medium">{feature.title}</span>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {feature.description}
          </p>
          <Progress value={feature.progress} className="h-1.5" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground tabular-nums">
              {feature.progress}% complete
            </span>
            <div className="flex items-center gap-1">
              <ArrowUpIcon className="size-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground tabular-nums">
                {feature.votes}
              </span>
            </div>
          </div>
        </div>
      </FramePanel>
    </Frame>
  );

  return (
    <KanbanItem value={feature.id} {...props}>
      {asHandle ? <KanbanItemHandle>{content}</KanbanItemHandle> : content}
    </KanbanItem>
  );
}

function RoadmapBoardView() {
  const [columns, setColumns] =
    useState<Record<string, Feature[]>>(INITIAL_ROADMAP);

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemValue={(item) => item.id}
    >
      <KanbanBoard className="grid grid-cols-3">
        {Object.entries(columns).map(([colId, features]) => {
          const col = ROADMAP_COLUMNS[colId];
          return (
            <KanbanColumn key={colId} value={colId}>
              <Frame spacing="sm" className="h-full">
                <FrameHeader className="flex flex-row items-center gap-2">
                  <div className={cn("size-2 rounded-full", col.color)} />
                  <FrameTitle className="capitalize">{col.title}</FrameTitle>
                  <Badge variant="outline" size="sm" className="ml-auto">
                    {features.length}
                  </Badge>
                </FrameHeader>
                <KanbanColumnContent
                  value={colId}
                  className="flex flex-col gap-2 p-0.5"
                >
                  {features.map((feature) => (
                    <FeatureCard key={feature.id} feature={feature} asHandle />
                  ))}
                </KanbanColumnContent>
              </Frame>
            </KanbanColumn>
          );
        })}
      </KanbanBoard>
      <KanbanOverlay className="rounded-md border-2 border-dashed bg-muted/10" />
    </Kanban>
  );
}

/* ---------------- Basic Board (c-kanban-1) ---------------- */

interface BasicTask {
  id: string;
  title: string;
  priority: "low" | "medium" | "high";
  assignee: string;
  avatarTone: string;
  dueDate: string;
}

const BASIC_COLUMN_TITLES: Record<string, string> = {
  backlog: "Backlog",
  inProgress: "In Progress",
  done: "Done",
};

const INITIAL_BASIC_COLUMNS: Record<string, BasicTask[]> = {
  backlog: [
    {
      id: "b1",
      title: "Add authentication",
      priority: "high",
      assignee: "Alex Johnson",
      avatarTone: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
      dueDate: "Jan 10, 2025",
    },
    {
      id: "b2",
      title: "Create API endpoints",
      priority: "medium",
      assignee: "Sarah Chen",
      avatarTone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      dueDate: "Jan 15, 2025",
    },
    {
      id: "b3",
      title: "Write documentation",
      priority: "low",
      assignee: "Michael Rodriguez",
      avatarTone: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
      dueDate: "Jan 20, 2025",
    },
  ],
  inProgress: [
    {
      id: "b4",
      title: "Design system updates",
      priority: "high",
      assignee: "Emma Wilson",
      avatarTone: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
      dueDate: "Aug 25, 2025",
    },
    {
      id: "b5",
      title: "Implement dark mode",
      priority: "medium",
      assignee: "David Kim",
      avatarTone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
      dueDate: "Aug 25, 2025",
    },
  ],
  done: [
    {
      id: "b7",
      title: "Setup project",
      priority: "high",
      assignee: "Aron Thompson",
      avatarTone: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
      dueDate: "Sep 25, 2025",
    },
    {
      id: "b8",
      title: "Initial commit",
      priority: "low",
      assignee: "James Brown",
      avatarTone: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
      dueDate: "Sep 20, 2025",
    },
  ],
};

function BasicTaskCard({
  task,
  asHandle,
  isOverlay,
  ...props
}: {
  task: BasicTask;
  asHandle?: boolean;
  isOverlay?: boolean;
} & Omit<ComponentProps<typeof KanbanItem>, "value" | "children">) {
  const cardContent = (
    <Card>
      <CardContent className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="line-clamp-1 text-sm font-medium">{task.title}</span>
          <Badge
            variant={
              task.priority === "high"
                ? "destructive-light"
                : task.priority === "medium"
                  ? "primary-light"
                  : "warning-light"
            }
            className="pointer-events-none h-5 shrink-0 rounded-sm px-1.5 text-xs capitalize"
          >
            {task.priority}
          </Badge>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Avatar className="size-4">
              <AvatarFallback
                className={cn("text-[9px] font-semibold", task.avatarTone)}
              >
                {task.assignee.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="line-clamp-1">{task.assignee}</span>
          </div>
          <time className="text-[10px] whitespace-nowrap tabular-nums">
            {task.dueDate}
          </time>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <KanbanItem value={task.id} {...props}>
      {asHandle && !isOverlay ? (
        <KanbanItemHandle>{cardContent}</KanbanItemHandle>
      ) : (
        cardContent
      )}
    </KanbanItem>
  );
}

function BasicTaskColumn({
  value,
  tasks,
  isOverlay,
  ...props
}: {
  tasks: BasicTask[];
  isOverlay?: boolean;
} & Omit<ComponentProps<typeof KanbanColumn>, "children">) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className="mb-2.5 bg-muted/30">
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold">
              {BASIC_COLUMN_TITLES[value]}
            </span>
            <Badge variant="outline">{tasks.length}</Badge>
          </div>
          <KanbanColumnHandle
            render={(handleProps) => (
              <Button
                {...(handleProps as ComponentProps<typeof Button>)}
                size="icon-xs"
                variant="ghost"
                aria-label={`Reorder ${BASIC_COLUMN_TITLES[value]} column`}
              >
                <GripVerticalIcon className="size-3.5" />
              </Button>
            )}
          />
        </CardHeader>
        <CardContent className="pt-0">
          <KanbanColumnContent value={value} className="flex flex-col gap-2.5">
            {tasks.map((task) => (
              <BasicTaskCard
                key={task.id}
                task={task}
                asHandle={!isOverlay}
                isOverlay={isOverlay}
              />
            ))}
          </KanbanColumnContent>
        </CardContent>
      </Card>
    </KanbanColumn>
  );
}

function BasicBoardView() {
  const [columns, setColumns] = useState<Record<string, BasicTask[]>>(
    INITIAL_BASIC_COLUMNS,
  );

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemValue={(item) => item.id}
    >
      <KanbanBoard className="grid auto-rows-fr grid-cols-3">
        {Object.entries(columns).map(([columnValue, tasks]) => (
          <BasicTaskColumn
            key={columnValue}
            value={columnValue}
            tasks={tasks}
          />
        ))}
      </KanbanBoard>
      <KanbanOverlay className="rounded-md border-2 border-dashed bg-muted/10" />
    </Kanban>
  );
}

/* ---------------- Demo Container ---------------- */

export default function ReUIKanbanOptimisticDemo() {
  const [variant, setVariant] = useState<Variant>("optimistic");
  const [failMode, setFailMode] = useState<FailMode>("auto");
  const [resetKey, setResetKey] = useState(0);
  const [status, setStatus] = useState<{
    kind: "idle" | "saving" | "saved" | "reverted";
    message: string;
  }>({
    kind: "idle",
    message: "Drag a card or column to test onValueCommit persistence",
  });

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <VariantTabs
            items={VARIANTS}
            value={variant}
            onChange={setVariant}
            ariaLabel="ReUI Kanban Demo Variant"
          />
        </div>
        <div className="flex items-center gap-2">
          {variant === "optimistic" && (
            <div className="flex items-center gap-1 rounded-md border bg-background p-0.5 text-xs">
              {(
                [
                  { id: "auto", label: "Auto (25% fail)" },
                  { id: "fail", label: "Force Rollback" },
                  { id: "pass", label: "Always Save" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFailMode(opt.id)}
                  className={cn(
                    "cursor-pointer rounded px-2 py-1 text-xs font-medium transition-colors",
                    failMode === opt.id
                      ? opt.id === "fail"
                        ? "bg-destructive text-white"
                        : "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => {
              setResetKey((k) => k + 1);
              setStatus({
                kind: "idle",
                message:
                  "Drag a card or column to test onValueCommit persistence",
              });
            }}
          >
            <RotateCcw className="size-3" />
            Reset
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-auto p-4">
        {variant === "optimistic" && (
          <OptimisticBoardView
            key={`opt-${resetKey}`}
            failMode={failMode}
            onStatusChange={setStatus}
          />
        )}
        {variant === "roadmap" && <RoadmapBoardView key={`road-${resetKey}`} />}
        {variant === "basic" && <BasicBoardView key={`basic-${resetKey}`} />}
      </div>

      {variant === "optimistic" && (
        <footer className="flex shrink-0 items-center justify-between border-t bg-muted/20 px-4 py-2 text-xs">
          <div className="flex items-center gap-2">
            {status.kind === "saving" && (
              <Loader2 className="size-3.5 animate-spin text-blue-500" />
            )}
            {status.kind === "saved" && (
              <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            {status.kind === "reverted" && (
              <AlertTriangle className="size-3.5 text-destructive" />
            )}
            <span
              className={cn(
                status.kind === "reverted"
                  ? "font-medium text-destructive"
                  : status.kind === "saved"
                    ? "font-medium text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground",
              )}
            >
              {status.message}
            </span>
          </div>
          <span className="text-muted-foreground">
            Press Esc during drag to restore
          </span>
        </footer>
      )}

      <Toaster
        id="reui-kanban-optimistic"
        position="bottom-right"
        richColors
      />
    </div>
  );
}
