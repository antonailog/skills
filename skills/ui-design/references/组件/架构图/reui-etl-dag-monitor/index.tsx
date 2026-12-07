// 自建仿制：参考 https://reui.io/blocks/flow，不是原作代码
// 实现：ReUI Flow 3 风格 ETL 数据管道 DAG 运行监控台（顶栏状态计数一键聚焦、横向 React Flow DAG、连线吞吐量标签、虚线垂挂圆形附件节点、内嵌人工 Approve 放行按钮、右侧 Settings/Wiring 常驻检查器、失败任务重试与整链模拟重跑）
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
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Hand,
  HelpCircle,
  Loader2,
  Minus,
  MousePointer2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Unplug,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./reui-etl-dag-monitor.css";

type TaskStatus = "done" | "failed" | "waiting" | "blocked" | "running";
type ServiceKind =
  | "schedule"
  | "stripe"
  | "paypal"
  | "databricks"
  | "ledger"
  | "invoice"
  | "gcp"
  | "slack";

interface TaskField {
  key: string;
  value: string;
}

interface EtlTaskData extends Record<string, unknown> {
  title: string;
  subtitle: string;
  status: TaskStatus;
  service: ServiceKind;
  serviceLabel: string;
  isApprovalCard?: boolean;
  hasAttachment?: boolean;
  fields: TaskField[];
}

interface AttachmentData extends Record<string, unknown> {
  title: string;
  kind: "Connection" | "Test" | "Model";
  parentTaskId: string;
}

type EtlTaskNode = Node<EtlTaskData, "etlTask">;
type AttachmentNode = Node<AttachmentData, "attachmentNode">;
type DagNode = EtlTaskNode | AttachmentNode;

interface ThroughputEdgeData extends Record<string, unknown> {
  label?: string;
  dashed?: boolean;
}

type ThroughputEdge = Edge<ThroughputEdgeData, "throughputEdge">;

const SERVICE_OPTIONS: { value: ServiceKind; label: string }[] = [
  { value: "gcp", label: "Google Cloud" },
  { value: "stripe", label: "Stripe" },
  { value: "paypal", label: "PayPal" },
  { value: "databricks", label: "Databricks" },
  { value: "ledger", label: "Ledger Engine" },
  { value: "invoice", label: "Billing Docs" },
  { value: "slack", label: "Slack" },
  { value: "schedule", label: "Cron Trigger" },
];

function ServiceIcon({ service, className = "size-5" }: { service: ServiceKind; className?: string }) {
  switch (service) {
    case "schedule":
      return <Zap className={cn(className, "text-zinc-800 dark:text-zinc-100")} strokeWidth={1.9} />;
    case "stripe":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 8.5 19 5.5v10l-14 3v-10Z" fill="#635BFF" />
        </svg>
      );
    case "paypal":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M7.5 19 9.7 5.5h5.7c2.3 0 3.7 1.2 3.3 3.4-.4 2.4-2.2 3.8-4.7 3.8h-2.3L10.8 19H7.5Z" fill="#003087" />
          <path d="M10.4 19.5 12 10h4.3c1.8 0 2.9.9 2.6 2.6-.3 1.9-1.7 3-3.7 3h-1.8l-.8 3.9h-2.2Z" fill="#009CDE" fillOpacity="0.88" />
        </svg>
      );
    case "databricks":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 3 4 7.3 12 11.6 20 7.3 12 3Z" fill="#EF4444" />
          <path d="M4 11.8 12 16.1 20 11.8" stroke="#DC2626" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 15.8 12 20.1 20 15.8" stroke="#B91C1C" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "ledger":
      return <BookOpen className={cn(className, "text-zinc-800 dark:text-zinc-100")} strokeWidth={1.8} />;
    case "invoice":
      return <FileText className={cn(className, "text-zinc-700 dark:text-zinc-300")} strokeWidth={1.8} />;
    case "gcp":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M8.5 17h7.3a3.7 3.7 0 0 0 .5-7.4 5 5 0 0 0-9.6-1.1A3.6 3.6 0 0 0 8.5 17Z" fill="none" stroke="#4285F4" strokeWidth="2.1" />
          <path d="M7.8 9.2A5 5 0 0 1 16.2 9.4" fill="none" stroke="#EA4335" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M5.4 13.6A3.6 3.6 0 0 0 8.5 17h3.2" fill="none" stroke="#FBBC05" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M11.7 17h4.1a3.7 3.7 0 0 0 3.4-2.3" fill="none" stroke="#34A853" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case "slack":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="9.5" y="3" width="3" height="7" rx="1.5" fill="#36C5F0" />
          <rect x="14" y="9.5" width="7" height="3" rx="1.5" fill="#2EB67D" />
          <rect x="11.5" y="14" width="3" height="7" rx="1.5" fill="#ECB22E" />
          <rect x="3" y="11.5" width="7" height="3" rx="1.5" fill="#E01E5A" />
        </svg>
      );
  }
}

