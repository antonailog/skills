// 自建仿制：参考 https://reactflow.dev/ui/templates/ai-workflow-editor，不是原作代码
// 实现：基于 @xyflow/react 的三区 AI 工作流编辑器（可折叠左侧物料栏、拖拽/点击添加节点、内联表单/模型/Temperature 滑块、命名端口连线、单节点/级联模拟运行、底部缩放条与框内 Settings 面板）
import * as React from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useViewport,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Bot,
  Check,
  ChevronDown,
  Command,
  GripVertical,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  Maximize,
  Minus,
  PanelLeft,
  Play,
  Plus,
  Rocket,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./xyflow-ai-workflow-template.css";

type NodeRunState = "idle" | "running" | "done";

interface TextInputData extends Record<string, unknown> {
  text: string;
  locked: boolean;
  runState: NodeRunState;
}

interface GenerateTextData extends Record<string, unknown> {
  model: string;
  temperature: number;
  output: string;
  runState: NodeRunState;
}

interface GenerateImageData extends Record<string, unknown> {
  model: string;
  size: string;
  previewPrompt: string;
  previewSeed: number;
  runState: NodeRunState;
}

interface TriggerNodeData extends Record<string, unknown> {
  triggerType: string;
  runState: NodeRunState;
}

type TextInputNode = Node<TextInputData, "textInput">;
type GenerateTextNode = Node<GenerateTextData, "generateText">;
type GenerateImageNode = Node<GenerateImageData, "generateImage">;
type TriggerNode = Node<TriggerNodeData, "workflowTrigger">;
type EditorNode = TextInputNode | GenerateTextNode | GenerateImageNode | TriggerNode;

interface EditorActionsContextValue {
  updateNodeData: (id: string, patch: Record<string, unknown>) => void;
  deleteNode: (id: string) => void;
  runFromNode: (id: string) => void;
}

const EditorActionsContext = React.createContext<EditorActionsContextValue>({
  updateNodeData: () => {},
  deleteNode: () => {},
  runFromNode: () => {},
});

function OpenAIIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.2c2.2 0 4.1 1.3 4.9 3.2a4.9 4.9 0 0 1 2.9 6.6 4.9 4.9 0 0 1-4.1 7.2 4.9 4.9 0 0 1-7.4 0 4.9 4.9 0 0 1-4.1-7.2 4.9 4.9 0 0 1 2.9-6.6A5.2 5.2 0 0 1 12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M12 5.5v3.9M17.4 9.1l-3.2 1.8M17.4 14.9l-3.2-1.8M12 18.5v-3.9M6.6 14.9l3.2-1.8M6.6 9.1l3.2 1.8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GeneratedArtPreview({ prompt, seed }: { prompt: string; seed: number }) {
  const hue1 = (seed * 47 + 280) % 360;
  const hue2 = (hue1 + 75) % 360;
  const hue3 = (hue1 + 165) % 360;

  return (
    <div className="relative overflow-hidden rounded-md border border-border/80 bg-zinc-950">
      <svg viewBox="0 0 240 112" className="block h-[96px] w-full">
        <defs>
          <linearGradient id={`xyflow-ai-bg-${seed}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={`hsl(${hue1} 82% 52%)`} />
            <stop offset="50%" stopColor={`hsl(${hue2} 88% 58%)`} />
            <stop offset="100%" stopColor={`hsl(${hue3} 80% 48%)`} />
          </linearGradient>
          <radialGradient id={`xyflow-ai-orb-${seed}`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
            <stop offset="55%" stopColor={`hsla(${hue2} 95% 65% / 0.45)`} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="240" height="112" fill={`url(#xyflow-ai-bg-${seed})`} />
        <path
          d="M0 78 C45 30, 88 106, 136 52 C174 10, 208 82, 240 40 L240 112 L0 112 Z"
          fill="rgba(255,255,255,0.22)"
        />
        <path
          d="M0 44 C52 92, 108 8, 162 66 C194 98, 218 46, 240 62"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="3.5"
        />
        <circle cx="72" cy="42" r="32" fill={`url(#xyflow-ai-orb-${seed})`} />
        <circle cx="182" cy="70" r="24" fill="rgba(15,23,42,0.26)" />
      </svg>
      <div className="truncate bg-black/55 px-2 py-1 text-[10px] text-white/90">
        {prompt}
      </div>
    </div>
  );
}

const handleCircleClass =
  "!h-2.5 !w-2.5 !rounded-full !border !border-zinc-300 dark:!border-zinc-600 !bg-white dark:!bg-zinc-900 hover:!border-blue-500 transition-colors";

function TextInputNodeView({ id, data, selected }: NodeProps<TextInputNode>) {
  const { updateNodeData, deleteNode, runFromNode } = React.useContext(EditorActionsContext);
  const running = data.runState === "running";

  return (
    <div
      className={cn(
        "w-[258px] rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow",
        selected ? "border-zinc-400 ring-1 ring-zinc-300 dark:border-zinc-500 dark:ring-zinc-700" : "border-border",
        running && "border-blue-500 ring-2 ring-blue-500/20"
      )}
    >
      <Handle
        type="target"
        id="trigger"
        position={Position.Top}
        style={{ left: "82%" }}
        className={handleCircleClass}
      />

      <div className="flex items-center justify-between border-b border-border/80 px-3 py-2.5">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <Rocket className="size-3.5 text-foreground/85" />
          <span>Text Input</span>
        </div>
        <div className="nodrag flex items-center gap-1.5">
          <button
            type="button"
            title={data.locked ? "Unlock text" : "Lock text"}
            onClick={() => updateNodeData(id, { locked: !data.locked })}
            className="rounded p-1 text-zinc-500 hover:bg-muted hover:text-foreground transition-colors"
          >
            {data.locked ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </button>
          <button
            type="button"
            title="Run from this node"
            onClick={() => runFromNode(id)}
            className="rounded p-1 text-blue-500 hover:bg-blue-500/10 transition-colors"
          >
            {running ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 fill-blue-500 text-blue-500" />
            )}
          </button>
          <button
            type="button"
            title="Delete node"
            onClick={() => deleteNode(id)}
            className="rounded p-1 text-zinc-500 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="relative px-3 pt-2 pb-2.5">
        <div className="relative mb-1.5 flex items-center">
          <Handle
            type="target"
            id="text-in"
            position={Position.Left}
            style={{ left: -12 }}
            className={handleCircleClass}
          />
          <span className="text-[11px] font-medium text-foreground/80">Text</span>
        </div>
        <textarea
          value={data.text}
          readOnly={data.locked}
          onChange={(e) => updateNodeData(id, { text: e.target.value })}
          rows={3}
          className={cn(
            "nodrag nopan w-full resize-none rounded-lg border border-border bg-background px-2.5 py-2 text-[11.5px] leading-relaxed text-foreground outline-none focus:border-zinc-400",
            data.locked && "cursor-not-allowed bg-muted/40 text-muted-foreground"
          )}
        />
        <div className="relative mt-2 flex items-center justify-end">
          <span className="text-[11px] font-medium text-foreground/80">Text</span>
          <Handle
            type="source"
            id="text-out"
            position={Position.Right}
            style={{ right: -12 }}
            className={handleCircleClass}
          />
        </div>
      </div>
    </div>
  );
}

const TEXT_MODELS = ["gpt-4o-mini", "gpt-4o", "claude-3.5-sonnet", "gemini-2.5-flash"];

function GenerateTextNodeView({ id, data, selected }: NodeProps<GenerateTextNode>) {
  const { updateNodeData, deleteNode, runFromNode } = React.useContext(EditorActionsContext);
  const running = data.runState === "running";
  const pct = Math.min(100, Math.max(0, (data.temperature / 2) * 100));

  return (
    <div
      className={cn(
        "w-[258px] rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow",
        selected ? "border-zinc-400 ring-1 ring-zinc-300 dark:border-zinc-500 dark:ring-zinc-700" : "border-border",
        running && "border-blue-500 ring-2 ring-blue-500/20"
      )}
    >
      <Handle
        type="target"
        id="trigger"
        position={Position.Top}
        style={{ left: "82%" }}
        className={handleCircleClass}
      />

      <div className="flex items-center justify-between border-b border-border/80 px-3 py-2.5">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <Bot className="size-3.5 text-foreground/85" />
          <span>Generate Text</span>
        </div>
        <div className="nodrag flex items-center gap-1.5">
          <button
            type="button"
            title="Run Generate Text"
            onClick={() => runFromNode(id)}
            className="rounded p-1 text-blue-500 hover:bg-blue-500/10 transition-colors"
          >
            {running ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 fill-blue-500 text-blue-500" />
            )}
          </button>
          <button
            type="button"
            title="Delete node"
            onClick={() => deleteNode(id)}
            className="rounded p-1 text-zinc-500 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-3 px-3 py-2.5">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-foreground/85">Text Model:</label>
          <div className="nodrag nopan relative flex items-center">
            <OpenAIIcon className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
            <select
              value={data.model}
              onChange={(e) => updateNodeData(id, { model: e.target.value })}
              className="h-8 w-full appearance-none rounded-md border border-border bg-background pr-7 pl-8 text-[11.5px] font-medium text-foreground outline-none focus:border-zinc-400"
            >
              {TEXT_MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-foreground/85">Temperature:</label>
          <div className="nodrag nopan">
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={data.temperature}
              onChange={(e) => updateNodeData(id, { temperature: parseFloat(e.target.value) })}
              style={{
                background: `linear-gradient(to right, currentColor ${pct}%, rgba(161,161,170,0.28) ${pct}%)`,
              }}
              className="xyflow-ai-wf-slider h-[5px] w-full rounded-full text-zinc-900 dark:text-zinc-100"
            />
            <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>0</span>
              <span className="font-medium text-foreground/80">{data.temperature.toFixed(1)}</span>
              <span>2</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 pt-0.5">
          <div className="relative flex items-center justify-between">
            <Handle
              type="target"
              id="system"
              position={Position.Left}
              style={{ left: -12 }}
              className={handleCircleClass}
            />
            <span className="text-[11px] font-medium text-foreground/85">System</span>
          </div>
          <div className="relative flex items-center justify-between">
            <Handle
              type="target"
              id="prompt"
              position={Position.Left}
              style={{ left: -12 }}
              className={handleCircleClass}
            />
            <span className="text-[11px] font-medium text-foreground/85">Prompt</span>
            <span className="text-[11px] font-medium text-foreground/85">Result</span>
            <Handle
              type="source"
              id="result"
              position={Position.Right}
              style={{ right: -12 }}
              className={handleCircleClass}
            />
          </div>
        </div>

        <div className="border-t border-border/70 pt-2">
          <div className="mb-1 text-[11px] font-medium text-foreground/85">Generated Text:</div>
          <div className="min-h-[30px] text-[11.5px] leading-relaxed text-muted-foreground">
            {running ? (
              <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <Loader2 className="size-3 animate-spin" />
                Generating with {data.model}...
              </span>
            ) : data.output ? (
              <span className="text-foreground">{data.output}</span>
            ) : (
              "No text to display."
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const IMAGE_MODELS = ["dall-e-2", "dall-e-3", "gpt-image-1"];
const IMAGE_SIZES = ["256x256", "512x512", "1024x1024"];

function GenerateImageNodeView({ id, data, selected }: NodeProps<GenerateImageNode>) {
  const { updateNodeData, deleteNode, runFromNode } = React.useContext(EditorActionsContext);
  const running = data.runState === "running";

  return (
    <div
      className={cn(
        "w-[258px] rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow",
        selected ? "border-zinc-400 ring-1 ring-zinc-300 dark:border-zinc-500 dark:ring-zinc-700" : "border-border",
        running && "border-blue-500 ring-2 ring-blue-500/20"
      )}
    >
      <Handle
        type="target"
        id="trigger"
        position={Position.Top}
        style={{ left: "82%" }}
        className={handleCircleClass}
      />

      <div className="flex items-center justify-between border-b border-border/80 px-3 py-2.5">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <ImageIcon className="size-3.5 text-foreground/85" />
          <span>Generate Image</span>
        </div>
        <div className="nodrag flex items-center gap-1.5">
          <button
            type="button"
            title="Run Generate Image"
            onClick={() => runFromNode(id)}
            className="rounded p-1 text-blue-500 hover:bg-blue-500/10 transition-colors"
          >
            {running ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 fill-blue-500 text-blue-500" />
            )}
          </button>
          <button
            type="button"
            title="Delete node"
            onClick={() => deleteNode(id)}
            className="rounded p-1 text-zinc-500 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-3 px-3 py-2.5">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-foreground/85">Image Model:</label>
          <div className="nodrag nopan relative flex items-center">
            <OpenAIIcon className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
            <select
              value={data.model}
              onChange={(e) => updateNodeData(id, { model: e.target.value })}
              className="h-8 w-full appearance-none rounded-md border border-border bg-background pr-7 pl-8 text-[11.5px] font-medium text-foreground outline-none focus:border-zinc-400"
            >
              {IMAGE_MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-foreground/85">Image Size:</label>
          <div className="nodrag nopan relative flex items-center">
            <select
              value={data.size}
              onChange={(e) => updateNodeData(id, { size: e.target.value })}
              className="h-8 w-full appearance-none rounded-md border border-border bg-background pr-7 pl-2.5 text-[11.5px] font-medium text-foreground outline-none focus:border-zinc-400"
            >
              {IMAGE_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
          </div>
        </div>

        <div className="relative flex items-center justify-between pt-0.5">
          <Handle
            type="target"
            id="prompt"
            position={Position.Left}
            style={{ left: -12 }}
            className={handleCircleClass}
          />
          <span className="text-[11px] font-medium text-foreground/85">Prompt</span>
          <span className="text-[11px] font-medium text-foreground/85">Image</span>
          <Handle
            type="source"
            id="image"
            position={Position.Right}
            style={{ right: -12 }}
            className={handleCircleClass}
          />
        </div>

        <div className="border-t border-border/70 pt-2">
          <div className="mb-1.5 text-[11px] font-medium text-foreground/85">Image Preview:</div>
          {running ? (
            <div className="flex h-[84px] items-center justify-center gap-1.5 rounded-md border border-dashed border-blue-400/60 bg-blue-500/5 text-[11.5px] text-blue-600 dark:text-blue-400">
              <Loader2 className="size-3.5 animate-spin" />
              Rendering {data.size}...
            </div>
          ) : data.previewPrompt ? (
            <GeneratedArtPreview prompt={data.previewPrompt} seed={data.previewSeed} />
          ) : (
            <div className="min-h-[30px] text-[11.5px] text-muted-foreground">No image to display.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function WorkflowTriggerNodeView({ id, data, selected }: NodeProps<TriggerNode>) {
  const { deleteNode, runFromNode } = React.useContext(EditorActionsContext);
  const running = data.runState === "running";

  return (
    <div
      className={cn(
        "w-[224px] rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow",
        selected ? "border-zinc-400 ring-1 ring-zinc-300 dark:border-zinc-500 dark:ring-zinc-700" : "border-border",
        running && "border-blue-500 ring-2 ring-blue-500/20"
      )}
    >
      <div className="flex items-center justify-between border-b border-border/80 px-3 py-2.5">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <Play className="size-3.5 text-foreground/85" />
          <span>Workflow Trigger</span>
        </div>
        <div className="nodrag flex items-center gap-1.5">
          <button
            type="button"
            title="Trigger workflow"
            onClick={() => runFromNode(id)}
            className="rounded p-1 text-blue-500 hover:bg-blue-500/10 transition-colors"
          >
            {running ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 fill-blue-500 text-blue-500" />
            )}
          </button>
          <button
            type="button"
            title="Delete node"
            onClick={() => deleteNode(id)}
            className="rounded p-1 text-zinc-500 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>
      <div className="relative flex items-center justify-between px-3 py-2.5">
        <span className="text-[11.5px] text-muted-foreground">{data.triggerType}</span>
        <span className="text-[11px] font-medium text-foreground/85">Start</span>
        <Handle
          type="source"
          id="trigger-out"
          position={Position.Right}
          style={{ right: -6 }}
          className={handleCircleClass}
        />
      </div>
    </div>
  );
}

const NODE_TYPES = {
  textInput: TextInputNodeView,
  generateText: GenerateTextNodeView,
  generateImage: GenerateImageNodeView,
  workflowTrigger: WorkflowTriggerNodeView,
};

const INITIAL_NODES: EditorNode[] = [
  {
    id: "text-system",
    type: "textInput",
    position: { x: 40, y: 55 },
    data: {
      text: "You are an AI assistant that generates images and text for high quality design projects",
      locked: true,
      runState: "idle",
    },
  },
  {
    id: "text-prompt",
    type: "textInput",
    position: { x: 40, y: 310 },
    data: {
      text: "Colorful psychedelic modern pattern in 5 words.",
      locked: true,
      runState: "idle",
    },
  },
  {
    id: "gen-text",
    type: "generateText",
    position: { x: 410, y: 145 },
    data: {
      model: "gpt-4o-mini",
      temperature: 1.0,
      output: "",
      runState: "idle",
    },
  },
  {
    id: "gen-image",
    type: "generateImage",
    position: { x: 785, y: 145 },
    data: {
      model: "dall-e-2",
      size: "256x256",
      previewPrompt: "",
      previewSeed: 1,
      runState: "idle",
    },
  },
];

const INITIAL_EDGES: Edge[] = [
  {
    id: "e-sys-gen",
    source: "text-system",
    sourceHandle: "text-out",
    target: "gen-text",
    targetHandle: "system",
    type: "default",
  },
  {
    id: "e-prompt-gen",
    source: "text-prompt",
    sourceHandle: "text-out",
    target: "gen-text",
    targetHandle: "prompt",
    type: "default",
  },
  {
    id: "e-text-img",
    source: "gen-text",
    sourceHandle: "result",
    target: "gen-image",
    targetHandle: "prompt",
    type: "default",
  },
];

const PALETTE_ITEMS: {
  type: EditorNode["type"];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: "textInput", label: "Text Input", icon: Rocket },
  { type: "generateText", label: "Generate Text", icon: Bot },
  { type: "generateImage", label: "Generate Image", icon: ImageIcon },
  { type: "workflowTrigger", label: "Workflow Trigger", icon: Play },
];

function ZoomControlsBar() {
  const { zoomIn, zoomOut, zoomTo, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const pct = Math.round(zoom * 100);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card/95 px-3.5 py-2 shadow-sm backdrop-blur-xs">
      <button
        type="button"
        onClick={() => zoomOut({ duration: 150 })}
        className="rounded p-1 text-foreground/80 hover:bg-muted transition-colors"
        aria-label="Zoom out"
      >
        <Minus className="size-4" />
      </button>
      <input
        type="range"
        min={0.35}
        max={1.6}
        step={0.05}
        value={Math.min(1.6, Math.max(0.35, zoom))}
        onChange={(e) => zoomTo(parseFloat(e.target.value), { duration: 60 })}
        aria-label="Canvas zoom"
        className="xyflow-ai-wf-zoom-slider w-[124px]"
      />
      <button
        type="button"
        onClick={() => zoomIn({ duration: 150 })}
        className="rounded p-1 text-foreground/80 hover:bg-muted transition-colors"
        aria-label="Zoom in"
      >
        <Plus className="size-4" />
      </button>
      <span className="min-w-[40px] text-center text-[13px] font-medium tabular-nums text-foreground">
        {pct}%
      </span>
      <button
        type="button"
        onClick={() => fitView({ padding: 0.16, duration: 240 })}
        className="rounded p-1 text-foreground/80 hover:bg-muted transition-colors"
        aria-label="Fit view"
      >
        <Maximize className="size-4" />
      </button>
    </div>
  );
}

function createNodeByType(type: EditorNode["type"], position: { x: number; y: number }): EditorNode {
  const suffix = Math.random().toString(36).slice(2, 6);
  if (type === "textInput") {
    return {
      id: `text-${suffix}`,
      type: "textInput",
      position,
      data: {
        text: "Describe your visual theme or prompt instruction...",
        locked: false,
        runState: "idle",
      },
    };
  }
  if (type === "generateText") {
    return {
      id: `gen-text-${suffix}`,
      type: "generateText",
      position,
      data: {
        model: "gpt-4o-mini",
        temperature: 0.8,
        output: "",
        runState: "idle",
      },
    };
  }
  if (type === "generateImage") {
    return {
      id: `gen-img-${suffix}`,
      type: "generateImage",
      position,
      data: {
        model: "dall-e-2",
        size: "256x256",
        previewPrompt: "",
        previewSeed: Math.floor(Math.random() * 50) + 2,
        runState: "idle",
      },
    };
  }
  return {
    id: `trigger-${suffix}`,
    type: "workflowTrigger",
    position,
    data: {
      triggerType: "Manual / Webhook",
      runState: "idle",
    },
  };
}

function AIWorkflowCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState<EditorNode>(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(INITIAL_EDGES);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [apiKey, setApiKey] = React.useState("");
  const [apiSaved, setApiSaved] = React.useState(false);
  const [activeEdgeIds, setActiveEdgeIds] = React.useState<Set<string>>(new Set());
  const timersRef = React.useRef<number[]>([]);
  const reactFlowWrapper = React.useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const updateNodeData = React.useCallback(
    (id: string, patch: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((n) => (n.id === id ? ({ ...n, data: { ...n.data, ...patch } } as EditorNode) : n))
      );
    },
    [setNodes]
  );

  const deleteNode = React.useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    },
    [setNodes, setEdges]
  );

  const runFromNode = React.useCallback(
    (startId: string) => {
      clearTimers();

      const startNode = nodes.find((n) => n.id === startId);
      if (!startNode) return;

      const downstreamOrder: EditorNode[] = [startNode];
      const visited = new Set<string>([startId]);
      const queue = [startId];
      while (queue.length > 0) {
        const curr = queue.shift()!;
        const outgoing = edges.filter((e) => e.source === curr);
        for (const edge of outgoing) {
          if (!visited.has(edge.target)) {
            visited.add(edge.target);
            const targetNode = nodes.find((n) => n.id === edge.target);
            if (targetNode) {
              downstreamOrder.push(targetNode);
              queue.push(targetNode.id);
            }
          }
        }
      }

      let delay = 0;
      const promptNode = nodes.find((n) => n.id === "text-prompt" && n.type === "textInput") as
        | TextInputNode
        | undefined;
      const basePromptText = promptNode?.data.text || "Neon prism waves swirl vividly";
      const sampleOutputs = [
        "Neon prism waves swirl vividly",
        "Electric kaleidoscopic ribbons in motion",
        "Chromatic geometric pulse, vivid contrast",
      ];
      let latestText =
        (nodes.find((n) => n.type === "generateText") as GenerateTextNode | undefined)?.data.output ||
        sampleOutputs[0];

      downstreamOrder.forEach((node, idx) => {
        const incomingEdges = edges.filter((e) => e.target === node.id).map((e) => e.id);
        const startTimer = window.setTimeout(() => {
          setActiveEdgeIds(new Set(incomingEdges));
          updateNodeData(node.id, { runState: "running" });
        }, delay);
        timersRef.current.push(startTimer);

        const stepDuration = node.type === "textInput" || node.type === "workflowTrigger" ? 380 : 850;
        const doneTimer = window.setTimeout(() => {
          if (node.type === "generateText") {
            const generated =
              basePromptText.toLowerCase().includes("psychedelic")
                ? sampleOutputs[(idx + Math.round(node.data.temperature * 10)) % sampleOutputs.length]
                : `Refined concept: ${basePromptText.slice(0, 48)}`;
            latestText = generated;
            updateNodeData(node.id, { runState: "done", output: generated });
          } else if (node.type === "generateImage") {
            updateNodeData(node.id, {
              runState: "done",
              previewPrompt: latestText || "Neon prism waves swirl vividly",
              previewSeed: (node.data.previewSeed || 1) + 1,
            });
          } else {
            updateNodeData(node.id, { runState: "done" });
          }
          if (idx === downstreamOrder.length - 1) {
            setActiveEdgeIds(new Set());
          }
        }, delay + stepDuration);
        timersRef.current.push(doneTimer);

        delay += stepDuration + 120;
      });
    },
    [clearTimers, edges, nodes, updateNodeData]
  );

  const onConnect = React.useCallback(
    (connection: Connection) => setEdges((eds) => addEdge({ ...connection, type: "default" }, eds)),
    [setEdges]
  );

  const handleDragStart = (event: React.DragEvent, nodeType: EditorNode["type"]) => {
    event.dataTransfer.setData("application/xyflow-ai-node", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("application/xyflow-ai-node") as EditorNode["type"];
    if (!type) return;
    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    setNodes((nds) => [...nds, createNodeByType(type, position)]);
  };

  const handleAddFromPalette = (type: EditorNode["type"]) => {
    const offset = (nodes.length % 5) * 36;
    const newNode = createNodeByType(type, { x: 260 + offset, y: 120 + offset });
    setNodes((nds) => [...nds, newNode]);
  };

  const handleReset = () => {
    clearTimers();
    setActiveEdgeIds(new Set());
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    window.setTimeout(() => fitView({ padding: 0.16, duration: 220 }), 40);
  };

  const styledEdges = React.useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        className: activeEdgeIds.has(e.id) ? "xyflow-ai-wf-edge-active" : undefined,
      })),
    [edges, activeEdgeIds]
  );

  const actionsValue = React.useMemo(
    () => ({ updateNodeData, deleteNode, runFromNode }),
    [updateNodeData, deleteNode, runFromNode]
  );

  return (
    <EditorActionsContext.Provider value={actionsValue}>
      <div className="xyflow-ai-wf-root relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
        {sidebarOpen && (
          <aside className="flex w-[228px] shrink-0 flex-col border-r border-border bg-[#fafafa] px-3.5 py-4 dark:bg-zinc-950">
            <div className="mb-5 flex items-center gap-2.5 px-0.5">
              <div className="flex size-7 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                <Command className="size-4" />
              </div>
              <span className="text-[15px] font-bold tracking-tight">AI Workflow Editor</span>
            </div>

            <div className="space-y-2.5">
              {PALETTE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.type)}
                    onClick={() => handleAddFromPalette(item.type)}
                    title="Drag onto canvas or click to add"
                    className="flex w-full cursor-grab items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-left text-[13px] font-medium shadow-2xs transition-colors hover:border-zinc-400 hover:bg-accent/50 active:cursor-grabbing"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 text-foreground/80" />
                      <span>{item.label}</span>
                    </span>
                    <GripVertical className="size-4 text-muted-foreground/80" />
                  </button>
                );
              })}
            </div>

            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-lg border bg-card px-3 py-2 text-[13px] font-medium shadow-2xs transition-colors hover:bg-accent/60",
                  apiSaved
                    ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                    : "border-border text-red-600 dark:text-red-400"
                )}
              >
                {apiSaved ? <Check className="size-4" /> : <SlidersHorizontal className="size-4" />}
                <span>{apiSaved ? "Settings (Connected)" : "Settings"}</span>
              </button>
            </div>
          </aside>
        )}

        <div
          ref={reactFlowWrapper}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="relative h-full min-w-0 flex-1 bg-white dark:bg-zinc-950"
        >
          <ReactFlow
            nodes={nodes}
            edges={styledEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.26, maxZoom: 0.88 }}
            minZoom={0.35}
            maxZoom={1.6}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={18}
              size={1.2}
              color="rgba(113,113,122,0.28)"
            />

            <Panel position="top-left" className="m-3!">
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                className="flex size-8 items-center justify-center rounded-md border border-transparent text-foreground/80 hover:border-border hover:bg-card/90 transition-colors"
              >
                <PanelLeft className="size-4" />
              </button>
            </Panel>

            <Panel position="top-right" className="m-3! flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => runFromNode("text-prompt")}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card/95 px-2.5 text-xs font-medium text-foreground shadow-2xs hover:bg-accent transition-colors"
              >
                <Play className="size-3 fill-blue-500 text-blue-500" />
                Run Pipeline
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset workflow"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card/95 px-2.5 text-xs font-medium text-muted-foreground shadow-2xs hover:bg-accent hover:text-foreground transition-colors"
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            </Panel>

            <Panel position="bottom-left" className="m-3!">
              <ZoomControlsBar />
            </Panel>

            <Panel position="bottom-right" className="m-3! pointer-events-none select-none">
              <div className="flex flex-col items-end text-[11px] font-medium text-muted-foreground/75">
                <span>React Flow</span>
              </div>
            </Panel>
          </ReactFlow>

          {settingsOpen && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[1px]">
              <div className="w-full max-w-[380px] rounded-xl border border-border bg-card p-4 shadow-lg">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <KeyRound className="size-4 text-foreground/80" />
                    <span>API Settings</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
                  Local demo mode simulates text &amp; image generation directly in the browser. Enter any
                  mock key to mark the provider connected.
                </p>
                <label className="mb-1 block text-xs font-medium">OpenAI API Key</label>
                <input
                  type="password"
                  placeholder="sk-proj-••••••••••••••••"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="mb-4 h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-zinc-400"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setApiSaved(true);
                      setSettingsOpen(false);
                    }}
                    className="h-8 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Save key
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </EditorActionsContext.Provider>
  );
}

export default function XyflowAiWorkflowTemplateDemo() {
  return (
    <ReactFlowProvider>
      <AIWorkflowCanvas />
    </ReactFlowProvider>
  );
}
