// 来源：https://elements.ai-sdk.dev/components/canvas （Vercel AI Elements，vercel/ai-elements，Apache-2.0）
// 移植：直接基于正式包 @xyflow/react@13 还原原作 5 个画布积木（Canvas / Controls / Panel / Toolbar / Node）与 Edge.Animated / Edge.Temporary，接入官方 workflow.tsx 六节点编排示例，保留节点拖拽、拉线连接、框选/平移切换、节点底部上下文工具条与运行链路脉冲。
import * as React from "react"
import "@xyflow/react/dist/style.css"
import {
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge as XYEdge,
  type Node as XYNode,
  type NodeProps as XYNodeProps,
} from "@xyflow/react"
import { nanoid } from "nanoid"
import {
  Copy,
  Hand,
  MousePointer2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react"
import { Button } from "@/ui/button"
import { Badge } from "@/ui/badge"
import { cn } from "@/lib/utils"
import {
  Canvas,
  Controls,
  Edge,
  Node,
  NodeContent,
  NodeDescription,
  NodeFooter,
  NodeHeader,
  NodeTitle,
  Panel,
  Toolbar,
} from "./elements"
import "./canvas.css"

interface WorkflowNodeData extends Record<string, unknown> {
  label: string
  description: string
  handles: { target: boolean; source: boolean }
  content: string
  footer: string
  isRunning?: boolean
  onDuplicate?: (id: string) => void
  onToggleEdgeType?: (id: string) => void
  onDelete?: (id: string) => void
}

type WorkflowNode = XYNode<WorkflowNodeData, "workflow">

function createInitialGraph(): { nodes: WorkflowNode[]; edges: XYEdge[] } {
  const ids = {
    start: "node-start",
    process1: "node-process-1",
    decision: "node-decision",
    output1: "node-output-1",
    output2: "node-output-2",
    process2: "node-complete",
  }

  const nodes: WorkflowNode[] = [
    {
      id: ids.start,
      position: { x: 0, y: 0 },
      type: "workflow",
      data: {
        label: "Start",
        description: "Initialize workflow",
        handles: { source: true, target: false },
        content: "Trigger: POST /api/agent/run · schema validated",
        footer: "Latency: 12ms · Entry",
      },
    },
    {
      id: ids.process1,
      position: { x: 500, y: 0 },
      type: "workflow",
      data: {
        label: "Process Data",
        description: "Transform input",
        handles: { source: true, target: true },
        content: "Normalize prompt context & attach retrieved chunks",
        footer: "Tokens: 1.4k · Worker",
      },
    },
    {
      id: ids.decision,
      position: { x: 1000, y: 0 },
      type: "workflow",
      selected: true,
      data: {
        label: "Decision Point",
        description: "Route based on conditions",
        handles: { source: true, target: true },
        content: "Evaluate confidence >= 0.85 ? Success : Fallback",
        footer: "Branch · 2 outputs",
      },
    },
    {
      id: ids.output1,
      position: { x: 1500, y: -110 },
      type: "workflow",
      data: {
        label: "Success Path",
        description: "Handle success case",
        handles: { source: true, target: true },
        content: "Stream structured response to client channel",
        footer: "Edge: Animated",
      },
    },
    {
      id: ids.output2,
      position: { x: 1500, y: 110 },
      type: "workflow",
      data: {
        label: "Error Path",
        description: "Handle error case",
        handles: { source: true, target: true },
        content: "Retry with fallback model & emit alert event",
        footer: "Edge: Temporary",
      },
    },
    {
      id: ids.process2,
      position: { x: 2000, y: 0 },
      type: "workflow",
      data: {
        label: "Complete",
        description: "Finalize workflow",
        handles: { source: false, target: true },
        content: "Persist trace telemetry & close execution span",
        footer: "Terminal · Done",
      },
    },
  ]

  const edges: XYEdge[] = [
    { id: "e-1", source: ids.start, target: ids.process1, type: "animated" },
    { id: "e-2", source: ids.process1, target: ids.decision, type: "animated" },
    { id: "e-3", source: ids.decision, target: ids.output1, type: "animated" },
    { id: "e-4", source: ids.decision, target: ids.output2, type: "temporary" },
    { id: "e-5", source: ids.output1, target: ids.process2, type: "animated" },
    { id: "e-6", source: ids.output2, target: ids.process2, type: "temporary" },
  ]

  return { nodes, edges }
}

function WorkflowNodeCard({ id, data, selected }: XYNodeProps<WorkflowNode>) {
  return (
    <>
      <Node
        handles={data.handles}
        className={cn(
          "transition-shadow",
          selected && "ring-2 ring-ring border-foreground/40 shadow-md",
          data.isRunning && "vercel-ai-canvas-node-running border-primary"
        )}
      >
        <NodeHeader>
          <div className="flex items-center justify-between gap-2">
            <NodeTitle>{data.label}</NodeTitle>
            {data.isRunning ? (
              <Badge className="h-5 gap-1 px-1.5 text-[10px]">
                <Sparkles className="size-2.5" />
                Running
              </Badge>
            ) : null}
          </div>
          <NodeDescription>{data.description}</NodeDescription>
        </NodeHeader>
        <NodeContent>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {data.content}
          </p>
        </NodeContent>
        <NodeFooter>
          <span>{data.footer}</span>
          <span className="font-mono text-[10px] opacity-70">{id}</span>
        </NodeFooter>
      </Node>
      <Toolbar isVisible={Boolean(selected)}>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => data.onDuplicate?.(id)}
        >
          <Copy className="size-3" />
          复制
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => data.onToggleEdgeType?.(id)}
        >
          <Zap className="size-3" />
          切换连线态
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs text-destructive hover:text-destructive"
          onClick={() => data.onDelete?.(id)}
        >
          <Trash2 className="size-3" />
          删除
        </Button>
      </Toolbar>
    </>
  )
}

