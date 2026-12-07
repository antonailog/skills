// 自建仿制：参考 https://reui.io/blocks/flow，不是原作代码
// 实现：ReUI Flow 2 风格 LLM Agent 分支编排画布（顶栏模型切换/Add step/Run test、9 节点 3 路条件分支、内嵌试跑结果状态条、末端 + 加步、点击节点打开右侧检查器、左下角 Select/Pan/Zoom 控制条）
import * as React from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  EdgeLabelRenderer,
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getSmoothStepPath,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useViewport,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Hand,
  HelpCircle,
  Loader2,
  Maximize2,
  Minus,
  MoreHorizontal,
  MoreVertical,
  MousePointer2,
  Play,
  Plus,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./reui-llm-agent-flow.css";

type BrandIconKind = "stripe" | "neon" | "claude" | "pii" | "slack" | "resend" | "clickup" | "webhook";
type StepStatus = "success" | "skipped" | "error" | "running" | "idle";
type BranchKey = "no-reply" | "promised" | "disputed";

interface AgentStepData extends Record<string, unknown> {
  title: string;
  subtitle: string;
  brand: BrandIconKind;
  status: StepStatus;
  statusText: string;
  branch?: BranchKey;
  promptHint?: string;
  latencyMs?: number;
}

interface AddBranchStepData extends Record<string, unknown> {
  branch: BranchKey;
}

type AgentStepNode = Node<AgentStepData, "agentStep">;
type AddBranchNode = Node<AddBranchStepData, "addBranch">;
type FlowNode = AgentStepNode | AddBranchNode;

interface BranchEdgeData extends Record<string, unknown> {
  label?: string;
}

type BranchEdge = Edge<BranchEdgeData, "branchEdge">;

const MODELS = [
  { id: "Sonnet 5", full: "Claude Sonnet 5", tokens: "1,842 tokens", cost: "USD 0.031" },
  { id: "Opus 4.5", full: "Claude Opus 4.5", tokens: "2,104 tokens", cost: "USD 0.068" },
  { id: "Haiku 4", full: "Claude Haiku 4", tokens: "1,420 tokens", cost: "USD 0.008" },
  { id: "GPT-5", full: "OpenAI GPT-5", tokens: "1,910 tokens", cost: "USD 0.039" },
];

const SCENARIOS: { key: BranchKey; label: string }[] = [
  { key: "promised", label: "Promised" },
  { key: "no-reply", label: "No reply" },
  { key: "disputed", label: "Disputed" },
];

function BrandLogo({ brand, className = "size-4" }: { brand: BrandIconKind; className?: string }) {
  switch (brand) {
    case "stripe":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 8.5 19 5.5v10l-14 3v-10Z" fill="#635BFF" />
        </svg>
      );
    case "neon":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" stroke="#00C58E" strokeWidth="2.2" />
          <path d="M8.5 15.5v-7l7 7v-7" stroke="#00C58E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "claude":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4M12 3l2.2 6.5M12 21l-2.2-6.5M3 12l6.5-2.2M21 12l-6.5 2.2"
            stroke="#D97757"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pii":
      return <Code2 className={cn(className, "text-zinc-700 dark:text-zinc-300")} />;
    case "slack":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="9.5" y="3" width="3" height="7" rx="1.5" fill="#36C5F0" />
          <rect x="14" y="9.5" width="7" height="3" rx="1.5" fill="#2EB67D" />
          <rect x="11.5" y="14" width="3" height="7" rx="1.5" fill="#ECB22E" />
          <rect x="3" y="11.5" width="7" height="3" rx="1.5" fill="#E01E5A" />
        </svg>
      );
    case "resend":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 18V6h6.2a3.3 3.3 0 0 1 0 6.6H7m5.4 0L17.5 18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "clickup":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5.5 15.2c1.8 2.6 4.1 3.8 6.5 3.8s4.7-1.2 6.5-3.8" stroke="#7B68EE" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M7 11.2 12 6.5l5 4.7" stroke="#FF4F8B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return <Code2 className={cn(className, "text-blue-600")} />;
  }
}

interface AgentFlowActions {
  onSelectStep: (id: string) => void;
  onAddBranchStep: (branch: BranchKey) => void;
}

const AgentFlowActionsContext = React.createContext<AgentFlowActions>({
  onSelectStep: () => {},
  onAddBranchStep: () => {},
});

