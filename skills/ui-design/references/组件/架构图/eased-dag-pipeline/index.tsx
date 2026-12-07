// 来源：https://eased.dev/components/ci-pipeline （Eased，easedui/ui，MIT）
// 移植：完整移植 eased-flow-core（layoutFlow 分层自动布局、barycentre 减交叉、curve/step 路径、fitView、stepFlow 状态推进与上游失败级联跳过）、eased-thinking-core 与 FlowEdgePath pathLength 动效，作用域隔离 --eased-* 变量；在 1500×560 迷你框中提供 CI 流水线、Agent 执行图与审批链三组 DAG 演示。
import * as React from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  Check,
  Circle,
  Loader2,
  Play,
  RotateCcw,
  SkipForward,
  Slash,
  StepForward,
} from "lucide-react";

import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  ancestors,
  descendants,
  fitView,
  formatElapsed,
  layoutFlow,
  nodeMap,
  resetFlow,
  resolveEdgeStatus,
  smooth,
  stepFlow,
  summarizeFlow,
  useElapsed,
  type FlowDirection,
  type FlowGraph,
  type StepStatus,
} from "./flow-core";
import { FlowEdgePath } from "./edge-progress";
import "./eased-dag-pipeline.css";

type PresetKey = "ci" | "agent" | "approval";

interface PresetConfig {
  label: string;
  direction: FlowDirection;
  edgeShape: "step" | "curve";
  failNodeId: string;
  graph: FlowGraph<{ durationLabel: string }>;
}

const PRESETS: Record<PresetKey, PresetConfig> = {
  ci: {
    label: "CI/CD Pipeline",
    direction: "LR",
    edgeShape: "step",
    failNodeId: "e2e",
    graph: {
      nodes: [
        { id: "checkout", label: "Checkout", detail: "git fetch · main", data: { durationLabel: "4s" } },
        { id: "lint", label: "ESLint", detail: "0 warnings", data: { durationLabel: "11s" } },
        { id: "typecheck", label: "Typecheck", detail: "tsc --noEmit", data: { durationLabel: "16s" } },
        { id: "unit", label: "Unit Tests", detail: "412 specs", data: { durationLabel: "24s" } },
        { id: "build", label: "Vite Build", detail: "dist/bundle", data: { durationLabel: "18s" } },
        { id: "e2e", label: "Playwright E2E", detail: "28 journeys", data: { durationLabel: "42s" } },
        { id: "security", label: "SBOM & Audit", detail: "0 critical", data: { durationLabel: "13s" } },
        { id: "deploy", label: "Deploy Prod", detail: "us-east-1", data: { durationLabel: "9s" } },
      ],
      edges: [
        { from: "checkout", to: "lint" },
        { from: "checkout", to: "typecheck" },
        { from: "checkout", to: "unit" },
        { from: "lint", to: "build" },
        { from: "typecheck", to: "build" },
        { from: "unit", to: "build" },
        { from: "build", to: "e2e" },
        { from: "build", to: "security" },
        { from: "e2e", to: "deploy" },
        { from: "security", to: "deploy" },
      ],
    },
  },
  agent: {
    label: "Agent Run Graph",
    direction: "LR",
    edgeShape: "curve",
    failNodeId: "verify",
    graph: {
      nodes: [
        { id: "plan", label: "Plan Tasks", detail: "decompose query", data: { durationLabel: "1.2s" } },
        { id: "docs", label: "Search Docs", detail: "14 chunks", data: { durationLabel: "2.1s" } },
        { id: "sql", label: "Query Warehouse", detail: "340 rows", data: { durationLabel: "1.8s" } },
        { id: "code", label: "Read Repo", detail: "6 files", data: { durationLabel: "0.9s" } },
        { id: "synth", label: "Synthesize", detail: "draft answer", data: { durationLabel: "3.4s" } },
        { id: "verify", label: "Fact Check", detail: "citations & math", data: { durationLabel: "1.6s" } },
        { id: "emit", label: "Stream Reply", detail: "markdown + links", data: { durationLabel: "0.8s" } },
      ],
      edges: [
        { from: "plan", to: "docs" },
        { from: "plan", to: "sql" },
        { from: "plan", to: "code" },
        { from: "docs", to: "synth" },
        { from: "sql", to: "synth" },
        { from: "code", to: "synth" },
        { from: "synth", to: "verify" },
        { from: "verify", to: "emit" },
      ],
    },
  },
  approval: {
    label: "Approval Chain",
    direction: "TB",
    edgeShape: "step",
    failNodeId: "sec",
    graph: {
      nodes: [
        { id: "req", label: "Access Request", detail: "prod-db read", data: { durationLabel: "instant" } },
        { id: "mgr", label: "Team Manager", detail: "auto-routed", data: { durationLabel: "4m" } },
        { id: "sec", label: "Security Gate", detail: "IAM policy", data: { durationLabel: "12m" } },
        { id: "fin", label: "Cost Owner", detail: "budget check", data: { durationLabel: "6m" } },
        { id: "grant", label: "Grant Session", detail: "4h temporary role", data: { durationLabel: "2s" } },
      ],
      edges: [
        { from: "req", to: "mgr" },
        { from: "mgr", to: "sec" },
        { from: "mgr", to: "fin" },
        { from: "sec", to: "grant" },
        { from: "fin", to: "grant" },
      ],
    },
  },
};

