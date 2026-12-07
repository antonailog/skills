import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/ui/command";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/ui/input-group";
import { Spinner } from "./spinner";
import type { BBox, Feature, FeatureCollection, Point } from "geojson";
import { MapPinIcon, SearchIcon } from "lucide-react";
import * as React from "react";

interface PlaceFeatureProperties {
  osm_id: number;
  osm_type: "N" | "W" | "R";
  osm_key: string;
  osm_value: string;
  type: string;
  name?: string;
  housenumber?: string;
  street?: string;
  locality?: string;
  district?: string;
  postcode?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
  countrycode?: string;
  extent?: [number, number, number, number];
  extra?: Record<string, string>;
}
type PlaceFeature = Feature<Point, PlaceFeatureProperties>;
type PlaceFeatureCollection = FeatureCollection<Point, PlaceFeatureProperties>;

const FALLBACK_PLACES: PlaceFeature[] = [
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-79.3871, 43.6426] },
    properties: {
      osm_id: 1001,
      osm_type: "N",
      osm_key: "tourism",
      osm_value: "attraction",
      type: "house",
      name: "CN Tower",
      city: "Toronto",
      state: "Ontario",
      country: "Canada",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-79.3948, 43.6677] },
    properties: {
      osm_id: 1002,
      osm_type: "N",
      osm_key: "tourism",
      osm_value: "museum",
      type: "house",
      name: "Royal Ontario Museum",
      city: "Toronto",
      state: "Ontario",
      country: "Canada",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-79.3832, 43.6532] },
    properties: {
      osm_id: 1003,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "Toronto",
      state: "Ontario",
      country: "Canada",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-122.4194, 37.7749] },
    properties: {
      osm_id: 1004,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "San Francisco",
      state: "California",
      country: "United States",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-74.006, 40.7128] },
    properties: {
      osm_id: 1005,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "New York",
      state: "New York",
      country: "United States",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [139.6917, 35.6895] },
    properties: {
      osm_id: 1006,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "Tokyo",
      country: "Japan",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [2.3522, 48.8566] },
    properties: {
      osm_id: 1007,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "Paris",
      country: "France",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [-0.1276, 51.5072] },
    properties: {
      osm_id: 1008,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "London",
      country: "United Kingdom",
    },
  },
  {
    type: "Feature",
    geometry: { type: "Point", coordinates: [121.4737, 31.2304] },
    properties: {
      osm_id: 1009,
      osm_type: "R",
      osm_key: "place",
      osm_value: "city",
      type: "city",
      name: "Shanghai",
      country: "China",
    },
  },
];

interface PlaceSearchOptions {
  query: string;
  lang?: string;
  limit?: number;
  bbox?: BBox;
  lat?: number;
  lon?: number;
  zoom?: number;
  locationBiasScale?: number;
}

interface PlaceAutocompleteProps
  extends Omit<PlaceSearchOptions, "query">,
    Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  debounceMs?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onPlaceSelect?: (feature: PlaceFeature) => void;
  onResultsChange?: (results: PlaceFeature[]) => void;
}

function formatAddress(properties: PlaceFeatureProperties) {
  const parts: string[] = [];

  if (properties.name) parts.push(properties.name);

  if (properties.housenumber && properties.street) {
    parts.push(`${properties.housenumber} ${properties.street}`);
  } else if (properties.street) {
    parts.push(properties.street);
  }

  if (properties.city) {
    parts.push(properties.city);
  } else if (properties.locality) {
    parts.push(properties.locality);
  }

  if (properties.state && properties.state !== properties.city) {
    parts.push(properties.state);
  }

  if (properties.country) {
    parts.push(properties.country);
  }

  return [...new Set(parts)].join(", ");
}

function buildSearchUrl({
  query,
  bbox,
  lang,
  lat,
  limit,
  locationBiasScale,
  lon,
  zoom,
}: PlaceSearchOptions) {
  const url = new URL("https://photon.komoot.io/api");
  url.searchParams.set("q", query);

  if (lang) url.searchParams.set("lang", lang);
  if (limit) url.searchParams.set("limit", String(limit));
  if (bbox) url.searchParams.set("bbox", bbox.join(","));
  if (lat !== undefined && lon !== undefined) {
    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lon", String(lon));
  }
  if (zoom !== undefined) url.searchParams.set("zoom", String(zoom));
  if (locationBiasScale !== undefined) {
    url.searchParams.set("location_bias_scale", String(locationBiasScale));
  }

  return String(url);
}