const dotHandleClass =
  "!h-1.5 !w-1.5 !min-w-0 !min-h-0 !rounded-full !border-0 !bg-zinc-900 dark:!bg-zinc-200";

function AgentStepNodeView({ id, data, selected }: NodeProps<AgentStepNode>) {
  const { onSelectStep } = React.useContext(AgentFlowActionsContext);

  const renderStatusIcon = () => {
    if (data.status === "running") {
      return <Loader2 className="size-3.5 shrink-0 animate-spin text-blue-600 dark:text-blue-400" />;
    }
    if (data.status === "success") {
      return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />;
    }
    if (data.status === "error") {
      return <XCircle className="size-3.5 shrink-0 text-red-500 dark:text-red-400" />;
    }
    return <span className="inline-block h-[1.5px] w-2.5 shrink-0 rounded-full bg-zinc-400" />;
  };

  return (
    <div
      onClick={() => onSelectStep(id)}
      className={cn(
        "w-[250px] cursor-pointer rounded-xl border bg-card text-card-foreground shadow-2xs transition-all",
        selected
          ? "border-zinc-900 ring-2 ring-zinc-900/15 ring-offset-1 ring-offset-background dark:border-zinc-100 dark:ring-zinc-100/20"
          : "border-zinc-200/90 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
        data.status === "running" && "border-blue-500 ring-2 ring-blue-500/20"
      )}
    >
      <Handle type="target" position={Position.Top} className={dotHandleClass} />

      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
            <BrandLogo brand={data.brand} className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-semibold leading-tight text-foreground">
              {data.title}
            </div>
            <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
              {data.subtitle}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectStep(id);
          }}
          className="nodrag rounded p-0.5 text-muted-foreground/70 hover:bg-muted hover:text-foreground"
          aria-label="Inspect step"
        >
          <MoreVertical className="size-3.5" />
        </button>
      </div>

      <div
        className={cn(
          "flex items-center gap-2 rounded-b-xl border-t border-border/70 px-3 py-1.5 text-[11px]",
          data.status === "error"
            ? "bg-red-500/[0.04] text-muted-foreground"
            : data.status === "running"
              ? "bg-blue-500/[0.05] text-blue-600 dark:text-blue-400"
              : "bg-muted/25 text-muted-foreground"
        )}
      >
        {renderStatusIcon()}
        <span className="truncate">{data.statusText}</span>
      </div>

      <Handle type="source" position={Position.Bottom} className={dotHandleClass} />
    </div>
  );
}

