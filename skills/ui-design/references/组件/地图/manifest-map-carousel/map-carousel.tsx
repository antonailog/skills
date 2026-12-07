import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { cn } from "@/lib/utils";
import "leaflet/dist/leaflet.css";
import {
  ChevronDown,
  MapPin,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { demoMapLocations, demoMapCenter, demoMapZoom } from "./demo-data";

export interface Location {
  name?: string;
  subtitle?: string;
  image?: string;
  price?: number;
  priceLabel?: string;
  priceSubtext?: string;
  rating?: number;
  coordinates: [number, number];
  link?: string;
}

export type MapStyle =
  | "voyager"
  | "voyager-smooth"
  | "positron"
  | "dark-matter"
  | "openstreetmap";

export interface FilterSectionConfig {
  id: string;
  title: string;
  options: string[];
  matchFn?: (location: Location, selectedValues: string[]) => boolean;
}

export type FilterState = Record<string, string[]>;

const createEmptyFilterState = (filters: FilterSectionConfig[]): FilterState => {
  return filters.reduce((acc, filter) => {
    acc[filter.id] = [];
    return acc;
  }, {} as FilterState);
};

export interface MapCarouselProps {
  data?: {
    locations?: Location[];
    center?: [number, number];
    zoom?: number;
    mapStyle?: MapStyle;
    title?: string;
    filters?: FilterSectionConfig[];
  };
  actions?: {
    onSelectLocation?: (location: Location) => void;
    onToggleDisplayMode?: () => void;
  };
  appearance?: {
    mapHeight?: string;
    displayMode?: "inline" | "pip" | "fullscreen";
  };
}

function HotelCard({
  location,
  isSelected,
  onClick,
}: {
  location: Location;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex min-w-[300px] max-w-[300px] shrink-0 cursor-pointer select-none gap-3 rounded-xl border bg-card p-2 text-left shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-all",
        isSelected
          ? "ring-1 ring-foreground border-foreground"
          : "hover:border-foreground/30",
      )}
    >
      {location.rating && (
        <div className="absolute top-2 right-2 rounded-md bg-green-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {location.rating}
        </div>
      )}

      {location.image && (
        <div className="relative shrink-0">
          <img
            src={location.image}
            alt={location.name || "Location image"}
            className="pointer-events-none h-20 w-24 rounded-lg object-cover"
            draggable={false}
          />
        </div>
      )}

      <div className="pointer-events-none flex min-w-0 flex-1 flex-col justify-center">
        {location.name && (
          <h3 className="truncate pr-8 text-sm leading-tight font-medium">
            {location.name}
          </h3>
        )}
        {location.subtitle && (
          <p className="truncate text-xs text-muted-foreground">
            {location.subtitle}
          </p>
        )}
        <div className="mt-1.5">
          {location.price !== undefined && (
            <p className="text-sm">
              {location.priceLabel ? (
                <span className="font-semibold">{location.priceLabel}</span>
              ) : (
                <span className="font-semibold">${location.price} total</span>
              )}
            </p>
          )}
          {location.priceSubtext && (
            <p className="text-[10px] text-muted-foreground">
              {location.priceSubtext}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

function LocationListCard({
  location,
  isSelected,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: {
  location: Location;
  isSelected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "flex cursor-pointer gap-3 border-b p-3 transition-colors",
        isSelected && "bg-accent",
      )}
    >
      {location.image && (
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
          <img
            src={location.image}
            alt={location.name || "Location image"}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        {location.price !== undefined && (
          <p className="text-sm font-semibold">${location.price} total</p>
        )}
        {location.priceSubtext && (
          <p className="text-xs text-muted-foreground">{location.priceSubtext}</p>
        )}
        {location.name && (
          <p className="mt-1 line-clamp-1 text-sm font-medium">{location.name}</p>
        )}
        {location.subtitle && (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
            {location.subtitle}
          </p>
        )}
        {location.rating && (
          <div className="mt-1 flex items-center gap-1">
            <span className="rounded-md bg-green-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              {location.rating}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSection({
  title,
  options,
  selected,
  onChange,
  defaultExpanded = true,
  showLimit = 5,
}: {
  title: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  defaultExpanded?: boolean;
  showLimit?: number;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showAll, setShowAll] = useState(false);

  const visibleOptions = showAll ? options : options.slice(0, showLimit);
  const hasMore = options.length > showLimit;

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="border-b border-border/50">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full cursor-pointer items-center justify-between py-3.5 text-sm font-medium transition-colors hover:text-foreground/80"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            expanded && "rotate-180",
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-all duration-200 ease-out",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 pb-4">
            {visibleOptions.map((option) => (
              <label
                key={option}
                className="group flex cursor-pointer items-center gap-3"
              >
                <Checkbox
                  checked={selected.includes(option)}
                  onCheckedChange={() => toggleOption(option)}
                  className="h-4 w-4"
                />
                <span className="text-sm text-muted-foreground transition-colors group-hover:text-foreground">
                  {option}
                </span>
              </label>
            ))}
            {hasMore && (
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="mt-1 cursor-pointer text-xs text-primary transition-colors hover:text-primary/80"
              >
                {showAll ? "Show less" : `View ${options.length - showLimit} more`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterPanel({
  isOpen,
  onClose,
  filterConfigs,
  filterState,
  onFiltersChange,
  onApply,
  onReset,
  resultCount,
}: {
  isOpen: boolean;
  onClose: () => void;
  filterConfigs: FilterSectionConfig[];
  filterState: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApply: () => void;
  onReset: () => void;
  resultCount: number;
}) {
  const activeFiltersCount = Object.values(filterState).flat().length;

  return (
    <>
      <div
        className={cn(
          "absolute inset-0 z-10 bg-background/60 backdrop-blur-[2px] transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />

      <div
        className={cn(
          "absolute inset-0 z-20 flex flex-col bg-background transition-all duration-300 ease-out",
          isOpen
            ? "translate-x-0 opacity-100"
            : "pointer-events-none -translate-x-4 opacity-0",
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Filters</span>
            {activeFiltersCount > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {activeFiltersCount}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-4 py-3">
          {filterConfigs.map((config) => (
            <FilterSection
              key={config.id}
              title={config.title}
              options={config.options}
              selected={filterState[config.id] || []}
              onChange={(values) =>
                onFiltersChange({ ...filterState, [config.id]: values })
              }
            />
          ))}
        </div>

        <div className="space-y-2 border-t px-4 py-3">
          <Button className="w-full" onClick={onApply}>
            Show {resultCount} locations
          </Button>
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              className="w-full text-muted-foreground hover:text-foreground"
              onClick={onReset}
            >
              Reset all filters
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

function MapPlaceholder({ height }: { height?: string }) {
  return (
    <div
      className="flex items-center justify-center bg-muted/30"
      style={{ height: height || "100%" }}
    >
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <MapPin className="h-8 w-8" />
        <span className="text-sm">Loading map...</span>
      </div>
    </div>
  );
}

interface LeafletMapConfig {
  center: [number, number];
  zoom: number;
  tileConfig: { url: string; attribution: string };
  locations: Location[];
  selectedIndex: number | null;
  onSelectLocation: (location: Location, index: number) => void;
  style?: React.CSSProperties;
}

function VanillaLeafletMap({
  center,
  zoom,
  tileConfig,
  locations,
  selectedIndex,
  onSelectLocation,
  style,
}: LeafletMapConfig) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tileLayerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);
  const callbackRef = useRef(onSelectLocation);
  const [ready, setReady] = useState(false);

  callbackRef.current = onSelectLocation;

  useEffect(() => {
    if (!containerRef.current || mapInstanceRef.current) return;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: true,
      });
      tileLayerRef.current = L.tileLayer(tileConfig.url, {
        attribution: tileConfig.attribution,
      }).addTo(map);

      leafletRef.current = L;
      mapInstanceRef.current = map;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      leafletRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    tileLayerRef.current = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
    }).addTo(map);
  }, [tileConfig.url, tileConfig.attribution, ready]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    markersRef.current.forEach((m: { remove: () => void }) => m.remove());
    markersRef.current = [];

    locations.forEach((location, index) => {
      const isSelected = selectedIndex === index;
      const icon = L.divIcon({
        className: "",
        html: `<div style="
          position: absolute; left: 50%; top: 50%;
          transform: translate(-50%, -50%) scale(${isSelected ? "1.08" : "1"});
          display: inline-block; padding: 4px 10px; border-radius: 9999px;
          font-size: 12px; font-weight: 600;
          font-family: system-ui, -apple-system, sans-serif;
          white-space: nowrap;
          transition: transform 150ms ease, background-color 150ms ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.12);
          z-index: ${isSelected ? "1000" : "1"};
          ${isSelected ? "background-color: #18181b; color: white; border: 1.5px solid white;" : "background-color: white; color: #18181b; border: 1px solid rgba(0,0,0,0.12);"}
        ">${location.price !== undefined ? `$${location.price}` : (location.name ?? "Location")}</div>`,
        iconSize: [60, 26],
        iconAnchor: [30, 13],
      });

      const marker = L.marker(location.coordinates, {
        icon,
        zIndexOffset: isSelected ? 1000 : 0,
      });
      marker.on("click", () => callbackRef.current(location, index));
      marker.addTo(map);
      markersRef.current.push(marker);
    });
  }, [locations, selectedIndex, ready]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || selectedIndex === null) return;
    const loc = locations[selectedIndex];
    if (loc) {
      map.panTo(loc.coordinates, { animate: true, duration: 0.45 });
    }
  }, [selectedIndex, locations]);

  return (
    <div className="relative" style={style ?? { height: "100%", width: "100%" }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
      {!ready && (
        <div className="absolute inset-0">
          <MapPlaceholder />
        </div>
      )}
    </div>
  );
}

const getTileConfig = (style: MapStyle) => {
  const configs: Record<MapStyle, { url: string; attribution: string }> = {
    voyager: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    },
    "voyager-smooth": {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    },
    positron: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    },
    "dark-matter": {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    },
    openstreetmap: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  };
  return configs[style];
};

export function MapCarousel({ data, actions, appearance }: MapCarouselProps) {
  const resolvedData: NonNullable<MapCarouselProps["data"]> = data ?? {
    locations: demoMapLocations,
    center: demoMapCenter,
    zoom: demoMapZoom,
  };
  const {
    locations = [],
    center = [37.7899, -122.4034],
    zoom = 14,
    mapStyle = "voyager",
    title,
    filters: filterConfigs = [],
  } = resolvedData;

  const tileConfig = getTileConfig(mapStyle);
  const { onSelectLocation, onToggleDisplayMode } = actions ?? {};
  const { mapHeight = "100%" } = appearance ?? {};

  const displayMode = appearance?.displayMode ?? "inline";

  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const emptyFilterState = createEmptyFilterState(filterConfigs);
  const [showFilters, setShowFilters] = useState(false);
  const [filterState, setFilterState] = useState<FilterState>(emptyFilterState);
  const [appliedFilterState, setAppliedFilterState] =
    useState<FilterState>(emptyFilterState);

  const listContainerRef = useRef<HTMLDivElement>(null);
  const locationItemRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const filterLocations = useCallback(
    (locationsToFilter: Location[], filtersToApply: FilterState): Location[] => {
      if (filterConfigs.length === 0) return locationsToFilter;

      return locationsToFilter.filter((location) => {
        for (const config of filterConfigs) {
          const selectedValues = filtersToApply[config.id] || [];
          if (selectedValues.length === 0) continue;
          if (config.matchFn && !config.matchFn(location, selectedValues)) {
            return false;
          }
        }
        return true;
      });
    },
    [filterConfigs],
  );

  const scrollToLocation = useCallback((locationIndex: number) => {
    const locationElement = locationItemRefs.current.get(locationIndex);
    if (locationElement && listContainerRef.current) {
      const container = listContainerRef.current;
      const elementTop = locationElement.offsetTop;
      const elementHeight = locationElement.offsetHeight;
      const containerHeight = container.offsetHeight;
      const scrollTo = elementTop - containerHeight / 2 + elementHeight / 2;

      container.scrollTo({
        top: scrollTo,
        behavior: "smooth",
      });
    }
  }, []);

  const handleSelectLocation = useCallback(
    (location: Location, index: number) => {
      setSelectedIndex(index);
      onSelectLocation?.(location);

      const cardElement = cardRefs.current.get(index);
      if (cardElement && carouselRef.current) {
        const container = carouselRef.current;
        const cardLeft = cardElement.offsetLeft;
        const cardWidth = cardElement.offsetWidth;
        const containerWidth = container.offsetWidth;
        const scrollTo = cardLeft - containerWidth / 2 + cardWidth / 2;

        container.scrollTo({
          left: scrollTo,
          behavior: "smooth",
        });
      }
    },
    [onSelectLocation],
  );

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!carouselRef.current) return;
    setIsDragging(true);
    setHasDragged(false);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !carouselRef.current) return;
      e.preventDefault();
      const x = e.pageX - carouselRef.current.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 5) {
        setHasDragged(true);
      }
      carouselRef.current.scrollLeft = scrollLeft - walk;
    },
    [isDragging, startX, scrollLeft],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!carouselRef.current) return;
    setIsDragging(true);
    setHasDragged(false);
    setStartX(e.touches[0].pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging || !carouselRef.current) return;
      const x = e.touches[0].pageX - carouselRef.current.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 5) {
        setHasDragged(true);
      }
      carouselRef.current.scrollLeft = scrollLeft - walk;
    },
    [isDragging, startX, scrollLeft],
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCardClick = useCallback(
    (location: Location, index: number) => {
      if (hasDragged) return;
      handleSelectLocation(location, index);
    },
    [hasDragged, handleSelectLocation],
  );

  if (displayMode === "fullscreen") {
    const handleLocationHover = (locationIndex: number | null) => {
      if (locationIndex !== null) setSelectedIndex(locationIndex);
    };

    const handleLocationClick = (location: Location, index: number) => {
      setSelectedIndex(index);
      onSelectLocation?.(location);
    };

    const handleMapMarkerClick = (location: Location, index: number) => {
      setSelectedIndex(index);
      scrollToLocation(index);
      onSelectLocation?.(location);
    };

    const handleFilterButtonClick = () => {
      setFilterState(appliedFilterState);
      setShowFilters(true);
    };

    const handleApplyFilters = () => {
      setAppliedFilterState(filterState);
      setShowFilters(false);
      setSelectedIndex(0);
    };

    const handleResetFilters = () => {
      setFilterState(emptyFilterState);
      setAppliedFilterState(emptyFilterState);
    };

    const filteredLocations = filterLocations(locations, appliedFilterState);
    const previewFilteredCount = filterLocations(locations, filterState).length;
    const activeFiltersCount = Object.values(appliedFilterState).flat().length;
    const hasFilters = filterConfigs.length > 0;

    return (
      <div className="flex h-full min-h-0 w-full bg-background">
        <div className="relative flex w-[360px] shrink-0 flex-col border-r">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              {title && <span className="truncate font-semibold">{title}</span>}
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                | {filteredLocations.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {hasFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 gap-2"
                  onClick={handleFilterButtonClick}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="rounded-full bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              )}
              {onToggleDisplayMode && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onToggleDisplayMode}
                  aria-label="Switch to carousel view"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div ref={listContainerRef} className="flex-1 overflow-y-auto">
            {filteredLocations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <p className="text-muted-foreground">
                  No locations match your filters
                </p>
                <Button
                  variant="link"
                  className="mt-2"
                  onClick={handleResetFilters}
                >
                  Reset filters
                </Button>
              </div>
            ) : (
              filteredLocations.map((location, index) => (
                <div
                  key={location.name ?? index}
                  ref={(el) => {
                    if (el) locationItemRefs.current.set(index, el);
                  }}
                >
                  <LocationListCard
                    location={location}
                    isSelected={selectedIndex === index}
                    onClick={() => handleLocationClick(location, index)}
                    onMouseEnter={() => handleLocationHover(index)}
                    onMouseLeave={() => handleLocationHover(null)}
                  />
                </div>
              ))
            )}
          </div>

          {hasFilters && (
            <FilterPanel
              isOpen={showFilters}
              onClose={() => setShowFilters(false)}
              filterConfigs={filterConfigs}
              filterState={filterState}
              onFiltersChange={setFilterState}
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
              resultCount={previewFilteredCount}
            />
          )}
        </div>

        <div className="relative flex min-w-0 flex-1">
          <VanillaLeafletMap
            center={center}
            zoom={zoom}
            tileConfig={tileConfig}
            locations={filteredLocations}
            selectedIndex={selectedIndex}
            onSelectLocation={handleMapMarkerClick}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden bg-card"
      style={{ height: mapHeight }}
    >
      {onToggleDisplayMode && (
        <div className="absolute top-3 right-3 z-[1001]">
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 bg-background/90 shadow-md backdrop-blur-sm"
            onClick={onToggleDisplayMode}
            aria-label="Expand to split-screen view"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      <VanillaLeafletMap
        center={center}
        zoom={zoom}
        tileConfig={tileConfig}
        locations={locations}
        selectedIndex={selectedIndex}
        onSelectLocation={handleSelectLocation}
      />

      <div className="absolute right-0 bottom-0 left-0 z-[1000]">
        <div
          ref={carouselRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={cn(
            "no-scrollbar flex select-none gap-3 overflow-x-auto p-3",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
          style={{
            WebkitOverflowScrolling: "touch",
          }}
        >
          {locations.map((location, index) => (
            <div
              key={location.name ?? index}
              ref={(el) => {
                if (el) cardRefs.current.set(index, el);
              }}
            >
              <HotelCard
                location={location}
                isSelected={selectedIndex === index}
                onClick={() => handleCardClick(location, index)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
