// 来源：https://ui.tripled.work/components/n8n-workflow-block （UI TripleD，moumen-soliman/uitripled，MIT）
// 移植：将 framer-motion 改为 motion/react，保留点阵画布、彩色节点卡片、拖拽实时重算三次贝塞尔 SVG 连线与 Add Node；补充按调研说明的 Run 模拟流转状态高亮与 Reset 重置按钮，适配 1500×560 迷你框。
import * as React from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Loader2,
  Mail,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Webhook,
  Zap,
} from "lucide-react";

import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";
import "./uitripled-n8n-workflow.css";

interface WorkflowNode {
  id: string;
  type: "trigger" | "action" | "condition";
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: keyof typeof colorClasses;
  position: { x: number; y: number };
}

interface WorkflowConnection {
  from: string;
  to: string;
}

type RunNodeState = "idle" | "running" | "done";

const NODE_WIDTH = 212;
const NODE_HEIGHT = 112;

const nodeTemplates: Omit<WorkflowNode, "id" | "position">[] = [
  {
    type: "trigger",
    title: "Webhook",
    description: "Receive data from external service",
    icon: Webhook,
    color: "emerald",
  },
  {
    type: "action",
    title: "Database Query",
    description: "Fetch user records",
    icon: Database,
    color: "blue",
  },
  {
    type: "condition",
    title: "Condition",
    description: "Check user status",
    icon: Settings,
    color: "amber",
  },
  {
    type: "action",
    title: "Send Email",
    description: "Notify user via SMTP",
    icon: Mail,
    color: "purple",
  },
  {
    type: "action",
    title: "Log Event",
    description: "Record activity in ledger",
    icon: Zap,
    color: "indigo",
  },
];

const initialNodes: WorkflowNode[] = [
  {
    id: "node-1",
    type: "trigger",
    title: "Webhook",
    description: "Receive data from external service",
    icon: Webhook,
    color: "emerald",
    position: { x: 56, y: 120 },
  },
  {
    id: "node-2",
    type: "action",
    title: "Database Query",
    description: "Fetch user records",
    icon: Database,
    color: "blue",
    position: { x: 336, y: 120 },
  },
  {
    id: "node-3",
    type: "condition",
    title: "Condition",
    description: "Check user status",
    icon: Settings,
    color: "amber",
    position: { x: 616, y: 120 },
  },
  {
    id: "node-4",
    type: "action",
    title: "Send Email",
    description: "Notify user via SMTP",
    icon: Mail,
    color: "purple",
    position: { x: 896, y: 120 },
  },
];

const initialConnections: WorkflowConnection[] = [
  { from: "node-1", to: "node-2" },
  { from: "node-2", to: "node-3" },
  { from: "node-3", to: "node-4" },
];

const colorClasses = {
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  blue: "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  purple: "border-purple-500/40 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  indigo: "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
};