function StatusTinyBadge({ status }: { status: TaskStatus }) {
  if (status === "done") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
        <Check className="size-2.5" strokeWidth={2.6} />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full border border-red-400/50 bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
        <X className="size-2.5" strokeWidth={2.6} />
      </span>
    );
  }
  if (status === "waiting") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full border border-amber-400/60 bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
        <Pause className="size-2.5" />
      </span>
    );
  }
  if (status === "running") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full border border-blue-400/60 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
        <Loader2 className="size-2.5 animate-spin" />
      </span>
    );
  }
  return (
    <span className="flex size-4 items-center justify-center rounded-full border border-zinc-300 bg-zinc-100 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
      <Clock className="size-2.5" />
    </span>
  );
}

interface DagActionsContextValue {
  onSelectTask: (id: string) => void;
  onApprovePublish: () => void;
}

const DagActionsContext = React.createContext<DagActionsContextValue>({
  onSelectTask: () => {},
  onApprovePublish: () => {},
});

const etlDotHandle =
  "!h-1.5 !w-1.5 !min-w-0 !min-h-0 !rounded-full !border-0 !bg-zinc-800 dark:!bg-zinc-200";

function EtlTaskNodeView({ id, data, selected }: NodeProps<EtlTaskNode>) {
  const { onSelectTask, onApprovePublish } = React.useContext(DagActionsContext);

  const borderByStatus: Record<TaskStatus, string> = {
    done: "border-emerald-500/75 dark:border-emerald-500/65",
    failed: "border-red-500/85 dark:border-red-500/75",
    waiting: "border-amber-400/90 dark:border-amber-500/75",
    blocked: "border-zinc-200 dark:border-zinc-700",
    running: "border-blue-500 ring-2 ring-blue-500/20",
  };

  if (data.isApprovalCard) {
    return (
      <div
        onClick={() => onSelectTask(id)}
        className={cn(
          "relative flex w-[258px] cursor-pointer items-center justify-between gap-2.5 rounded-xl border-[1.5px] bg-card px-3 py-2.5 shadow-2xs transition-all",
          borderByStatus[data.status],
          selected && "ring-2 ring-zinc-900/15 ring-offset-1 ring-offset-background dark:ring-zinc-100/20"
        )}
      >
        <Handle type="target" id="in" position={Position.Left} className={etlDotHandle} />
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/50">
            <ServiceIcon service={data.service} className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-semibold text-foreground">{data.title}</div>
            <div className="truncate text-[11px] text-muted-foreground">{data.subtitle}</div>
          </div>
        </div>
        {data.status === "waiting" ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApprovePublish();
            }}
            className="nodrag shrink-0 rounded-lg bg-zinc-900 px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
          >
            Approve
          </button>
        ) : (
          <StatusTinyBadge status={data.status} />
        )}
        <Handle type="source" id="out" position={Position.Right} className={etlDotHandle} />
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectTask(id)}
      className="relative flex w-[116px] cursor-pointer flex-col items-center pb-1 select-none"
    >
      <div
        className={cn(
          "relative flex size-[52px] items-center justify-center rounded-xl border-[1.5px] bg-card shadow-2xs transition-all",
          borderByStatus[data.status],
          selected && "ring-2 ring-zinc-900/18 ring-offset-2 ring-offset-background dark:ring-zinc-100/25"
        )}
      >
        <Handle type="target" id="in" position={Position.Left} className={etlDotHandle} />
        <ServiceIcon service={data.service} className="size-5" />
        <Handle type="source" id="out" position={Position.Right} className={etlDotHandle} />
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
          <StatusTinyBadge status={data.status} />
        </div>
      </div>

      <div className="mt-3 text-center">
        <div className="text-[12px] font-semibold leading-tight text-foreground">{data.title}</div>
        <div
          className={cn(
            "mt-0.5 text-[11px] leading-tight",
            data.status === "failed"
              ? "font-medium text-red-600 dark:text-red-400"
              : "text-muted-foreground"
          )}
        >
          {data.subtitle}
        </div>
      </div>
      {data.hasAttachment && (
        <Handle
          type="source"
          id="attach"
          position={Position.Bottom}
          style={{ bottom: -4 }}
          className={etlDotHandle}
        />
      )}
    </div>
  );
}

function AttachmentNodeView({ data }: NodeProps<AttachmentNode>) {
  const { onSelectTask } = React.useContext(DagActionsContext);

  const icon =
    data.kind === "Connection" ? (
      <Unplug className="size-4 text-zinc-700 dark:text-zinc-300" />
    ) : data.kind === "Test" ? (
      <ShieldCheck className="size-4 text-zinc-700 dark:text-zinc-300" />
    ) : (
      <svg viewBox="0 0 24 24" className="size-4 text-zinc-800 dark:text-zinc-200" fill="none">
        <path d="M12 4 5.5 18.5 12 16l6.5 2.5L12 4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M12 4v12" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );

  return (
    <div
      onClick={() => onSelectTask(data.parentTaskId)}
      className="flex w-[98px] cursor-pointer flex-col items-center select-none"
    >
      <div className="relative flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-card shadow-2xs hover:border-zinc-400 dark:border-zinc-700">
        <Handle type="target" id="top" position={Position.Top} className={etlDotHandle} />
        {icon}
      </div>
      <div className="mt-1.5 text-center">
        <div className="text-[11.5px] font-medium leading-tight text-foreground">{data.title}</div>
        <div className="text-[10.5px] text-muted-foreground">{data.kind}</div>
      </div>
    </div>
  );
}