const PRESET_TABS = [
  { key: "ci", label: "CI/CD Pipeline" },
  { key: "agent", label: "Agent Run" },
  { key: "approval", label: "Approval Chain" },
] as const;

function StatusIcon({ status }: { status: StepStatus }) {
  switch (status) {
    case "complete":
      return (
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{
            background: "var(--eased-success-subtle)",
            color: "var(--eased-success-text)",
          }}
        >
          <Check className="size-3 stroke-[2.5]" />
        </span>
      );
    case "active":
      return (
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{
            background: "var(--eased-info-subtle)",
            color: "var(--eased-info-text)",
          }}
        >
          <Loader2 className="size-3 animate-spin" />
        </span>
      );
    case "error":
      return (
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{
            background: "var(--eased-danger-subtle)",
            color: "var(--eased-danger-text)",
          }}
        >
          <AlertCircle className="size-3" />
        </span>
      );
    case "skipped":
      return (
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{
            background: "var(--eased-surface-hover)",
            color: "var(--eased-text-muted)",
          }}
        >
          <Slash className="size-3" />
        </span>
      );
    default:
      return (
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full"
          style={{ color: "var(--eased-text-muted)" }}
        >
          <Circle className="size-3" />
        </span>
      );
  }
}

function edgeColorForStatus(status: StepStatus): string {
  switch (status) {
    case "active":
      return "var(--eased-info)";
    case "complete":
      return "var(--eased-success)";
    case "error":
      return "var(--eased-danger)";
    default:
      return "var(--eased-text-secondary)";
  }
}

