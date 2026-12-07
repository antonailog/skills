import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Suspense, useCallback, useRef, useState } from "react";
import type { Event } from "./types";
import { EventCard } from "./event-card";
import { demoEvents } from "./demo-events";
import { LazyLeafletMap, MapPlaceholder } from "./shared";

function createPinSvg(isSelected: boolean) {
  const color = isSelected ? "#111827" : "#374151";
  const ringColor = isSelected ? "#9ca3af" : "transparent";
  return `
    <svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${isSelected ? `<circle cx="16" cy="16" r="14" fill="none" stroke="${ringColor}" stroke-width="3"/>` : ""}
      <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 26 16 26s16-14 16-26c0-8.837-7.163-16-16-16z" fill="${color}"/>
      <circle cx="16" cy="16" r="6" fill="white"/>
    </svg>
  `;
}

const categoryOptions = [
  "Music",
  "Comedy",
  "Classes",
  "Sports",
  "Food & Drink",
  "Arts",
  "Film",
  "Nightlife",
  "Wellness",
  "Networking",
];
const dateOptions = [
  "Today",
  "Tomorrow",
  "This weekend",
  "This week",
  "Next week",
  "This month",
  "Custom range",
];
const neighborhoodOptions = [
  "Downtown",
  "Hollywood",
  "Santa Monica",
  "Venice",
  "Echo Park",
  "Silver Lake",
  "Los Feliz",
  "DTLA",
  "Arts District",
  "Brentwood",
  "Miracle Mile",
  "Hollywood Hills",
  "Elysian Park",
];
const priceOptions = ["Free", "Under $25", "$25 - $50", "$50 - $100", "$100+"];
const formatOptions = ["In-person", "Online", "Hybrid"];

interface FilterState {
  categories: string[];
  dates: string[];
  neighborhoods: string[];
  prices: string[];
  formats: string[];
}

