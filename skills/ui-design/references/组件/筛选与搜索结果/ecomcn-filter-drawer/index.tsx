// Source: https://ecomcn.vercel.app/blocks/filter-sheet | License: MIT (its-Inbarajan/ecomcn)
// Ported: replaced full-viewport fixed Radix Sheet with a contained absolute slide-over drawer inside the Demo frame (preserving all staged-vs-applied logic, live result counting, side variants, and dismissBehavior).

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FilterSheet } from "./filter-sheet";
import {
  describeActiveFilters,
  getRange,
  getToggle,
  getValues,
  removeFilter,
  type FilterFacet,
  type FilterState,
} from "./filter-params";

interface Product {
  id: string;
  name: string;
  category: string;
  color: string;
  swatch: string;
  price: number;
  inStock: boolean;
}

const PRODUCTS: Product[] = [
  { id: "1", name: "Opaline Table Lamp", category: "lighting", color: "ivory", swatch: "#F5F2EB", price: 145, inStock: true },
  { id: "2", name: "Arc Floor Sconce", category: "lighting", color: "charcoal", swatch: "#27272A", price: 290, inStock: true },
  { id: "3", name: "Linen Lounge Chair", category: "seating", color: "sand", swatch: "#D6C5B3", price: 420, inStock: true },
  { id: "4", name: "Bentwood Cafe Stool", category: "seating", color: "walnut", swatch: "#6B4423", price: 185, inStock: false },
  { id: "5", name: "Stoneware Pour-Over", category: "tableware", color: "sage", swatch: "#7C9082", price: 64, inStock: true },
  { id: "6", name: "Fluted Glass Carafe", category: "tableware", color: "ivory", swatch: "#F5F2EB", price: 52, inStock: true },
  { id: "7", name: "Woven Wool Throw", category: "textiles", color: "terracotta", swatch: "#C2593E", price: 120, inStock: true },
  { id: "8", name: "Oak Shelving Unit", category: "storage", color: "walnut", swatch: "#6B4423", price: 360, inStock: true },
  { id: "9", name: "Brass Desk Tray", category: "desk", color: "charcoal", swatch: "#27272A", price: 78, inStock: true },
  { id: "10", name: "Ribbed Pendant Light", category: "lighting", color: "terracotta", swatch: "#C2593E", price: 215, inStock: true },
];

function filterProducts(state: FilterState) {
  const cats = getValues(state, "category");
  const colors = getValues(state, "color");
  const price = getRange(state, "price");
  const inStockOnly = getToggle(state, "in_stock");

  return PRODUCTS.filter((p) => {
    if (cats.length && !cats.includes(p.category)) return false;
    if (colors.length && !colors.includes(p.color)) return false;
    if (price?.min !== undefined && p.price < price.min) return false;
    if (price?.max !== undefined && p.price > price.max) return false;
    if (inStockOnly && !p.inStock) return false;
    return true;
  });
}

const FACETS: FilterFacet[] = [
  {
    id: "category",
    label: "Category",
    type: "list",
    limit: 4,
    options: [
      { value: "lighting", label: "Lighting", count: 3 },
      { value: "seating", label: "Seating", count: 2 },
      { value: "tableware", label: "Tableware", count: 2 },
      { value: "textiles", label: "Textiles", count: 1 },
      { value: "storage", label: "Storage", count: 1 },
      { value: "desk", label: "Desk", count: 1 },
    ],
  },
  {
    id: "color",
    label: "Color",
    type: "swatch",
    options: [
      { value: "ivory", label: "Ivory", swatch: "#F5F2EB", count: 2 },
      { value: "charcoal", label: "Charcoal", swatch: "#27272A", count: 2 },
      { value: "walnut", label: "Walnut", swatch: "#6B4423", count: 2 },
      { value: "terracotta", label: "Terracotta", swatch: "#C2593E", count: 2 },
      { value: "sand", label: "Sand", swatch: "#D6C5B3", count: 1 },
      { value: "sage", label: "Sage", swatch: "#7C9082", count: 1 },
    ],
  },
  {
    id: "price",
    label: "Price",
    type: "range",
    min: 0,
    max: 500,
    step: 10,
    format: "currency",
  },
  {
    id: "in_stock",
    label: "In stock only",
    type: "toggle",
    count: 9,
  },
];

const VARIANTS = [
  { key: "left-apply", label: "Left · Apply on close" },
  { key: "right-discard", label: "Right · Discard on close" },
  { key: "bottom-apply", label: "Bottom sheet" },
] as const;

export default function EcomcnFilterDrawerDemo() {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]["key"]>("left-apply");
  const [applied, setApplied] = useState<FilterState>({
    category: ["lighting"],
    in_stock: true,
  });

  const side =
    variant === "right-discard"
      ? "right"
      : variant === "bottom-apply"
        ? "bottom"
        : "left";
  const dismissBehavior = variant === "right-discard" ? "discard" : "apply";

  const matched = useMemo(() => filterProducts(applied), [applied]);
  const activeChips = useMemo(
    () => describeActiveFilters(applied, FACETS, { currency: "USD", locale: "en-US" }),
    [applied]
  );

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative flex h-[500px] w-full flex-col overflow-hidden rounded-xl border bg-background shadow-xs">
        {/* Storefront top bar */}
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex items-center gap-2.5">
            <FilterSheet
              key={variant}
              facets={FACETS}
              value={applied}
              onValueChange={setApplied}
              getResultCount={(staged) => filterProducts(staged).length}
              side={side}
              dismissBehavior={dismissBehavior}
              locale="en-US"
              noun={{ one: "product", other: "products" }}
            />
            <span className="text-xs text-muted-foreground tabular-nums">
              Showing {matched.length} of {PRODUCTS.length}
            </span>
          </div>
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={() => setApplied({})}
              className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Applied filter chips (only change after drawer commits) */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/25 px-4 py-2">
            <span className="text-[11px] font-medium text-muted-foreground">Applied:</span>
            {activeChips.map((chip) => (
              <button
                key={`${chip.facetId}:${chip.value ?? ""}`}
                type="button"
                onClick={() =>
                  setApplied((prev) => removeFilter(prev, chip.facetId, chip.value))
                }
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-sm border bg-background px-2 text-xs transition-colors hover:border-foreground"
              >
                {chip.label}
                <X className="size-3 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}

        {/* Catalog grid */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {matched.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm font-medium">No matching products</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Open Filters to relax your criteria or clear active filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {matched.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border bg-card p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground capitalize">
                        {item.category} · {item.color}
                      </p>
                    </div>
                    <span
                      className="mt-0.5 size-4 shrink-0 rounded-full ring-1 ring-foreground/15 ring-inset"
                      style={{ background: item.swatch }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-semibold tabular-nums">${item.price}</span>
                    <span
                      className={
                        item.inStock
                          ? "text-[11px] text-emerald-600 dark:text-emerald-400"
                          : "text-[11px] text-muted-foreground"
                      }
                    >
                      {item.inStock ? "In stock" : "Out of stock"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
