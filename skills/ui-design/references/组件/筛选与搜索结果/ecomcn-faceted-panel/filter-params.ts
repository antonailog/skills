export interface FilterOption {
  value: string;
  label: string;
  count?: number;
  swatch?: string;
  disabled?: boolean;
}

interface FacetBase {
  id: string;
  label: string;
}

export interface ListFacet extends FacetBase {
  type: "list";
  options: FilterOption[];
  limit?: number;
}

export interface SwatchFacet extends FacetBase {
  type: "swatch";
  options: FilterOption[];
}

export interface RangeFacet extends FacetBase {
  type: "range";
  min: number;
  max: number;
  step?: number;
  format?: "currency" | "number";
  unit?: string;
}

export interface ToggleFacet extends FacetBase {
  type: "toggle";
  count?: number;
}

export type FilterFacet = ListFacet | SwatchFacet | RangeFacet | ToggleFacet;

export interface FilterRange {
  min?: number;
  max?: number;
}

export type FilterValue = string[] | FilterRange | boolean;

export type FilterState = Record<string, FilterValue | undefined>;

export type SearchInput =
  | string
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

export interface ActiveFilter {
  facetId: string;
  facetLabel: string;
  value?: string;
  label: string;
}

export function toSearchParams(input: SearchInput | null | undefined) {
  if (!input) return new URLSearchParams();
  if (typeof input === "string" || input instanceof URLSearchParams) {
    return new URLSearchParams(input);
  }
  const params = new URLSearchParams();
  for (const [key, raw] of Object.entries(input)) {
    if (raw === undefined) continue;
    for (const value of Array.isArray(raw) ? raw : [raw]) params.append(key, value);
  }
  return params;
}

const RANGE = /^(-?\d+(?:\.\d+)?)?-(-?\d+(?:\.\d+)?)?$/;

function normaliseRange(facet: RangeFacet, range: FilterRange | undefined) {
  if (!range) return undefined;
  let min = Number.isFinite(range.min) ? range.min : undefined;
  let max = Number.isFinite(range.max) ? range.max : undefined;
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  if (min !== undefined && min <= facet.min) min = undefined;
  if (max !== undefined && max >= facet.max) max = undefined;
  if (min === undefined && max === undefined) return undefined;
  return { min, max };
}

export function parseFilterParams(
  input: SearchInput | null | undefined,
  facets: FilterFacet[]
): FilterState {
  const params = toSearchParams(input);
  const state: FilterState = {};

  for (const facet of facets) {
    if (facet.type === "list" || facet.type === "swatch") {
      const values = [...new Set(params.getAll(facet.id).filter(Boolean))];
      if (values.length) state[facet.id] = values;
    } else if (facet.type === "range") {
      const match = RANGE.exec(params.get(facet.id) ?? "");
      if (!match) continue;
      const range = normaliseRange(facet, {
        min: match[1] === undefined ? undefined : Number(match[1]),
        max: match[2] === undefined ? undefined : Number(match[2]),
      });
      if (range) state[facet.id] = range;
    } else {
      const raw = params.get(facet.id);
      if (raw === "1" || raw === "true") state[facet.id] = true;
    }
  }

  return state;
}

export function serializeFilterParams(
  state: FilterState,
  facets: FilterFacet[],
  base?: SearchInput | null
) {
  const params = toSearchParams(base);
  for (const facet of facets) params.delete(facet.id);

  for (const facet of facets) {
    const value = state[facet.id];
    if (facet.type === "list" || facet.type === "swatch") {
      for (const option of getValues(state, facet.id)) params.append(facet.id, option);
    } else if (facet.type === "range") {
      const range = normaliseRange(facet, getRange(state, facet.id));
      if (range) params.set(facet.id, `${range.min ?? ""}-${range.max ?? ""}`);
    } else if (value === true) {
      params.set(facet.id, "1");
    }
  }

  return params;
}

export function isSameFilters(a: FilterState, b: FilterState, facets: FilterFacet[]) {
  return (
    serializeFilterParams(a, facets).toString() ===
    serializeFilterParams(b, facets).toString()
  );
}

export function getValues(state: FilterState, id: string): string[] {
  const value = state[id];
  return Array.isArray(value) ? value : [];
}

export function getRange(state: FilterState, id: string): FilterRange | undefined {
  const value = state[id];
  return value && typeof value === "object" && !Array.isArray(value) ? value : undefined;
}

export function getToggle(state: FilterState, id: string) {
  return state[id] === true;
}

export function toggleFilterValue(state: FilterState, id: string, value: string): FilterState {
  const current = getValues(state, id);
  const next = current.includes(value)
    ? current.filter((v) => v !== value)
    : [...current, value];
  return { ...state, [id]: next.length ? next : undefined };
}

export function setRange(state: FilterState, facet: RangeFacet, range: FilterRange): FilterState {
  return { ...state, [facet.id]: normaliseRange(facet, range) };
}

export function removeFilter(state: FilterState, id: string, value?: string): FilterState {
  if (value === undefined) return { ...state, [id]: undefined };
  const next = getValues(state, id).filter((v) => v !== value);
  return { ...state, [id]: next.length ? next : undefined };
}

export function countActiveFilters(state: FilterState, facets: FilterFacet[]) {
  return describeActiveFilters(state, facets).length;
}

export function formatRangeBound(
  facet: RangeFacet,
  value: number,
  { currency = "USD", locale }: { currency?: string; locale?: string } = {}
) {
  if (facet.format === "currency") {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  }
  const n = new Intl.NumberFormat(locale).format(value);
  return facet.unit ? `${n}${facet.unit.length > 1 ? " " : ""}${facet.unit}` : n;
}

export function describeActiveFilters(
  state: FilterState,
  facets: FilterFacet[],
  format: { currency?: string; locale?: string } = {}
): ActiveFilter[] {
  const active: ActiveFilter[] = [];

  for (const facet of facets) {
    if (facet.type === "list" || facet.type === "swatch") {
      for (const value of getValues(state, facet.id)) {
        const option = facet.options.find((o) => o.value === value);
        active.push({
          facetId: facet.id,
          facetLabel: facet.label,
          value,
          label: option?.label ?? value,
        });
      }
    } else if (facet.type === "range") {
      const range = normaliseRange(facet, getRange(state, facet.id));
      if (!range) continue;
      const lo = range.min === undefined ? null : formatRangeBound(facet, range.min, format);
      const hi = range.max === undefined ? null : formatRangeBound(facet, range.max, format);
      active.push({
        facetId: facet.id,
        facetLabel: facet.label,
        label: lo && hi ? `${lo} – ${hi}` : lo ? `${lo} and up` : `Up to ${hi}`,
      });
    } else if (getToggle(state, facet.id)) {
      active.push({ facetId: facet.id, facetLabel: facet.label, label: facet.label });
    }
  }

  return active;
}
