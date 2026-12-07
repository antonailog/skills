import * as React from "react";
import {
  isSameFilters,
  parseFilterParams,
  serializeFilterParams,
  type FilterFacet,
  type FilterState,
} from "./filter-params";

const LOCATION_EVENT = "ecomcn:locationchange";
const RESET_PAGE = ["page"];

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(LOCATION_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(LOCATION_EVENT, onChange);
  };
}

const readSearch = () => window.location.search;

export interface UseFilterParamsOptions {
  searchParams?: URLSearchParams | string | null;
  navigate?: (href: string, options: { replace: boolean }) => void;
  history?: "push" | "replace";
  resetParams?: string[];
  initialSearch?: string;
}

export function useFilterParams(
  facets: FilterFacet[],
  {
    searchParams,
    navigate,
    history = "push",
    resetParams = RESET_PAGE,
    initialSearch = "",
  }: UseFilterParamsOptions = {}
) {
  const locationSearch = React.useSyncExternalStore(
    subscribe,
    readSearch,
    () => initialSearch
  );
  const controlled = searchParams !== undefined && searchParams !== null;
  const search = controlled ? searchParams.toString() : locationSearch;

  const filters = React.useMemo(
    () => parseFilterParams(search, facets),
    [search, facets]
  );

  const setFilters = React.useCallback(
    (next: FilterState | ((previous: FilterState) => FilterState)) => {
      const current = controlled ? search : window.location.search;
      const previous = parseFilterParams(current, facets);
      const value = typeof next === "function" ? next(previous) : next;

      if (isSameFilters(value, previous, facets)) return;

      const params = serializeFilterParams(value, facets, current);
      for (const key of resetParams) params.delete(key);
      const query = params.toString();
      const href = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;

      if (navigate) {
        navigate(href, { replace: history === "replace" });
        return;
      }
      if (history === "replace") {
        window.history.replaceState(window.history.state, "", href);
      } else {
        window.history.pushState(null, "", href);
      }
      window.dispatchEvent(new Event(LOCATION_EVENT));
    },
    [controlled, search, facets, navigate, history, resetParams]
  );

  return [filters, setFilters] as const;
}