function useDebounce<T>(value: T, delay: number = 300) {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function usePlaceSearch({
  debounceMs,
  query,
  ...props
}: {
  debounceMs: number;
} & PlaceSearchOptions) {
  const [results, setResults] = React.useState<PlaceFeature[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);
  const [hasSearched, setHasSearched] = React.useState(false);

  const debouncedQuery = useDebounce(query, debounceMs);

  React.useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    const abortController = new AbortController();

    async function fetchResults() {
      setIsLoading(true);
      setError(null);
      setHasSearched(true);

      try {
        const url = buildSearchUrl({ query: debouncedQuery, ...props });
        const response = await fetch(url, {
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Photon API error: ${response.status} ${response.statusText}`,
          );
        }

        const data: PlaceFeatureCollection = await response.json();
        const addressOsmIds = new Set<number>();
        const dedupedFeatures = data.features.filter((feature) => {
          const id = feature.properties.osm_id;
          if (addressOsmIds.has(id)) return false;
          addressOsmIds.add(id);
          return true;
        });
        setResults(dedupedFeatures);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          const q = debouncedQuery.trim().toLowerCase();
          const localMatches = FALLBACK_PLACES.filter((f) =>
            formatAddress(f.properties).toLowerCase().includes(q),
          );
          if (localMatches.length > 0) {
            setResults(localMatches);
            setError(null);
          } else {
            setError(err);
            setResults([]);
          }
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchResults();

    return () => abortController.abort();
  }, [
    debouncedQuery,
    props.lang,
    props.limit,
    props.bbox,
    props.lat,
    props.lon,
    props.zoom,
    props.locationBiasScale,
  ]);

  return { results, isLoading, error, hasSearched };
}

function PlaceAutocomplete({
  debounceMs = 300,
  lang,
  limit = 5,
  bbox,
  lat,
  lon,
  zoom,
  locationBiasScale,
  className,
  value: controlledValue,
  defaultValue = "",
  onChange: controlledOnChange,
  onPlaceSelect,
  onResultsChange,
  ...props
}: PlaceAutocompleteProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [searchQuery, setSearchQuery] = React.useState("");

  const isControlled = controlledValue !== undefined;
  const displayValue = isControlled ? controlledValue : internalValue;

  const { results, isLoading, error, hasSearched } = usePlaceSearch({
    query: searchQuery,
    debounceMs,
    lang,
    limit,
    bbox,
    lat,
    lon,
    zoom,
    locationBiasScale,
  });

  React.useEffect(() => {
    onResultsChange?.(results);
  }, [results, onResultsChange]);

  const hasNoResults =
    hasSearched && !isLoading && !error && results.length === 0;
  const showCommandList = error || hasNoResults || results.length > 0;

  return (
    <Command
      className={cn("h-fit overflow-visible bg-transparent", className)}
      shouldFilter={false}
      loop
    >
      <div className="relative">
        <InputGroup
          className={cn(
            "!border-input !bg-popover !ring-0 shadow-sm",
            showCommandList && "rounded-b-none",
          )}
        >
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search places (e.g. Toronto, Tokyo)"
            value={displayValue}
            onChange={(event) => {
              const newValue = event.target.value;
              if (!isControlled) {
                setInternalValue(newValue);
              }
              setSearchQuery(newValue);
              controlledOnChange?.(newValue);
            }}
            {...props}
          />
          {isLoading && (
            <InputGroupAddon align="inline-end">
              <Spinner />
            </InputGroupAddon>
          )}
        </InputGroup>
        {showCommandList && (
          <CommandList
            data-state={showCommandList ? "open" : "closed"}
            className={cn(
              "bg-popover border-input absolute top-full right-0 left-0 rounded-b-md border border-t-0 shadow-md",
              "data-[state=open]:animate-in data-[state=closed]:animate-out",
              "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
              "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
              "data-[state=open]:slide-in-from-top-2 data-[state=closed]:slide-out-to-top-2",
            )}
          >
            {error && <CommandEmpty>Error: {error.message}</CommandEmpty>}
            {hasNoResults && (
              <CommandEmpty>Can&apos;t find {displayValue}.</CommandEmpty>
            )}
            {results.length > 0 && (
              <CommandGroup>
                {results.map((feature) => {
                  const formattedAddress = formatAddress(feature.properties);
                  return (
                    <CommandItem
                      key={feature.properties.osm_id}
                      value={String(feature.properties.osm_id)}
                      onSelect={() => {
                        const formatted = formatAddress(feature.properties);

                        if (!isControlled) {
                          setInternalValue(formatted);
                        }

                        setSearchQuery("");
                        controlledOnChange?.(formatted);
                        onPlaceSelect?.(feature);
                      }}
                    >
                      <MapPinIcon />
                      <div className="flex flex-col items-start text-start">
                        <span className="font-medium">
                          {feature.properties.name ||
                            feature.properties.street ||
                            "Unknown"}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {formattedAddress}
                        </span>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        )}
      </div>
    </Command>
  );
}

export {
  PlaceAutocomplete,
  FALLBACK_PLACES,
  type PlaceAutocompleteProps,
  type PlaceFeature,
};