function ThroughputLabeledEdge(props: EdgeProps<ThroughputEdge>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, style } = props;
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "none",
            }}
            className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10.5px] font-medium text-zinc-700 shadow-2xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const NODE_TYPES = {
  etlTask: EtlTaskNodeView,
  attachmentNode: AttachmentNodeView,
};

const EDGE_TYPES = {
  throughputEdge: ThroughputLabeledEdge,
};

const INITIAL_NODES: DagNode[] = [
  {
    id: "nightly",
    type: "etlTask",
    position: { x: 20, y: 175 },
    data: {
      title: "Nightly",
      subtitle: "02:00 UTC",
      status: "done",
      service: "schedule",
      serviceLabel: "Cron Trigger",
      fields: [
        { key: "cron", value: "0 2 * * *" },
        { key: "timezone", value: "UTC" },
      ],
    },
  },
  {
    id: "extract_stripe",
    type: "etlTask",
    position: { x: 185, y: 40 },
    data: {
      title: "extract_stripe",
      subtitle: "2m 10s",
      status: "done",
      service: "stripe",
      serviceLabel: "Stripe",
      hasAttachment: true,
      fields: [
        { key: "cursor", value: "updated_at" },
        { key: "rows_fetched", value: "1,204,882" },
      ],
    },
  },
  {
    id: "attach_stripe_prod",
    type: "attachmentNode",
    position: { x: 194, y: 186 },
    data: { title: "stripe_prod", kind: "Connection", parentTaskId: "extract_stripe" },
  },
  {
    id: "extract_paypal",
    type: "etlTask",
    position: { x: 185, y: 310 },
    data: {
      title: "extract_paypal",
      subtitle: "1m 48s",
      status: "done",
      service: "paypal",
      serviceLabel: "PayPal",
      hasAttachment: true,
      fields: [
        { key: "region", value: "eu-central" },
        { key: "rows_fetched", value: "384,120" },
      ],
    },
  },
  {
    id: "attach_paypal_eu",
    type: "attachmentNode",
    position: { x: 194, y: 452 },
    data: { title: "paypal_eu", kind: "Connection", parentTaskId: "extract_paypal" },
  },
  {
    id: "dedupe_payments",
    type: "etlTask",
    position: { x: 375, y: 175 },
    data: {
      title: "dedupe_payments",
      subtitle: "3m 12s",
      status: "done",
      service: "databricks",
      serviceLabel: "Databricks",
      hasAttachment: true,
      fields: [
        { key: "cluster", value: "etl-medium-4x" },
        { key: "dedupe_key", value: "charge_id" },
      ],
    },
  },
  {
    id: "attach_unique_charge",
    type: "attachmentNode",
    position: { x: 384, y: 322 },
    data: { title: "unique_charge", kind: "Test", parentTaskId: "dedupe_payments" },
  },
  {
    id: "reconcile_ledger",
    type: "etlTask",
    position: { x: 645, y: 40 },
    data: {
      title: "reconcile_ledger",
      subtitle: "Duplicate charge id",
      status: "failed",
      service: "ledger",
      serviceLabel: "Ledger Engine",
      hasAttachment: true,
      fields: [
        { key: "model", value: "ledger_v3" },
        { key: "error", value: "Duplicate charge id: ch_9184a" },
      ],
    },
  },
  {
    id: "attach_ledger_v3",
    type: "attachmentNode",
    position: { x: 654, y: 186 },
    data: { title: "ledger_v3", kind: "Model", parentTaskId: "reconcile_ledger" },
  },
  {
    id: "build_invoices",
    type: "etlTask",
    position: { x: 890, y: 40 },
    data: {
      title: "build_invoices",
      subtitle: "Blocked upstream",
      status: "blocked",
      service: "invoice",
      serviceLabel: "Billing Docs",
      fields: [
        { key: "format", value: "PDF + JSON" },
        { key: "depends_on", value: "reconcile_ledger" },
      ],
    },
  },
  {
    id: "publish_mrr",
    type: "etlTask",
    selected: true,
    position: { x: 585, y: 318 },
    data: {
      title: "publish_mrr",
      subtitle: "Awaiting Approval",
      status: "waiting",
      service: "gcp",
      serviceLabel: "Google Cloud",
      isApprovalCard: true,
      fields: [
        { key: "currency", value: "USD" },
        { key: "approver", value: "finance-lead" },
      ],
    },
  },
  {
    id: "notify_finance",
    type: "etlTask",
    position: { x: 890, y: 310 },
    data: {
      title: "notify_finance",
      subtitle: "Holds for Approval",
      status: "waiting",
      service: "slack",
      serviceLabel: "Slack",
      fields: [
        { key: "channel", value: "#finance-ledger" },
        { key: "mention", value: "@finance-lead" },
      ],
    },
  },
];

