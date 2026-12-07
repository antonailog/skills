// 自建仿制：参考 https://www.shadcnblocks.com/block/data-table22，不是原作代码
// 照原站实拍截图与交互观察实现：主表按客户展示订单（首字母头像 + 姓名/邮箱 + 可排序 Total + 彩色状态胶囊 + 可排序 Items），点击行首 [+]/[-] 展开浅灰嵌槽内的独立 Order items 子表，子表支持 4 列独立排序与独立分页（每页 5 条，Previous/Next）。

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Clock,
  Loader,
  Minus,
  Plus,
  Truck,
  XCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  INITIAL_CUSTOMER_ORDERS,
  type CustomerOrder,
  type CustomerOrderStatus,
  type SubOrderItem,
} from "./data"

type SortDir = "asc" | "desc" | null
type MainSortField = "total" | "items"
type SubSortField = "product" | "category" | "qty" | "price"

const SUB_PAGE_SIZE = 5

function formatCurrency(val: number) {
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active || !dir) {
    return <ChevronsUpDown className="size-3.5 text-muted-foreground/70" />
  }
  return dir === "asc" ? (
    <ChevronUp className="size-3.5 text-foreground" />
  ) : (
    <ChevronDown className="size-3.5 text-foreground" />
  )
}

function StatusPill({ status }: { status: CustomerOrderStatus }) {
  const config: Record<
    CustomerOrderStatus,
    { className: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    Processing: {
      className:
        "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/60 dark:text-sky-300",
      icon: Loader,
    },
    Shipped: {
      className:
        "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-900/70 dark:bg-purple-950/60 dark:text-purple-300",
      icon: Truck,
    },
    Delivered: {
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300",
      icon: CheckCircle2,
    },
    Pending: {
      className:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300",
      icon: Clock,
    },
    Cancelled: {
      className:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300",
      icon: XCircle,
    },
  }

  const { className, icon: Icon } = config[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  )
}

