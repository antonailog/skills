// 来源：https://diceui.com/docs/components/base/data-table & https://tablecn.com（sadmann7/diceui），许可证 MIT
// 移植：基于 @tanstack/react-table v9 useTable/tableFeatures 与 @dnd-kit/* 还原 DiceUI / tablecn 高阶数据表套件（分面筛选、区间滑块、日期范围、多条件 AND/OR Filter List、可拖拽多列 Sort List、左右固定列、列显隐、DataTableSkeleton 与框内悬浮批量 Action Bar）；将 nuqs URL 同步替换为组件内 React state 以避免候选页 URL 冲突；外层收口为 560px 迷你应用框。
import * as React from "react"
import {
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
  type Column,
  type ColumnDef,
  type ColumnPinningState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  EyeOff,
  MoreHorizontal,
  Pin,
  PinOff,
  Settings2,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { Input } from "@/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"

import {
  DataTableFilterList,
  DataTableSkeleton,
  DataTableSortList,
  DateRangeFilter,
  FacetedFilter,
  FloatingActionBar,
  SliderRangeFilter,
} from "./components"
import {
  INITIAL_DICE_TASKS,
  LABEL_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_ICON_FALLBACK,
  STATUS_OPTIONS,
  type DiceTask,
} from "./data"
import {
  applyAdvancedFilters,
  type AdvancedFilterRule,
  type FilterFieldMeta,
  type JoinOperator,
} from "./filter-engine"

const features = tableFeatures({
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    text: sortFn_text,
  },
})

type DiceFeatures = typeof features

const MODES = [
  { key: "toolbar", label: "分面工具栏" },
  { key: "advanced", label: "高级条件构造 + 拖拽排序" },
  { key: "skeleton", label: "骨架加载态" },
] as const

const FILTER_FIELDS: FilterFieldMeta[] = [
  { id: "title", label: "Title", variant: "text" },
  {
    id: "status",
    label: "Status",
    variant: "select",
    options: STATUS_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
  },
  {
    id: "priority",
    label: "Priority",
    variant: "select",
    options: PRIORITY_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
  },
  {
    id: "label",
    label: "Label",
    variant: "select",
    options: LABEL_OPTIONS,
  },
  { id: "estimatedHours", label: "Est. Hours", variant: "number", unit: "hr" },
  { id: "createdAt", label: "Created At", variant: "date" },
  { id: "archived", label: "Archived", variant: "boolean" },
]

const SORTABLE_FIELDS = [
  { id: "code", label: "Task" },
  { id: "title", label: "Title" },
  { id: "status", label: "Status" },
  { id: "priority", label: "Priority" },
  { id: "estimatedHours", label: "Est. Hours" },
  { id: "createdAt", label: "Created At" },
]

