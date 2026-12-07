// 来源：https://www.boardui.com/components/data-table（BoardUI/boardui 免费开源组件），许可证 MIT
// 移植：保留原版 react-aria-components Table/Checkbox/Select/Menu/Tooltip、@remixicon/react 图标与 BoardUI 视觉令牌/密度切换/骨架屏；将 @tanstack/react-table 从 v8 升级至工程已装的 v9 useTable/tableFeatures；缺失的 /avatars/*.webp 本地头像改为高对比度字母头像；行删除与复制接入本地 state；外层收口为 560px 迷你应用框。
import * as React from "react"
import {
  RiArchiveLine,
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiDeleteBin6Line,
  RiDownload2Line,
  RiEditLine,
  RiFileCopyLine,
  RiMore2Fill,
  RiSearchLine,
  RiSubtractLine,
  RiUserLine,
} from "@remixicon/react"
import {
  Button as AriaButton,
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Column as AriaColumn,
  Focusable,
  ListBox,
  ListBoxItem,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover as AriaPopover,
  Row as AriaRow,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip as AriaTooltip,
  TooltipTrigger,
} from "react-aria-components"
import {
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
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Skeleton } from "@/ui/skeleton"

import "./boardui-data-table.css"

type TableSize = "sm" | "md"
type StatusColor = "lime" | "yellow" | "rose" | "cyan"
type Status = { label: string; color: StatusColor }

const STATUSES: Status[] = [
  { label: "Shipped", color: "lime" },
  { label: "Delivery waiting", color: "yellow" },
  { label: "Delivery failed", color: "rose" },
  { label: "Confirmed", color: "cyan" },
]

const PRODUCTS = [
  "Sneakers",
  "Backpack",
  "Smart watch",
  "Headphones",
  "Sunglasses",
  "Wallet",
]
const REGIONS = ["North America", "Europe", "Asia", "Oceania"]
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

const PRICE_BUCKETS: {
  id: string
  label: string
  test: (p: number) => boolean
}[] = [
  { id: "all", label: "All prices", test: () => true },
  { id: "under-100", label: "Under $100", test: (p) => p < 100 },
  { id: "100-500", label: "$100 – $500", test: (p) => p >= 100 && p <= 500 },
  { id: "500-1000", label: "$500 – $1,000", test: (p) => p > 500 && p <= 1000 },
  { id: "over-1000", label: "Over $1,000", test: (p) => p > 1000 },
]

type Customer = {
  id: string
  name: string
  avatarTone: string
  initialsColor: "neutral" | "blue"
  purchase: "completed" | "waiting" | "processing"
  status: Status
  product: string
  region: string
  price: number
  updated: string
  updatedTs: number
}

