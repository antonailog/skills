// 来源：https://kokonutui.com/docs/components/toolbar （Kokonut UI，kokonut-labs/kokonutui，MIT）
// 移植：原样引入 1362 行 Tool Dock（toolbar.tsx），保留四边抛掷磁吸停靠、横竖自动变形、弹簧滑动选中底板、嵌套图形飞出子菜单、快捷键提示与 scoped 快捷键；在 560px 迷你画布框内配可交互的图形/画笔/批注画布内容，并增加顶部快捷停靠边切换按钮方便体验。
import * as React from "react"
import { RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { DotGrid, Toolbar, type DockEdge } from "./toolbar"

interface CanvasItem {
  id: string
  kind: "rectangle" | "ellipse" | "line" | "text" | "comment" | "path"
  x: number
  y: number
  w: number
  h: number
  label?: string
  color: string
  points?: { x: number; y: number }[]
}

const INITIAL_ITEMS: CanvasItem[] = [
  {
    id: "card-1",
    kind: "rectangle",
    x: 190,
    y: 120,
    w: 220,
    h: 132,
    label: "Hero Frame · 1440×900",
    color: "zinc",
  },
  {
    id: "card-2",
    kind: "ellipse",
    x: 510,
    y: 135,
    w: 150,
    h: 150,
    label: "Orbital Accent",
    color: "sky",
  },
  {
    id: "card-3",
    kind: "rectangle",
    x: 750,
    y: 110,
    w: 230,
    h: 160,
    label: "Inspector Panel",
    color: "emerald",
  },
  {
    id: "text-1",
    kind: "text",
    x: 205,
    y: 315,
    w: 310,
    h: 44,
    label: "抓住工具栏左侧手柄，甩向画布上/右/下/左任意一边停靠",
    color: "zinc",
  },
  {
    id: "pin-1",
    kind: "comment",
    x: 1005,
    y: 132,
    w: 28,
    h: 28,
    label: "Align spacing to 16px grid",
    color: "amber",
  },
]

const EDGES: { key: DockEdge; label: string }[] = [
  { key: "bottom", label: "底边" },
  { key: "left", label: "左边" },
  { key: "top", label: "顶边" },
  { key: "right", label: "右边" },
]

const TOOL_LABELS: Record<string, string> = {
  select: "Select (V) · 拖动元素",
  hand: "Hand (H) · 平移画布",
  rectangle: "Rectangle (R) · 拖拽绘制矩形",
  ellipse: "Ellipse (O) · 拖拽绘制椭圆",
  line: "Line (L) · 拖拽绘制直线",
  pen: "Pen (P) · 自由手绘",
  text: "Text (T) · 点击放置文本",
  comment: "Comment (C) · 点击添加批注",
}

export default function KokonutCanvasToolDockDemo() {
  const [tool, setTool] = React.useState("select")
  const [edge, setEdge] = React.useState<DockEdge>("bottom")
  const [items, setItems] = React.useState<CanvasItem[]>(INITIAL_ITEMS)
  const [selectedId, setSelectedId] = React.useState<string | null>("card-1")
  const [pan, setPan] = React.useState({ x: 0, y: 0 })
  const [draft, setDraft] = React.useState<CanvasItem | null>(null)

  const canvasSurfaceRef = React.useRef<HTMLDivElement>(null)
  const actionRef = React.useRef<
    | { type: "pan"; startX: number; startY: number; origX: number; origY: number }
    | { type: "move"; id: string; startX: number; startY: number; origX: number; origY: number }
    | { type: "draw"; startX: number; startY: number; item: CanvasItem }
    | null
  >(null)

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const rect = canvasSurfaceRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: clientX - rect.left - pan.x,
      y: clientY - rect.top - pan.y,
    }
  }

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest("[data-canvas-hud]")) return

    if (tool === "hand") {
      e.currentTarget.setPointerCapture(e.pointerId)
      actionRef.current = {
        type: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origX: pan.x,
        origY: pan.y,
      }
      return
    }

    const pt = toCanvasCoords(e.clientX, e.clientY)

    if (tool === "select") {
      setSelectedId(null)
      return
    }

    if (tool === "text") {
      const id = `text-${Date.now()}`
      setItems((prev) => [
        ...prev,
        {
          id,
          kind: "text",
          x: pt.x,
          y: pt.y - 14,
          w: 180,
          h: 32,
          label: `Note #${prev.length + 1}`,
          color: "zinc",
        },
      ])
      setSelectedId(id)
      return
    }

    if (tool === "comment") {
      const id = `pin-${Date.now()}`
      setItems((prev) => [
        ...prev,
        {
          id,
          kind: "comment",
          x: pt.x - 14,
          y: pt.y - 14,
          w: 28,
          h: 28,
          label: `Comment #${prev.filter((i) => i.kind === "comment").length + 1}`,
          color: "amber",
        },
      ])
      setSelectedId(id)
      return
    }

    if (tool === "rectangle" || tool === "ellipse" || tool === "line" || tool === "pen") {
      e.currentTarget.setPointerCapture(e.pointerId)
      const id = `shape-${Date.now()}`
      const newItem: CanvasItem = {
        id,
        kind: tool === "pen" ? "path" : tool,
        x: pt.x,
        y: pt.y,
        w: 0,
        h: 0,
        color: tool === "ellipse" ? "sky" : tool === "rectangle" ? "emerald" : "zinc",
        points: tool === "pen" ? [pt] : undefined,
      }
      setDraft(newItem)
      actionRef.current = { type: "draw", startX: pt.x, startY: pt.y, item: newItem }
    }
  }

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const act = actionRef.current
    if (!act) return
    if (act.type === "pan") {
      setPan({
        x: act.origX + (e.clientX - act.startX),
        y: act.origY + (e.clientY - act.startY),
      })
      return
    }
    if (act.type === "move") {
      const dx = e.clientX - act.startX
      const dy = e.clientY - act.startY
      setItems((prev) =>
        prev.map((it) =>
          it.id === act.id ? { ...it, x: act.origX + dx, y: act.origY + dy } : it
        )
      )
      return
    }
    if (act.type === "draw") {
      const pt = toCanvasCoords(e.clientX, e.clientY)
      if (act.item.kind === "path") {
        const next: CanvasItem = {
          ...act.item,
          points: [...(act.item.points ?? []), pt],
        }
        act.item = next
        setDraft(next)
      } else if (act.item.kind === "line") {
        const next: CanvasItem = {
          ...act.item,
          w: pt.x - act.startX,
          h: pt.y - act.startY,
        }
        act.item = next
        setDraft(next)
      } else {
        const x = Math.min(act.startX, pt.x)
        const y = Math.min(act.startY, pt.y)
        const next: CanvasItem = {
          ...act.item,
          x,
          y,
          w: Math.abs(pt.x - act.startX),
          h: Math.abs(pt.y - act.startY),
        }
        act.item = next
        setDraft(next)
      }
    }
  }

  const onCanvasPointerUp = () => {
    const act = actionRef.current
    if (!act) return
    if (act.type === "draw") {
      const it = act.item
      const valid =
        it.kind === "path"
          ? (it.points?.length ?? 0) > 2
          : it.kind === "line"
            ? Math.hypot(it.w, it.h) > 10
            : it.w > 12 && it.h > 12
      if (valid) {
        setItems((prev) => [...prev, it])
        setSelectedId(it.id)
      }
      setDraft(null)
    }
    actionRef.current = null
  }

  const onItemPointerDown = (e: React.PointerEvent, item: CanvasItem) => {
    if (tool !== "select" || e.button !== 0) return
    e.stopPropagation()
    setSelectedId(item.id)
    canvasSurfaceRef.current?.setPointerCapture(e.pointerId)
    actionRef.current = {
      type: "move",
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
    }
  }

  const allItems = draft ? [...items, draft] : items

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1 rounded-lg border bg-background p-1 shadow-xs">
          <span className="px-2 text-muted-foreground">停靠边:</span>
          {EDGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setEdge(item.key)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors",
                edge === item.key
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="rounded-md border bg-background px-2.5 py-1 font-mono text-[11px]">
            {TOOL_LABELS[tool] ?? tool}
          </span>
          <button
            type="button"
            onClick={() => {
              setItems(INITIAL_ITEMS)
              setPan({ x: 0, y: 0 })
              setSelectedId("card-1")
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3" />
            重置画布
          </button>
        </div>
      </div>

      <Toolbar
        className="h-[560px]"
        value={tool}
        onValueChange={setTool}
        edge={edge}
        onEdgeChange={setEdge}
        shortcuts="scoped"
      >
        <DotGrid />

        {/* Interactive canvas surface */}
        <div
          ref={canvasSurfaceRef}
          className="absolute inset-0 select-none overflow-hidden"
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          onLostPointerCapture={onCanvasPointerUp}
        >
          {/* Top-left minimal workspace badge (never overlaps centered top/left/right/bottom docks) */}
          <div
            data-canvas-hud
            className="pointer-events-none absolute top-3 left-3 z-[4] flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-white/85 px-2.5 py-1.5 text-xs text-zinc-600 shadow-xs backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-300"
          >
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-zinc-900 dark:text-zinc-100">Canvas Board</span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              dock: {edge}
            </span>
          </div>

          {/* Transformed artboard layer */}
          <div
            className="absolute inset-0"
            style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0)` }}
          >
            {/* SVG layer for lines and freehand paths */}
            <svg className="pointer-events-none absolute inset-0 size-full overflow-visible">
              {/* Connector curve between card-1 and card-2 */}
              <path
                d="M 410 186 C 460 186, 460 210, 510 210"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="text-zinc-300 dark:text-zinc-700"
              />
              {allItems.map((item) => {
                if (item.kind === "line") {
                  return (
                    <line
                      key={item.id}
                      x1={item.x}
                      y1={item.y}
                      x2={item.x + item.w}
                      y2={item.y + item.h}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="text-zinc-700 dark:text-zinc-300"
                    />
                  )
                }
                if (item.kind === "path" && item.points && item.points.length > 1) {
                  const d = item.points
                    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
                    .join(" ")
                  return (
                    <path
                      key={item.id}
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-zinc-800 dark:text-zinc-200"
                    />
                  )
                }
                return null
              })}
            </svg>

            {/* Box / Ellipse / Text / Comment nodes */}
            {allItems.map((item) => {
              const isSelected = selectedId === item.id
              if (item.kind === "rectangle") {
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => onItemPointerDown(e, item)}
                    style={{
                      left: item.x,
                      top: item.y,
                      width: item.w,
                      height: item.h,
                    }}
                    className={cn(
                      "absolute rounded-xl border p-3.5 transition-shadow",
                      item.color === "emerald"
                        ? "border-emerald-300/80 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/40"
                        : "border-zinc-200 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/85",
                      isSelected &&
                        "ring-2 ring-zinc-900 ring-offset-2 ring-offset-zinc-50 dark:ring-zinc-100 dark:ring-offset-zinc-950"
                    )}
                  >
                    {item.label ? (
                      <div className="flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-200">
                        <span>{item.label}</span>
                        <span className="font-mono text-[10px] text-zinc-400">
                          {Math.round(item.w)}×{Math.round(item.h)}
                        </span>
                      </div>
                    ) : null}
                    <div className="mt-3 space-y-2 opacity-60">
                      <div className="h-2 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-2 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                )
              }

              if (item.kind === "ellipse") {
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => onItemPointerDown(e, item)}
                    style={{
                      left: item.x,
                      top: item.y,
                      width: item.w,
                      height: item.h,
                    }}
                    className={cn(
                      "absolute flex items-center justify-center rounded-full border border-sky-300/80 bg-sky-50/75 text-center text-xs font-medium text-sky-900 dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-200",
                      isSelected &&
                        "ring-2 ring-zinc-900 ring-offset-2 ring-offset-zinc-50 dark:ring-zinc-100 dark:ring-offset-zinc-950"
                    )}
                  >
                    {item.label ?? "Ellipse"}
                  </div>
                )
              }

              if (item.kind === "text") {
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => onItemPointerDown(e, item)}
                    style={{ left: item.x, top: item.y }}
                    className={cn(
                      "absolute max-w-sm rounded-md px-2 py-1 text-sm font-medium text-zinc-700 dark:text-zinc-300",
                      isSelected && "ring-1 ring-zinc-400 dark:ring-zinc-500"
                    )}
                  >
                    {item.label}
                  </div>
                )
              }

              if (item.kind === "comment") {
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => onItemPointerDown(e, item)}
                    style={{ left: item.x, top: item.y }}
                    className="group absolute flex items-start gap-2"
                  >
                    <div
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full rounded-tl-xs border-2 border-white bg-amber-500 text-[11px] font-bold text-white shadow-sm dark:border-zinc-900",
                        isSelected && "ring-2 ring-zinc-900 dark:ring-zinc-100"
                      )}
                    >
                      1
                    </div>
                    {item.label ? (
                      <div className="whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                        {item.label}
                      </div>
                    ) : null}
                  </div>
                )
              }

              return null
            })}
          </div>
        </div>
      </Toolbar>
    </div>
  )
}