const nodeTypes = {
  workflow: WorkflowNodeCard,
}

const edgeTypes = {
  animated: Edge.Animated,
  temporary: Edge.Temporary,
}

function WorkflowCanvasInner() {
  const initial = React.useMemo(() => createInitialGraph(), [])
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>(initial.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<XYEdge>(initial.edges)
  const [interactionMode, setInteractionMode] = React.useState<"pan" | "select">("pan")
  const [runningId, setRunningId] = React.useState<string | null>(null)
  const { fitView } = useReactFlow()
  const runTimersRef = React.useRef<number[]>([])

  const clearTimers = React.useCallback(() => {
    for (const t of runTimersRef.current) window.clearTimeout(t)
    runTimersRef.current = []
  }, [])

  React.useEffect(() => () => clearTimers(), [clearTimers])

  const handleConnect = React.useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, type: "animated" }, eds))
    },
    [setEdges]
  )

  const handleDuplicate = React.useCallback(
    (nodeId: string) => {
      setNodes((prev) => {
        const target = prev.find((n) => n.id === nodeId)
        if (!target) return prev
        const newId = `node-${nanoid(5)}`
        const copy: WorkflowNode = {
          ...target,
          id: newId,
          selected: true,
          position: { x: target.position.x + 56, y: target.position.y + 72 },
          data: { ...target.data, label: `${target.data.label} Copy` },
        }
        return [...prev.map((n) => ({ ...n, selected: false })), copy]
      })
    },
    [setNodes]
  )

  const handleToggleEdgeType = React.useCallback(
    (nodeId: string) => {
      setEdges((prev) =>
        prev.map((e) =>
          e.source === nodeId || e.target === nodeId
            ? { ...e, type: e.type === "animated" ? "temporary" : "animated" }
            : e
        )
      )
    },
    [setEdges]
  )

  const handleDelete = React.useCallback(
    (nodeId: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId))
      setEdges((prev) =>
        prev.filter((e) => e.source !== nodeId && e.target !== nodeId)
      )
    },
    [setEdges, setNodes]
  )

  const handleAddNode = () => {
    const id = `node-${nanoid(5)}`
    const offset = (nodes.length % 4) * 32
    const added: WorkflowNode = {
      id,
      position: { x: 760 + offset, y: 205 + offset },
      type: "workflow",
      selected: true,
      data: {
        label: `Custom Step ${nodes.length + 1}`,
        description: "User-added workflow node",
        handles: { source: true, target: true },
        content: "Drag right handle to connect, or drag card to reposition",
        footer: "Custom · Interactive",
      },
    }
    setNodes((prev) => [...prev.map((n) => ({ ...n, selected: false })), added])
  }

  const handleRunSimulation = () => {
    clearTimers()
    const seq = [
      "node-start",
      "node-process-1",
      "node-decision",
      "node-output-1",
      "node-complete",
    ]
    seq.forEach((nid, idx) => {
      const t = window.setTimeout(() => {
        setRunningId(nid)
        setNodes((prev) =>
          prev.map((n) => ({ ...n, selected: n.id === nid }))
        )
      }, idx * 650)
      runTimersRef.current.push(t)
    })
    const done = window.setTimeout(() => setRunningId(null), seq.length * 650 + 350)
    runTimersRef.current.push(done)
  }

  const handleReset = () => {
    clearTimers()
    setRunningId(null)
    const fresh = createInitialGraph()
    setNodes(fresh.nodes)
    setEdges(fresh.edges)
    requestAnimationFrame(() => fitView({ padding: 0.16, duration: 250 }))
  }

  const enrichedNodes = React.useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          isRunning: runningId === n.id,
          onDuplicate: handleDuplicate,
          onToggleEdgeType: handleToggleEdgeType,
          onDelete: handleDelete,
        },
      })),
    [handleDelete, handleDuplicate, handleToggleEdgeType, nodes, runningId]
  )

  const selectedCount = nodes.filter((n) => n.selected).length

  return (
    <Canvas
      nodes={enrichedNodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={handleConnect}
      panOnDrag={interactionMode === "pan"}
      selectionOnDrag={interactionMode === "select"}
      fitViewOptions={{ padding: 0.16 }}
    >
      <Panel position="top-left" className="flex items-center gap-1.5 px-2 py-1">
        <div className="flex items-center gap-1.5 px-1 text-xs font-medium">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span>AI Workflow</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {nodes.length} nodes · {edges.length} edges
          </span>
        </div>
        <span className="h-3.5 w-px bg-border" />
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={handleRunSimulation}
        >
          <Play className="size-3" />
          运行链路
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={handleAddNode}
        >
          <Plus className="size-3" />
          添加节点
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={handleReset}
        >
          <RotateCcw className="size-3" />
          重置
        </Button>
      </Panel>

      <Panel position="top-right" className="flex items-center gap-1.5 px-2 py-1">
        <div className="flex items-center rounded-sm bg-muted/60 p-0.5">
          <button
            type="button"
            onClick={() => setInteractionMode("pan")}
            className={cn(
              "flex cursor-pointer items-center gap-1 rounded-xs px-2 py-1 text-[11px] font-medium transition-colors",
              interactionMode === "pan"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Hand className="size-3" />
            平移
          </button>
          <button
            type="button"
            onClick={() => setInteractionMode("select")}
            className={cn(
              "flex cursor-pointer items-center gap-1 rounded-xs px-2 py-1 text-[11px] font-medium transition-colors",
              interactionMode === "select"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <MousePointer2 className="size-3" />
            框选
          </button>
        </div>
        {selectedCount > 0 ? (
          <>
            <span className="h-3.5 w-px bg-border" />
            <span className="px-1 text-[11px] text-foreground">
              已选 {selectedCount}
            </span>
          </>
        ) : null}
      </Panel>

      <Controls />

      <Panel
        position="bottom-right"
        className="px-2.5 py-1 text-[11px] text-muted-foreground"
      >
        拖动画布平移 · 拖动节点重排 · 拖右侧圆点连线 · 点节点唤出 Toolbar
      </Panel>
    </Canvas>
  )
}

export default function VercelAICanvasDemo() {
  return (
    <div className="vercel-ai-canvas-frame relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <ReactFlowProvider>
        <WorkflowCanvasInner />
      </ReactFlowProvider>
    </div>
  )
}