const PHOTO_PEOPLE: { name: string; tone: string }[] = [
  { name: "John Clarkson", tone: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" },
  { name: "Aspen Lubin", tone: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" },
  { name: "Michael Ekstrom", tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  { name: "Kianna Vaccaro", tone: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  { name: "Livia Saris", tone: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" },
  { name: "Jaydon Aminoff", tone: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" },
  { name: "Maria Lubin", tone: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300" },
  { name: "Ann Press", tone: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300" },
]

const FIRST_NAMES = [
  "Marcus", "Cheyenne", "Alfredo", "Talan", "Roger", "Cristofer", "Emery",
  "Kadin", "Nolan", "Ruben", "Skylar", "Hanna", "Corey", "Miracle", "Zaire",
  "Cooper", "Leilani", "Alena", "Terry", "Jaxson",
]
const LAST_NAMES = [
  "Culhane", "Herwitz", "Septimus", "Bergson", "Curtis", "Vetrovs", "Rhiel",
  "Dokidis", "Kenter", "Stanton", "Baptista", "Workman", "Torff", "Calzoni",
  "Rosser", "Geidt", "Bator", "Vaccaro", "Lipshutz", "Botosh",
]

function makeRng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function formatPrice(n: number) {
  return n >= 1000
    ? `$${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}`
    : `$${n}`
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

const INITIAL_CUSTOMERS: Customer[] = (() => {
  const rng = makeRng(42)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)]
  return Array.from({ length: 48 }, (_, i) => {
    const status = pick(STATUSES)
    const purchase: Customer["purchase"] =
      rng() < 0.24
        ? "processing"
        : status.label === "Shipped" || status.label === "Confirmed"
          ? "completed"
          : "waiting"
    const price = 20 + Math.floor(rng() * 3980)
    const monthIdx = Math.floor(rng() * 12)
    const day = 1 + Math.floor(rng() * 28)
    const updated = `${MONTHS[monthIdx]} ${String(day).padStart(2, "0")}, 2026`
    const updatedTs = new Date(2026, monthIdx, day).getTime()
    const base = {
      id: String(i),
      purchase,
      status,
      product: pick(PRODUCTS),
      region: pick(REGIONS),
      price,
      updated,
      updatedTs,
    }
    if (i < PHOTO_PEOPLE.length) {
      return {
        ...base,
        name: PHOTO_PEOPLE[i].name,
        avatarTone: PHOTO_PEOPLE[i].tone,
        initialsColor: "neutral" as const,
      }
    }
    const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
    const blue = rng() > 0.5
    return {
      ...base,
      name,
      avatarTone: blue
        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
        : "bg-muted text-muted-foreground",
      initialsColor: blue ? ("blue" as const) : ("neutral" as const),
    }
  })
})()

const LOADING_WIDTHS = [
  { nameWidth: "w-28", statusWidth: "w-[108px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-24", statusWidth: "w-[124px]", priceWidth: "w-12" },
  { nameWidth: "w-32", statusWidth: "w-[68px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-[104px]", statusWidth: "w-[84px]", priceWidth: "w-11" },
  { nameWidth: "w-20", statusWidth: "w-[108px]", priceWidth: "w-[52px]" },
  { nameWidth: "w-28", statusWidth: "w-[124px]", priceWidth: "w-12" },
  { nameWidth: "w-24", statusWidth: "w-[68px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-[116px]", statusWidth: "w-[84px]", priceWidth: "w-11" },
]

const features = tableFeatures({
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

function BuiCheckbox({
  isSelected,
  isIndeterminate,
  isDisabled,
  onChange,
  "aria-label": ariaLabel,
}: {
  isSelected?: boolean
  isIndeterminate?: boolean
  isDisabled?: boolean
  onChange?: (val: boolean) => void
  "aria-label": string
}) {
  return (
    <AriaCheckbox
      slot={null}
      aria-label={ariaLabel}
      isDisabled={isDisabled}
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      onChange={onChange}
      className="group inline-flex cursor-pointer items-center outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {({ isSelected: sel, isIndeterminate: indet }) => (
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
            "group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring",
            sel || indet
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background hover:border-foreground/40"
          )}
        >
          {indet ? (
            <RiSubtractLine className="size-3" />
          ) : sel ? (
            <RiCheckLine className="size-3" />
          ) : null}
        </span>
      )}
    </AriaCheckbox>
  )
}

function StatusDot({ color }: { color: "green" | "yellow" | "indigo" }) {
  const cls =
    color === "green"
      ? "bg-emerald-500"
      : color === "yellow"
        ? "bg-amber-500"
        : "bg-indigo-500"
  return <span className={cn("inline-block size-2 shrink-0 rounded-full", cls)} />
}

function Chip({
  color,
  variant = "bold",
  children,
}: {
  color: StatusColor | "gray"
  variant?: "bold" | "subtle" | "caption"
  children: React.ReactNode
}) {
  const palette: Record<StatusColor | "gray", string> = {
    lime: "bg-lime-500/15 text-lime-700 ring-lime-600/20 dark:bg-lime-500/20 dark:text-lime-300",
    yellow: "bg-amber-500/15 text-amber-700 ring-amber-600/20 dark:bg-amber-500/20 dark:text-amber-300",
    rose: "bg-rose-500/15 text-rose-700 ring-rose-600/20 dark:bg-rose-500/20 dark:text-rose-300",
    cyan: "bg-cyan-500/15 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/20 dark:text-cyan-300",
    gray: "bg-muted text-foreground ring-border",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md ring-1 ring-inset font-medium tabular-nums",
        variant === "caption" ? "h-6 px-2 text-xs" : "h-6 px-2.5 text-xs",
        palette[color]
      )}
    >
      {children}
    </span>
  )
}

function BuiSelect({
  "aria-label": ariaLabel,
  selectedKey,
  onSelectionChange,
  items,
  size = "md",
  className,
}: {
  "aria-label": string
  selectedKey: string
  onSelectionChange: (key: string) => void
  items: { id: string; label: string; dot?: "green" | "yellow" | "indigo" }[]
  size?: TableSize
  className?: string
}) {
  return (
    <AriaSelect
      aria-label={ariaLabel}
      selectedKey={selectedKey}
      onSelectionChange={(k) => k != null && onSelectionChange(String(k))}
      className={cn("inline-block", className)}
    >
      <AriaButton
        className={cn(
          "inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs outline-none transition-colors hover:bg-muted/50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
          size === "sm" ? "h-7" : "h-8"
        )}
      >
        <AriaSelectValue className="flex items-center gap-1.5 truncate">
          {({ selectedText }) => {
            const found = items.find((i) => i.id === selectedKey)
            return (
              <span className="flex items-center gap-1.5 truncate">
                {found?.dot && <StatusDot color={found.dot} />}
                <span className="truncate">{found?.label ?? selectedText}</span>
              </span>
            )
          }}
        </AriaSelectValue>
        <RiArrowDownSLine className="size-4 shrink-0 text-muted-foreground" />
      </AriaButton>
      <AriaPopover
        placement="bottom start"
        className="z-50 min-w-[148px] rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none"
      >
        <ListBox className="outline-none">
          {items.map((item) => (
            <ListBoxItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs outline-none select-none data-[focused]:bg-accent data-[focused]:text-accent-foreground"
            >
              {({ isSelected }) => (
                <>
                  <span className="flex items-center gap-1.5 truncate">
                    {item.dot && <StatusDot color={item.dot} />}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isSelected && <RiCheckLine className="size-3.5 shrink-0" />}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      </AriaPopover>
    </AriaSelect>
  )
}

const PURCHASE_OPTIONS = [
  { id: "completed", label: "Completed", dot: "green" as const },
  { id: "waiting", label: "Waiting", dot: "yellow" as const },
  { id: "processing", label: "Processing", dot: "indigo" as const },
]

function SortChevron({ dir }: { dir: false | "asc" | "desc" }) {
  return (
    <RiArrowDownSLine
      className={cn(
        "size-4 shrink-0 transition-[transform,color] duration-150",
        dir === "asc" && "rotate-180",
        dir ? "text-foreground" : "text-muted-foreground/60"
      )}
    />
  )
}

function RowActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof RiEditLine
  label: string
  onClick?: () => void
}) {
  return (
    <TooltipTrigger delay={200}>
      <Focusable>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-input bg-background text-foreground shadow-xs transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Icon className="size-3.5" aria-hidden />
        </button>
      </Focusable>
      <AriaTooltip
        offset={6}
        className="z-50 rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground shadow-sm"
      >
        {label}
      </AriaTooltip>
    </TooltipTrigger>
  )
}

const MORE_MENU_ACTIONS = [
  { id: "profile", icon: RiUserLine, label: "View profile" },
  { id: "duplicate", icon: RiFileCopyLine, label: "Duplicate row" },
  { id: "invoice", icon: RiDownload2Line, label: "Download invoice" },
  { id: "archive", icon: RiArchiveLine, label: "Archive customer" },
] as const

function RowMoreMenu({
  name,
  onDuplicate,
  onArchive,
}: {
  name: string
  onDuplicate: () => void
  onArchive: () => void
}) {
  return (
    <MenuTrigger>
      <TooltipTrigger delay={200}>
        <AriaButton
          aria-label={`More actions for ${name}`}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-input bg-background text-foreground shadow-xs outline-none transition-colors hover:bg-accent data-[pressed]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
        >
          <RiMore2Fill className="size-3.5 shrink-0" aria-hidden />
        </AriaButton>
        <AriaTooltip
          offset={6}
          className="z-50 rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground shadow-sm"
        >
          More actions
        </AriaTooltip>
      </TooltipTrigger>
      <AriaPopover
        placement="bottom end"
        className="z-50 w-[200px] rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-md outline-none"
      >
        <Menu
          aria-label={`More actions for ${name}`}
          className="outline-none"
          onAction={(key) => {
            if (key === "duplicate") onDuplicate()
            if (key === "archive") onArchive()
          }}
        >
          {MORE_MENU_ACTIONS.map(({ id, icon: Icon, label }) => (
            <MenuItem
              key={id}
              id={id}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs outline-none select-none data-[focused]:bg-accent data-[focused]:text-accent-foreground"
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="truncate">{label}</span>
            </MenuItem>
          ))}
        </Menu>
      </AriaPopover>
    </MenuTrigger>
  )
}

const DEMO_MODES = [
  { key: "ready", label: "正常数据" },
  { key: "loading", label: "骨架加载" },
  { key: "empty", label: "空状态" },
] as const

export default function Demo() {
  const [mode, setMode] = React.useState<(typeof DEMO_MODES)[number]["key"]>("ready")
  const [customers, setCustomers] = React.useState<Customer[]>(INITIAL_CUSTOMERS)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({
    "1": true,
    "2": true,
  })
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  })
  const [priceFilter, setPriceFilter] = React.useState("all")
  const [productFilter, setProductFilter] = React.useState("all")
  const [regionFilter, setRegionFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const [size, setSize] = React.useState<TableSize>("md")

  const isLoading = mode === "loading"

  const data = React.useMemo(() => {
    if (mode === "empty") return []
    const bucket =
      PRICE_BUCKETS.find((b) => b.id === priceFilter) ?? PRICE_BUCKETS[0]
    const q = query.trim().toLowerCase()
    return customers.filter(
      (c) =>
        bucket.test(c.price) &&
        (productFilter === "all" || c.product === productFilter) &&
        (regionFilter === "all" || c.region === regionFilter) &&
        (q === "" || c.name.toLowerCase().includes(q))
    )
  }, [customers, mode, priceFilter, productFilter, regionFilter, query])

  const updatePurchase = React.useCallback(
    (id: string, purchase: Customer["purchase"]) => {
      setCustomers((prev) =>
        prev.map((c) => (c.id === id ? { ...c, purchase } : c))
      )
    },
    []
  )

  const deleteCustomer = React.useCallback((id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const duplicateCustomer = React.useCallback((customer: Customer) => {
    setCustomers((prev) => [
      {
        ...customer,
        id: `${customer.id}-copy-${Date.now()}`,
        name: `${customer.name} (Copy)`,
      },
      ...prev,
    ])
  }, [])

  const columns = React.useMemo<ColumnDef<typeof features, Customer>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Customer name",
        cell: ({ row }) => {
          const c = row.original
          return (
            <div className="flex min-w-0 items-center gap-2">
              <BuiCheckbox
                aria-label={`Select ${c.name}`}
                isSelected={row.getIsSelected()}
                onChange={(v) => row.toggleSelected(!!v)}
              />
              <span
                className={cn(
                  "inline-flex shrink-0 items-center justify-center rounded-full font-medium",
                  size === "sm" ? "size-5 text-[10px]" : "size-6 text-[11px]",
                  c.avatarTone
                )}
              >
                {initialsOf(c.name)}
              </span>
              <span className="truncate font-medium text-foreground">
                {c.name}
              </span>
            </div>
          )
        },
      },
      {
        id: "purchase",
        enableSorting: false,
        header: "Purchase",
        cell: ({ row }) => (
          <BuiSelect
            aria-label={`Purchase status for ${row.original.name}`}
            selectedKey={row.original.purchase}
            onSelectionChange={(k) =>
              updatePurchase(row.original.id, k as Customer["purchase"])
            }
            items={PURCHASE_OPTIONS}
            size={size}
            className={size === "sm" ? "w-[126px]" : "w-[136px]"}
          />
        ),
      },
      {
        id: "status",
        enableSorting: false,
        header: "Status",
        cell: ({ row }) => (
          <Chip
            variant={size === "sm" ? "caption" : "bold"}
            color={row.original.status.color}
          >
            {row.original.status.label}
          </Chip>
        ),
      },
      {
        accessorKey: "updatedTs",
        header: "Last updated",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-foreground">
            {row.original.updated}
          </span>
        ),
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => (
          <Chip variant={size === "sm" ? "caption" : "subtle"} color="gray">
            {formatPrice(row.original.price)}
          </Chip>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <RowActionButton
              icon={RiDeleteBin6Line}
              label="Delete"
              onClick={() => deleteCustomer(row.original.id)}
            />
            <RowActionButton
              icon={RiEditLine}
              label="Edit"
              onClick={() => duplicateCustomer(row.original)}
            />
            <RowMoreMenu
              name={row.original.name}
              onDuplicate={() => duplicateCustomer(row.original)}
              onArchive={() => deleteCustomer(row.original.id)}
            />
          </div>
        ),
      },
    ],
    [size, updatePurchase, deleteCustomer, duplicateCustomer]
  )

  const table = useTable(
    {
      features,
      data,
      columns,
      getRowId: (row) => row.id,
      state: { sorting, rowSelection, pagination },
      onSortingChange: setSorting,
      onRowSelectionChange: setRowSelection,
      onPaginationChange: setPagination,
      enableRowSelection: true,
    },
    (state) => ({
      sorting: state.sorting,
      rowSelection: state.rowSelection,
      pagination: state.pagination,
    })
  )

  const resetPage = () => table.setPageIndex(0)
  const headers = table.getHeaderGroups()[0].headers
  const rows = table.getRowModel().rows
  const totalPages = table.getPageCount()
  const currentPage = pagination.pageIndex + 1

  const colWidths: Record<string, string> = {
    name: "w-[240px]",
    purchase: "w-[164px]",
    status: "w-[160px]",
    updatedTs: "w-[150px]",
    price: "w-[120px]",
    actions: "w-[124px]",
  }

  const pageNumbers = React.useMemo(() => {
    const pages: (number | "ellipsis")[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (currentPage > 3) pages.push("ellipsis")
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (currentPage < totalPages - 2) pages.push("ellipsis")
      pages.push(totalPages)
    }
    return pages
  }, [totalPages, currentPage])

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={DEMO_MODES} value={mode} onChange={setMode} />
        <ToggleButtonGroup
          aria-label="Table density"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={new Set([size])}
          onSelectionChange={(keys) => {
            const next = [...keys][0]
            if (next) setSize(next as TableSize)
          }}
          className="inline-flex rounded-lg border bg-muted/60 p-0.5"
        >
          <ToggleButton
            id="md"
            className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs"
          >
            Normal
          </ToggleButton>
          <ToggleButton
            id="sm"
            className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs"
          >
            Compact
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="flex h-full flex-col overflow-y-auto p-5">
          <section
            aria-busy={isLoading || undefined}
            className={cn(
              "flex w-full flex-col rounded-2xl border border-border bg-card pt-2.5 shadow-xs",
              totalPages > 1 ? "pb-3" : "pb-0"
            )}
          >
            {/* Toolbar */}
            <div className="flex w-full flex-col items-start gap-3 px-4 py-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col justify-center">
                <p className="text-xs whitespace-nowrap text-muted-foreground">
                  Total Results
                </p>
                {isLoading ? (
                  <span className="flex h-5 items-center">
                    <Skeleton className="h-3.5 w-24" />
                  </span>
                ) : (
                  <p className="text-sm font-medium whitespace-nowrap text-foreground">
                    {data.length.toLocaleString()} customers
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <BuiSelect
                  aria-label="Filter by price"
                  selectedKey={priceFilter}
                  onSelectionChange={(k) => {
                    setPriceFilter(k)
                    resetPage()
                  }}
                  items={PRICE_BUCKETS.map((b) => ({ id: b.id, label: b.label }))}
                />
                <BuiSelect
                  aria-label="Filter by product"
                  selectedKey={productFilter}
                  onSelectionChange={(k) => {
                    setProductFilter(k)
                    resetPage()
                  }}
                  items={[
                    { id: "all", label: "All products" },
                    ...PRODUCTS.map((p) => ({ id: p, label: p })),
                  ]}
                />
                <BuiSelect
                  aria-label="Filter by region"
                  selectedKey={regionFilter}
                  onSelectionChange={(k) => {
                    setRegionFilter(k)
                    resetPage()
                  }}
                  items={[
                    { id: "all", label: "All regions" },
                    ...REGIONS.map((r) => ({ id: r, label: r })),
                  ]}
                />
                <div className="relative flex items-center">
                  <RiSearchLine className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    aria-label="Search customers"
                    placeholder="Search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      resetPage()
                    }}
                    className="h-8 w-[160px] rounded-full border border-input bg-muted/40 pl-8 pr-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-2 focus:ring-ring/30"
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="mt-2.5 w-full overflow-x-auto">
              <AriaTable
                aria-label="Customers"
                selectionMode="none"
                className={cn(
                  "boardui-data-table-bui-table min-w-[960px]",
                  size === "sm" && "boardui-data-table-bui-table-sm"
                )}
              >
                <AriaTableHeader>
                  {headers.map((header) => {
                    const id = header.column.id
                    const canSort = header.column.getCanSort()
                    const label = flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )
                    return (
                      <AriaColumn
                        key={header.id}
                        id={header.id}
                        isRowHeader={id === "name"}
                        className={colWidths[id]}
                      >
                        {id === "name" ? (
                          <div className="flex items-center gap-2">
                            <BuiCheckbox
                              aria-label="Select all customers on this page"
                              isDisabled={isLoading}
                              isSelected={
                                !isLoading && table.getIsAllPageRowsSelected()
                              }
                              isIndeterminate={
                                !isLoading &&
                                table.getIsSomePageRowsSelected() &&
                                !table.getIsAllPageRowsSelected()
                              }
                              onChange={(v) =>
                                table.toggleAllPageRowsSelected(!!v)
                              }
                            />
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="flex cursor-pointer items-center gap-0.5"
                            >
                              {label}
                              <SortChevron dir={header.column.getIsSorted()} />
                            </button>
                          </div>
                        ) : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="flex cursor-pointer items-center gap-0.5"
                          >
                            {label}
                            <SortChevron dir={header.column.getIsSorted()} />
                          </button>
                        ) : id === "actions" ? (
                          <span className="block text-right">{label}</span>
                        ) : (
                          label
                        )}
                      </AriaColumn>
                    )
                  })}
                </AriaTableHeader>
                <AriaTableBody
                  renderEmptyState={() => (
                    <div className="flex h-44 items-center justify-center text-sm text-muted-foreground">
                      No customers match your filters.
                    </div>
                  )}
                >
                  {isLoading
                    ? LOADING_WIDTHS.slice(0, pagination.pageSize).map(
                        (widths, index) => (
                          <AriaRow
                            key={`loading-${index}`}
                            id={`loading-${index}`}
                          >
                            <AriaCell className={colWidths.name}>
                              <div className="flex items-center gap-2">
                                <Skeleton className="size-4 shrink-0 rounded-sm" />
                                <Skeleton
                                  className={cn(
                                    "shrink-0 rounded-full",
                                    size === "sm" ? "size-5" : "size-6"
                                  )}
                                />
                                <Skeleton className={cn("h-3.5", widths.nameWidth)} />
                              </div>
                            </AriaCell>
                            <AriaCell className={colWidths.purchase}>
                              <Skeleton
                                className={cn(
                                  "rounded-lg",
                                  size === "sm"
                                    ? "h-7 w-[126px]"
                                    : "h-8 w-[136px]"
                                )}
                              />
                            </AriaCell>
                            <AriaCell className={colWidths.status}>
                              <Skeleton
                                className={cn("h-6 rounded-md", widths.statusWidth)}
                              />
                            </AriaCell>
                            <AriaCell className={colWidths.updatedTs}>
                              <Skeleton className="h-3.5 w-[88px]" />
                            </AriaCell>
                            <AriaCell className={colWidths.price}>
                              <Skeleton
                                className={cn(
                                  "h-6 rounded-md",
                                  widths.priceWidth
                                )}
                              />
                            </AriaCell>
                            <AriaCell className={colWidths.actions}>
                              <div className="flex items-center justify-end gap-2">
                                <Skeleton className="size-7 rounded-lg" />
                                <Skeleton className="size-7 rounded-lg" />
                                <Skeleton className="size-7 rounded-lg" />
                              </div>
                            </AriaCell>
                          </AriaRow>
                        )
                      )
                    : rows.map((row) => {
                        const selected = row.getIsSelected()
                        return (
                          <AriaRow
                            key={row.id}
                            id={row.id}
                            className={cn(selected && "bg-muted/50")}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <AriaCell
                                key={cell.id}
                                className={colWidths[cell.column.id]}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </AriaCell>
                            ))}
                          </AriaRow>
                        )
                      })}
                </AriaTableBody>
              </AriaTable>
            </div>

            {/* Pagination footer */}
            {totalPages > 1 && (
              <div
                className={cn(
                  "flex items-center justify-between border-t border-border px-4 pt-3 transition-opacity duration-200",
                  isLoading && "pointer-events-none opacity-50"
                )}
              >
                <button
                  type="button"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-input bg-background px-2.5 text-xs font-medium shadow-xs transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  <RiArrowLeftSLine className="size-4" />
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {pageNumbers.map((p, idx) =>
                    p === "ellipsis" ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 text-xs text-muted-foreground"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => table.setPageIndex(p - 1)}
                        className={cn(
                          "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors",
                          p === currentPage
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        )}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-input bg-background px-2.5 text-xs font-medium shadow-xs transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  Next
                  <RiArrowRightSLine className="size-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