const INITIAL_EDGES: ThroughputEdge[] = [
  { id: "e-n-s", source: "nightly", sourceHandle: "out", target: "extract_stripe", targetHandle: "in", type: "throughputEdge" },
  { id: "e-n-p", source: "nightly", sourceHandle: "out", target: "extract_paypal", targetHandle: "in", type: "throughputEdge" },
  {
    id: "e-s-d",
    source: "extract_stripe",
    sourceHandle: "out",
    target: "dedupe_payments",
    targetHandle: "in",
    type: "throughputEdge",
    data: { label: "1.2M rows" },
  },
  {
    id: "e-p-d",
    source: "extract_paypal",
    sourceHandle: "out",
    target: "dedupe_payments",
    targetHandle: "in",
    type: "throughputEdge",
    data: { label: "384k rows" },
  },
  {
    id: "e-d-r",
    source: "dedupe_payments",
    sourceHandle: "out",
    target: "reconcile_ledger",
    targetHandle: "in",
    type: "throughputEdge",
    data: { label: "1.5M rows" },
  },
  { id: "e-r-b", source: "reconcile_ledger", sourceHandle: "out", target: "build_invoices", targetHandle: "in", type: "throughputEdge" },
  { id: "e-d-m", source: "dedupe_payments", sourceHandle: "out", target: "publish_mrr", targetHandle: "in", type: "throughputEdge" },
  { id: "e-m-f", source: "publish_mrr", sourceHandle: "out", target: "notify_finance", targetHandle: "in", type: "throughputEdge" },
  // Attachment dashed links
  {
    id: "e-att-1",
    source: "extract_stripe",
    sourceHandle: "attach",
    target: "attach_stripe_prod",
    targetHandle: "top",
    type: "throughputEdge",
    className: "reui-etl-edge-dashed",
  },
  {
    id: "e-att-2",
    source: "extract_paypal",
    sourceHandle: "attach",
    target: "attach_paypal_eu",
    targetHandle: "top",
    type: "throughputEdge",
    className: "reui-etl-edge-dashed",
  },
  {
    id: "e-att-3",
    source: "dedupe_payments",
    sourceHandle: "attach",
    target: "attach_unique_charge",
    targetHandle: "top",
    type: "throughputEdge",
    className: "reui-etl-edge-dashed",
  },
  {
    id: "e-att-4",
    source: "reconcile_ledger",
    sourceHandle: "attach",
    target: "attach_ledger_v3",
    targetHandle: "top",
    type: "throughputEdge",
    className: "reui-etl-edge-dashed",
  },
];

function DagBottomControls({
  toolMode,
  setToolMode,
  onFocusFailed,
}: {
  toolMode: "select" | "pan";
  setToolMode: (m: "select" | "pan") => void;
  onFocusFailed: () => void;
}) {
  const { zoomIn, zoomOut } = useReactFlow();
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
        title="Pan mode"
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
        onClick={onFocusFailed}
        title="Jump to failed task"
        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <AlertTriangle className="size-3.5" />
      </button>
    </div>
  );
}

