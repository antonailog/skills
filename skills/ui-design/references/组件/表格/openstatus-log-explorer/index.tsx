// 来源：https://data-table.openstatus.dev（openstatusHQ/data-table-filters），许可证 MIT
// 移植：基于 @tanstack/react-table v9 useTable/tableFeatures、recharts、cmdk、@dnd-kit/* 与 radix-ui 还原 OpenStatus Logs Explorer（左侧可折叠多维分面筛选 + ⌘K 结构化命令栏 + 可框选缩放时间堆叠柱图 + 列宽拖拽/排序/View 拖拽列序 + 框内右侧详情抽屉 + Load More 异步加载模拟）；裁剪 Drizzle/nuqs/React Query 服务端耦合为纯内存状态；h-screen 改为 h-full 收口进 560px 迷你应用框，禁用全局 window 快捷键监听防止与候选页其他 Demo 冲突。
import * as React from "react"
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type SortingState,
} from "@tanstack/react-table"
import { format } from "date-fns"
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  LoaderCircle,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCcw,
  Settings2,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import { Skeleton } from "@/ui/skeleton"

import {
  ALL_LOGS,
  buildTimelineBuckets,
  EMPTY_FILTERS,
  filterLogs,
  formatLatency,
  hasAnyFilters,
  type LogFilters,
  type LogLevel,
  type LogRecord,
} from "./data"
import { DetailSheet } from "./detail-sheet"
import { FilterCommandBar } from "./filter-command"
import { FilterSidebar } from "./filter-sidebar"
import { TimelineChart } from "./timeline-chart"
import "./openstatus.css"

