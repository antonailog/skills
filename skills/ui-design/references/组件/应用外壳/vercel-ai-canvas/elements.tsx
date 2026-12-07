"use client"

import * as React from "react"
import {
  Background,
  BaseEdge,
  Controls as ControlsPrimitive,
  Handle,
  NodeToolbar,
  Panel as PanelPrimitive,
  Position,
  ReactFlow,
  getBezierPath,
  type Edge as XYEdge,
  type EdgeProps,
  type Node as XYNode,
  type ReactFlowProps,
} from "@xyflow/react"
import { cn } from "@/lib/utils"

/* ---------- Canvas (from registry-canvas.json) ---------- */

export type CanvasProps<
  NodeType extends XYNode = XYNode,
  EdgeType extends XYEdge = XYEdge,
> = ReactFlowProps<NodeType, EdgeType> & {
  children?: React.ReactNode
}

const deleteKeyCode = ["Backspace", "Delete"]

export function Canvas<
  NodeType extends XYNode = XYNode,
  EdgeType extends XYEdge = XYEdge,
>({ children, ...props }: CanvasProps<NodeType, EdgeType>) {
  return (
    <ReactFlow
      deleteKeyCode={deleteKeyCode}
      fitView
      panOnDrag
      preventScrolling={false}
      selectionOnDrag={false}
      zoomOnDoubleClick={false}
      {...props}
    >
      <Background bgColor="var(--sidebar)" />
      {children}
    </ReactFlow>
  )
}

/* ---------- Controls (from registry-controls.json) ---------- */

export type ControlsProps = React.ComponentProps<typeof ControlsPrimitive>

export const Controls = ({ className, ...props }: ControlsProps) => (
  <ControlsPrimitive
    className={cn(
      "gap-px overflow-hidden rounded-md border bg-card p-1 shadow-none!",
      "[&>button]:rounded-md [&>button]:border-none! [&>button]:bg-transparent! [&>button]:text-foreground! [&>button]:hover:bg-secondary!",
      className
    )}
    {...props}
  />
)

/* ---------- Panel (from registry-panel.json) ---------- */

export type PanelProps = React.ComponentProps<typeof PanelPrimitive>

export const Panel = ({ className, ...props }: PanelProps) => (
  <PanelPrimitive
    className={cn(
      "m-4 overflow-hidden rounded-md border bg-card p-1 text-card-foreground",
      className
    )}
    {...props}
  />
)

/* ---------- Toolbar (from registry-toolbar.json) ---------- */

export type ToolbarProps = React.ComponentProps<typeof NodeToolbar>

export const Toolbar = ({ className, ...props }: ToolbarProps) => (
  <NodeToolbar
    className={cn(
      "flex items-center gap-1 rounded-sm border bg-background p-1.5 shadow-sm",
      className
    )}
    position={Position.Bottom}
    {...props}
  />
)

/* ---------- Node (from registry-node.json) ---------- */

export type NodeProps = React.HTMLAttributes<HTMLDivElement> & {
  handles: {
    target: boolean
    source: boolean
  }
}

export const Node = ({ handles, className, children, ...props }: NodeProps) => (
  <div
    className={cn(
      "node-container relative flex size-full h-auto w-sm flex-col gap-0 rounded-md border bg-card p-0 text-card-foreground shadow-sm",
      className
    )}
    {...props}
  >
    {handles.target && <Handle position={Position.Left} type="target" />}
    {handles.source && <Handle position={Position.Right} type="source" />}
    {children}
  </div>
)

export const NodeHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col gap-0.5 rounded-t-md border-b bg-secondary p-3!", className)}
    {...props}
  />
)

export const NodeTitle = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("text-sm leading-none font-semibold", className)} {...props} />
)

export const NodeDescription = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("text-xs text-muted-foreground", className)} {...props} />
)

export const NodeContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-3 text-sm", className)} {...props} />
)

export const NodeFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex items-center justify-between rounded-b-md border-t bg-secondary p-3! text-xs text-muted-foreground",
      className
    )}
    {...props}
  />
)

/* ---------- Edge.Animated & Edge.Temporary (from Vercel AI Elements edge.tsx) ---------- */

function TemporaryEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <BaseEdge
      className="stroke-1 stroke-ring"
      id={id}
      path={edgePath}
      style={{ strokeDasharray: "5, 5" }}
    />
  )
}

function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <>
      <BaseEdge id={id} markerEnd={markerEnd} path={edgePath} style={style} />
      <circle fill="var(--primary)" r="4">
        <animateMotion dur="2s" path={edgePath} repeatCount="indefinite" />
      </circle>
    </>
  )
}

export const Edge = {
  Animated: AnimatedEdge,
  Temporary: TemporaryEdge,
}
