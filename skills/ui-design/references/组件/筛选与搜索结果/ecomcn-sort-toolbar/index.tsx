// 来源: https://ecomcn.vercel.app/blocks/sort-toolbar | 许可证: MIT (its-Inbarajan/ecomcn)
// 移植说明: 完整保留 SortToolbar 原作实现，连接本地示例商品网格以实时演示排序重排、舒适/紧凑密度切换与加载态计数防抖播报。

import * as React from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { SortToolbar } from "./sort-toolbar"

interface DemoProduct {
  id: string
  name: string
  category: string
  price: number
  rating: number
  order: number
  released: number
  swatch: string
}

const PRODUCTS: DemoProduct[] = [
  {
    id: "p1",
    name: "Merino Crewneck",
    category: "Knitwear",
    price: 128,
    rating: 4.8,
    order: 1,
    released: 202604,
    swatch: "bg-stone-300 dark:bg-stone-700",
  },
  {
    id: "p2",
    name: "Canvas Tote",
    category: "Bags",
    price: 64,
    rating: 4.6,
    order: 2,
    released: 202608,
    swatch: "bg-amber-200/80 dark:bg-amber-900/50",
  },
  {
    id: "p3",
    name: "Selvedge Work Jacket",
    category: "Outerwear",
    price: 245,
    rating: 4.9,
    order: 3,
    released: 202609,
    swatch: "bg-slate-300 dark:bg-slate-700",
  },
  {
    id: "p4",
    name: "Linen Overshirt",
    category: "Shirts",
    price: 112,
    rating: 4.5,
    order: 4,
    released: 202602,
    swatch: "bg-emerald-200/70 dark:bg-emerald-900/45",
  },
  {
    id: "p5",
    name: "Waxed Cap",
    category: "Accessories",
    price: 42,
    rating: 4.7,
    order: 5,
    released: 202610,
    swatch: "bg-zinc-300 dark:bg-zinc-700",
  },
  {
    id: "p6",
    name: "Wool Pleated Trouser",
    category: "Bottoms",
    price: 178,
    rating: 4.9,
    order: 6,
    released: 202607,
    swatch: "bg-neutral-300 dark:bg-neutral-700",
  },
]

export default function EcomcnSortToolbarDemo() {
  const [sort, setSort] = React.useState("featured")
  const [density, setDensity] = React.useState<"comfortable" | "compact">(
    "comfortable"
  )
  const [loading, setLoading] = React.useState(false)
  const [subset, setSubset] = React.useState<"all" | "under-150">("all")
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const triggerLoadingChange = (nextSubset: "all" | "under-150") => {
    setSubset(nextSubset)
    setLoading(true)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setLoading(false)
    }, 500)
  }

  const visibleProducts = React.useMemo(() => {
    const filtered =
      subset === "under-150"
        ? PRODUCTS.filter((p) => p.price < 150)
        : PRODUCTS
    return [...filtered].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price
      if (sort === "price-desc") return b.price - a.price
      if (sort === "newest") return b.released - a.released
      if (sort === "rating") return b.rating - a.rating
      return a.order - b.order
    })
  }, [sort, subset])

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          Catalog preview ({density} grid)
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant={subset === "all" ? "secondary" : "ghost"}
            onClick={() => triggerLoadingChange("all")}
          >
            All (6)
          </Button>
          <Button
            type="button"
            size="xs"
            variant={subset === "under-150" ? "secondary" : "ghost"}
            onClick={() => triggerLoadingChange("under-150")}
          >
            Under $150 (4)
          </Button>
        </div>
      </div>

      <SortToolbar
        total={visibleProducts.length}
        loading={loading}
        sort={sort}
        onSortChange={setSort}
        density={density}
        onDensityChange={setDensity}
      />

      <div
        className={cn(
          "grid gap-3 transition-opacity",
          density === "compact" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2",
          loading && "opacity-50"
        )}
      >
        {visibleProducts.map((product) => (
          <div
            key={product.id}
            className="flex flex-col overflow-hidden rounded-md border bg-card"
          >
            <div
              className={cn(
                "w-full transition-[height]",
                density === "compact" ? "h-16" : "h-24",
                product.swatch
              )}
            />
            <div className="flex flex-col gap-1 p-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="truncate text-xs font-medium text-foreground">
                  {product.name}
                </span>
                <span className="shrink-0 text-xs font-medium tabular-nums">
                  ${product.price}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{product.category}</span>
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <Star className="size-3 fill-current" />
                  {product.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