const features = tableFeatures({
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

type OsFeatures = typeof features

const LEVEL_BAR: Record<LogLevel, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
}

const MODES = [
  { key: "explorer", label: "日志探索" },
  { key: "loading", label: "骨架加载态" },
] as const

function SortableColumnItem({
  id,
  label,
  visible,
  onToggle,
}: {
  id: string
  label: string
  visible: boolean
  onToggle: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "flex items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-accent",
        isDragging && "bg-muted opacity-70"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex flex-1 cursor-pointer items-center gap-2 text-left"
      >
        <span
          className={cn(
            "flex size-3.5 items-center justify-center rounded-sm border",
            visible
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input opacity-50"
          )}
        >
          {visible && <Check className="size-2.5" />}
        </span>
        <span className="capitalize">{label}</span>
      </button>
      <button
        type="button"
        aria-label={`Reorder ${label}`}
        className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" />
      </button>
    </div>
  )
}

export default function Demo() {
  const [mode, setMode] = React.useState<(typeof MODES)[number]["key"]>("explorer")
  const [controlsOpen, setControlsOpen] = React.useState(true)
  const [filters, setFilters] = React.useState<LogFilters>(EMPTY_FILTERS)
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "date", desc: true },
  ])
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [columnOrder, setColumnOrder] = React.useState<string[]>([
    "level",
    "date",
    "status",
    "method",
    "host",
    "pathname",
    "latency",
    "regions",
    "timing",
  ])
  const [visibleLimit, setVisibleLimit] = React.useState(25)
  const [isFetchingMore, setIsFetchingMore] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [selectedUuid, setSelectedUuid] = React.useState<string | null>(null)

  const filteredLogs = React.useMemo(
    () => filterLogs(ALL_LOGS, filters),
    [filters]
  )

  const loadedLogs = React.useMemo(
    () => filteredLogs.slice(0, visibleLimit),
    [filteredLogs, visibleLimit]
  )

  const timelineBuckets = React.useMemo(
    () => buildTimelineBuckets(filteredLogs, filters.timeRange, 36),
    [filteredLogs, filters.timeRange]
  )

  const columns = React.useMemo<ColumnDef<OsFeatures, LogRecord>[]>(
    () => [
      {
        accessorKey: "level",
        header: () => <span className="sr-only">Level</span>,
        size: 28,
        enableSorting: false,
        enableResizing: false,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <span
              title={row.original.level}
              className={cn(
                "h-3.5 w-1.5 rounded-xs",
                LEVEL_BAR[row.original.level]
              )}
            />
          </div>
        ),
      },
      {
        accessorKey: "date",
        header: "Date",
        size: 146,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {format(row.original.date, "LLL dd, HH:mm:ss")}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        size: 74,
        cell: ({ row }) => {
          const code = row.original.status
          return (
            <span
              className={cn(
                "font-mono text-xs font-medium",
                code >= 500
                  ? "text-red-600 dark:text-red-400"
                  : code >= 400
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {code}
            </span>
          )
        },
      },
      {
        accessorKey: "method",
        header: "Method",
        size: 76,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.method}
          </span>
        ),
      },
      {
        accessorKey: "host",
        header: "Host",
        size: 175,
        cell: ({ row }) => (
          <span className="block truncate font-mono text-xs text-foreground">
            {row.original.host}
          </span>
        ),
      },
      {
        accessorKey: "pathname",
        header: "Pathname",
        size: 195,
        cell: ({ row }) => (
          <span className="block truncate font-mono text-xs text-muted-foreground">
            {row.original.pathname}
          </span>
        ),
      },
      {
        accessorKey: "latency",
        header: "Latency",
        size: 94,
        cell: ({ row }) => (
          <span className="block text-right font-mono text-xs tabular-nums">
            {formatLatency(row.original.latency)}
          </span>
        ),
      },
      {
        accessorKey: "regions",
        header: "Regions",
        size: 112,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            {row.original.regions.map((r) => (
              <Badge
                key={r}
                variant="outline"
                className="rounded-sm px-1.5 py-0 font-mono text-[10px] uppercase"
              >
                {r}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        id: "timing",
        header: "Timing Phases",
        size: 120,
        enableSorting: false,
        cell: ({ row }) => {
          const t = row.original.timing
          const sum = Math.max(1, t.dns + t.connection + t.tls + t.ttfb + t.transfer)
          return (
            <div className="flex h-2 w-24 overflow-hidden rounded-xs bg-muted">
              <div className="bg-emerald-500" style={{ width: `${(t.dns / sum) * 100}%` }} />
              <div className="bg-cyan-500" style={{ width: `${(t.connection / sum) * 100}%` }} />
              <div className="bg-blue-500" style={{ width: `${(t.tls / sum) * 100}%` }} />
              <div className="bg-violet-500" style={{ width: `${(t.ttfb / sum) * 100}%` }} />
              <div className="bg-amber-500" style={{ width: `${(t.transfer / sum) * 100}%` }} />
            </div>
          )
        },
      },
    ],
    []
  )

  const table = useTable(
    {
      features,
      data: loadedLogs,
      columns,
      getRowId: (row) => row.uuid,
      columnResizeMode: "onChange",
      state: {
        sorting,
        columnVisibility,
        columnOrder,
      },
      onSortingChange: setSorting,
      onColumnVisibilityChange: setColumnVisibility,
      onColumnOrderChange: setColumnOrder,
    },
    (state) => ({
      sorting: state.sorting,
      columnVisibility: state.columnVisibility,
      columnOrder: state.columnOrder,
      columnSizing: state.columnSizing,
      columnResizing: state.columnResizing,
    })
  )

  const rows = table.getRowModel().rows
  const selectedIndex = rows.findIndex((r) => r.original.uuid === selectedUuid)
  const selectedLog = selectedIndex >= 0 ? rows[selectedIndex].original : null
  const hasMore = loadedLogs.length < filteredLogs.length
  const anyFilters = hasAnyFilters(filters)

  const handleLoadMore = () => {
    if (isFetchingMore || !hasMore) return
    setIsFetchingMore(true)
    window.setTimeout(() => {
      setVisibleLimit((prev) => prev + 25)
      setIsFetchingMore(false)
    }, 380)
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    window.setTimeout(() => {
      setIsRefreshing(false)
    }, 450)
  }

  const handleIncludeFilter = (
    field: "level" | "status" | "region" | "method" | "host",
    value: string | number
  ) => {
    setFilters((prev) => {
      if (field === "level") {
        const v = value as LogLevel
        return {
          ...prev,
          levels: prev.levels.includes(v) ? prev.levels : [...prev.levels, v],
        }
      }
      if (field === "status") {
        const v = Number(value)
        return {
          ...prev,
          statuses: prev.statuses.includes(v)
            ? prev.statuses
            : [...prev.statuses, v],
        }
      }
      if (field === "region") {
        const v = String(value)
        return {
          ...prev,
          regions: prev.regions.includes(v)
            ? prev.regions
            : [...prev.regions, v],
        }
      }
      if (field === "method") {
        const v = value as LogRecord["method"]
        return {
          ...prev,
          methods: prev.methods.includes(v)
            ? prev.methods
            : [...prev.methods, v],
        }
      }
      return { ...prev, host: String(value) }
    })
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  )

  const handleColumnDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = columnOrder.indexOf(String(active.id))
    const newIndex = columnOrder.indexOf(String(over.id))
    if (oldIndex !== -1 && newIndex !== -1) {
      setColumnOrder(arrayMove(columnOrder, oldIndex, newIndex))
    }
  }

  const isLoadingView = mode === "loading"

  return (
    <div className="openstatus-log-explorer-root flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="text-xs text-muted-foreground">
          支持左侧分面筛选、⌘K 命令语法、柱图拖拽框选缩放与点击行开右侧详情抽屉
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="flex h-full w-full">
          {/* Left collapsible filter sidebar */}
          <FilterSidebar
            open={controlsOpen}
            allLogs={ALL_LOGS}
            filters={filters}
            onChange={(next) => {
              setFilters(next)
              setVisibleLimit(25)
            }}
            onResetAll={() => {
              setFilters(EMPTY_FILTERS)
              setVisibleLimit(25)
            }}
            hasFilters={anyFilters}
          />

          {/* Main right column */}
          <div className="relative flex min-w-0 flex-1 flex-col">
            {/* Border rail toggle handle */}
            <button
              type="button"
              aria-label="Toggle filter sidebar"
              title="Toggle Filters"
              onClick={() => setControlsOpen((v) => !v)}
              className={cn(
                "absolute inset-y-0 left-0 z-30 w-2 -translate-x-1/2 transition-colors hover:bg-primary/20",
                controlsOpen ? "cursor-w-resize" : "cursor-e-resize"
              )}
            />

            {/* Top command + toolbar + timeline chart */}
            <div className="relative z-10 flex shrink-0 flex-col gap-2.5 border-b bg-background p-3">
              <FilterCommandBar
                filters={filters}
                isLoading={isRefreshing || isLoadingView}
                onApplyFilters={(next) => {
                  setFilters(next)
                  setVisibleLimit(25)
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setControlsOpen((v) => !v)}
                    className="h-7 gap-1.5 px-2 text-xs"
                  >
                    {controlsOpen ? (
                      <>
                        <PanelLeftClose className="size-3.5" />
                        <span>Hide Controls</span>
                      </>
                    ) : (
                      <>
                        <PanelLeftOpen className="size-3.5" />
                        <span>Show Controls</span>
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono font-medium text-foreground">
                      {filteredLogs.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-mono font-medium text-foreground">
                      {ALL_LOGS.length}
                    </span>{" "}
                    row(s) filtered
                  </p>
                  {filters.timeRange && (
                    <Badge
                      variant="secondary"
                      className="gap-1 rounded-sm px-1.5 font-mono text-[10px]"
                    >
                      Zoomed
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, timeRange: null }))
                        }
                        className="cursor-pointer hover:text-foreground"
                        aria-label="Clear time zoom"
                      >
                        <X className="size-2.5" />
                      </button>
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {anyFilters && (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="h-7 gap-1 px-2 text-xs"
                      onClick={() => setFilters(EMPTY_FILTERS)}
                    >
                      <X className="size-3" />
                      Reset
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="icon-xs"
                    className="size-7"
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    aria-label="Refresh logs"
                  >
                    {isRefreshing ? (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    ) : (
                      <RefreshCcw className="size-3.5" />
                    )}
                  </Button>

                  {/* Column visibility + drag reorder */}
                  <Popover modal={false}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon-xs"
                        className="size-7"
                        aria-label="Configure columns"
                      >
                        <Settings2 className="size-3.5" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-48 p-1.5">
                      <p className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                        Columns (drag to reorder)
                      </p>
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleColumnDragEnd}
                      >
                        <SortableContext
                          items={columnOrder.filter((id) => id !== "level")}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="flex flex-col">
                            {columnOrder
                              .filter((id) => id !== "level")
                              .map((colId) => {
                                const col = table.getColumn(colId)
                                if (!col) return null
                                return (
                                  <SortableColumnItem
                                    key={colId}
                                    id={colId}
                                    label={colId}
                                    visible={col.getIsVisible()}
                                    onToggle={() =>
                                      col.toggleVisibility(!col.getIsVisible())
                                    }
                                  />
                                )
                              })}
                          </div>
                        </SortableContext>
                      </DndContext>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Stacked Timeline Histogram with Drag-to-Zoom */}
              <TimelineChart
                buckets={timelineBuckets}
                onZoomRange={(range) => {
                  setFilters((prev) => ({ ...prev, timeRange: range }))
                  setVisibleLimit(25)
                }}
              />
            </div>

            {/* Scrollable Table Area */}
            <div className="min-h-0 flex-1 overflow-auto">
              <table
                className="w-full caption-bottom border-separate border-spacing-0 text-sm"
                style={{ minWidth: `${table.getTotalSize()}px` }}
              >
                <thead className="sticky top-0 z-20 bg-background">
                  {table.getHeaderGroups().map((hg) => (
                    <tr
                      key={hg.id}
                      className="bg-muted/50 [&>:not(:last-child)]:border-r"
                    >
                      {hg.headers.map((header) => {
                        const sorted = header.column.getIsSorted()
                        const canSort = header.column.getCanSort()
                        return (
                          <th
                            key={header.id}
                            style={{ width: `${header.getSize()}px` }}
                            className="relative h-8 border-b px-2 text-left align-middle text-xs font-medium text-muted-foreground select-none"
                          >
                            {header.isPlaceholder ? null : canSort ? (
                              <button
                                type="button"
                                onClick={() => header.column.toggleSorting()}
                                className="flex w-full cursor-pointer items-center justify-between gap-1 text-left hover:text-foreground"
                              >
                                <span className="truncate">
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                                </span>
                                <span className="flex flex-col">
                                  <ChevronUp
                                    className={cn(
                                      "-mb-0.5 size-2.5",
                                      sorted === "asc"
                                        ? "text-foreground"
                                        : "text-muted-foreground/40"
                                    )}
                                  />
                                  <ChevronDown
                                    className={cn(
                                      "-mt-0.5 size-2.5",
                                      sorted === "desc"
                                        ? "text-foreground"
                                        : "text-muted-foreground/40"
                                    )}
                                  />
                                </span>
                              </button>
                            ) : (
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )
                            )}
                            {header.column.getCanResize() && (
                              <div
                                onDoubleClick={() => header.column.resetSize()}
                                onMouseDown={header.getResizeHandler()}
                                onTouchStart={header.getResizeHandler()}
                                className="absolute top-0 right-0 z-10 h-full w-2 cursor-col-resize touch-none hover:bg-primary/40"
                              />
                            )}
                          </th>
                        )
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {isLoadingView ? (
                    Array.from({ length: 10 }).map((_, idx) => (
                      <tr key={idx} className="border-b">
                        {table.getVisibleLeafColumns().map((col) => (
                          <td
                            key={col.id}
                            className="border-b px-2 py-2"
                            style={{ width: `${col.getSize()}px` }}
                          >
                            <Skeleton className="h-4 w-full" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : rows.length > 0 ? (
                    <>
                      {rows.map((row) => {
                        const isSelected = row.original.uuid === selectedUuid
                        const rowTint =
                          row.original.level === "error"
                            ? "bg-red-500/[0.04] hover:bg-red-500/[0.08]"
                            : row.original.level === "warning"
                              ? "bg-amber-500/[0.04] hover:bg-amber-500/[0.08]"
                              : "hover:bg-muted/50"

                        return (
                          <tr
                            key={row.id}
                            onClick={() =>
                              setSelectedUuid((cur) =>
                                cur === row.original.uuid
                                  ? null
                                  : row.original.uuid
                              )
                            }
                            className={cn(
                              "cursor-pointer transition-colors [&>:not(:last-child)]:border-r",
                              rowTint,
                              isSelected &&
                                "bg-muted/80 outline-1 -outline-offset-1 outline-primary"
                            )}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td
                                key={cell.id}
                                style={{
                                  width: `${cell.column.getSize()}px`,
                                  maxWidth: `${cell.column.getSize()}px`,
                                }}
                                className="truncate border-b px-2 py-1.5 align-middle"
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </td>
                            ))}
                          </tr>
                        )
                      })}
                      <tr>
                        <td
                          colSpan={table.getVisibleLeafColumns().length}
                          className="py-3 text-center"
                        >
                          {hasMore ? (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isFetchingMore}
                              onClick={handleLoadMore}
                              className="h-7 text-xs"
                            >
                              {isFetchingMore && (
                                <LoaderCircle className="size-3.5 animate-spin" />
                              )}
                              Load More ({loadedLogs.length} /{" "}
                              {filteredLogs.length})
                            </Button>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              No more data to load (
                              <span className="font-mono font-medium">
                                {filteredLogs.length}
                              </span>{" "}
                              of{" "}
                              <span className="font-mono font-medium">
                                {ALL_LOGS.length}
                              </span>{" "}
                              rows)
                            </p>
                          )}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <tr>
                      <td
                        colSpan={table.getVisibleLeafColumns().length}
                        className="h-28 text-center text-sm text-muted-foreground"
                      >
                        No logs match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Contained right slide-over detail sheet */}
        <DetailSheet
          row={selectedLog}
          hasPrev={selectedIndex > 0}
          hasNext={selectedIndex >= 0 && selectedIndex < rows.length - 1}
          onPrev={() => {
            if (selectedIndex > 0) {
              setSelectedUuid(rows[selectedIndex - 1].original.uuid)
            }
          }}
          onNext={() => {
            if (selectedIndex >= 0 && selectedIndex < rows.length - 1) {
              setSelectedUuid(rows[selectedIndex + 1].original.uuid)
            }
          }}
          onClose={() => setSelectedUuid(null)}
          onIncludeFilter={handleIncludeFilter}
        />
      </div>
    </div>
  )
}
