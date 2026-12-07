// 自建仿制：参考 https://bencho.dev/blocks/toolbar，不是原作代码
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  Circle,
  Code2,
  Diamond,
  Hash,
  Square,
  Star,
  Triangle,
  Type,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

type FillMode = "light" | "dark" | "glass"
type ToolId = "select" | "frame" | "shape" | "text" | "connect" | "code"
type ShapeKind = "rect" | "circle" | "diamond" | "triangle" | "star"

const FILL_OPTIONS = [
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
  { key: "glass", label: "Glass" },
] as const

const SHAPES: { id: ShapeKind; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "rect", label: "Rectangle", icon: Square },
  { id: "circle", label: "Ellipse", icon: Circle },
  { id: "diamond", label: "Diamond", icon: Diamond },
  { id: "triangle", label: "Triangle", icon: Triangle },
  { id: "star", label: "Star", icon: Star },
]

interface CanvasObject {
  id: string
  kind: "frame" | "shape" | "text"
  shapeKind?: ShapeKind
  label: string
  x: number
  y: number
  w: number
  h: number
}

const INITIAL_OBJECTS: CanvasObject[] = [
  {
    id: "obj-frame",
    kind: "frame",
    label: "Frame 01 · Hero",
    x: 250,
    y: 120,
    w: 240,
    h: 152,
  },
  {
    id: "obj-rect",
    kind: "shape",
    shapeKind: "rect",
    label: "Surface card",
    x: 596,
    y: 142,
    w: 184,
    h: 112,
  },
  {
    id: "obj-text",
    kind: "text",
    label: "Floating canvas shell",
    x: 868,
    y: 168,
    w: 210,
    h: 58,
  },
]

function CursorIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[19px]", className)}
      aria-hidden="true"
    >
      <path d="M4.5 4.5 10.6 19.5l2.5-6.2 6.4-2.4L4.5 4.5Z" />
    </svg>
  )
}

function ConnectorIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[19px]", className)}
      aria-hidden="true"
    >
      <circle cx="6.5" cy="17.5" r="2.1" />
      <circle cx="17.5" cy="6.5" r="2.1" />
      <path d="M6.8 15.3C7.2 10.1 10.2 7.1 15.3 6.8" />
    </svg>
  )
}