function AddBranchNodeView({ data }: NodeProps<AddBranchNode>) {
  const { onAddBranchStep } = React.useContext(AgentFlowActionsContext);

  return (
    <div className="relative flex items-center justify-center">
      <Handle type="target" position={Position.Top} className="!h-1 !w-1 !min-w-0 !min-h-0 !opacity-0" />
      <button
        type="button"
        onClick={() => onAddBranchStep(data.branch)}
        title={`Add step to ${data.branch} branch`}
        className="nodrag flex size-6 items-center justify-center rounded-full border border-zinc-300 bg-card text-zinc-600 shadow-2xs transition-colors hover:border-zinc-500 hover:bg-accent hover:text-foreground dark:border-zinc-700 dark:text-zinc-300"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

function BranchLabeledEdge(props: EdgeProps<BranchEdge>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, style } = props;
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 10,
  });

  const hasLabel = Boolean(data?.label);
  // Keep label right above the target branch column for visual match
  const pillX = targetX;
  const pillY = sourceY + (targetY - sourceY) * 0.5;

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} />
      {hasLabel && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${pillX}px, ${pillY}px)`,
              pointerEvents: "none",
              zIndex: 10,
            }}
            className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 shadow-2xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {data?.label}
          </div>
        </EdgeLabelRenderer>
      )}
      {!hasLabel && labelX === -9999 && labelY === -9999 ? null : null}
    </>
  );
}

const NODE_TYPES = {
  agentStep: AgentStepNodeView,
  addBranch: AddBranchNodeView,
};

const EDGE_TYPES = {
  branchEdge: BranchLabeledEdge,
};

function buildInitialNodes(modelFull: string, modelTokens: string, modelCost: string): FlowNode[] {
  return [
    {
      id: "stripe-trigger",
      type: "agentStep",
      position: { x: 340, y: 10 },
      data: {
        title: "Stripe",
        subtitle: "Invoice 3 days overdue",
        brand: "stripe",
        status: "success",
        statusText: "inv_9412 · EUR 4,180",
        promptHint: "Webhook event: invoice.payment_failed (grace_days >= 3)",
        latencyMs: 18,
      },
    },
    {
      id: "neon-db",
      type: "agentStep",
      position: { x: 340, y: 116 },
      data: {
        title: "Neon",
        subtitle: "Runs query_db on invoices",
        brand: "neon",
        status: "success",
        statusText: "1 row · 42ms",
        promptHint: "SELECT tier, history, contact_email FROM accounts WHERE id = $1",
        latencyMs: 42,
      },
    },
    {
      id: "claude-triage",
      type: "agentStep",
      selected: true,
      position: { x: 340, y: 222 },
      data: {
        title: modelFull,
        subtitle: "Triages the account",
        brand: "claude",
        status: "success",
        statusText: `${modelTokens} · ${modelCost}`,
        promptHint: "Classify overdue account reply intent into No reply / Promised / Disputed.",
        latencyMs: 640,
      },
    },
    // Left branch: No reply
    {
      id: "pii-guardrail",
      type: "agentStep",
      position: { x: 30, y: 356 },
      data: {
        title: "PII Guardrail",
        subtitle: "Scans outbound text",
        brand: "pii",
        status: "skipped",
        statusText: "Branch not taken",
        branch: "no-reply",
        promptHint: "Redact IBAN, SSN, and personal phone numbers before dispatch.",
      },
    },
    {
      id: "slack-collections",
      type: "agentStep",
      position: { x: 30, y: 462 },
      data: {
        title: "Slack",
        subtitle: "Posts to #collections",
        brand: "slack",
        status: "skipped",
        statusText: "Upstream skipped",
        branch: "no-reply",
        promptHint: "Channel: #collections — notify account executive on silence.",
      },
    },
    {
      id: "add-no-reply",
      type: "addBranch",
      position: { x: 143, y: 562 },
      draggable: false,
      selectable: false,
      data: { branch: "no-reply" },
    },
    // Center branch: Promised
    {
      id: "stripe-plan",
      type: "agentStep",
      position: { x: 340, y: 356 },
      data: {
        title: "Stripe",
        subtitle: "Offers a payment plan",
        brand: "stripe",
        status: "success",
        statusText: "3 instalments · EUR 1,393",
        branch: "promised",
        promptHint: "Split EUR 4,180 into 3 monthly instalments with 0% late fee.",
        latencyMs: 112,
      },
    },
    {
      id: "resend-email",
      type: "agentStep",
      position: { x: 340, y: 462 },
      data: {
        title: "Resend",
        subtitle: "Emails the terms to Maren",
        brand: "resend",
        status: "error",
        statusText: "Bounced · Retry queued",
        branch: "promised",
        promptHint: "To: maren@nordic-ops.eu — Subject: Updated payment schedule",
        latencyMs: 280,
      },
    },
    {
      id: "add-promised",
      type: "addBranch",
      position: { x: 453, y: 562 },
      draggable: false,
      selectable: false,
      data: { branch: "promised" },
    },
    // Right branch: Disputed
    {
      id: "stripe-dispute",
      type: "agentStep",
      position: { x: 650, y: 356 },
      data: {
        title: "Stripe",
        subtitle: "Pulls the dispute evidence",
        brand: "stripe",
        status: "skipped",
        statusText: "Branch not taken",
        branch: "disputed",
        promptHint: "Fetch signed SLA, usage logs, and prior billing receipts.",
      },
    },
    {
      id: "clickup-assign",
      type: "agentStep",
      position: { x: 650, y: 462 },
      data: {
        title: "ClickUp",
        subtitle: "Assigns Hanna Berg",
        brand: "clickup",
        status: "skipped",
        statusText: "Upstream skipped",
        branch: "disputed",
        promptHint: "List: Billing Disputes — Priority: High",
      },
    },
    {
      id: "add-disputed",
      type: "addBranch",
      position: { x: 763, y: 562 },
      draggable: false,
      selectable: false,
      data: { branch: "disputed" },
    },
  ];
}

const INITIAL_EDGES: BranchEdge[] = [
  { id: "e-1", source: "stripe-trigger", target: "neon-db", type: "branchEdge" },
  { id: "e-2", source: "neon-db", target: "claude-triage", type: "branchEdge" },
  { id: "e-b1", source: "claude-triage", target: "pii-guardrail", type: "branchEdge", data: { label: "No reply" } },
  { id: "e-b2", source: "claude-triage", target: "stripe-plan", type: "branchEdge", data: { label: "Promised" } },
  { id: "e-b3", source: "claude-triage", target: "stripe-dispute", type: "branchEdge", data: { label: "Disputed" } },
  { id: "e-l1", source: "pii-guardrail", target: "slack-collections", type: "branchEdge" },
  { id: "e-l2", source: "slack-collections", target: "add-no-reply", type: "branchEdge" },
  { id: "e-c1", source: "stripe-plan", target: "resend-email", type: "branchEdge" },
  { id: "e-c2", source: "resend-email", target: "add-promised", type: "branchEdge" },
  { id: "e-r1", source: "stripe-dispute", target: "clickup-assign", type: "branchEdge" },
  { id: "e-r2", source: "clickup-assign", target: "add-disputed", type: "branchEdge" },
];

function CanvasBottomBar({
  toolMode,
  setToolMode,
}: {
  toolMode: "select" | "pan";
  setToolMode: (m: "select" | "pan") => void;
}) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();

  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-card/95 px-2 py-1.5 shadow-sm backdrop-blur-xs">
      <button
        type="button"
        onClick={() => setToolMode("select")}
        title="Pointer mode"
        className={cn(
          "flex size-7 items-center justify-center rounded-lg transition-colors",
          toolMode === "select" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60"
        )}
      >
        <MousePointer2 className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setToolMode("pan")}
        title="Hand pan mode"
        className={cn(
          "flex size-7 items-center justify-center rounded-lg transition-colors",
          toolMode === "pan" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60"
        )}
      >
        <Hand className="size-3.5" />
      </button>
      <div className="mx-1 h-4 w-px bg-border" />
      <button
        type="button"
        onClick={() => zoomOut({ duration: 150 })}
        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Zoom out"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-[42px] text-center text-xs font-medium tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        onClick={() => zoomIn({ duration: 150 })}
        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Zoom in"
      >
        <Plus className="size-3.5" />
      </button>
      <div className="mx-1 h-4 w-px bg-border" />
      <button
        type="button"
        onClick={() => fitView({ padding: 0.14, duration: 220 })}
        title="Fit view"
        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Maximize2 className="size-3.5" />
      </button>
    </div>
  );
}

function AgentFlowWorkspace() {
  const [selectedModel, setSelectedModel] = React.useState(MODELS[0]);
  const [modelMenuOpen, setModelMenuOpen] = React.useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [toolMode, setToolMode] = React.useState<"select" | "pan">("pan");
  const [scenarioIdx, setScenarioIdx] = React.useState(0);
  const [isRunning, setIsRunning] = React.useState(false);
  const [activeEdgeIds, setActiveEdgeIds] = React.useState<Set<string>>(new Set());
  const [inspectorNodeId, setInspectorNodeId] = React.useState<string | null>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(
    buildInitialNodes(MODELS[0].full, MODELS[0].tokens, MODELS[0].cost)
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<BranchEdge>(INITIAL_EDGES);
  const timersRef = React.useRef<number[]>([]);
  const { fitView } = useReactFlow();

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const stepCount = React.useMemo(
    () => nodes.filter((n) => n.type === "agentStep").length,
    [nodes]
  );

  const handleSelectStep = React.useCallback(
    (id: string) => {
      setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === id })));
      setInspectorNodeId(id);
    },
    [setNodes]
  );

  const handleModelChange = (model: (typeof MODELS)[number]) => {
    setSelectedModel(model);
    setModelMenuOpen(false);
    setNodes((nds) =>
      nds.map((n) =>
        n.id === "claude-triage" && n.type === "agentStep"
          ? {
              ...n,
              data: {
                ...n.data,
                title: model.full,
                statusText: `${model.tokens} · ${model.cost}`,
              },
            }
          : n
      )
    );
  };

  const handleAddBranchStep = React.useCallback(
    (branch: BranchKey) => {
      const addNodeId = `add-${branch}`;
      const addNode = nodes.find((n) => n.id === addNodeId);
      if (!addNode) return;

      const incomingEdge = edges.find((e) => e.target === addNodeId);
      if (!incomingEdge) return;

      const newId = `step-${branch}-${Date.now().toString(36).slice(-4)}`;
      const colX = branch === "no-reply" ? 40 : branch === "promised" ? 340 : 640;
      const newY = addNode.position.y - 6;

      const newStep: AgentStepNode = {
        id: newId,
        type: "agentStep",
        position: { x: colX, y: newY },
        data: {
          title: branch === "promised" ? "Slack" : branch === "no-reply" ? "Resend" : "Webhook",
          subtitle:
            branch === "promised"
              ? "Logs follow-up reminder"
              : branch === "no-reply"
                ? "Sends final notice"
                : "Notifies legal webhook",
          brand: branch === "promised" ? "slack" : branch === "no-reply" ? "resend" : "webhook",
          status: "idle",
          statusText: "Ready · Not tested yet",
          branch,
          promptHint: "Added step in branch workflow.",
        },
      };

      setNodes((nds) =>
        nds
          .map((n) =>
            n.id === addNodeId ? { ...n, position: { ...n.position, y: newY + 114 } } : n
          )
          .concat(newStep)
      );
      setEdges((eds) =>
        eds
          .filter((e) => e.id !== incomingEdge.id)
          .concat(
            { id: `e-${incomingEdge.source}-${newId}`, source: incomingEdge.source, target: newId, type: "branchEdge" },
            { id: `e-${newId}-${addNodeId}`, source: newId, target: addNodeId, type: "branchEdge" }
          )
      );
      setInspectorNodeId(newId);
    },
    [nodes, edges, setNodes, setEdges]
  );

  const runTestSimulation = React.useCallback(
    (forcedBranch?: BranchKey) => {
      clearTimers();
      setIsRunning(true);

      const targetBranch = forcedBranch ?? SCENARIOS[scenarioIdx % SCENARIOS.length].key;
      if (!forcedBranch) {
        setScenarioIdx((i) => (i + 1) % SCENARIOS.length);
      }

      // Reset statuses
      setNodes((nds) =>
        nds.map((n) =>
          n.type === "agentStep"
            ? { ...n, data: { ...n.data, status: "idle", statusText: "Queued..." } }
            : n
        )
      );

      const branchNodes = nodes
        .filter((n): n is AgentStepNode => n.type === "agentStep" && n.data.branch === targetBranch)
        .sort((a, b) => a.position.y - b.position.y);

      const sequence = ["stripe-trigger", "neon-db", "claude-triage", ...branchNodes.map((n) => n.id)];

      sequence.forEach((stepId, idx) => {
        const tStart = window.setTimeout(() => {
          const incoming = edges.filter((e) => e.target === stepId).map((e) => e.id);
          setActiveEdgeIds(new Set(incoming));
          setNodes((nds) =>
            nds.map((n) =>
              n.id === stepId && n.type === "agentStep"
                ? { ...n, data: { ...n.data, status: "running", statusText: "Running step..." } }
                : n
            )
          );
        }, idx * 460);

        const tEnd = window.setTimeout(() => {
          setNodes((nds) =>
            nds.map((n) => {
              if (n.id !== stepId || n.type !== "agentStep") return n;
              if (stepId === "stripe-trigger") {
                return { ...n, data: { ...n.data, status: "success", statusText: "inv_9412 · EUR 4,180" } };
              }
              if (stepId === "neon-db") {
                return { ...n, data: { ...n.data, status: "success", statusText: "1 row · 39ms" } };
              }
              if (stepId === "claude-triage") {
                return {
                  ...n,
                  data: {
                    ...n.data,
                    status: "success",
                    statusText: `${selectedModel.tokens} · ${selectedModel.cost}`,
                  },
                };
              }
              if (stepId === "resend-email") {
                return { ...n, data: { ...n.data, status: "success", statusText: "Delivered · 194ms" } };
              }
              return {
                ...n,
                data: {
                  ...n.data,
                  status: "success",
                  statusText:
                    stepId === "stripe-plan"
                      ? "3 instalments · EUR 1,393"
                      : stepId === "pii-guardrail"
                        ? "0 PII flags · 28ms"
                        : stepId === "slack-collections"
                          ? "Posted · 110ms"
                          : stepId === "stripe-dispute"
                            ? "4 files attached · 86ms"
                            : stepId === "clickup-assign"
                              ? "Task #482 created"
                              : "Completed · 64ms",
                },
              };
            })
          );

          if (idx === 2) {
            // Mark non-selected branches as skipped
            setNodes((nds) =>
              nds.map((n) => {
                if (n.type !== "agentStep" || !n.data.branch || n.data.branch === targetBranch) return n;
                const isFirst =
                  n.id === "pii-guardrail" || n.id === "stripe-plan" || n.id === "stripe-dispute";
                return {
                  ...n,
                  data: {
                    ...n.data,
                    status: "skipped",
                    statusText: isFirst ? "Branch not taken" : "Upstream skipped",
                  },
                };
              })
            );
          }

          if (idx === sequence.length - 1) {
            setActiveEdgeIds(new Set());
            setIsRunning(false);
          }
        }, idx * 460 + 380);

        timersRef.current.push(tStart, tEnd);
      });
    },
    [clearTimers, edges, nodes, scenarioIdx, selectedModel, setNodes]
  );

  const handleReset = () => {
    clearTimers();
    setIsRunning(false);
    setActiveEdgeIds(new Set());
    setInspectorNodeId(null);
    setNodes(buildInitialNodes(selectedModel.full, selectedModel.tokens, selectedModel.cost));
    setEdges(INITIAL_EDGES);
    window.setTimeout(() => fitView({ padding: 0.14, duration: 200 }), 40);
  };

  const inspectedNode = React.useMemo(
    () =>
      nodes.find((n): n is AgentStepNode => n.id === inspectorNodeId && n.type === "agentStep") ??
      null,
    [nodes, inspectorNodeId]
  );

  const updateInspectedField = (patch: Partial<AgentStepData>) => {
    if (!inspectedNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === inspectedNode.id && n.type === "agentStep"
          ? { ...n, data: { ...n.data, ...patch } }
          : n
      )
    );
  };

  const styledEdges = React.useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        className: activeEdgeIds.has(e.id) ? "reui-agent-edge-running" : undefined,
      })),
    [edges, activeEdgeIds]
  );

  const actionsCtx = React.useMemo(
    () => ({ onSelectStep: handleSelectStep, onAddBranchStep: handleAddBranchStep }),
    [handleSelectStep, handleAddBranchStep]
  );

  return (
    <AgentFlowActionsContext.Provider value={actionsCtx}>
      <div className="reui-agent-flow-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
        {/* Top bar */}
        <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-border bg-card px-4">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="text-muted-foreground">Agents</span>
            <ChevronRight className="size-3.5 text-muted-foreground/70" />
            <span className="truncate font-semibold text-foreground">Collections Agent</span>
            <span className="mx-1 h-4 w-px bg-border" />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {stepCount} steps, 3 paths
            </span>
            <span className="hidden text-muted-foreground/50 sm:inline">•</span>
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:inline-flex">
              <span className="flex size-4 items-center justify-center rounded-full bg-zinc-800 text-[9px] font-semibold text-white dark:bg-zinc-200 dark:text-zinc-900">
                M
              </span>
              Draft 4
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              title="Flow tips"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <HelpCircle className="size-4" />
            </button>

            {/* Model selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setModelMenuOpen((v) => !v);
                  setMoreMenuOpen(false);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-accent transition-colors"
              >
                <BrandLogo brand="claude" className="size-3.5" />
                <span>{selectedModel.id}</span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </button>
              {modelMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-lg border border-border bg-popover p-1 shadow-md">
                  {MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleModelChange(m)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent",
                        selectedModel.id === m.id && "bg-accent font-medium"
                      )}
                    >
                      <span>{m.id}</span>
                      <span className="text-[10.5px] text-muted-foreground">{m.cost}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleAddBranchStep("promised")}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-accent transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Add step</span>
            </button>

            <button
              type="button"
              disabled={isRunning}
              onClick={() => runTestSimulation()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-accent disabled:opacity-60 transition-colors"
            >
              {isRunning ? (
                <Loader2 className="size-3.5 animate-spin text-blue-600" />
              ) : (
                <Play className="size-3.5" />
              )}
              <span>{isRunning ? "Running..." : "Run test"}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen((v) => !v);
                  setModelMenuOpen(false);
                }}
                className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-2xs hover:bg-accent hover:text-foreground transition-colors"
                aria-label="More options"
              >
                <MoreHorizontal className="size-4" />
              </button>
              {moreMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-lg border border-border bg-popover p-1 shadow-md">
                  <div className="px-2 py-1 text-[10.5px] font-medium text-muted-foreground">
                    Simulate branch
                  </div>
                  {SCENARIOS.map((sc) => (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        runTestSimulation(sc.key);
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                    >
                      <span>Run &ldquo;{sc.label}&rdquo;</span>
                    </button>
                  ))}
                  <div className="my-1 h-px bg-border" />
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleReset();
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                  >
                    <RotateCcw className="size-3" />
                    Reset flow
                  </button>
                </div>
              )}
            </div>
          </div>

          {helpOpen && (
            <div className="absolute top-12 right-4 z-30 w-64 rounded-xl border border-border bg-popover p-3 text-xs shadow-lg">
              <div className="mb-1 flex items-center justify-between font-semibold">
                <span>Agent Flow Controls</span>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                Click any node to inspect or edit step config. Click <strong>Run test</strong> to
                trace branches, or use the bottom <strong>+</strong> circles to append steps.
              </p>
            </div>
          )}
        </header>

        {/* Main canvas + optional right docked inspector */}
        <div className="relative flex min-h-0 flex-1">
          <div className="relative h-full min-w-0 flex-1 bg-[#fbfbfc] dark:bg-zinc-950">
            <ReactFlow
              nodes={nodes}
              edges={styledEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onPaneClick={() => setInspectorNodeId(null)}
              nodeTypes={NODE_TYPES}
              edgeTypes={EDGE_TYPES}
              panOnDrag={toolMode === "pan"}
              selectionOnDrag={toolMode === "select"}
              fitView
              fitViewOptions={{ padding: 0.16, maxZoom: 0.85 }}
              minZoom={0.45}
              maxZoom={1.5}
              proOptions={{ hideAttribution: true }}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={16}
                size={1}
                color="rgba(113,113,122,0.22)"
              />

              <Panel position="bottom-left" className="m-3!">
                <CanvasBottomBar toolMode={toolMode} setToolMode={setToolMode} />
              </Panel>

              <Panel position="bottom-center" className="mb-2! pointer-events-none select-none">
                <span className="text-[10.5px] text-muted-foreground/60">React Flow</span>
              </Panel>
            </ReactFlow>
          </div>

          {inspectedNode && (
            <aside className="flex w-[280px] shrink-0 flex-col border-l border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <BrandLogo brand={inspectedNode.data.brand} className="size-4 shrink-0" />
                  <span className="truncate text-[13px] font-semibold">
                    {inspectedNode.data.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectorNodeId(null)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Close inspector"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-foreground/85">Step title</label>
                  <input
                    value={inspectedNode.data.title}
                    onChange={(e) => updateInspectedField({ title: e.target.value })}
                    className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-foreground/85">Description</label>
                  <input
                    value={inspectedNode.data.subtitle}
                    onChange={(e) => updateInspectedField({ subtitle: e.target.value })}
                    className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-foreground/85">
                    Instruction / Config
                  </label>
                  <textarea
                    rows={3}
                    value={inspectedNode.data.promptHint ?? ""}
                    onChange={(e) => updateInspectedField({ promptHint: e.target.value })}
                    className="w-full resize-none rounded-md border border-border bg-background p-2 text-xs leading-relaxed outline-none focus:border-zinc-400"
                  />
                </div>
                <div className="rounded-lg border border-border bg-muted/35 p-2.5">
                  <div className="mb-1 text-[11px] font-medium text-muted-foreground">
                    Last test output
                  </div>
                  <div className="font-mono text-[11px] text-foreground">
                    {inspectedNode.data.statusText}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border p-3">
                <button
                  type="button"
                  onClick={() =>
                    runTestSimulation(inspectedNode.data.branch ?? "promised")
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  <Play className="size-3" />
                  Test this path
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorNodeId(null)}
                  className="h-8 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted"
                >
                  Done
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>
    </AgentFlowActionsContext.Provider>
  );
}

export default function ReuiLlmAgentFlowDemo() {
  return (
    <ReactFlowProvider>
      <AgentFlowWorkspace />
    </ReactFlowProvider>
  );
}