export default function EasedDagPipelineDemo() {
  const [presetKey, setPresetKey] = React.useState<PresetKey>("ci");
  const [direction, setDirection] = React.useState<FlowDirection>(PRESETS.ci.direction);
  const [edgeShape, setEdgeShape] = React.useState<"step" | "curve">(PRESETS.ci.edgeShape);
  const [failBranch, setFailBranch] = React.useState(false);
  const [autoRunning, setAutoRunning] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const [viewport, setViewport] = React.useState({ width: 1120, height: 420 });
  const stageRef = React.useRef<HTMLDivElement>(null);

  const [graph, setGraph] = React.useState<FlowGraph<{ durationLabel: string }>>(() => {
    // Seed a lively initial state (2 beats in) so users immediately see complete/active/pending edges
    let g = resetFlow(PRESETS.ci.graph);
    g = stepFlow(g);
    g = stepFlow(g);
    return g;
  });

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setViewport({
        width: Math.max(320, el.clientWidth),
        height: Math.max(260, el.clientHeight),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const preset = PRESETS[presetKey];
  const summary = React.useMemo(() => summarizeFlow(graph), [graph]);
  const elapsed = useElapsed({
    running: autoRunning || summary.status === "active",
  });

  const switchPreset = React.useCallback((next: PresetKey) => {
    setAutoRunning(false);
    setPresetKey(next);
    setDirection(PRESETS[next].direction);
    setEdgeShape(PRESETS[next].edgeShape);
    setFocusedId(null);
    let g = resetFlow(PRESETS[next].graph);
    g = stepFlow(g);
    g = stepFlow(g);
    setGraph(g);
  }, []);

  const advanceOnce = React.useCallback(() => {
    setGraph((prev) =>
      stepFlow(prev, {
        outcome: (node) =>
          failBranch && node.id === preset.failNodeId ? "error" : "complete",
      }),
    );
  }, [failBranch, preset.failNodeId]);

  const replayFlow = React.useCallback(() => {
    setFocusedId(null);
    setGraph(stepFlow(resetFlow(preset.graph)));
    setAutoRunning(true);
  }, [preset.graph]);

  const handleReset = React.useCallback(() => {
    setAutoRunning(false);
    setFocusedId(null);
    setGraph(resetFlow(preset.graph));
  }, [preset.graph]);

  // Auto-advance timer when running
  React.useEffect(() => {
    if (!autoRunning) return;
    if (summary.settled >= summary.total) {
      setAutoRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      advanceOnce();
    }, 950);
    return () => window.clearTimeout(timer);
  }, [autoRunning, summary.settled, summary.total, advanceOnce]);

  const layout = React.useMemo(
    () =>
      layoutFlow(graph, {
        direction,
        edgeShape,
        nodeWidth: 168,
        nodeHeight: 54,
        rankGap: direction === "LR" ? 54 : 44,
        nodeGap: direction === "LR" ? 18 : 22,
        padding: 24,
        cornerRadius: 10,
      }),
    [graph, direction, edgeShape],
  );

  const transform = React.useMemo(
    () =>
      fitView(layout, viewport, {
        focus: focusedId ?? undefined,
        padding: 28,
        maxScale: focusedId ? 1.15 : 1.05,
        minScale: 0.45,
      }),
    [layout, viewport, focusedId],
  );

  const byId = React.useMemo(() => nodeMap(graph), [graph]);

  const highlightedNodes = React.useMemo(() => {
    const target = hoveredId ?? focusedId;
    if (!target) return null;
    const set = new Set<string>([target]);
    ancestors(graph, target).forEach((id) => set.add(id));
    descendants(graph, target).forEach((id) => set.add(id));
    return set;
  }, [graph, hoveredId, focusedId]);

  return (
    <div
      className="eased-dag-pipeline-frame relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border"
      style={{
        background: "var(--eased-bg)",
        color: "var(--eased-text)",
        borderColor: "var(--eased-line)",
      }}
    >
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          background: "var(--eased-surface-sunken)",
          borderColor: "var(--eased-line-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <VariantTabs
            items={PRESET_TABS}
            value={presetKey}
            onChange={switchPreset}
            className="scale-90 origin-left"
          />
          <div className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px]" style={{ borderColor: "var(--eased-line)" }}>
            <button
              type="button"
              onClick={() => setDirection((d) => (d === "LR" ? "TB" : "LR"))}
              className="rounded px-1.5 py-0.5 font-mono hover:bg-muted transition-colors cursor-pointer"
              title="Toggle layout direction"
            >
              {direction}
            </button>
            <span style={{ color: "var(--eased-line-strong)" }}>·</span>
            <button
              type="button"
              onClick={() => setEdgeShape((s) => (s === "step" ? "curve" : "step"))}
              className="rounded px-1.5 py-0.5 font-mono hover:bg-muted transition-colors cursor-pointer"
              title="Toggle edge geometry"
            >
              {edgeShape}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={failBranch ? "destructive" : "outline"}
            className="h-7 gap-1 text-xs"
            onClick={() => setFailBranch((v) => !v)}
          >
            <SkipForward className="size-3.5" />
            {failBranch ? `Fail @ ${preset.failNodeId}` : "Simulate Failure"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
            onClick={advanceOnce}
            disabled={autoRunning || summary.settled >= summary.total}
          >
            <StepForward className="size-3.5" />
            Step
          </Button>
          <Button
            size="sm"
            className="h-7 gap-1 text-xs"
            onClick={replayFlow}
          >
            <Play className="size-3.5" />
            {autoRunning ? "Running..." : "Replay"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 text-xs"
            onClick={handleReset}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* DAG Viewport */}
      <div
        ref={stageRef}
        className="relative flex-1 w-full overflow-hidden"
        onClick={() => setFocusedId(null)}
      >
        <motion.div
          className="absolute top-0 left-0 origin-top-left"
          animate={{
            x: transform.x,
            y: transform.y,
            scale: transform.scale,
          }}
          transition={smooth}
          style={{ width: layout.width, height: layout.height }}
        >
          {/* SVG Edges */}
          <svg
            width={layout.width}
            height={layout.height}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {layout.edges.map((edge) => {
              const status = resolveEdgeStatus(graph, edge.edge, byId);
              const dimmed = Boolean(
                highlightedNodes &&
                  (!highlightedNodes.has(edge.from) || !highlightedNodes.has(edge.to)),
              );
              return (
                <FlowEdgePath
                  key={`${presetKey}-${direction}-${edgeShape}-${edge.id}`}
                  d={edge.path}
                  status={status}
                  strokeColor={edgeColorForStatus(status)}
                  trackColor="var(--eased-line)"
                  strokeWidth={1.8}
                  dimmed={dimmed}
                />
              );
            })}
          </svg>

          {/* Positioned Nodes */}
          {layout.nodes.map((placed) => {
            const status = placed.node.status ?? "pending";
            const isDimmed = Boolean(highlightedNodes && !highlightedNodes.has(placed.id));
            const isFocused = focusedId === placed.id;

            const borderColor =
              status === "active"
                ? "var(--eased-info)"
                : status === "complete"
                  ? "var(--eased-success)"
                  : status === "error"
                    ? "var(--eased-danger)"
                    : "var(--eased-line)";

            return (
              <motion.button
                key={placed.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusedId((prev) => (prev === placed.id ? null : placed.id));
                }}
                onMouseEnter={() => setHoveredId(placed.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === placed.id ? null : prev))}
                initial={false}
                animate={{
                  left: placed.x,
                  top: placed.y,
                  opacity: isDimmed ? 0.35 : status === "skipped" ? 0.58 : 1,
                }}
                transition={smooth}
                style={{
                  width: placed.width,
                  height: placed.height,
                  background: "var(--eased-surface)",
                  borderColor,
                  boxShadow: isFocused
                    ? "var(--eased-shadow-raised)"
                    : "var(--eased-shadow-resting)",
                }}
                className={cn(
                  "absolute flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 text-left transition-colors",
                  isFocused && "ring-2 ring-primary/35",
                )}
              >
                <StatusIcon status={status} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="truncate text-[12px] font-medium"
                      style={{ color: "var(--eased-text)" }}
                    >
                      {placed.node.label}
                    </span>
                    <span
                      className="shrink-0 font-mono text-[10px] tabular-nums"
                      style={{ color: "var(--eased-text-muted)" }}
                    >
                      {placed.node.data?.durationLabel}
                    </span>
                  </div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: "var(--eased-text-muted)" }}
                  >
                    {status === "skipped"
                      ? "skipped (upstream failed)"
                      : status === "error"
                        ? "failed check"
                        : placed.node.detail}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Footer Status Rail */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2 text-xs"
        style={{
          background: "var(--eased-surface-sunken)",
          borderColor: "var(--eased-line-subtle)",
          color: "var(--eased-text-secondary)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="font-medium capitalize">Status: {summary.status}</span>
          <span className="font-mono tabular-nums">
            {summary.completed}/{summary.total} completed
            {summary.errored > 0 ? ` · ${summary.errored} error` : ""}
          </span>
          <span className="font-mono tabular-nums">
            Elapsed: {formatElapsed(elapsed)}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]" style={{ color: "var(--eased-text-muted)" }}>
          <span>
            {focusedId
              ? `Focused: ${focusedId} (click canvas to fit all)`
              : "Hover node to trace path · Click node to fitView focus"}
          </span>
          <div
            className="h-1.5 w-24 overflow-hidden rounded-full"
            style={{ background: "var(--eased-line-subtle)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.round(summary.progress * 100)}%`,
                background:
                  summary.errored > 0 ? "var(--eased-danger)" : "var(--eased-success)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