export default function Demo() {
  const [fill, setFill] = React.useState<FillMode>("light")
  const [strokeOn, setStrokeOn] = React.useState(false)
  const [corner, setCorner] = React.useState(26)

  const [activeTool, setActiveTool] = React.useState<ToolId>("select")
  const [shapeKind, setShapeKind] = React.useState<ShapeKind>("rect")
  const [shapeMenuOpen, setShapeMenuOpen] = React.useState(false)
  const [hoveredTool, setHoveredTool] = React.useState<ToolId | null>(null)

  const [objects, setObjects] = React.useState<CanvasObject[]>(INITIAL_OBJECTS)
  const [selectedObjId, setSelectedObjId] = React.useState<string | null>("obj-rect")
  const [dragState, setDragState] = React.useState<{
    id: string
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)

  const canvasRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-bencho-flyout]")) {
        setShapeMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  React.useEffect(() => {
    if (!dragState) return
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX
      const dy = e.clientY - dragState.startY
      setObjects((prev) =>
        prev.map((obj) =>
          obj.id === dragState.id
            ? {
                ...obj,
                x: Math.max(24, Math.min(1040, dragState.origX + dx)),
                y: Math.max(24, Math.min(340, dragState.origY + dy)),
              }
            : obj
        )
      )
    }
    const onUp = () => setDragState(null)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [dragState])

  const ActiveShapeIcon =
    SHAPES.find((s) => s.id === shapeKind)?.icon ?? Square

  const handleToolClick = (tool: ToolId) => {
    if (tool === "shape") {
      if (activeTool === "shape") {
        setShapeMenuOpen((o) => !o)
      } else {
        setActiveTool("shape")
        setShapeMenuOpen(true)
      }
      return
    }
    setActiveTool(tool)
    setShapeMenuOpen(false)
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-canvas-interactive]")) return
    setShapeMenuOpen(false)
    if (activeTool === "select" || activeTool === "code" || activeTool === "connect") {
      setSelectedObjId(null)
      return
    }
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = Math.max(24, Math.min(rect.width - 170, e.clientX - rect.left - 70))
    const y = Math.max(24, Math.min(rect.height - 170, e.clientY - rect.top - 40))

    const id = `obj-${Date.now()}`
    const created: CanvasObject =
      activeTool === "frame"
        ? { id, kind: "frame", label: `Frame 0${objects.length + 1}`, x, y, w: 196, h: 120 }
        : activeTool === "text"
          ? { id, kind: "text", label: "New heading", x, y, w: 164, h: 48 }
          : {
              id,
              kind: "shape",
              shapeKind,
              label: SHAPES.find((s) => s.id === shapeKind)?.label ?? "Shape",
              x,
              y,
              w: 112,
              h: 92,
            }
    setObjects((prev) => [...prev.slice(-7), created])
    setSelectedObjId(id)
    setActiveTool("select")
  }

  const innerRadius = Math.max(4, corner - 5)

  const pillSurfaceClass =
    fill === "dark"
      ? cn(
          "bg-[#171719] text-neutral-200 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.22)]",
          strokeOn ? "ring-1 ring-white/15" : "ring-1 ring-white/6"
        )
      : fill === "glass"
        ? cn(
            "bg-white/72 text-neutral-900 backdrop-blur-xl shadow-[0_12px_32px_-10px_rgba(0,0,0,0.14),0_2px_6px_rgba(0,0,0,0.05)] dark:bg-neutral-900/72 dark:text-neutral-100",
            strokeOn
              ? "ring-1 ring-neutral-900/18 dark:ring-white/25"
              : "ring-1 ring-white/60 dark:ring-white/10"
          )
        : cn(
            "bg-white text-neutral-900 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.10),0_2px_6px_rgba(0,0,0,0.04)]",
            strokeOn ? "ring-1 ring-neutral-900/15" : "ring-1 ring-black/[0.04]"
          )

  const dividerClass =
    fill === "dark"
      ? "bg-white/14"
      : fill === "glass"
        ? "bg-neutral-900/12 dark:bg-white/15"
        : "bg-neutral-200"

  const idleBtnClass =
    fill === "dark"
      ? "text-neutral-300 hover:bg-white/8 hover:text-white"
      : fill === "glass"
        ? "text-neutral-800 hover:bg-black/[0.05] dark:text-neutral-200 dark:hover:bg-white/10"
        : "text-neutral-800 hover:bg-neutral-100 hover:text-neutral-950"

  const tools: {
    id: ToolId
    label: string
    shortcut: string
    group: 1 | 2
    hasSubmenu?: boolean
    renderIcon: () => React.ReactNode
  }[] = [
    {
      id: "select",
      label: "Select",
      shortcut: "V",
      group: 1,
      renderIcon: () => <CursorIcon />,
    },
    {
      id: "frame",
      label: "Frame",
      shortcut: "F",
      group: 1,
      renderIcon: () => <Hash className="size-[19px] stroke-[1.9]" />,
    },
    {
      id: "shape",
      label: SHAPES.find((s) => s.id === shapeKind)?.label ?? "Shape",
      shortcut: "R",
      group: 1,
      hasSubmenu: true,
      renderIcon: () => <ActiveShapeIcon className="size-[18px] stroke-[1.9]" />,
    },
    {
      id: "text",
      label: "Text",
      shortcut: "T",
      group: 1,
      renderIcon: () => <Type className="size-[18px] stroke-[1.9]" />,
    },
    {
      id: "connect",
      label: "Connector",
      shortcut: "L",
      group: 2,
      renderIcon: () => <ConnectorIcon />,
    },
    {
      id: "code",
      label: "Dev inspect",
      shortcut: "D",
      group: 2,
      renderIcon: () => <Code2 className="size-[19px] stroke-[1.9]" />,
    },
  ]

  const isDarkCanvas = fill === "dark"

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Compact Style Controls matching Bencho inspector parameters */}
      <div className="flex flex-wrap items-center gap-3">
        <VariantTabs
          items={FILL_OPTIONS}
          value={fill}
          onChange={(v) => setFill(v as FillMode)}
        />
        <button
          type="button"
          onClick={() => setStrokeOn((s) => !s)}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-colors",
            strokeOn
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          )}
        >
          <span>Stroke</span>
          <span className="opacity-70">{strokeOn ? "On" : "Off"}</span>
        </button>
        <label className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-neutral-300 bg-white px-3 text-[13px] text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          <span className="font-medium">Corner</span>
          <input
            type="range"
            min={6}
            max={28}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="h-1.5 w-20 cursor-pointer accent-neutral-900 dark:accent-white"
          />
          <span className="w-8 text-right text-xs text-muted-foreground tabular-nums">
            {corner}px
          </span>
        </label>
      </div>

      {/* Fullscreen Canvas Mini App Shell */}
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        className={cn(
          "relative isolate h-[560px] w-full overflow-hidden rounded-xl border transition-colors duration-200",
          isDarkCanvas
            ? "border-neutral-800 bg-[#0f0f11] text-neutral-100"
            : "border-border bg-[#f4f4f5] text-neutral-900 dark:bg-[#121214] dark:text-neutral-100",
          activeTool === "select" ? "cursor-default" : "cursor-crosshair",
          dragState && "select-none"
        )}
        style={{
          backgroundImage: isDarkCanvas
            ? "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)"
            : "radial-gradient(circle, rgba(0,0,0,0.07) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        {/* Subtle top-left canvas hint */}
        <div
          data-canvas-interactive
          className={cn(
            "absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11.5px] font-medium backdrop-blur-sm",
            isDarkCanvas
              ? "bg-white/6 text-neutral-400"
              : "bg-white/75 text-neutral-500 ring-1 ring-black/[0.04] dark:bg-neutral-900/75 dark:text-neutral-400"
          )}
        >
          <span className="size-1.5 rounded-full bg-[#0099ff]" />
          <span>
            {activeTool === "select"
              ? "Drag elements or pick a tool below"
              : activeTool === "code"
                ? "Dev inspect mode · showing bounds"
                : activeTool === "connect"
                  ? "Connector mode · bezier link active"
                  : `Click canvas to place ${tools.find((t) => t.id === activeTool)?.label}`}
          </span>
        </div>

        {/* SVG Curved Connector between Frame & Surface card */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        >
          {objects.length >= 2 && (
            <>
              <path
                d={`M ${objects[0].x + objects[0].w} ${objects[0].y + objects[0].h / 2} C ${objects[0].x + objects[0].w + 48} ${objects[0].y + objects[0].h / 2}, ${objects[1].x - 48} ${objects[1].y + objects[1].h / 2}, ${objects[1].x} ${objects[1].y + objects[1].h / 2}`}
                fill="none"
                stroke={activeTool === "connect" ? "#0099ff" : isDarkCanvas ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)"}
                strokeWidth={activeTool === "connect" ? 2 : 1.5}
                strokeDasharray={activeTool === "connect" ? undefined : "4 4"}
              />
              <circle
                cx={objects[0].x + objects[0].w}
                cy={objects[0].y + objects[0].h / 2}
                r="3.5"
                fill={activeTool === "connect" ? "#0099ff" : isDarkCanvas ? "#52525b" : "#a1a1aa"}
              />
              <circle
                cx={objects[1].x}
                cy={objects[1].y + objects[1].h / 2}
                r="3.5"
                fill={activeTool === "connect" ? "#0099ff" : isDarkCanvas ? "#52525b" : "#a1a1aa"}
              />
            </>
          )}
        </svg>

        {/* Minimal Interactive Canvas Objects */}
        {objects.map((obj) => {
          const selected = selectedObjId === obj.id
          return (
            <div
              key={obj.id}
              data-canvas-interactive
              onPointerDown={(e) => {
                e.stopPropagation()
                setSelectedObjId(obj.id)
                if (activeTool === "select") {
                  setDragState({
                    id: obj.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: obj.x,
                    origY: obj.y,
                  })
                }
              }}
              style={{
                left: obj.x,
                top: obj.y,
                width: obj.w,
                height: obj.h,
              }}
              className={cn(
                "absolute flex items-center justify-center transition-shadow",
                activeTool === "select" ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                obj.kind === "frame" &&
                  cn(
                    "rounded-xl border border-dashed",
                    isDarkCanvas
                      ? "border-white/18 bg-white/[0.03]"
                      : "border-neutral-300 bg-white/60 dark:border-neutral-700 dark:bg-neutral-900/40"
                  ),
                obj.kind === "shape" &&
                  cn(
                    obj.shapeKind === "circle" ? "rounded-full" : "rounded-2xl",
                    isDarkCanvas
                      ? "border border-white/12 bg-white/[0.06]"
                      : "border border-neutral-200/90 bg-white shadow-xs dark:border-neutral-700 dark:bg-neutral-800/80"
                  ),
                obj.kind === "text" && "rounded-lg px-3",
                selected && "ring-2 ring-[#0099ff] ring-offset-2 ring-offset-transparent"
              )}
            >
              {obj.kind === "frame" && (
                <span
                  className={cn(
                    "absolute -top-5 left-0 text-[11px] font-medium",
                    selected ? "text-[#0099ff]" : "text-muted-foreground"
                  )}
                >
                  {obj.label}
                </span>
              )}
              {obj.kind === "text" ? (
                <span className="text-base font-semibold tracking-tight">
                  {obj.label}
                </span>
              ) : (
                <span className="text-xs font-medium text-muted-foreground">
                  {obj.kind === "frame" ? "Artboard" : obj.label}
                </span>
              )}
              {activeTool === "code" && (
                <span className="absolute -bottom-5 left-0 rounded bg-[#0099ff] px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {obj.w}×{obj.h}
                </span>
              )}
            </div>
          )
        })}

        {/* FLOATING CANVAS TOOLBAR PILL (Bencho Signature) */}
        <div
          data-canvas-interactive
          data-bencho-flyout
          className="absolute bottom-9 left-1/2 z-30 -translate-x-1/2"
        >
          {/* Shape Sub-tool Flyout */}
          <AnimatePresence>
            {shapeMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 520, damping: 34 }}
                style={{ borderRadius: `${Math.max(10, corner - 4)}px` }}
                className={cn(
                  "absolute bottom-[calc(100%+10px)] left-[98px] flex items-center gap-1 p-1.5",
                  pillSurfaceClass
                )}
              >
                {SHAPES.map((s) => {
                  const active = shapeKind === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      title={s.label}
                      aria-label={s.label}
                      onClick={() => {
                        setShapeKind(s.id)
                        setActiveTool("shape")
                        setShapeMenuOpen(false)
                      }}
                      style={{ borderRadius: `${Math.max(6, innerRadius - 3)}px` }}
                      className={cn(
                        "inline-flex size-8 cursor-pointer items-center justify-center transition-colors",
                        active
                          ? "bg-[#0099ff] text-white"
                          : idleBtnClass
                      )}
                    >
                      <s.icon className="size-4 stroke-[1.9]" />
                    </button>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Floating Pill */}
          <div
            role="toolbar"
            aria-label="Canvas toolbar"
            style={{ borderRadius: `${corner}px` }}
            className={cn(
              "relative flex items-center gap-1 p-1.5 transition-shadow duration-200",
              pillSurfaceClass
            )}
          >
            {tools.map((tool, index) => {
              const isActive = activeTool === tool.id
              const showDividerBefore =
                index > 0 && tools[index - 1].group !== tool.group
              return (
                <React.Fragment key={tool.id}>
                  {showDividerBefore && (
                    <span
                      aria-hidden="true"
                      className={cn("mx-1 h-5 w-px shrink-0", dividerClass)}
                    />
                  )}
                  <div className="relative">
                    {/* Subtle hover tooltip */}
                    <AnimatePresence>
                      {hoveredTool === tool.id && !shapeMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 2 }}
                          transition={{ duration: 0.12 }}
                          className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white shadow-md dark:bg-neutral-100 dark:text-neutral-900"
                        >
                          <span>{tool.label}</span>
                          <kbd className="rounded bg-white/15 px-1 text-[10px] opacity-80 dark:bg-black/10">
                            {tool.shortcut}
                          </kbd>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="button"
                      aria-label={tool.label}
                      aria-pressed={isActive}
                      whileTap={{ scale: 0.93 }}
                      onMouseEnter={() => setHoveredTool(tool.id)}
                      onMouseLeave={() =>
                        setHoveredTool((cur) => (cur === tool.id ? null : cur))
                      }
                      onClick={() => handleToolClick(tool.id)}
                      style={{ borderRadius: `${innerRadius}px` }}
                      className={cn(
                        "relative flex size-10 cursor-pointer items-center justify-center transition-colors",
                        isActive ? "text-white" : idleBtnClass
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="bencho-canvas-toolbar-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 520,
                            damping: 36,
                          }}
                          style={{ borderRadius: `${innerRadius}px` }}
                          className="absolute inset-0 bg-[#0099ff] shadow-[0_2px_8px_rgba(0,153,255,0.35)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-center">
                        {tool.renderIcon()}
                      </span>
                      {/* Bottom-right corner flyout triangle indicator */}
                      {tool.hasSubmenu && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute right-1.5 bottom-1.5 z-10 size-0 border-r-[5px] border-t-[5px] border-t-transparent transition-colors",
                            isActive
                              ? "border-r-white/80"
                              : fill === "dark"
                                ? "border-r-neutral-500"
                                : "border-r-neutral-400"
                          )}
                        />
                      )}
                    </motion.button>
                  </div>
                </React.Fragment>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