function NestedOrderItemsTable({ items }: { items: SubOrderItem[] }) {
  const [sortField, setSortField] = React.useState<SubSortField | null>(null)
  const [sortDir, setSortDir] = React.useState<SortDir>(null)
  const [page, setPage] = React.useState(0)

  const handleSort = (field: SubSortField) => {
    if (sortField !== field) {
      setSortField(field)
      setSortDir("asc")
    } else if (sortDir === "asc") {
      setSortDir("desc")
    } else {
      setSortField(null)
      setSortDir(null)
    }
    setPage(0)
  }

  const sortedItems = React.useMemo(() => {
    if (!sortField || !sortDir) return items
    const copy = [...items]
    copy.sort((a, b) => {
      let cmp = 0
      if (sortField === "product") cmp = a.product.localeCompare(b.product)
      else if (sortField === "category") cmp = a.category.localeCompare(b.category)
      else if (sortField === "qty") cmp = a.qty - b.qty
      else if (sortField === "price") cmp = a.price - b.price
      return sortDir === "asc" ? cmp : -cmp
    })
    return copy
  }, [items, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / SUB_PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const visibleRows = sortedItems.slice(
    safePage * SUB_PAGE_SIZE,
    (safePage + 1) * SUB_PAGE_SIZE,
  )

  return (
    <div className="bg-muted/35 px-6 py-4 dark:bg-muted/20">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">Order items</span>
        <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11.5px] font-medium text-foreground tabular-nums">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-background">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-foreground">
            <tr className="h-9">
              {(
                [
                  { key: "product", label: "Product", width: "w-[36%]" },
                  { key: "category", label: "Category", width: "w-[28%]" },
                  { key: "qty", label: "Qty", width: "w-[16%]" },
                  { key: "price", label: "Price", width: "w-[20%]" },
                ] as const
              ).map((col) => (
                <th key={col.key} className={cn("px-3.5 font-semibold", col.width)}>
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className="inline-flex cursor-pointer items-center gap-1.5 select-none hover:text-foreground/80"
                  >
                    <span>{col.label}</span>
                    <SortIcon active={sortField === col.key} dir={sortDir} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {visibleRows.map((item) => (
              <tr key={item.id} className="h-10 transition-colors hover:bg-muted/30">
                <td className="px-3.5 font-medium text-foreground">{item.product}</td>
                <td className="px-3.5 text-muted-foreground">{item.category}</td>
                <td className="px-3.5 font-medium text-foreground tabular-nums">{item.qty}</td>
                <td className="px-3.5 font-semibold text-foreground tabular-nums">
                  {formatCurrency(item.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground tabular-nums">
          Showing {visibleRows.length} of {sortedItems.length} items
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Demo() {
  // 默认展开第一行 Marcus Chen，直接展示主从嵌套子表结构
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(
    () => new Set([INITIAL_CUSTOMER_ORDERS[0].id]),
  )
  const [mainSortField, setMainSortField] = React.useState<MainSortField | null>(null)
  const [mainSortDir, setMainSortDir] = React.useState<SortDir>(null)

  const handleMainSort = (field: MainSortField) => {
    if (mainSortField !== field) {
      setMainSortField(field)
      setMainSortDir("asc")
    } else if (mainSortDir === "asc") {
      setMainSortDir("desc")
    } else {
      setMainSortField(null)
      setMainSortDir(null)
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const sortedOrders = React.useMemo<CustomerOrder[]>(() => {
    if (!mainSortField || !mainSortDir) return INITIAL_CUSTOMER_ORDERS
    const copy = [...INITIAL_CUSTOMER_ORDERS]
    copy.sort((a, b) => {
      const cmp =
        mainSortField === "total"
          ? a.total - b.total
          : a.totalQuantity - b.totalQuantity
      return mainSortDir === "asc" ? cmp : -cmp
    })
    return copy
  }, [mainSortField, mainSortDir])

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground">
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="mx-auto w-full max-w-5xl">
          {/* Heading */}
          <div className="mb-5">
            <h2 className="text-[20px] font-bold tracking-tight">
              Data table with sub data table
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A data table with comprehensive column controls including sorting, pinning, moving,
              and visibility management
            </p>
          </div>

          {/* Main bordered table */}
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border bg-background text-[13px] font-semibold text-foreground">
                <tr className="h-11">
                  <th className="w-14 pl-4 pr-2" aria-label="Expand row" />
                  <th className="px-3 font-semibold">Customer</th>
                  <th className="w-36 px-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleMainSort("total")}
                      className="inline-flex cursor-pointer items-center gap-1.5 select-none hover:text-foreground/80"
                    >
                      <span>Total</span>
                      <SortIcon active={mainSortField === "total"} dir={mainSortDir} />
                    </button>
                  </th>
                  <th className="w-40 px-3 font-semibold">Status</th>
                  <th className="w-32 px-3 pr-5 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleMainSort("items")}
                      className="inline-flex cursor-pointer items-center gap-1.5 select-none hover:text-foreground/80"
                    >
                      <span>Items</span>
                      <SortIcon active={mainSortField === "items"} dir={mainSortDir} />
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/80">
                {sortedOrders.map((order) => {
                  const isExpanded = expandedIds.has(order.id)
                  return (
                    <React.Fragment key={order.id}>
                      <tr
                        className={cn(
                          "h-14 transition-colors hover:bg-muted/30",
                          isExpanded && "bg-muted/20",
                        )}
                      >
                        <td className="w-14 pl-4 pr-2">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${order.customer}'s order items`}
                            onClick={() => toggleExpand(order.id)}
                            className="inline-flex size-5 cursor-pointer items-center justify-center rounded-[4px] border border-neutral-400/80 bg-background text-foreground transition-colors hover:border-foreground hover:bg-accent dark:border-neutral-600"
                          >
                            {isExpanded ? (
                              <Minus className="size-3 stroke-[2.2]" />
                            ) : (
                              <Plus className="size-3 stroke-[2.2]" />
                            )}
                          </button>
                        </td>

                        <td className="px-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={cn(
                                "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                                order.avatarClass,
                              )}
                            >
                              {order.initials}
                            </span>
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <span className="font-semibold text-foreground">
                                {order.customer}
                              </span>
                              <span className="text-xs text-muted-foreground">{order.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 font-semibold text-foreground tabular-nums">
                          {formatCurrency(order.total)}
                        </td>

                        <td className="px-3">
                          <StatusPill status={order.status} />
                        </td>

                        <td className="px-3 pr-5 text-[13px] text-muted-foreground tabular-nums">
                          {order.totalQuantity} items
                        </td>
                      </tr>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <tr className="border-t border-border/60">
                            <td colSpan={5} className="p-0">
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18 }}
                                className="overflow-hidden"
                              >
                                <NestedOrderItemsTable items={order.items} />
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