function EtlDagWorkspace() {
  const [nodes, setNodes, onNodesChange] = useNodesState<DagNode>(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState<ThroughputEdge>(INITIAL_EDGES);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>("publish_mrr");
  const [inspectorTab, setInspectorTab] = React.useState<"settings" | "wiring">("settings");
  const [toolMode, setToolMode] = React.useState<"select" | "pan">("pan");
  const [isRunning, setIsRunning] = React.useState(false);
  const [activeEdgeIds, setActiveEdgeIds] = React.useState<Set<string>>(new Set());
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [runMenuOpen, setRunMenuOpen] = React.useState(false);

  // Draft editing state inside inspector
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftService, setDraftService] = React.useState<ServiceKind>("gcp");
  const [draftFields, setDraftFields] = React.useState<TaskField[]>([]);
  const [isDirty, setIsDirty] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);
  const { fitView } = useReactFlow();

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const selectedTask = React.useMemo(
    () =>
      nodes.find((n): n is EtlTaskNode => n.id === selectedTaskId && n.type === "etlTask") ?? null,
    [nodes, selectedTaskId]
  );

  React.useEffect(() => {
    if (!selectedTask) return;
    setDraftTitle(selectedTask.data.title);
    setDraftService(selectedTask.data.service);
    setDraftFields(selectedTask.data.fields.map((f) => ({ ...f })));
    setIsDirty(false);
  }, [selectedTask]);

  const taskNodes = React.useMemo(
    () => nodes.filter((n): n is EtlTaskNode => n.type === "etlTask"),
    [nodes]
  );

  const counts = React.useMemo(() => {
    return {
      failed: taskNodes.filter((n) => n.data.status === "failed").length,
      waiting: taskNodes.filter((n) => n.data.status === "waiting").length,
      blocked: taskNodes.filter((n) => n.data.status === "blocked").length,
      done: taskNodes.filter((n) => n.data.status === "done").length,
    };
  }, [taskNodes]);

  const selectAndFocusTask = React.useCallback(
    (id: string, shouldFocus = false) => {
      setSelectedTaskId(id);
      setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === id })));
      if (shouldFocus) {
        fitView({ nodes: [{ id }], padding: 0.9, duration: 280 });
      }
    },
    [fitView, setNodes]
  );

  const focusByStatus = (status: TaskStatus) => {
    const match = taskNodes.find((n) => n.data.status === status);
    if (match) {
      selectAndFocusTask(match.id, true);
    }
  };

  const handleApprovePublish = React.useCallback(() => {
    setActiveEdgeIds(new Set(["e-m-f"]));
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === "publish_mrr" && n.type === "etlTask") {
          return { ...n, data: { ...n.data, status: "done", subtitle: "Approved · 1.4s" } };
        }
        if (n.id === "notify_finance" && n.type === "etlTask") {
          return { ...n, data: { ...n.data, status: "running", subtitle: "Sending..." } };
        }
        return n;
      })
    );
    const t = window.setTimeout(() => {
      setActiveEdgeIds(new Set());
      setNodes((nds) =>
        nds.map((n) =>
          n.id === "notify_finance" && n.type === "etlTask"
            ? { ...n, data: { ...n.data, status: "done", subtitle: "Notified · 0.6s" } }
            : n
        )
      );
    }, 620);
    timersRef.current.push(t);
  }, [setNodes]);

  const handleRetryFailed = () => {
    setActiveEdgeIds(new Set(["e-r-b"]));
    setNodes((nds) =>
      nds.map((n) =>
        n.id === "reconcile_ledger" && n.type === "etlTask"
          ? { ...n, data: { ...n.data, status: "running", subtitle: "Retrying..." } }
          : n
      )
    );
    const t1 = window.setTimeout(() => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id === "reconcile_ledger" && n.type === "etlTask") {
            return { ...n, data: { ...n.data, status: "done", subtitle: "Resolved · 1m 04s" } };
          }
          if (n.id === "build_invoices" && n.type === "etlTask") {
            return { ...n, data: { ...n.data, status: "running", subtitle: "Generating..." } };
          }
          return n;
        })
      );
    }, 620);

    const t2 = window.setTimeout(() => {
      setActiveEdgeIds(new Set());
      setNodes((nds) =>
        nds.map((n) =>
          n.id === "build_invoices" && n.type === "etlTask"
            ? { ...n, data: { ...n.data, status: "done", subtitle: "428 PDFs · 34s" } }
            : n
        )
      );
    }, 1250);
    timersRef.current.push(t1, t2);
  };

  const handleRunPipeline = () => {
    clearTimers();
    setIsRunning(true);
    setRunMenuOpen(false);

    const stages: { ids: string[]; edges: string[]; delay: number }[] = [
      { ids: ["nightly"], edges: [], delay: 0 },
      { ids: ["extract_stripe", "extract_paypal"], edges: ["e-n-s", "e-n-p"], delay: 420 },
      { ids: ["dedupe_payments"], edges: ["e-s-d", "e-p-d"], delay: 900 },
      { ids: ["reconcile_ledger", "publish_mrr"], edges: ["e-d-r", "e-d-m"], delay: 1400 },
    ];

    setNodes((nds) =>
      nds.map((n) =>
        n.type === "etlTask"
          ? { ...n, data: { ...n.data, status: "blocked", subtitle: "Pending..." } }
          : n
      )
    );

    stages.forEach((stage, idx) => {
      const tStart = window.setTimeout(() => {
        setActiveEdgeIds(new Set(stage.edges));
        setNodes((nds) =>
          nds.map((n) =>
            stage.ids.includes(n.id) && n.type === "etlTask"
              ? { ...n, data: { ...n.data, status: "running", subtitle: "Running..." } }
              : n
          )
        );
      }, stage.delay);

      const tDone = window.setTimeout(() => {
        setNodes((nds) =>
          nds.map((n) => {
            if (n.type !== "etlTask") return n;
            if (idx === 0 && n.id === "nightly") return { ...n, data: { ...n.data, status: "done", subtitle: "02:00 UTC" } };
            if (idx === 1 && n.id === "extract_stripe") return { ...n, data: { ...n.data, status: "done", subtitle: "2m 10s" } };
            if (idx === 1 && n.id === "extract_paypal") return { ...n, data: { ...n.data, status: "done", subtitle: "1m 48s" } };
            if (idx === 2 && n.id === "dedupe_payments") return { ...n, data: { ...n.data, status: "done", subtitle: "3m 12s" } };
            if (idx === 3 && n.id === "reconcile_ledger") return { ...n, data: { ...n.data, status: "done", subtitle: "1m 08s" } };
            if (idx === 3 && n.id === "build_invoices") return { ...n, data: { ...n.data, status: "done", subtitle: "428 PDFs · 34s" } };
            if (idx === 3 && n.id === "publish_mrr") return { ...n, data: { ...n.data, status: "waiting", subtitle: "Awaiting Approval" } };
            if (idx === 3 && n.id === "notify_finance") return { ...n, data: { ...n.data, status: "waiting", subtitle: "Holds for Approval" } };
            return n;
          })
        );
        if (idx === stages.length - 1) {
          setActiveEdgeIds(new Set());
          setIsRunning(false);
        }
      }, stage.delay + 360);

      timersRef.current.push(tStart, tDone);
    });
  };

  const handleAddTask = () => {
    const idx = taskNodes.length + 1;
    const newId = `export_warehouse_${idx}`;
    const newTask: EtlTaskNode = {
      id: newId,
      type: "etlTask",
      position: { x: 1055, y: 175 + ((idx % 3) - 1) * 90 },
      data: {
        title: `export_bi_${idx}`,
        subtitle: "Ready",
        status: "blocked",
        service: "gcp",
        serviceLabel: "Google Cloud",
        fields: [
          { key: "dataset", value: "finance_mrr" },
          { key: "mode", value: "append" },
        ],
      },
    };
    setNodes((nds) => [...nds, newTask]);
    setEdges((eds) => [
      ...eds,
      {
        id: `e-nf-${newId}`,
        source: "notify_finance",
        sourceHandle: "out",
        target: newId,
        targetHandle: "in",
        type: "throughputEdge",
      },
    ]);
    selectAndFocusTask(newId, false);
  };

  const handleReset = () => {
    clearTimers();
    setIsRunning(false);
    setRunMenuOpen(false);
    setActiveEdgeIds(new Set());
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setSelectedTaskId("publish_mrr");
    window.setTimeout(() => fitView({ padding: 0.14, duration: 200 }), 40);
  };

  const handleSaveInspector = () => {
    if (!selectedTask) return;
    const serviceOpt = SERVICE_OPTIONS.find((s) => s.value === draftService);
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedTask.id && n.type === "etlTask"
          ? {
              ...n,
              data: {
                ...n.data,
                title: draftTitle.trim() || n.data.title,
                service: draftService,
                serviceLabel: serviceOpt?.label ?? n.data.serviceLabel,
                fields: draftFields.map((f) => ({ ...f })),
              },
            }
          : n
      )
    );
    setIsDirty(false);
  };

  const wiringInfo = React.useMemo(() => {
    if (!selectedTask) return { upstream: [], downstream: [], attachments: [] };
    const upstreamIds = edges.filter((e) => e.target === selectedTask.id).map((e) => e.source);
    const downstreamIds = edges
      .filter((e) => e.source === selectedTask.id && e.sourceHandle !== "attach")
      .map((e) => e.target);
    const attachIds = edges
      .filter((e) => e.source === selectedTask.id && e.sourceHandle === "attach")
      .map((e) => e.target);
    return {
      upstream: taskNodes.filter((n) => upstreamIds.includes(n.id)),
      downstream: taskNodes.filter((n) => downstreamIds.includes(n.id)),
      attachments: nodes.filter(
        (n): n is AttachmentNode => n.type === "attachmentNode" && attachIds.includes(n.id)
      ),
    };
  }, [edges, nodes, selectedTask, taskNodes]);

  const styledEdges = React.useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        className: cn(
          e.className,
          activeEdgeIds.has(e.id) && "reui-etl-edge-running"
        ),
      })),
    [edges, activeEdgeIds]
  );

  const actionsValue = React.useMemo(
    () => ({ onSelectTask: (id: string) => selectAndFocusTask(id, false), onApprovePublish: handleApprovePublish }),
    [selectAndFocusTask, handleApprovePublish]
  );

  const statusPillMeta: Record<TaskStatus, { label: string; cls: string }> = {
    waiting: {
      label: "Waiting",
      cls: "border-amber-300/80 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-300",
    },
    failed: {
      label: "Failed",
      cls: "border-red-300/80 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-300",
    },
    done: {
      label: "Done",
      cls: "border-emerald-300/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300",
    },
    blocked: {
      label: "Blocked",
      cls: "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
    },
    running: {
      label: "Running",
      cls: "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-950/60 dark:text-blue-300",
    },
  };

  return (
    <DagActionsContext.Provider value={actionsValue}>
      <div className="reui-etl-dag-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
        {/* Top bar */}
        <header className="relative z-20 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-4">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="text-muted-foreground">Pipelines</span>
            <ChevronRight className="size-3.5 text-muted-foreground/70" />
            <span className="truncate font-semibold text-foreground">Nightly Ledger Sync</span>
            <span className="hidden font-mono text-xs text-muted-foreground md:inline">run_3f9a1c</span>
            <span className="hidden text-muted-foreground/50 md:inline">•</span>
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground lg:inline-flex">
              <span className="flex size-4 items-center justify-center rounded-full bg-zinc-800 text-[9px] font-semibold text-white dark:bg-zinc-200 dark:text-zinc-900">
                A
              </span>
              02:00 UTC
            </span>
          </div>

          {/* Center status summary capsules */}
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => focusByStatus("failed")}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-md border px-2 font-medium transition-colors",
                counts.failed > 0
                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-400"
                  : "border-border bg-muted/40 text-muted-foreground"
              )}
            >
              <X className="size-3" />
              <span>Failed {counts.failed}</span>
            </button>
            <button
              type="button"
              onClick={() => focusByStatus("waiting")}
              className="inline-flex h-6 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 font-medium text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300 transition-colors"
            >
              <Pause className="size-3" />
              <span>{counts.waiting}</span>
            </button>
            <button
              type="button"
              onClick={() => focusByStatus("blocked")}
              className="inline-flex h-6 items-center gap-1 rounded-md border border-border bg-muted/60 px-2 font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              <Clock className="size-3" />
              <span>{counts.blocked}</span>
            </button>
            <button
              type="button"
              onClick={() => focusByStatus("done")}
              className="inline-flex h-6 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-400 transition-colors"
            >
              <Check className="size-3" />
              <span>{counts.done}</span>
            </button>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Monitor tips"
            >
              <HelpCircle className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-accent transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Add task</span>
            </button>

            <div className="relative flex items-center">
              <button
                type="button"
                disabled={isRunning}
                onClick={handleRunPipeline}
                className="inline-flex h-8 items-center gap-1.5 rounded-l-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-accent disabled:opacity-60 transition-colors"
              >
                {isRunning ? (
                  <Loader2 className="size-3 animate-spin text-emerald-600" />
                ) : (
                  <Play className="size-3 fill-foreground text-foreground" />
                )}
                <span>Run</span>
              </button>
              <button
                type="button"
                onClick={() => setRunMenuOpen((v) => !v)}
                className="flex h-8 w-7 items-center justify-center rounded-r-lg border border-l-0 border-border bg-background text-muted-foreground shadow-2xs hover:bg-accent hover:text-foreground"
                aria-label="Run options"
              >
                <ChevronDown className="size-3.5" />
              </button>
              {runMenuOpen && (
                <div className="absolute top-9 right-0 w-44 rounded-lg border border-border bg-popover p-1 shadow-md">
                  <button
                    type="button"
                    onClick={handleRunPipeline}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                  >
                    <Play className="size-3" />
                    Re-run full DAG
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                  >
                    <RotateCcw className="size-3" />
                    Reset snapshot
                  </button>
                </div>
              )}
            </div>
          </div>

          {helpOpen && (
            <div className="absolute top-12 right-4 z-30 w-64 rounded-xl border border-border bg-popover p-3 text-xs shadow-lg">
              <div className="mb-1 flex items-center justify-between font-semibold">
                <span>ETL DAG Monitor</span>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                Click status pills in the header to jump to failed/waiting nodes. Click{" "}
                <strong>Approve</strong> on <code>publish_mrr</code> to unblock finance alerts.
              </p>
            </div>
          )}
        </header>

        {/* Body: DAG canvas + Right inspector */}
        <div className="relative flex min-h-0 flex-1">
          <div className="relative h-full min-w-0 flex-1 bg-[#fbfbfc] dark:bg-zinc-950">
            <ReactFlow
              nodes={nodes}
              edges={styledEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={NODE_TYPES}
              edgeTypes={EDGE_TYPES}
              panOnDrag={toolMode === "pan"}
              selectionOnDrag={toolMode === "select"}
              fitView
              fitViewOptions={{ padding: 0.18, maxZoom: 0.94 }}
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
                <DagBottomControls
                  toolMode={toolMode}
                  setToolMode={setToolMode}
                  onFocusFailed={() => focusByStatus("failed")}
                />
              </Panel>

              <Panel position="bottom-center" className="mb-2! pointer-events-none select-none">
                <span className="text-[10.5px] text-muted-foreground/60">React Flow</span>
              </Panel>
            </ReactFlow>
          </div>

          {selectedTask && (
            <aside className="flex w-[292px] shrink-0 flex-col border-l border-border bg-card">
              {/* Inspector header */}
              <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ServiceIcon service={selectedTask.data.service} className="size-4 shrink-0" />
                  <span className="truncate text-[13.5px] font-semibold text-foreground">
                    {selectedTask.data.title}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                      statusPillMeta[selectedTask.data.status].cls
                    )}
                  >
                    {statusPillMeta[selectedTask.data.status].label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTaskId(null)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Close inspector"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Inspector tabs */}
              <div className="flex items-center gap-5 border-b border-border px-4 text-xs">
                <button
                  type="button"
                  onClick={() => setInspectorTab("settings")}
                  className={cn(
                    "relative py-2 font-medium transition-colors",
                    inspectorTab === "settings"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Settings
                  {inspectorTab === "settings" && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("wiring")}
                  className={cn(
                    "relative py-2 font-medium transition-colors",
                    inspectorTab === "wiring"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Wiring
                  {inspectorTab === "wiring" && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-foreground" />
                  )}
                </button>
              </div>

              {/* Tab body */}
              {inspectorTab === "settings" ? (
                <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 text-xs">
                  <div>
                    <label className="mb-1.5 block font-medium text-foreground/85">Title</label>
                    <input
                      value={draftTitle}
                      onChange={(e) => {
                        setDraftTitle(e.target.value);
                        setIsDirty(true);
                      }}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs outline-none focus:border-zinc-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-medium text-foreground/85">Service</label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-2.5">
                        <ServiceIcon service={draftService} className="size-4" />
                      </span>
                      <select
                        value={draftService}
                        onChange={(e) => {
                          setDraftService(e.target.value as ServiceKind);
                          setIsDirty(true);
                        }}
                        className="h-9 w-full appearance-none rounded-lg border border-border bg-background pr-7 pl-8 text-xs font-medium outline-none focus:border-zinc-400"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground" />
                    </div>
                  </div>

                  {draftFields.map((field, idx) => (
                    <div key={field.key}>
                      <label className="mb-1.5 block font-medium text-foreground/85">{field.key}</label>
                      <input
                        value={field.value}
                        onChange={(e) => {
                          const next = draftFields.map((item, i) =>
                            i === idx ? { ...item, value: e.target.value } : item
                          );
                          setDraftFields(next);
                          setIsDirty(true);
                        }}
                        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs outline-none focus:border-zinc-400"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5 text-xs">
                  <div>
                    <div className="mb-1.5 font-medium text-muted-foreground">Upstream inputs</div>
                    {wiringInfo.upstream.length === 0 ? (
                      <div className="text-muted-foreground/70">Entry point (no upstream)</div>
                    ) : (
                      <div className="space-y-1.5">
                        {wiringInfo.upstream.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => selectAndFocusTask(u.id, true)}
                            className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 py-2 hover:bg-accent"
                          >
                            <span className="flex items-center gap-2 font-medium">
                              <ServiceIcon service={u.data.service} className="size-3.5" />
                              {u.data.title}
                            </span>
                            <StatusTinyBadge status={u.data.status} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 font-medium text-muted-foreground">Downstream tasks</div>
                    {wiringInfo.downstream.length === 0 ? (
                      <div className="text-muted-foreground/70">Terminal node</div>
                    ) : (
                      <div className="space-y-1.5">
                        {wiringInfo.downstream.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => selectAndFocusTask(d.id, true)}
                            className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 py-2 hover:bg-accent"
                          >
                            <span className="flex items-center gap-2 font-medium">
                              <ServiceIcon service={d.data.service} className="size-3.5" />
                              {d.data.title}
                            </span>
                            <StatusTinyBadge status={d.data.status} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 font-medium text-muted-foreground">Attached resources</div>
                    {wiringInfo.attachments.length === 0 ? (
                      <div className="text-muted-foreground/70">No attached connection/test/model</div>
                    ) : (
                      <div className="space-y-1.5">
                        {wiringInfo.attachments.map((att) => (
                          <div
                            key={att.id}
                            className="flex items-center justify-between rounded-lg border border-dashed border-border bg-muted/30 px-2.5 py-2"
                          >
                            <span className="font-medium">{att.data.title}</span>
                            <span className="text-[11px] text-muted-foreground">{att.data.kind}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom status strip + footer actions */}
              <div className="space-y-3 border-t border-border p-4">
                <div
                  className={cn(
                    "flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium",
                    selectedTask.data.status === "waiting"
                      ? "border-amber-300/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300"
                      : selectedTask.data.status === "failed"
                        ? "border-red-300/80 bg-red-50/70 text-red-700 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
                        : selectedTask.data.status === "done"
                          ? "border-emerald-300/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "border-border bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <StatusTinyBadge status={selectedTask.data.status} />
                    <span className="truncate">{selectedTask.data.subtitle}</span>
                  </span>
                  {selectedTask.id === "reconcile_ledger" && selectedTask.data.status === "failed" && (
                    <button
                      type="button"
                      onClick={handleRetryFailed}
                      className="shrink-0 rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                    >
                      Retry
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftTitle(selectedTask.data.title);
                      setDraftService(selectedTask.data.service);
                      setDraftFields(selectedTask.data.fields.map((f) => ({ ...f })));
                      setIsDirty(false);
                    }}
                    className="h-9 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!isDirty}
                    onClick={handleSaveInspector}
                    className={cn(
                      "h-9 rounded-lg text-xs font-semibold transition-colors",
                      isDirty
                        ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                        : "cursor-not-allowed bg-zinc-400/75 text-white dark:bg-zinc-700 dark:text-zinc-400"
                    )}
                  >
                    Save task
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </DagActionsContext.Provider>
  );
}

export default function ReuiEtlDagMonitorDemo() {
  return (
    <ReactFlowProvider>
      <EtlDagWorkspace />
    </ReactFlowProvider>
  );
}
