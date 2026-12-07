// Source: https://ecomcn.vercel.app/blocks/filter-panel | License: MIT (its-Inbarajan/ecomcn)
// Ported: wired useFilterParams to local simulated URL search state (avoiding host window.location mutation) and added local Radix Slider primitive + live product dataset preview.

import { useMemo, useState } from "react";
import { Link2 } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FilterPanel } from "./filter-panel";
import {
  getRange,
  getToggle,
  getValues,
  type FilterFacet,
  type FilterState,
} from "./filter-params";
import { useFilterParams } from "./use-filter-params";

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
  { id: "6", name: "Fluted Glass Carafe", category: "tableware", color: "cobalt", swatch: "#2563EB", price: 52, inStock: true },
  { id: "7", name: "Woven Wool Throw", category: "textiles", color: "terracotta", swatch: "#C2593E", price: 120, inStock: true },
  { id: "8", name: "Oak Shelving Unit", category: "storage", color: "walnut", swatch: "#6B4423", price: 360, inStock: true },
  { id: "9", name: "Brass Desk Organizer", category: "desk", color: "charcoal", swatch: "#27272A", price: 78, inStock: true },
  { id: "10", name: "Ceramic Planter Duo", category: "decor", color: "sage", swatch: "#7C9082", price: 88, inStock: false },
  { id: "11", name: "Ribbed Pendant Light", category: "lighting", color: "terracotta", swatch: "#C2593E", price: 215, inStock: true },
  { id: "12", name: "Canvas Storage Bin", category: "storage", color: "ivory", swatch: "#F5F2EB", price: 48, inStock: true },
];

const CATEGORY_LIST = [
  { value: "lighting", label: "Lighting" },
  { value: "seating", label: "Seating" },
  { value: "tableware", label: "Tableware" },
  { value: "textiles", label: "Textiles" },
  { value: "storage", label: "Storage" },
  { value: "desk", label: "Desk" },
  { value: "decor", label: "Decor" },
  { value: "rugs", label: "Rugs" },
];

const COLOR_LIST = [
  { value: "ivory", label: "Ivory", swatch: "#F5F2EB" },
  { value: "charcoal", label: "Charcoal", swatch: "#27272A" },
  { value: "sand", label: "Sand", swatch: "#D6C5B3" },
  { value: "walnut", label: "Walnut", swatch: "#6B4423" },
  { value: "sage", label: "Sage", swatch: "#7C9082" },
  { value: "terracotta", label: "Terracotta", swatch: "#C2593E" },
];

function matches(item: Product, state: FilterState, ignore?: string) {
  const cats = ignore === "category" ? [] : getValues(state, "category");
  if (cats.length && !cats.includes(item.category)) return false;

  const colors = ignore === "color" ? [] : getValues(state, "color");
  if (colors.length && !colors.includes(item.color)) return false;

  const price = ignore === "price" ? undefined : getRange(state, "price");
  if (price?.min !== undefined && item.price < price.min) return false;
  if (price?.max !== undefined && item.price > price.max) return false;

  if (ignore !== "in_stock" && getToggle(state, "in_stock") && !item.inStock) {
    return false;
  }
  return true;
}

const MODES = [
  { key: "interactive", label: "Interactive" },
  { key: "loading", label: "Loading counts" },
] as const;

export default function EcomcnFacetedPanelDemo() {
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("interactive");
  const [queryString, setQueryString] = useState("category=lighting&in_stock=1");

  const baseFacets = useMemo<FilterFacet[]>(
    () => [
      {
        id: "category",
        label: "Category",
        type: "list",
        limit: 5,
        options: CATEGORY_LIST.map((c) => ({ ...c })),
      },
      {
        id: "color",
        label: "Color",
        type: "swatch",
        options: COLOR_LIST.map((c) => ({ ...c })),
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
      },
    ],
    []
  );

  const [filters, setFilters] = useFilterParams(baseFacets, {
    searchParams: queryString,
    navigate: (href) => {
      const idx = href.indexOf("?");
      setQueryString(idx >= 0 ? href.slice(idx + 1) : "");
    },
  });

  const facetsWithCounts = useMemo<FilterFacet[]>(
    () => [
      {
        id: "category",
        label: "Category",
        type: "list",
        limit: 5,
        options: CATEGORY_LIST.map((c) => ({
          ...c,
          count: PRODUCTS.filter(
            (p) => p.category === c.value && matches(p, filters, "category")
          ).length,
        })),
      },
      {
        id: "color",
        label: "Color",
        type: "swatch",
        options: COLOR_LIST.map((c) => ({
          ...c,
          count: PRODUCTS.filter(
            (p) => p.color === c.value && matches(p, filters, "color")
          ).length,
        })),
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
        count: PRODUCTS.filter((p) => p.inStock && matches(p, filters, "in_stock")).length,
      },
    ],
    [filters]
  );

  const filtered = useMemo(
    () => PRODUCTS.filter((p) => matches(p, filters)),
    [filters]
  );

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
          <Link2 className="size-3 shrink-0" />
          <span className="truncate">
            {queryString ? `?${queryString}` : "? (no params)"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-background p-4 shadow-xs sm:grid-cols-[248px_1fr]">
        <FilterPanel
          facets={facetsWithCounts}
          value={filters}
          onValueChange={setFilters}
          loading={mode === "loading"}
          locale="en-US"
          className="min-w-0"
        />

        <div className="flex min-w-0 flex-col border-t pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Catalog</span>
            <span className="tabular-nums">{filtered.length} products</span>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
              <p className="text-xs text-muted-foreground">
                No products match these filters.
              </p>
              <button
                type="button"
                onClick={() => setFilters({})}
                className="mt-2 cursor-pointer text-xs font-medium underline underline-offset-4"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 rounded-lg border bg-card px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="size-4 shrink-0 rounded-full ring-1 ring-foreground/15 ring-inset"
                      style={{ background: item.swatch }}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{item.name}</p>
                      <p className="text-[11px] text-muted-foreground capitalize">
                        {item.category}
                        {!item.inStock && " · Out of stock"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-medium tabular-nums">${item.price}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