function ColumnHeaderMenu({
  column,
  label,
}: {
  column: Column<DiceFeatures, DiceTask, unknown>
  label: string
}) {
  const sorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="-ml-1.5 flex h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:bg-accent"
        >
          <span className="truncate">{label}</span>
          {pinned && <Pin className="size-3 text-primary" />}
          {sorted === "asc" ? (
            <ArrowUp className="size-3.5 text-foreground" />
          ) : sorted === "desc" ? (
            <ArrowDown className="size-3.5 text-foreground" />
          ) : (
            <ChevronsUpDown className="size-3.5 opacity-60" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-36">
        <DropdownMenuItem onClick={() => column.toggleSorting(false, true)}>
          <ArrowUp className="size-3.5" />
          Asc
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => column.toggleSorting(true, true)}>
          <ArrowDown className="size-3.5" />
          Desc
        </DropdownMenuItem>
        {sorted && (
          <DropdownMenuItem onClick={() => column.clearSorting()}>
            <X className="size-3.5" />
            Clear sort
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {pinned !== "start" && (
          <DropdownMenuItem onClick={() => column.pin("start")}>
            <Pin className="size-3.5" />
            Pin left
          </DropdownMenuItem>
        )}
        {pinned !== "end" && (
          <DropdownMenuItem onClick={() => column.pin("end")}>
            <Pin className="size-3.5" />
            Pin right
          </DropdownMenuItem>
        )}
        {pinned && (
          <DropdownMenuItem onClick={() => column.pin(false)}>
            <PinOff className="size-3.5" />
            Unpin
          </DropdownMenuItem>
        )}
        {column.getCanHide() && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
              <EyeOff className="size-3.5" />
              Hide
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function getPinStyle(
  column: Column<DiceFeatures, DiceTask, unknown>,
  columnPinning: ColumnPinningState,
  isHeader: boolean
): React.CSSProperties {
  const pinned = column.getIsPinned()
  const startList = columnPinning.start ?? []
  const endList = columnPinning.end ?? []
  const isLastStart =
    pinned === "start" && startList[startList.length - 1] === column.id
  const isFirstEnd = pinned === "end" && endList[0] === column.id
  return {
    width: `${column.getSize()}px`,
    minWidth: `${column.getSize()}px`,
    position: pinned ? "sticky" : "relative",
    left: pinned === "start" ? `${column.getStart("start")}px` : undefined,
    right: pinned === "end" ? `${column.getAfter("end")}px` : undefined,
    zIndex: pinned ? (isHeader ? 25 : 10) : undefined,
    boxShadow: isLastStart
      ? "-1px 0 0 0 var(--border) inset, 4px 0 6px -4px rgb(0 0 0 / 0.12)"
      : isFirstEnd
        ? "1px 0 0 0 var(--border) inset, -4px 0 6px -4px rgb(0 0 0 / 0.12)"
        : undefined,
  }
}

export default function Demo() {
  const [mode, setMode] = React.useState<(typeof MODES)[number]["key"]>("toolbar")
  const [tasks, setTasks] = React.useState<DiceTask[]>(INITIAL_DICE_TASKS)

  // Toolbar simple filter states
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<string[]>([])
  const [priorityFilter, setPriorityFilter] = React.useState<string[]>([])
  const [hoursRange, setHoursRange] = React.useState<[number, number] | undefined>(undefined)
  const [dateRange, setDateRange] = React.useState<[string, string] | undefined>(undefined)

  // Advanced Filter List state (pre-seeded with one example rule when switching to advanced mode)
  const [advancedRules, setAdvancedRules] = React.useState<AdvancedFilterRule[]>([
    {
      filterId: "seed-1",
      id: "priority",
      variant: "select",
      operator: "inArray",
      value: ["high", "medium"],
    },
  ])
  const [joinOperator, setJoinOperator] = React.useState<JoinOperator>("and")

  // Table state
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "createdAt", desc: true },
  ])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({
    "28": true,
    "26": true,
  })
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [columnPinning, setColumnPinning] = React.useState<ColumnPinningState>({
    start: ["select", "code"],
    end: ["actions"],
  })
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [exportedNotice, setExportedNotice] = React.useState(false)

  // Facet counts on full tasks list
  const statusCounts = React.useMemo(() => {
    const map = new Map<string, number>()
    for (const t of tasks) map.set(t.status, (map.get(t.status) ?? 0) + 1)
    return map
  }, [tasks])

  const priorityCounts = React.useMemo(() => {
    const map = new Map<string, number>()
    for (const t of tasks) map.set(t.priority, (map.get(t.priority) ?? 0) + 1)
    return map
  }, [tasks])

  const filteredData = React.useMemo(() => {
    if (mode === "advanced") {
      return applyAdvancedFilters(tasks, advancedRules, joinOperator)
    }
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q) && !t.code.toLowerCase().includes(q)) {
        return false
      }
      if (statusFilter.length > 0 && !statusFilter.includes(t.status)) return false
      if (priorityFilter.length > 0 && !priorityFilter.includes(t.priority)) return false
      if (hoursRange && (t.estimatedHours < hoursRange[0] || t.estimatedHours > hoursRange[1])) {
        return false
      }
      if (dateRange) {
        if (dateRange[0] && t.createdAt < dateRange[0]) return false
        if (dateRange[1] && t.createdAt > dateRange[1]) return false
      }
      return true
    })
  }, [tasks, mode, advancedRules, joinOperator, search, statusFilter, priorityFilter, hoursRange, dateRange])

  const deleteRow = React.useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setRowSelection((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const duplicateRow = React.useCallback((task: DiceTask) => {
    const id = `${task.id}-${Date.now()}`
    setTasks((prev) => [
      { ...task, id, code: `TASK-${1000 + Math.floor(Math.random() * 8999)}`, title: `${task.title} (Copy)` },
      ...prev,
    ])
  }, [])

  const columns = React.useMemo<ColumnDef<DiceFeatures, DiceTask>[]>(
    () => [
      {
        id: "select",
        size: 40,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all"
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.code}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
          />
        ),
      },
      {
        accessorKey: "code",
        size: 108,
        enableHiding: false,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Task" />,
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-muted-foreground">
            {row.original.code}
          </span>
        ),
      },
      {
        accessorKey: "title",
        size: 420,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Title" />,
        cell: ({ row }) => {
          const labelOpt = LABEL_OPTIONS.find((l) => l.value === row.original.label)
          return (
            <div className="flex items-center gap-2">
              {labelOpt && (
                <Badge variant="outline" className="rounded-sm px-1.5 text-[11px] font-normal">
                  {labelOpt.label}
                </Badge>
              )}
              <span className="truncate font-medium text-foreground">
                {row.original.title}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: "status",
        size: 132,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Status" />,
        cell: ({ row }) => {
          const opt = STATUS_OPTIONS.find((s) => s.value === row.original.status)
          const Icon = opt?.icon ?? STATUS_ICON_FALLBACK
          return (
            <Badge variant="outline" className="gap-1.5 rounded-md py-0.5 font-normal">
              <Icon className="size-3.5 text-muted-foreground" />
              <span>{opt?.label ?? row.original.status}</span>
            </Badge>
          )
        },
      },
      {
        accessorKey: "priority",
        size: 112,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Priority" />,
        cell: ({ row }) => {
          const opt = PRIORITY_OPTIONS.find((p) => p.value === row.original.priority)
          const Icon = opt?.icon ?? ArrowRight
          return (
            <Badge variant="outline" className="gap-1 rounded-md py-0.5 font-normal">
              <Icon className="size-3.5 text-muted-foreground" />
              <span>{opt?.label ?? row.original.priority}</span>
            </Badge>
          )
        },
      },
      {
        accessorKey: "estimatedHours",
        size: 110,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Est. Hours" />,
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums">
            {row.original.estimatedHours} hr
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        size: 128,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Created At" />,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {row.original.createdAt}
          </span>
        ),
      },
      {
        accessorKey: "archived",
        size: 96,
        header: ({ column }) => <ColumnHeaderMenu column={column} label="Archived" />,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.archived ? "Yes" : "No"}
          </span>
        ),
      },
      {
        id: "actions",
        size: 52,
        enableSorting: false,
        enableHiding: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-xs" className="size-7">
                <MoreHorizontal className="size-4" />
                <span className="sr-only">Open row menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => duplicateRow(row.original)}>
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => deleteRow(row.original.id)}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [deleteRow, duplicateRow]
  )

  const table = useTable(
    {
      features,
      data: filteredData,
      columns,
      getRowId: (row) => row.id,
      state: {
        sorting,
        rowSelection,
        columnVisibility,
        columnPinning,
        pagination,
      },
      onSortingChange: setSorting,
      onRowSelectionChange: setRowSelection,
      onColumnVisibilityChange: setColumnVisibility,
      onColumnPinningChange: setColumnPinning,
      onPaginationChange: setPagination,
      enableRowSelection: true,
      enableMultiSort: true,
    },
    (state) => ({
      sorting: state.sorting,
      rowSelection: state.rowSelection,
      columnVisibility: state.columnVisibility,
      columnPinning: state.columnPinning,
      pagination: state.pagination,
    })
  )

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
  const hasSimpleFilters =
    search !== "" ||
    statusFilter.length > 0 ||
    priorityFilter.length > 0 ||
    hoursRange !== undefined ||
    dateRange !== undefined

  const resetSimpleFilters = () => {
    setSearch("")
    setStatusFilter([])
    setPriorityFilter([])
    setHoursRange(undefined)
    setDateRange(undefined)
    table.setPageIndex(0)
  }

  const handleBulkStatus = (status: DiceTask["status"]) => {
    const idSet = new Set(selectedIds)
    setTasks((prev) =>
      prev.map((t) => (idSet.has(t.id) ? { ...t, status } : t))
    )
  }

  const handleBulkPriority = (priority: DiceTask["priority"]) => {
    const idSet = new Set(selectedIds)
    setTasks((prev) =>
      prev.map((t) => (idSet.has(t.id) ? { ...t, priority } : t))
    )
  }

  const handleBulkDelete = () => {
    const idSet = new Set(selectedIds)
    setTasks((prev) => prev.filter((t) => !idSet.has(t.id)))
    setRowSelection({})
  }

  const handleExport = () => {
    setExportedNotice(true)
    window.setTimeout(() => setExportedNotice(false), 1600)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="text-xs text-muted-foreground">
          {filteredData.length} / {tasks.length} rows · 左右固定列可横向滚动体验
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="flex h-full flex-col gap-3 p-5">
          {mode === "skeleton" ? (
            <DataTableSkeleton columnCount={8} rowCount={8} filterCount={3} />
          ) : (
            <>
              {/* Toolbar */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {mode === "toolbar" ? (
                    <>
                      <Input
                        placeholder="Search tasks..."
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value)
                          table.setPageIndex(0)
                        }}
                        className="h-8 w-44 lg:w-56"
                      />
                      <FacetedFilter
                        title="Status"
                        options={STATUS_OPTIONS}
                        selected={statusFilter}
                        counts={statusCounts}
                        onChange={(v) => {
                          setStatusFilter(v)
                          table.setPageIndex(0)
                        }}
                      />
                      <FacetedFilter
                        title="Priority"
                        options={PRIORITY_OPTIONS}
                        selected={priorityFilter}
                        counts={priorityCounts}
                        onChange={(v) => {
                          setPriorityFilter(v)
                          table.setPageIndex(0)
                        }}
                      />
                      <SliderRangeFilter
                        title="Est. Hours"
                        unit="hr"
                        min={0}
                        max={20}
                        value={hoursRange}
                        onChange={(v) => {
                          setHoursRange(v)
                          table.setPageIndex(0)
                        }}
                      />
                      <DateRangeFilter
                        title="Created At"
                        value={dateRange}
                        onChange={(v) => {
                          setDateRange(v)
                          table.setPageIndex(0)
                        }}
                      />
                      {hasSimpleFilters && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2"
                          onClick={resetSimpleFilters}
                        >
                          <X className="size-3.5" />
                          Reset
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      <DataTableFilterList
                        fields={FILTER_FIELDS}
                        rules={advancedRules}
                        joinOperator={joinOperator}
                        onRulesChange={(r) => {
                          setAdvancedRules(r)
                          table.setPageIndex(0)
                        }}
                        onJoinOperatorChange={setJoinOperator}
                      />
                      <DataTableSortList
                        sorting={sorting}
                        onSortingChange={setSorting}
                        sortableFields={SORTABLE_FIELDS}
                      />
                      {advancedRules.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                            {joinOperator}
                          </Badge>
                          <span>
                            {advancedRules.length} active condition
                            {advancedRules.length > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* View options */}
                <Popover modal={false}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 gap-1.5">
                      <Settings2 className="size-3.5 text-muted-foreground" />
                      View
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-44 p-0">
                    <Command>
                      <CommandInput placeholder="Search columns..." />
                      <CommandList>
                        <CommandEmpty>No columns found.</CommandEmpty>
                        <CommandGroup>
                          {table
                            .getAllLeafColumns()
                            .filter((col) => col.getCanHide())
                            .map((col) => {
                              const visible = col.getIsVisible()
                              return (
                                <CommandItem
                                  key={col.id}
                                  onSelect={() => col.toggleVisibility(!visible)}
                                >
                                  <span className="flex-1 truncate capitalize">
                                    {col.id}
                                  </span>
                                  <Check
                                    className={cn(
                                      "size-3.5",
                                      visible ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              )
                            })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Sticky-header & Pinned-columns Table */}
              <div className="min-h-0 flex-1 overflow-auto rounded-md border">
                <table
                  className="w-full caption-bottom border-separate border-spacing-0 text-sm"
                  style={{ minWidth: `${table.getTotalSize()}px` }}
                >
                  <thead className="sticky top-0 z-20 bg-background">
                    {table.getHeaderGroups().map((hg) => (
                      <tr key={hg.id} className="group/row">
                        {hg.headers.map((header) => (
                          <th
                            key={header.id}
                            style={getPinStyle(header.column, columnPinning, true)}
                            className="h-10 border-b bg-background px-2.5 text-left align-middle font-medium whitespace-nowrap"
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => {
                        const isSelected = row.getIsSelected()
                        return (
                          <tr
                            key={row.id}
                            data-state={isSelected ? "selected" : undefined}
                            className="group/row transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted/70"
                          >
                            {row.getVisibleCells().map((cell) => {
                              const pinned = cell.column.getIsPinned()
                              return (
                                <td
                                  key={cell.id}
                                  style={getPinStyle(cell.column, columnPinning, false)}
                                  className={cn(
                                    "border-b px-2.5 py-2 align-middle whitespace-nowrap group-last/row:border-b-0",
                                    pinned &&
                                      (isSelected
                                        ? "bg-muted"
                                        : "bg-background group-hover/row:bg-muted/40")
                                  )}
                                >
                                  {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext()
                                  )}
                                </td>
                              )
                            })}
                          </tr>
                        )
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={table.getVisibleLeafColumns().length}
                          className="h-28 text-center text-sm text-muted-foreground"
                        >
                          No results match the current filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
                <div className="text-xs text-muted-foreground">
                  {selectedIds.length} of {filteredData.length} row(s) selected.
                </div>
                <div className="flex items-center gap-4 lg:gap-6">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">Rows per page</span>
                    <Select
                      value={String(pagination.pageSize)}
                      onValueChange={(v) => table.setPageSize(Number(v))}
                    >
                      <SelectTrigger className="h-7 w-16 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent side="top">
                        {[10, 20, 30, 50].map((s) => (
                          <SelectItem key={s} value={String(s)}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-xs font-medium tabular-nums">
                    Page {pagination.pageIndex + 1} of{" "}
                    {Math.max(1, table.getPageCount())}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="size-7"
                      onClick={() => table.setPageIndex(0)}
                      disabled={!table.getCanPreviousPage()}
                      aria-label="First page"
                    >
                      <ChevronsLeft className="size-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="size-7"
                      onClick={() => table.previousPage()}
                      disabled={!table.getCanPreviousPage()}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="size-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="size-7"
                      onClick={() => table.nextPage()}
                      disabled={!table.getCanNextPage()}
                      aria-label="Next page"
                    >
                      <ChevronRight className="size-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="size-7"
                      onClick={() =>
                        table.setPageIndex(Math.max(0, table.getPageCount() - 1))
                      }
                      disabled={!table.getCanNextPage()}
                      aria-label="Last page"
                    >
                      <ChevronsRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Floating bulk action bar */}
              <FloatingActionBar
                selectedCount={selectedIds.length}
                onClear={() => setRowSelection({})}
                onBulkStatus={handleBulkStatus}
                onBulkPriority={handleBulkPriority}
                onBulkDelete={handleBulkDelete}
                onExport={handleExport}
                exportedNotice={exportedNotice}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