function WorkflowConnectionLine({
  from,
  to,
  nodes,
  isActive,
  isDone,
}: {
  from: string;
  to: string;
  nodes: WorkflowNode[];
  isActive: boolean;
  isDone: boolean;
}) {
  const fromNode = nodes.find((n) => n.id === from);
  const toNode = nodes.find((n) => n.id === to);
  if (!fromNode || !toNode) return null;

  const startX = fromNode.position.x + NODE_WIDTH;
  const startY = fromNode.position.y + NODE_HEIGHT / 2;
  const endX = toNode.position.x;
  const endY = toNode.position.y + NODE_HEIGHT / 2;

  const dx = Math.max(40, Math.abs(endX - startX) * 0.5);
  const cp1X = startX + dx;
  const cp2X = endX - dx;

  const path = `M${startX},${startY} C${cp1X},${startY} ${cp2X},${endY} ${endX},${endY}`;

  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={isActive ? 2.5 : 2}
        strokeDasharray={isDone ? undefined : "8,6"}
        strokeLinecap="round"
        opacity={isActive ? 0.9 : isDone ? 0.75 : 0.32}
        className={cn(
          isActive
            ? "text-emerald-500 uitripled-n8n-workflow-edge-active"
            : isDone
              ? "text-emerald-500"
              : "text-foreground",
        )}
      />
      {isActive && (
        <circle r="4" className="fill-emerald-500">
          <animateMotion dur="0.7s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </g>
  );
}

export default function UitripledN8nWorkflowDemo() {
  const [nodes, setNodes] = React.useState<WorkflowNode[]>(initialNodes);
  const [connections, setConnections] =
    React.useState<WorkflowConnection[]>(initialConnections);
  const [draggingNodeId, setDraggingNodeId] = React.useState<string | null>(null);
  const [runStates, setRunStates] = React.useState<Record<string, RunNodeState>>({});
  const [isRunning, setIsRunning] = React.useState(false);

  const canvasRef = React.useRef<HTMLDivElement>(null);
  const dragMetaRef = React.useRef<{
    nodeId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const timersRef = React.useRef<number[]>([]);

  const contentSize = React.useMemo(() => {
    const maxX = Math.max(1080, ...nodes.map((n) => n.position.x + NODE_WIDTH + 80));
    const maxY = Math.max(380, ...nodes.map((n) => n.position.y + NODE_HEIGHT + 80));
    return { width: maxX, height: maxY };
  }, [nodes]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    node: WorkflowNode,
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingNodeId(node.id);
    dragMetaRef.current = {
      nodeId: node.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: node.position.x,
      origY: node.position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta) return;

    const nextX = Math.max(12, meta.origX + (e.clientX - meta.startClientX));
    const nextY = Math.max(12, meta.origY + (e.clientY - meta.startClientY));

    setNodes((prev) =>
      prev.map((n) =>
        n.id === meta.nodeId ? { ...n, position: { x: nextX, y: nextY } } : n,
      ),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragMetaRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      dragMetaRef.current = null;
      setDraggingNodeId(null);
    }
  };

  const addNode = () => {
    const template = nodeTemplates[nodes.length % nodeTemplates.length];
    const lastNode = nodes[nodes.length - 1];
    const newPosition = lastNode
      ? { x: lastNode.position.x + 260, y: lastNode.position.y }
      : { x: 56, y: 120 };

    const newNode: WorkflowNode = {
      id: `node-${Date.now().toString(36)}`,
      ...template,
      position: newPosition,
    };

    setNodes((prev) => [...prev, newNode]);
    if (lastNode) {
      setConnections((prev) => [...prev, { from: lastNode.id, to: newNode.id }]);
    }

    window.setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.scrollTo({
          left: Math.max(0, newPosition.x + NODE_WIDTH - canvas.clientWidth + 80),
          behavior: "smooth",
        });
      }
    }, 30);
  };

  const runWorkflow = () => {
    clearTimers();
    setIsRunning(true);
    setRunStates({});

    nodes.forEach((node, idx) => {
      const startTimer = window.setTimeout(() => {
        setRunStates((prev) => ({ ...prev, [node.id]: "running" }));
      }, idx * 650);

      const doneTimer = window.setTimeout(() => {
        setRunStates((prev) => ({ ...prev, [node.id]: "done" }));
        if (idx === nodes.length - 1) {
          setIsRunning(false);
        }
      }, idx * 650 + 520);

      timersRef.current.push(startTimer, doneTimer);
    });
  };

  const resetWorkflow = () => {
    clearTimers();
    setIsRunning(false);
    setRunStates({});
    setNodes(initialNodes);
    setConnections(initialConnections);
    if (canvasRef.current) {
      canvasRef.current.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    }
  };

  const completedCount = Object.values(runStates).filter((s) => s === "done").length;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background p-4">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]",
              isRunning
                ? "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            )}
          >
            {isRunning ? "Running" : completedCount === nodes.length && completedCount > 0 ? "Completed" : "Active"}
          </Badge>
          <span className="text-xs uppercase tracking-[0.22em] text-foreground/60">
            Workflow Builder
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={runWorkflow}
            disabled={isRunning}
            className="h-8 gap-1.5 rounded-lg text-xs uppercase tracking-[0.15em]"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{isRunning ? "Running..." : "Run"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={addNode}
            className="h-8 gap-1.5 rounded-lg text-xs uppercase tracking-[0.15em] text-foreground/80 hover:text-foreground"
            aria-label="Add new node"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Node</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetWorkflow}
            className="h-8 gap-1.5 rounded-lg text-xs uppercase tracking-[0.15em] text-foreground/60 hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="uitripled-n8n-workflow-dots relative flex-1 w-full overflow-auto rounded-xl border border-border/50 bg-muted/20"
        role="region"
        aria-label="Workflow canvas"
      >
        <div
          className="relative"
          style={{
            width: contentSize.width,
            height: contentSize.height,
          }}
        >
          {/* SVG Connections */}
          <svg
            className="pointer-events-none absolute top-0 left-0"
            width={contentSize.width}
            height={contentSize.height}
            style={{ overflow: "visible" }}
            aria-hidden="true"
          >
            {connections.map((c) => {
              const fromState = runStates[c.from] ?? "idle";
              const toState = runStates[c.to] ?? "idle";
              return (
                <WorkflowConnectionLine
                  key={`${c.from}-${c.to}`}
                  from={c.from}
                  to={c.to}
                  nodes={nodes}
                  isActive={fromState === "done" && toState === "running"}
                  isDone={fromState === "done" && toState === "done"}
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map((node, index) => {
            const Icon = node.icon;
            const isDragging = draggingNodeId === node.id;
            const state = runStates[node.id] ?? "idle";

            return (
              <motion.div
                key={node.id}
                onPointerDown={(e) => handlePointerDown(e, node)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  left: node.position.x,
                  top: node.position.y,
                  width: NODE_WIDTH,
                  height: NODE_HEIGHT,
                  zIndex: isDragging ? 50 : 10,
                }}
                className={cn(
                  "absolute select-none touch-none",
                  isDragging ? "cursor-grabbing" : "cursor-grab",
                )}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: isDragging ? 1.03 : 1, opacity: 1 }}
                transition={{ duration: 0.18 }}
                whileHover={isDragging ? undefined : { scale: 1.02 }}
              >
                <div
                  className={cn(
                    "group/node relative flex h-full w-full flex-col justify-between overflow-visible rounded-xl border bg-card/90 p-3 shadow-xs backdrop-blur transition-all hover:shadow-md",
                    colorClasses[node.color],
                    isDragging && "shadow-xl ring-2 ring-primary/50",
                    state === "running" && "ring-2 ring-blue-500 shadow-md",
                    state === "done" && "ring-2 ring-emerald-500/70",
                  )}
                  role="article"
                  aria-label={`${node.type} node: ${node.title}`}
                >
                  {/* Input port */}
                  {index > 0 && (
                    <span
                      className={cn(
                        "absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-card transition-colors",
                        state === "done" || state === "running"
                          ? "bg-emerald-500"
                          : "bg-muted-foreground/50",
                      )}
                    />
                  )}
                  {/* Output port */}
                  <span
                    className={cn(
                      "absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-card transition-colors",
                      state === "done" ? "bg-emerald-500" : "bg-muted-foreground/50",
                    )}
                  />

                  <div className="relative flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-background/80 backdrop-blur",
                        colorClasses[node.color],
                      )}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Badge
                        variant="outline"
                        className="mb-0.5 h-4 rounded-full border-border/50 bg-background/80 px-1.5 py-0 text-[9px] uppercase tracking-[0.15em] text-foreground/60"
                      >
                        {node.type}
                      </Badge>
                      <h3 className="truncate text-xs font-semibold tracking-tight text-foreground">
                        {node.title}
                      </h3>
                    </div>
                  </div>

                  <p className="line-clamp-1 text-[11px] leading-relaxed text-foreground/70">
                    {node.description}
                  </p>

                  <div className="flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-1.5 text-foreground/55">
                      {state === "running" ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
                          <span className="font-medium uppercase tracking-[0.1em] text-blue-600 dark:text-blue-400">
                            Executing
                          </span>
                        </>
                      ) : state === "done" ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          <span className="font-medium uppercase tracking-[0.1em] text-emerald-600 dark:text-emerald-400">
                            Completed
                          </span>
                        </>
                      ) : (
                        <>
                          <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                          <span className="uppercase tracking-[0.1em]">Connected</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-[9px] text-foreground/40">
                      #{index + 1}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer Stats */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/40 bg-card/50 px-4 py-2 backdrop-blur-sm"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/65">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <span className="uppercase tracking-[0.15em]">
              {nodes.length} {nodes.length === 1 ? "Node" : "Nodes"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span className="uppercase tracking-[0.15em]">
              {connections.length}{" "}
              {connections.length === 1 ? "Connection" : "Connections"}
            </span>
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-foreground/45">
          Drag nodes to reposition · Click Run to simulate
        </p>
      </div>
    </div>
  );
}