const defaultFilters: FilterState = {
  categories: [],
  dates: [],
  neighborhoods: [],
  prices: [],
  formats: [],
};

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
  filters,
  onFiltersChange,
  onApply,
  onReset,
  resultCount,
}: {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApply: () => void;
  onReset: () => void;
  resultCount: number;
}) {
  const activeFiltersCount = Object.values(filters).flat().length;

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
          <FilterSection
            title="Category"
            options={categoryOptions}
            selected={filters.categories}
            onChange={(categories) =>
              onFiltersChange({ ...filters, categories })
            }
          />
          <FilterSection
            title="Date"
            options={dateOptions}
            selected={filters.dates}
            onChange={(dates) => onFiltersChange({ ...filters, dates })}
          />
          <FilterSection
            title="Neighborhood"
            options={neighborhoodOptions}
            selected={filters.neighborhoods}
            onChange={(neighborhoods) =>
              onFiltersChange({ ...filters, neighborhoods })
            }
          />
          <FilterSection
            title="Price"
            options={priceOptions}
            selected={filters.prices}
            onChange={(prices) => onFiltersChange({ ...filters, prices })}
          />
          <FilterSection
            title="Format"
            options={formatOptions}
            selected={filters.formats}
            onChange={(formats) => onFiltersChange({ ...filters, formats })}
            showLimit={3}
          />
        </div>

        <div className="space-y-2 border-t px-4 py-3">
          <Button className="w-full" onClick={onApply}>
            Show {resultCount} events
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

export interface EventListProps {
  data?: {
    events?: Event[];
    title?: string;
  };
  actions?: {
    onEventSelect?: (event: Event) => void;
  };
  appearance?: {
    variant?: "list" | "grid" | "carousel" | "fullwidth";
    columns?: 2 | 3 | 4;
    tileUrl?: string;
  };
}

export function EventList({ data, actions, appearance }: EventListProps) {
  const resolved: NonNullable<EventListProps["data"]> = data ?? {
    events: demoEvents,
  };
  const events = resolved.events ?? [];
  const title = resolved.title;
  const onEventSelect = actions?.onEventSelect;
  const variant = appearance?.variant ?? "fullwidth";
  const tileUrl = appearance?.tileUrl;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedEventIndex, setSelectedEventIndex] = useState<number | null>(0);
  const [hoveredEventIndex, setHoveredEventIndex] = useState<number | null>(
    null,
  );
  const [focusCenter, setFocusCenter] = useState<[number, number] | null>(null);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(defaultFilters);

  const listContainerRef = useRef<HTMLDivElement>(null);
  const eventItemRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const scrollToEvent = useCallback((eventIndex: number) => {
    const eventElement = eventItemRefs.current.get(eventIndex);
    if (eventElement && listContainerRef.current) {
      const container = listContainerRef.current;
      const elementTop = eventElement.offsetTop;
      const elementHeight = eventElement.offsetHeight;
      const containerHeight = container.offsetHeight;
      const scrollTo = elementTop - containerHeight / 2 + elementHeight / 2;

      container.scrollTo({
        top: scrollTo,
        behavior: "smooth",
      });
    }
  }, []);

  const filterEvents = useCallback(
    (eventsToFilter: Event[], filtersToApply: FilterState): Event[] => {
      return eventsToFilter.filter((event) => {
        if (filtersToApply.categories.length > 0) {
          if (
            !event.category ||
            !filtersToApply.categories.includes(event.category)
          ) {
            return false;
          }
        }

        if (filtersToApply.dates.length > 0) {
          const dateTimeLower = event.dateTime.toLowerCase();
          const dateMatch = filtersToApply.dates.some((dateOption) => {
            if (dateOption === "Today") {
              return (
                dateTimeLower.includes("today") ||
                dateTimeLower.includes("tonight")
              );
            }
            if (dateOption === "Tomorrow") {
              return dateTimeLower.includes("tomorrow");
            }
            if (dateOption === "This weekend") {
              return (
                dateTimeLower.includes("saturday") ||
                dateTimeLower.includes("sunday")
              );
            }
            if (dateOption === "This week") {
              const dayNames = [
                "monday",
                "tuesday",
                "wednesday",
                "thursday",
                "friday",
                "saturday",
                "sunday",
              ];
              if (dayNames.some((day) => dateTimeLower.includes(day)))
                return true;
              if (
                dateTimeLower.includes("today") ||
                dateTimeLower.includes("tonight") ||
                dateTimeLower.includes("tomorrow")
              ) {
                return true;
              }
              const inDaysMatch = dateTimeLower.match(/in (\d+) day/);
              if (inDaysMatch && parseInt(inDaysMatch[1], 10) <= 7) return true;
              return false;
            }
            if (dateOption === "Next week") {
              const inDaysMatch = dateTimeLower.match(/in (\d+) day/);
              if (inDaysMatch) {
                const days = parseInt(inDaysMatch[1], 10);
                return days > 7 && days <= 14;
              }
              return false;
            }
            return true;
          });
          if (!dateMatch) return false;
        }

        if (filtersToApply.neighborhoods.length > 0) {
          const eventNeighborhood = event.neighborhood || "";
          if (
            !filtersToApply.neighborhoods.some((n) =>
              eventNeighborhood.toLowerCase().includes(n.toLowerCase()),
            )
          ) {
            return false;
          }
        }

        if (filtersToApply.prices.length > 0) {
          const priceMatch = filtersToApply.prices.some((priceRange) => {
            const eventPriceRange = event.priceRange ?? "";
            if (priceRange === "Free") {
              return eventPriceRange.toLowerCase().includes("free");
            }
            const firstMatch = eventPriceRange.match(/\d+/);
            const priceNum = firstMatch ? parseInt(firstMatch[0], 10) : 0;
            if (priceRange === "Under $25") return priceNum > 0 && priceNum < 25;
            if (priceRange === "$25 - $50")
              return priceNum >= 25 && priceNum <= 50;
            if (priceRange === "$50 - $100")
              return priceNum >= 50 && priceNum <= 100;
            if (priceRange === "$100+") return priceNum >= 100;
            return true;
          });
          if (!priceMatch) return false;
        }

        if (filtersToApply.formats.length > 0) {
          const formatMatch = filtersToApply.formats.some((format) => {
            if (format === "In-person") return Boolean(event.venue && event.city);
            if (format === "Online") return false;
            if (format === "Hybrid") return false;
            return true;
          });
          if (!formatMatch) return false;
        }

        return true;
      });
    },
    [],
  );

  if (variant === "list") {
    return (
      <div className="h-full space-y-3 overflow-y-auto p-6">
        {title && (
          <div className="mb-4">
            <h2 className="text-lg font-semibold">{title}</h2>
          </div>
        )}
        {events.slice(0, 6).map((event, index) => (
          <EventCard
            key={event.title ?? index}
            data={{ event }}
            appearance={{ variant: "horizontal" }}
            actions={{ onClick: onEventSelect }}
          />
        ))}
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="h-full space-y-4 overflow-y-auto p-6">
        {title && (
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.slice(0, 6).map((event, index) => (
            <EventCard
              key={event.title ?? index}
              data={{ event }}
              appearance={{ variant: "default" }}
              actions={{ onClick: onEventSelect }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (variant === "fullwidth") {
    const activeEventIndex = hoveredEventIndex ?? selectedEventIndex;

    const handleEventClick = (event: Event, index: number) => {
      setSelectedEventIndex(index);
      if (event.coordinates) {
        setFocusCenter([event.coordinates.lat, event.coordinates.lng]);
      }
      onEventSelect?.(event);
    };

    const handleMapMarkerClick = (event: Event, index: number) => {
      setSelectedEventIndex(index);
      scrollToEvent(index);
      onEventSelect?.(event);
    };

    const handleFilterButtonClick = () => {
      setFilters(appliedFilters);
      setShowFilters(true);
    };

    const handleApplyFilters = () => {
      setAppliedFilters(filters);
      setShowFilters(false);
      setSelectedEventIndex(0);
    };

    const handleResetFilters = () => {
      setFilters(defaultFilters);
      setAppliedFilters(defaultFilters);
    };

    const filteredEvents = filterEvents(events, appliedFilters);
    const previewFilteredCount = filterEvents(events, filters).length;
    const activeFiltersCount = Object.values(appliedFilters).flat().length;

    return (
      <div className="flex h-full min-h-0 bg-background">
        <div className="relative flex w-full shrink-0 flex-col border-r md:w-[46%] lg:w-[42%] xl:w-[38%] xl:max-w-[560px]">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              {title && <span className="truncate font-semibold">{title}</span>}
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                | {filteredEvents.length}
              </span>
            </div>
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
          </div>

          <div ref={listContainerRef} className="flex-1 overflow-y-auto">
            {filteredEvents.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <p className="text-muted-foreground">
                  No events match your filters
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
              filteredEvents.map((event, index) => (
                <div
                  key={event.title ?? index}
                  ref={(el) => {
                    if (el) eventItemRefs.current.set(index, el);
                  }}
                  className={cn(
                    "cursor-pointer border-b transition-colors",
                    activeEventIndex === index && "bg-accent",
                  )}
                  onMouseEnter={() => setHoveredEventIndex(index)}
                  onMouseLeave={() => setHoveredEventIndex(null)}
                  onClick={() => handleEventClick(event, index)}
                >
                  <div className="flex gap-3 p-3">
                    {event.image && (
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        <img
                          src={event.image}
                          alt={event.title || "Event image"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {event.priceRange && (
                        <p className="text-sm font-semibold">
                          {event.priceRange}
                        </p>
                      )}
                      {(event.dateTime || event.category) && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {[event.dateTime, event.category]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {(event.venue || event.city) && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {[event.venue, event.city].filter(Boolean).join(", ")}
                        </p>
                      )}
                      {event.title && (
                        <p className="mt-1 line-clamp-1 text-sm font-medium">
                          {event.title}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <FilterPanel
            isOpen={showFilters}
            onClose={() => setShowFilters(false)}
            filters={filters}
            onFiltersChange={setFilters}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
            resultCount={previewFilteredCount}
          />
        </div>

        <div className="relative hidden flex-1 md:flex">
          <Suspense fallback={<MapPlaceholder />}>
            <LazyLeafletMap
              center={[34.0622, -118.3237]}
              zoom={11}
              focusCenter={focusCenter}
              tileUrl={tileUrl}
              renderMarkers={({ Marker, Popup, L }) => (
                <>
                  {filteredEvents.map((event, index) => {
                    if (!event.coordinates) return null;
                    const isSelected = activeEventIndex === index;
                    const icon = L.divIcon({
                      className: "",
                      html: `<div style="
                        position: absolute;
                        left: 50%;
                        top: 100%;
                        transform: translate(-50%, -100%);
                        z-index: ${isSelected ? "1000" : "1"};
                      ">${createPinSvg(isSelected)}</div>`,
                      iconSize: [32, 42],
                      iconAnchor: [16, 42],
                    });
                    return (
                      <Marker
                        key={event.title ?? index}
                        position={[event.coordinates.lat, event.coordinates.lng]}
                        icon={icon}
                        zIndexOffset={isSelected ? 1000 : 0}
                        eventHandlers={{
                          click: () => handleMapMarkerClick(event, index),
                        }}
                      >
                        <Popup>
                          <div className="min-w-[180px] space-y-1 text-xs">
                            <p className="font-semibold text-foreground">
                              {event.title}
                            </p>
                            <p className="text-muted-foreground">
                              {event.venue} · {event.neighborhood}
                            </p>
                            <p className="font-medium text-foreground">
                              {event.priceRange}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                </>
              )}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  const maxIndexMobile = Math.max(0, events.length - 1);
  const maxIndexTablet = Math.max(0, events.length - 2);
  const maxIndexDesktop = Math.max(0, events.length - 3);

  const prev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const next = () => setCurrentIndex((i) => i + 1);

  const isAtStart = currentIndex === 0;
  const isAtEndMobile = currentIndex >= maxIndexMobile;
  const isAtEndTablet = currentIndex >= maxIndexTablet;
  const isAtEndDesktop = currentIndex >= maxIndexDesktop;

  return (
    <div className="relative flex h-full flex-col justify-center overflow-y-auto p-6">
      {title && (
        <div className="mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
      )}
      <div className="overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-300 ease-out md:hidden"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {events.map((event, index) => (
            <div key={event.title ?? index} className="w-full shrink-0 px-0.5">
              <EventCard
                data={{ event }}
                appearance={{ variant: "compact" }}
                actions={{ onClick: onEventSelect }}
              />
            </div>
          ))}
        </div>

        <div
          className="hidden transition-transform duration-300 ease-out md:flex lg:hidden"
          style={{ transform: `translateX(-${currentIndex * 50}%)` }}
        >
          {events.map((event, index) => (
            <div key={event.title ?? index} className="w-1/2 shrink-0 px-1.5">
              <EventCard
                data={{ event }}
                appearance={{ variant: "compact" }}
                actions={{ onClick: onEventSelect }}
              />
            </div>
          ))}
        </div>

        <div
          className="hidden transition-transform duration-300 ease-out lg:flex"
          style={{ transform: `translateX(-${currentIndex * (100 / 3)}%)` }}
        >
          {events.map((event, index) => (
            <div key={event.title ?? index} className="w-1/3 shrink-0 px-1.5">
              <EventCard
                data={{ event }}
                appearance={{ variant: "compact" }}
                actions={{ onClick: onEventSelect }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between px-2">
        <div className="flex gap-1">
          {events.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCurrentIndex(Math.min(i, maxIndexDesktop))}
              aria-label={`Go to slide ${i + 1}`}
              className={cn(
                "h-1.5 cursor-pointer rounded-full transition-all",
                i === currentIndex
                  ? "w-4 bg-foreground"
                  : "w-1.5 bg-muted-foreground/30",
              )}
            />
          ))}
        </div>
        <div className="flex gap-1 md:hidden">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={prev}
            disabled={isAtStart}
            aria-label="Previous event"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={next}
            disabled={isAtEndMobile}
            aria-label="Next event"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="hidden gap-1 md:flex lg:hidden">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={prev}
            disabled={isAtStart}
            aria-label="Previous event"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={next}
            disabled={isAtEndTablet}
            aria-label="Next event"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="hidden gap-1 lg:flex">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={prev}
            disabled={isAtStart}
            aria-label="Previous event"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={next}
            disabled={isAtEndDesktop}
            aria-label="Next event"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
