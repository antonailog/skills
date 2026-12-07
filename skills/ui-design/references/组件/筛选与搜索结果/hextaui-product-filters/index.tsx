// 自建仿制：参考 https://hextaui.com/blocks/product-filters，不是原作代码

import * as React from "react"
import NumberFlow from "@number-flow/react"
import { Slider as SliderPrimitive } from "radix-ui"
import {
  Check,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  LayoutGrid,
  Square,
  Star,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/ui/checkbox"
import { Switch } from "@/ui/switch"
import {
  CATEGORIES,
  COLOR_SWATCHES,
  MAKERS,
  MATERIALS,
  PRICE_MAX,
  PRICE_MIN,
  PRODUCTS,
  type ArtworkKind,
  type Category,
  type ColorName,
  type Maker,
  type Material,
  type Product,
} from "./data"

type SortKey =
  | "featured"
  | "best-selling"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "top-rated"

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "best-selling", label: "Best selling" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
  { key: "top-rated", label: "Top rated" },
]

const HISTOGRAM_BINS = 18

function getColorHex(name: ColorName): string {
  return COLOR_SWATCHES.find((c) => c.name === name)?.hex ?? "#D7C8B2"
}

function ProductArtwork({
  artwork,
  color,
}: {
  artwork: ArtworkKind
  color: ColorName
}) {
  const hex = getColorHex(color)
  const isDarkColor =
    color === "Charcoal" ||
    color === "Cognac" ||
    color === "Walnut" ||
    color === "Slate"

  const bgGradient =
    color === "Clear"
      ? "from-[#E4EAEB] via-[#DCE2E3] to-[#CFD7D8]"
      : isDarkColor
        ? "from-[#CFC9BE] via-[#C3BBB0] to-[#B0A79A]"
        : "from-[#E6E0D6] via-[#DDD5C9] to-[#CFC5B7]"

  return (
    <div
      className={cn(
        "relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b select-none",
        bgGradient
      )}
    >
      {/* Subtle studio floor shadow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
        style={{
          background:
            "linear-gradient(to top, rgba(40,34,26,0.14), rgba(40,34,26,0.0))",
        }}
      />

      <svg
        viewBox="0 0 200 240"
        className="relative h-[78%] w-[78%] drop-shadow-[0_14px_18px_rgba(32,26,20,0.16)]"
        aria-hidden="true"
      >
        <ellipse cx="100" cy="208" rx="56" ry="9" fill="rgba(36,28,20,0.12)" />

        {artwork === "bedding" && (
          <g>
            <rect
              x="24"
              y="112"
              width="152"
              height="86"
              rx="10"
              fill={hex}
              stroke="rgba(0,0,0,0.08)"
            />
            <path
              d="M24 142 Q100 130 176 142 L176 190 Q176 198 168 198 L32 198 Q24 198 24 190 Z"
              fill="rgba(0,0,0,0.06)"
            />
            <rect
              x="36"
              y="84"
              width="58"
              height="36"
              rx="8"
              fill="#F4EFE6"
              stroke="rgba(0,0,0,0.07)"
            />
            <rect
              x="104"
              y="84"
              width="58"
              height="36"
              rx="8"
              fill="#E8E1D5"
              stroke="rgba(0,0,0,0.07)"
            />
            <rect
              x="68"
              y="100"
              width="64"
              height="34"
              rx="7"
              fill={hex}
              stroke="rgba(0,0,0,0.1)"
            />
          </g>
        )}

        {artwork === "ring-vase" && (
          <g>
            <rect
              x="86"
              y="56"
              width="28"
              height="24"
              rx="4"
              fill={hex}
              stroke="rgba(0,0,0,0.08)"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M100 72 C60 72 34 100 34 138 C34 176 62 204 100 204 C138 204 166 176 166 138 C166 100 140 72 100 72 Z M100 112 C84 112 72 124 72 140 C72 156 84 168 100 168 C116 168 128 156 128 140 C128 124 116 112 100 112 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.08)"
            />
          </g>
        )}

        {artwork === "tall-vase" && (
          <g>
            <path
              d="M84 58 L116 58 L122 86 C140 104 144 150 132 198 L68 198 C56 150 60 104 78 86 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.09)"
            />
            <ellipse
              cx="100"
              cy="58"
              rx="16"
              ry="4"
              fill="rgba(0,0,0,0.16)"
            />
          </g>
        )}

        {artwork === "lamp" && (
          <g>
            <rect
              x="95"
              y="112"
              width="10"
              height="82"
              rx="3"
              fill={hex}
              stroke="rgba(0,0,0,0.1)"
            />
            <ellipse
              cx="100"
              cy="196"
              rx="34"
              ry="7"
              fill={hex}
              stroke="rgba(0,0,0,0.12)"
            />
            <path
              d="M52 118 C52 78 72 64 100 64 C128 64 148 78 148 118 Z"
              fill="#F7F2E9"
              stroke="rgba(0,0,0,0.08)"
            />
            <ellipse
              cx="100"
              cy="118"
              rx="48"
              ry="7"
              fill="rgba(255,220,160,0.38)"
            />
          </g>
        )}

        {artwork === "throw" && (
          <g>
            <path
              d="M54 66 C76 58 124 58 146 66 L158 188 C142 198 118 192 100 198 C82 192 58 198 42 188 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.08)"
            />
            <path
              d="M72 74 L64 186 M100 72 L100 192 M128 74 L136 186"
              stroke="rgba(0,0,0,0.07)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
        )}

        {artwork === "cup" && (
          <g>
            <path
              d="M62 114 L138 114 L130 194 C129 200 118 204 100 204 C82 204 71 200 70 194 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.09)"
            />
            <ellipse
              cx="100"
              cy="114"
              rx="38"
              ry="8"
              fill="rgba(0,0,0,0.1)"
            />
            <circle cx="84" cy="144" r="1.5" fill="rgba(0,0,0,0.22)" />
            <circle cx="114" cy="156" r="1.5" fill="rgba(0,0,0,0.22)" />
            <circle cx="96" cy="172" r="1.3" fill="rgba(0,0,0,0.2)" />
            <circle cx="118" cy="134" r="1.2" fill="rgba(0,0,0,0.18)" />
          </g>
        )}

        {artwork === "carafe" && (
          <g>
            <path
              d="M84 58 L116 58 L112 96 L138 148 L134 198 C134 202 118 204 100 204 C82 204 66 202 66 198 L62 148 L88 96 Z"
              fill="rgba(255,255,255,0.48)"
              stroke="rgba(90,110,115,0.28)"
              strokeWidth="2"
            />
            <path
              d="M72 152 L128 152 L126 194 L74 194 Z"
              fill="rgba(210,224,226,0.45)"
            />
          </g>
        )}

        {artwork === "candle" && (
          <g>
            {[0, 1, 2].map((row) =>
              [0, 1, 2].map((col) => (
                <circle
                  key={`${row}-${col}`}
                  cx={76 + col * 24}
                  cy={124 + row * 24}
                  r="14"
                  fill={hex}
                  stroke="rgba(0,0,0,0.07)"
                />
              ))
            )}
            <line
              x1="100"
              y1="96"
              x2="100"
              y2="110"
              stroke="#5A4B3C"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {artwork === "tote" && (
          <g>
            <path
              d="M74 98 C74 60 126 60 126 98"
              fill="none"
              stroke={hex}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M52 96 L148 96 L142 198 C142 202 138 204 134 204 L66 204 C62 204 58 202 58 198 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.12)"
            />
          </g>
        )}

        {artwork === "board" && (
          <g>
            <rect
              x="92"
              y="56"
              width="16"
              height="36"
              rx="6"
              fill={hex}
              stroke="rgba(0,0,0,0.1)"
            />
            <circle cx="100" cy="68" r="3" fill="#DDD5C9" />
            <path
              d="M66 98 C66 86 134 86 134 98 L142 194 C142 200 136 204 128 204 L72 204 C64 204 58 200 58 194 Z"
              fill={hex}
              stroke="rgba(0,0,0,0.1)"
            />
          </g>
        )}

        {artwork === "clock" && (
          <g>
            <circle
              cx="100"
              cy="134"
              r="52"
              fill={hex}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="3"
            />
            <circle cx="100" cy="134" r="43" fill="#F5F2EC" />
            <line
              x1="100"
              y1="134"
              x2="100"
              y2="106"
              stroke="#2C2A27"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="100"
              y1="134"
              x2="122"
              y2="144"
              stroke="#2C2A27"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="100" cy="134" r="3.5" fill="#2C2A27" />
          </g>
        )}

        {artwork === "plate" && (
          <g>
            <ellipse
              cx="100"
              cy="158"
              rx="66"
              ry="34"
              fill={hex}
              stroke="rgba(0,0,0,0.09)"
            />
            <ellipse
              cx="100"
              cy="155"
              rx="48"
              ry="22"
              fill="rgba(0,0,0,0.04)"
              stroke="rgba(0,0,0,0.05)"
            />
          </g>
        )}
      </svg>
    </div>
  )
}

function CollapsibleFacet({
  title,
  selectedCount,
  defaultOpen = true,
  children,
}: {
  title: string
  selectedCount?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(defaultOpen)

  return (
    <div className="border-t border-border/70 py-3.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 text-left text-[13px] font-medium text-foreground transition-colors hover:text-foreground/80"
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className="flex items-center gap-1.5">
          {selectedCount && selectedCount > 0 ? (
            <span className="text-[11px] font-normal text-muted-foreground">
              {selectedCount} selected
            </span>
          ) : null}
          {open ? (
            <ChevronUp className="size-3.5 text-muted-foreground" />
          ) : (
            <ChevronDown className="size-3.5 text-muted-foreground" />
          )}
        </span>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  )
}

export default function HextauiProductFiltersDemo() {
  const [inStockOnly, setInStockOnly] = React.useState(false)
  const [onSaleOnly, setOnSaleOnly] = React.useState(false)
  const [selectedCategories, setSelectedCategories] = React.useState<Category[]>([])
  const [selectedColors, setSelectedColors] = React.useState<ColorName[]>([])
  const [selectedMaterials, setSelectedMaterials] = React.useState<Material[]>([])
  const [selectedMakers, setSelectedMakers] = React.useState<Maker[]>([])
  const [minRating, setMinRating] = React.useState<number>(0)
  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    PRICE_MIN,
    PRICE_MAX,
  ])
  const [minInput, setMinInput] = React.useState(String(PRICE_MIN))
  const [maxInput, setMaxInput] = React.useState(String(PRICE_MAX))

  const [showAllCategories, setShowAllCategories] = React.useState(false)
  const [showAllColors, setShowAllColors] = React.useState(false)

  const [sortBy, setSortBy] = React.useState<SortKey>("featured")
  const [sortOpen, setSortOpen] = React.useState(false)
  const [density, setDensity] = React.useState<"comfortable" | "grid">("grid")
  const [visibleCount, setVisibleCount] = React.useState(6)

  const sortMenuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!sortOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [sortOpen])

  // Predicate with optional facet exclusion for cross-facet counts
  const matchesFilters = React.useCallback(
    (
      product: Product,
      exclude?:
        | "inStock"
        | "onSale"
        | "category"
        | "color"
        | "material"
        | "maker"
        | "rating"
        | "price"
    ) => {
      if (exclude !== "inStock" && inStockOnly && !product.inStock) return false
      if (exclude !== "onSale" && onSaleOnly && !product.originalPrice) return false
      if (
        exclude !== "category" &&
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      )
        return false
      if (
        exclude !== "color" &&
        selectedColors.length > 0 &&
        !selectedColors.includes(product.color)
      )
        return false
      if (
        exclude !== "material" &&
        selectedMaterials.length > 0 &&
        !selectedMaterials.includes(product.material)
      )
        return false
      if (
        exclude !== "maker" &&
        selectedMakers.length > 0 &&
        !selectedMakers.includes(product.maker)
      )
        return false
      if (exclude !== "rating" && minRating > 0 && product.rating < minRating)
        return false
      if (
        exclude !== "price" &&
        (product.price < priceRange[0] || product.price > priceRange[1])
      )
        return false
      return true
    },
    [
      inStockOnly,
      onSaleOnly,
      selectedCategories,
      selectedColors,
      selectedMaterials,
      selectedMakers,
      minRating,
      priceRange,
    ]
  )

  const filteredProducts = React.useMemo(() => {
    const list = PRODUCTS.filter((p) => matchesFilters(p))
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "best-selling":
          return a.salesRank - b.salesRank
        case "newest":
          return a.newestRank - b.newestRank
        case "price-asc":
          return a.price - b.price
        case "price-desc":
          return b.price - a.price
        case "top-rated":
          return b.rating - a.rating || a.featuredRank - b.featuredRank
        default:
          return a.featuredRank - b.featuredRank
      }
    })
  }, [matchesFilters, sortBy])

  // Dynamic counts per facet
  const inStockCount = React.useMemo(
    () => PRODUCTS.filter((p) => matchesFilters(p, "inStock") && p.inStock).length,
    [matchesFilters]
  )
  const onSaleCount = React.useMemo(
    () =>
      PRODUCTS.filter((p) => matchesFilters(p, "onSale") && Boolean(p.originalPrice))
        .length,
    [matchesFilters]
  )
  const categoryCounts = React.useMemo(() => {
    const map = new Map<Category, number>()
    for (const c of CATEGORIES) map.set(c, 0)
    for (const p of PRODUCTS) {
      if (matchesFilters(p, "category")) {
        map.set(p.category, (map.get(p.category) ?? 0) + 1)
      }
    }
    return map
  }, [matchesFilters])

  const colorCounts = React.useMemo(() => {
    const map = new Map<ColorName, number>()
    for (const c of COLOR_SWATCHES) map.set(c.name, 0)
    for (const p of PRODUCTS) {
      if (matchesFilters(p, "color")) {
        map.set(p.color, (map.get(p.color) ?? 0) + 1)
      }
    }
    return map
  }, [matchesFilters])

  const materialCounts = React.useMemo(() => {
    const map = new Map<Material, number>()
    for (const m of MATERIALS) map.set(m, 0)
    for (const p of PRODUCTS) {
      if (matchesFilters(p, "material")) {
        map.set(p.material, (map.get(p.material) ?? 0) + 1)
      }
    }
    return map
  }, [matchesFilters])

  const makerCounts = React.useMemo(() => {
    const map = new Map<Maker, number>()
    for (const m of MAKERS) map.set(m, 0)
    for (const p of PRODUCTS) {
      if (matchesFilters(p, "maker")) {
        map.set(p.maker, (map.get(p.maker) ?? 0) + 1)
      }
    }
    return map
  }, [matchesFilters])

  const rating4Count = React.useMemo(
    () => PRODUCTS.filter((p) => matchesFilters(p, "rating") && p.rating >= 4).length,
    [matchesFilters]
  )
  const rating3Count = React.useMemo(
    () => PRODUCTS.filter((p) => matchesFilters(p, "rating") && p.rating >= 3).length,
    [matchesFilters]
  )

  // Dynamic histogram bins computed from products matching all non-price filters
  const histogram = React.useMemo(() => {
    const pool = PRODUCTS.filter((p) => matchesFilters(p, "price"))
    const step = (PRICE_MAX - PRICE_MIN) / HISTOGRAM_BINS
    const bins = Array.from({ length: HISTOGRAM_BINS }, (_, i) => {
      const low = PRICE_MIN + i * step
      const high = low + step
      const count = pool.filter(
        (p) =>
          p.price >= low &&
          (i === HISTOGRAM_BINS - 1 ? p.price <= high : p.price < high)
      ).length
      const inRange = high >= priceRange[0] && low <= priceRange[1]
      return { low, high, count, inRange }
    })
    const maxCount = Math.max(1, ...bins.map((b) => b.count))
    return { bins, maxCount }
  }, [matchesFilters, priceRange])

  const isPriceFiltered =
    priceRange[0] !== PRICE_MIN || priceRange[1] !== PRICE_MAX

  type ActiveChip = { key: string; label: string; onRemove: () => void }
  const activeChips: ActiveChip[] = []
  if (inStockOnly) {
    activeChips.push({
      key: "in-stock",
      label: "In stock",
      onRemove: () => setInStockOnly(false),
    })
  }
  for (const cat of selectedCategories) {
    activeChips.push({
      key: `cat-${cat}`,
      label: cat,
      onRemove: () =>
        setSelectedCategories((prev) => prev.filter((c) => c !== cat)),
    })
  }
  if (isPriceFiltered) {
    activeChips.push({
      key: "price",
      label: `$${priceRange[0]}–$${priceRange[1]}`,
      onRemove: () => {
        setPriceRange([PRICE_MIN, PRICE_MAX])
        setMinInput(String(PRICE_MIN))
        setMaxInput(String(PRICE_MAX))
      },
    })
  }
  for (const col of selectedColors) {
    activeChips.push({
      key: `col-${col}`,
      label: col,
      onRemove: () =>
        setSelectedColors((prev) => prev.filter((c) => c !== col)),
    })
  }
  if (minRating > 0) {
    activeChips.push({
      key: "rating",
      label: `${minRating}★ & up`,
      onRemove: () => setMinRating(0),
    })
  }
  for (const mat of selectedMaterials) {
    activeChips.push({
      key: `mat-${mat}`,
      label: mat,
      onRemove: () =>
        setSelectedMaterials((prev) => prev.filter((m) => m !== mat)),
    })
  }
  for (const mk of selectedMakers) {
    activeChips.push({
      key: `mk-${mk}`,
      label: mk,
      onRemove: () =>
        setSelectedMakers((prev) => prev.filter((m) => m !== mk)),
    })
  }
  if (onSaleOnly) {
    activeChips.push({
      key: "on-sale",
      label: "On sale",
      onRemove: () => setOnSaleOnly(false),
    })
  }

  const clearAll = () => {
    setInStockOnly(false)
    setOnSaleOnly(false)
    setSelectedCategories([])
    setSelectedColors([])
    setSelectedMaterials([])
    setSelectedMakers([])
    setMinRating(0)
    setPriceRange([PRICE_MIN, PRICE_MAX])
    setMinInput(String(PRICE_MIN))
    setMaxInput(String(PRICE_MAX))
  }

  const commitPriceBounds = (rawMin: string, rawMax: string) => {
    const parsedMin = Number(rawMin)
    const parsedMax = Number(rawMax)
    const safeMin = Number.isFinite(parsedMin)
      ? Math.max(PRICE_MIN, Math.min(PRICE_MAX, Math.round(parsedMin)))
      : PRICE_MIN
    const safeMax = Number.isFinite(parsedMax)
      ? Math.max(PRICE_MIN, Math.min(PRICE_MAX, Math.round(parsedMax)))
      : PRICE_MAX
    const next: [number, number] =
      safeMin <= safeMax ? [safeMin, safeMax] : [safeMax, safeMin]
    setPriceRange(next)
    setMinInput(String(next[0]))
    setMaxInput(String(next[1]))
  }

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const toggleColor = (col: ColorName) => {
    setSelectedColors((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    )
  }

  const toggleMaterial = (mat: Material) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    )
  }

  const toggleMaker = (mk: Maker) => {
    setSelectedMakers((prev) =>
      prev.includes(mk) ? prev.filter((m) => m !== mk) : [...prev, mk]
    )
  }

  const visibleCategories = showAllCategories
    ? CATEGORIES
    : CATEGORIES.slice(0, 6)
  const visibleColors = showAllColors
    ? COLOR_SWATCHES
    : COLOR_SWATCHES.slice(0, 12)

  const displayedProducts = filteredProducts.slice(0, visibleCount)
  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.key === sortBy)?.label ?? "Featured"

  return (
    <div className="w-full rounded-xl border bg-background p-4 text-foreground sm:p-6">
      {/* Breadcrumb & Collection Heading */}
      <div className="mb-6">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Halden</span>
          <span>/</span>
          <span className="font-medium text-foreground">Living</span>
        </div>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Living
        </h2>
        <p className="mt-1.5 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Linen, stoneware and lamps for slow mornings and long evenings, made in
          small batches by twenty independent makers.
        </p>
      </div>

      {/* Main Split: Faceted Sidebar + Product Grid */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        {/* Left Facet Sidebar */}
        <aside className="w-full shrink-0 sm:w-[200px]">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-foreground">
              Filters
            </span>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          {/* In stock only */}
          <div className="flex items-center justify-between py-2.5">
            <label
              htmlFor="hextaui-in-stock"
              className="cursor-pointer text-[13px] font-medium text-foreground"
            >
              In stock only
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground tabular-nums">
                {inStockCount}
              </span>
              <Switch
                id="hextaui-in-stock"
                checked={inStockOnly}
                onCheckedChange={setInStockOnly}
              />
            </div>
          </div>

          {/* Category Facet */}
          <CollapsibleFacet
            title="Category"
            selectedCount={selectedCategories.length}
            defaultOpen
          >
            <div className="space-y-2.5">
              {visibleCategories.map((cat) => {
                const count = categoryCounts.get(cat) ?? 0
                const checked = selectedCategories.includes(cat)
                return (
                  <label
                    key={cat}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 text-[13px] transition-opacity",
                      count === 0 && !checked && "opacity-45"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleCategory(cat)}
                      />
                      <span className="text-foreground/90">{cat}</span>
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  </label>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowAllCategories((v) => !v)}
              className="mt-3 text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              {showAllCategories
                ? "Show less"
                : `Show ${CATEGORIES.length - 6} more`}
            </button>
          </CollapsibleFacet>

          {/* Price Histogram + Dual-Thumb Slider */}
          <CollapsibleFacet title="Price" defaultOpen>
            <div className="pt-1">
              {/* Histogram bars */}
              <div
                className="mb-1 flex h-11 items-end gap-[2.5px] px-0.5"
                aria-hidden="true"
              >
                {histogram.bins.map((bin, idx) => {
                  const pct =
                    bin.count === 0
                      ? 0
                      : Math.max(14, Math.round((bin.count / histogram.maxCount) * 100))
                  return (
                    <div
                      key={idx}
                      className={cn(
                        "flex-1 rounded-t-[2px] transition-all duration-200",
                        bin.count === 0
                          ? "bg-transparent"
                          : bin.inRange
                            ? "bg-foreground/35 dark:bg-foreground/45"
                            : "bg-muted-foreground/15"
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  )
                })}
              </div>

              {/* Dual-thumb Radix Slider */}
              <SliderPrimitive.Root
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={2}
                value={priceRange}
                onValueChange={(vals) => {
                  const next: [number, number] = [vals[0], vals[1]]
                  setPriceRange(next)
                  setMinInput(String(next[0]))
                  setMaxInput(String(next[1]))
                }}
                aria-label="Price range"
                className="relative flex w-full touch-none items-center py-2 select-none"
              >
                <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-muted">
                  <SliderPrimitive.Range className="absolute h-full bg-foreground" />
                </SliderPrimitive.Track>
                <SliderPrimitive.Thumb
                  aria-label="Minimum price"
                  className="block size-3.5 rounded-full border border-border bg-background shadow-sm transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
                <SliderPrimitive.Thumb
                  aria-label="Maximum price"
                  className="block size-3.5 rounded-full border border-border bg-background shadow-sm transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </SliderPrimitive.Root>

              {/* Min / Max Numeric Inputs */}
              <div className="mt-2.5 flex items-center gap-1.5">
                <div className="flex flex-1 items-center rounded-lg border border-input bg-background px-2 py-1.5 text-xs focus-within:border-ring">
                  <span className="mr-1 text-muted-foreground">$</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Minimum price amount"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    onBlur={() => commitPriceBounds(minInput, maxInput)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitPriceBounds(minInput, maxInput)
                    }}
                    className="w-full bg-transparent text-xs text-foreground outline-none tabular-nums"
                  />
                </div>
                <span className="text-xs text-muted-foreground">–</span>
                <div className="flex flex-1 items-center rounded-lg border border-input bg-background px-2 py-1.5 text-xs focus-within:border-ring">
                  <span className="mr-1 text-muted-foreground">$</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Maximum price amount"
                    value={maxInput}
                    onChange={(e) => setMaxInput(e.target.value)}
                    onBlur={() => commitPriceBounds(minInput, maxInput)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitPriceBounds(minInput, maxInput)
                    }}
                    className="w-full bg-transparent text-xs text-foreground outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>
          </CollapsibleFacet>

          {/* Color Swatches Facet */}
          <CollapsibleFacet
            title="Color"
            selectedCount={selectedColors.length}
            defaultOpen
          >
            <div className="grid grid-cols-4 gap-x-2 gap-y-3">
              {visibleColors.map((swatch) => {
                const active = selectedColors.includes(swatch.name)
                const count = colorCounts.get(swatch.name) ?? 0
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => toggleColor(swatch.name)}
                    className={cn(
                      "group flex flex-col items-center gap-1 text-center transition-opacity",
                      count === 0 && !active && "opacity-35"
                    )}
                    aria-pressed={active}
                    title={`${swatch.name} (${count})`}
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full border border-black/10 transition-all dark:border-white/15",
                        active
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : "group-hover:scale-105"
                      )}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {active && (
                        <Check
                          className={cn(
                            "size-3",
                            swatch.name === "Charcoal" ||
                              swatch.name === "Cognac" ||
                              swatch.name === "Slate" ||
                              swatch.name === "Walnut"
                              ? "text-white"
                              : "text-neutral-900"
                          )}
                        />
                      )}
                    </span>
                    <span className="max-w-full truncate text-[10px] leading-tight text-muted-foreground">
                      {swatch.name}
                    </span>
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowAllColors((v) => !v)}
              className="mt-3 text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              {showAllColors
                ? "Show less"
                : `Show ${COLOR_SWATCHES.length - 12} more`}
            </button>
          </CollapsibleFacet>

          {/* Rating Facet */}
          <CollapsibleFacet
            title="Rating"
            selectedCount={minRating > 0 ? 1 : 0}
            defaultOpen
          >
            <div className="space-y-2">
              {[
                { value: 0, label: "Any rating", stars: 0, count: null },
                { value: 4, label: "& up", stars: 4, count: rating4Count },
                { value: 3, label: "& up", stars: 3, count: rating3Count },
              ].map((opt) => {
                const selected = minRating === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMinRating(opt.value)}
                    className="flex w-full items-center justify-between text-left text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-3.5 items-center justify-center rounded-full border transition-colors",
                          selected
                            ? "border-foreground bg-foreground"
                            : "border-input bg-background"
                        )}
                      >
                        {selected && (
                          <span className="size-1.5 rounded-full bg-background" />
                        )}
                      </span>
                      {opt.stars === 0 ? (
                        <span
                          className={cn(
                            selected
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {opt.label}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <span className="flex items-center">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={cn(
                                  "size-2.5",
                                  n <= opt.stars
                                    ? "fill-foreground text-foreground"
                                    : "fill-transparent text-muted-foreground/40"
                                )}
                              />
                            ))}
                          </span>
                          <span className="text-muted-foreground">
                            {opt.label}
                          </span>
                        </span>
                      )}
                    </span>
                    {opt.count !== null && (
                      <span className="text-muted-foreground tabular-nums">
                        {opt.count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </CollapsibleFacet>

          {/* Material (collapsed by default) */}
          <CollapsibleFacet
            title="Material"
            selectedCount={selectedMaterials.length}
            defaultOpen={false}
          >
            <div className="space-y-2">
              {MATERIALS.map((mat) => {
                const count = materialCounts.get(mat) ?? 0
                const checked = selectedMaterials.includes(mat)
                return (
                  <label
                    key={mat}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 text-[13px]",
                      count === 0 && !checked && "opacity-45"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleMaterial(mat)}
                      />
                      <span className="text-foreground/90">{mat}</span>
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  </label>
                )
              })}
            </div>
          </CollapsibleFacet>

          {/* Maker (collapsed by default) */}
          <CollapsibleFacet
            title="Maker"
            selectedCount={selectedMakers.length}
            defaultOpen={false}
          >
            <div className="space-y-2">
              {MAKERS.map((mk) => {
                const count = makerCounts.get(mk) ?? 0
                const checked = selectedMakers.includes(mk)
                return (
                  <label
                    key={mk}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 text-[13px]",
                      count === 0 && !checked && "opacity-45"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleMaker(mk)}
                      />
                      <span className="text-foreground/90">{mk}</span>
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  </label>
                )
              })}
            </div>
          </CollapsibleFacet>

          {/* On sale */}
          <div className="flex items-center justify-between border-t border-border/70 py-3.5">
            <label
              htmlFor="hextaui-on-sale"
              className="cursor-pointer text-[13px] font-medium text-foreground"
            >
              On sale
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground tabular-nums">
                {onSaleCount}
              </span>
              <Switch
                id="hextaui-on-sale"
                checked={onSaleOnly}
                onCheckedChange={setOnSaleOnly}
              />
            </div>
          </div>
        </aside>

        {/* Right Product Results Column */}
        <div className="min-w-0 flex-1">
          {/* Result Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div
              className="text-xs text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              <NumberFlow value={filteredProducts.length} />{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </div>

            <div className="flex items-center gap-2">
              {/* Custom inline Sort dropdown (stays inside card) */}
              <div className="relative" ref={sortMenuRef}>
                <button
                  type="button"
                  onClick={() => setSortOpen((o) => !o)}
                  aria-expanded={sortOpen}
                  aria-haspopup="listbox"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs shadow-xs transition-colors hover:bg-muted/50"
                >
                  <span className="text-muted-foreground">Sort</span>
                  <span className="font-medium text-foreground">
                    {currentSortLabel}
                  </span>
                  <ChevronsUpDown className="ml-0.5 size-3 text-muted-foreground" />
                </button>
                {sortOpen && (
                  <div
                    role="listbox"
                    className="absolute top-full right-0 z-30 mt-1.5 w-44 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                  >
                    {SORT_OPTIONS.map((opt) => {
                      const active = opt.key === sortBy
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setSortBy(opt.key)
                            setSortOpen(false)
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted",
                            active && "bg-muted/70 font-medium"
                          )}
                        >
                          <span>{opt.label}</span>
                          {active && <Check className="size-3.5" />}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* View Density Segmented Toggle */}
              <div className="inline-flex h-8 items-center rounded-lg border border-border bg-muted/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setDensity("comfortable")}
                  aria-label="Single column view"
                  aria-pressed={density === "comfortable"}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-md transition-colors",
                    density === "comfortable"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Square className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDensity("grid")}
                  aria-label="Grid view"
                  aria-pressed={density === "grid"}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-md transition-colors",
                    density === "grid"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips Row */}
          {activeChips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <span>{chip.label}</span>
                  <X className="size-3 text-muted-foreground" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="px-1.5 py-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Product Grid / Empty State */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                No products match these filters
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try broadening your price range or clearing a few selections.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  "grid gap-4",
                  density === "comfortable"
                    ? "grid-cols-1"
                    : "grid-cols-2 lg:grid-cols-3"
                )}
              >
                {displayedProducts.map((product) => (
                  <article
                    key={product.id}
                    className={cn(
                      "group flex flex-col",
                      density === "comfortable" &&
                        "sm:flex-row sm:items-center sm:gap-4"
                    )}
                  >
                    <div
                      className={cn(
                        "relative overflow-hidden rounded-2xl",
                        density === "comfortable" && "sm:w-40 sm:shrink-0"
                      )}
                    >
                      <ProductArtwork
                        artwork={product.artwork}
                        color={product.color}
                      />
                      {!product.inStock ? (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-neutral-900 shadow-xs">
                          Sold out
                        </span>
                      ) : product.originalPrice ? (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-neutral-900 shadow-xs">
                          Sale
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-2.5 space-y-0.5">
                      <h3 className="truncate text-[13px] font-medium text-foreground">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>{product.color}</span>
                        <span>·</span>
                        <Star className="size-3 fill-muted-foreground/70 text-muted-foreground/70" />
                        <span className="tabular-nums">
                          {product.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5 pt-0.5 text-[13px] font-semibold text-foreground tabular-nums">
                        <span>
                          $<NumberFlow value={product.price} />
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs font-normal text-muted-foreground line-through">
                            ${product.originalPrice}
                          </span>
                        )}
                      </div>
                      {density === "comfortable" && (
                        <p className="pt-1 text-xs text-muted-foreground">
                          {product.category} · {product.material} ·{" "}
                          {product.maker}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination Footer */}
              {filteredProducts.length > 0 && (
                <div className="mt-6 flex flex-col items-center gap-2.5 pt-2">
                  <div className="text-xs text-muted-foreground tabular-nums">
                    Showing {displayedProducts.length} of{" "}
                    {filteredProducts.length}
                  </div>
                  <div className="h-[2px] w-36 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-foreground transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (displayedProducts.length / filteredProducts.length) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  {displayedProducts.length < filteredProducts.length && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 6)}
                      className="mt-1 rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
                    >
                      Load{" "}
                      {Math.min(
                        6,
                        filteredProducts.length - displayedProducts.length
                      )}{" "}
                      more
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
