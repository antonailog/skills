// 自建仿制：参考 https://www.shadcnblocks.com/block/application-shell44，不是原作代码
// 布局类迷你应用框（1500x560）：左上悬浮搜索栏+路线按钮、右上分类胶囊+头像、左侧可折叠结果栏、底部动态比例尺、右下角图层/定位/缩放/指北针控件组。

import { useMemo, useRef, useState } from "react";
import {
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Compass,
  Layers,
  LocateFixed,
  Menu,
  Minus,
  Navigation,
  Plus,
  Route,
  Search,
  SquareParking,
  Utensils,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./shell.css";

type CategoryId = "restaurants" | "coffee" | "hotels" | "parking";
type MapLayer = "minimal" | "streets" | "terrain";

interface PlaceItem {
  id: string;
  category: CategoryId;
  name: string;
  subtitle: string;
  meta: string;
  rating: number; // 1..5
  distance: string;
  walkMin: number;
  x: number; // percentage on virtual canvas 0..100
  y: number;
}

const CATEGORIES: {
  id: CategoryId;
  label: string;
  heading: string;
  totalLabel: string;
  icon: typeof Coffee;
}[] = [
  {
    id: "restaurants",
    label: "Restaurants",
    heading: "Restaurants nearby",
    totalLabel: "32 places",
    icon: Utensils,
  },
  {
    id: "coffee",
    label: "Coffee",
    heading: "Coffee nearby",
    totalLabel: "24 places",
    icon: Coffee,
  },
  {
    id: "hotels",
    label: "Hotels",
    heading: "Hotels nearby",
    totalLabel: "14 places",
    icon: BedDouble,
  },
  {
    id: "parking",
    label: "Parking",
    heading: "Parking nearby",
    totalLabel: "18 places",
    icon: SquareParking,
  },
];

const PLACES: PlaceItem[] = [
  // Coffee (default active, matches reference screenshot marker layout)
  {
    id: "c1",
    category: "coffee",
    name: "Sightglass Roasters",
    subtitle: "Specialty Coffee · 270 7th St",
    meta: "Open · Closes 6 PM",
    rating: 4,
    distance: "240 m",
    walkMin: 3,
    x: 56,
    y: 37,
  },
  {
    id: "c2",
    category: "coffee",
    name: "Blue Bottle Mint Plaza",
    subtitle: "Pour-over & Bakery · 66 Mint St",
    meta: "Open · Closes 7 PM",
    rating: 4,
    distance: "410 m",
    walkMin: 5,
    x: 70,
    y: 29,
  },
  {
    id: "c3",
    category: "coffee",
    name: "Ritual Coffee Bar",
    subtitle: "Single Origin · 432 Octavia St",
    meta: "Open · Closes 5 PM",
    rating: 4,
    distance: "520 m",
    walkMin: 7,
    x: 78,
    y: 44,
  },
  {
    id: "c4",
    category: "coffee",
    name: "Verve Roastery & Patio",
    subtitle: "Espresso Bar · 2101 Market St",
    meta: "Open · Closes 6:30 PM",
    rating: 4,
    distance: "360 m",
    walkMin: 5,
    x: 64,
    y: 51,
  },
  {
    id: "c5",
    category: "coffee",
    name: "Saint Frank Cafe",
    subtitle: "Micro-lot Coffee · 1081 Mission St",
    meta: "Open · Closes 5 PM",
    rating: 4,
    distance: "290 m",
    walkMin: 4,
    x: 48,
    y: 61,
  },
  // Restaurants
  {
    id: "r1",
    category: "restaurants",
    name: "Nopa Kitchen",
    subtitle: "Californian · 560 Divisadero St",
    meta: "Open · Dinner from 5 PM",
    rating: 5,
    distance: "380 m",
    walkMin: 5,
    x: 54,
    y: 34,
  },
  {
    id: "r2",
    category: "restaurants",
    name: "Kokkari Estiatorio",
    subtitle: "Mediterranean · 200 Jackson St",
    meta: "Open · Closes 10 PM",
    rating: 5,
    distance: "610 m",
    walkMin: 8,
    x: 72,
    y: 38,
  },
  {
    id: "r3",
    category: "restaurants",
    name: "Tartine Manufactory",
    subtitle: "Artisan Bakery · 595 Alabama St",
    meta: "Open · Closes 9 PM",
    rating: 4,
    distance: "450 m",
    walkMin: 6,
    x: 61,
    y: 56,
  },
  {
    id: "r4",
    category: "restaurants",
    name: "Rintaro Izakaya",
    subtitle: "Japanese · 82 14th St",
    meta: "Opens 5:30 PM",
    rating: 4,
    distance: "510 m",
    walkMin: 6,
    x: 49,
    y: 65,
  },
  {
    id: "r5",
    category: "restaurants",
    name: "Foreign Cinema",
    subtitle: "Bistro & Courtyard · 2534 Mission",
    meta: "Open · Closes 11 PM",
    rating: 4,
    distance: "740 m",
    walkMin: 9,
    x: 77,
    y: 52,
  },
  // Hotels
  {
    id: "h1",
    category: "hotels",
    name: "Proper Hotel Downtown",
    subtitle: "Boutique 4-star · 1100 Market St",
    meta: "$248 / night · Free cancel",
    rating: 5,
    distance: "310 m",
    walkMin: 4,
    x: 59,
    y: 35,
  },
  {
    id: "h2",
    category: "hotels",
    name: "1 Hotel Embarcadero",
    subtitle: "Waterfront · 8 Mission St",
    meta: "$315 / night · Available",
    rating: 5,
    distance: "690 m",
    walkMin: 9,
    x: 76,
    y: 31,
  },
  {
    id: "h3",
    category: "hotels",
    name: "Hotel Zelos SoMa",
    subtitle: "Urban Stay · 12 4th St",
    meta: "$196 / night · Available",
    rating: 4,
    distance: "420 m",
    walkMin: 5,
    x: 67,
    y: 50,
  },
  {
    id: "h4",
    category: "hotels",
    name: "Palihotel Union Square",
    subtitle: "Classic · 417 Stockton St",
    meta: "$212 / night · 2 rooms left",
    rating: 4,
    distance: "530 m",
    walkMin: 7,
    x: 51,
    y: 58,
  },
  // Parking
  {
    id: "p1",
    category: "parking",
    name: "Fifth & Mission Garage",
    subtitle: "Covered · 833 Mission St",
    meta: "$4 / hr · 142 spots open",
    rating: 4,
    distance: "190 m",
    walkMin: 2,
    x: 57,
    y: 41,
  },
  {
    id: "p2",
    category: "parking",
    name: "Moscone Center Garage",
    subtitle: "24h EV Charging · 255 3rd St",
    meta: "$5 / hr · 88 spots open",
    rating: 4,
    distance: "350 m",
    walkMin: 4,
    x: 71,
    y: 47,
  },
  {
    id: "p3",
    category: "parking",
    name: "Civic Center Underground",
    subtitle: "Public Lot · 355 McAllister St",
    meta: "$3.5 / hr · 210 spots open",
    rating: 3,
    distance: "460 m",
    walkMin: 6,
    x: 47,
    y: 55,
  },
  {
    id: "p4",
    category: "parking",
    name: "Sutter Stockton Garage",
    subtitle: "Covered · 444 Stockton St",
    meta: "$4.5 / hr · 64 spots open",
    rating: 4,
    distance: "580 m",
    walkMin: 7,
    x: 68,
    y: 30,
  },
];

const USER_POS = { x: 45.6, y: 49 };

const SCALE_BY_ZOOM: Record<number, string> = {
  11: "2 km",
  12: "1 km",
  13: "500 m",
  14: "200 m",
  15: "100 m",
  16: "50 m",
  17: "25 m",
};

export default function ShadcnblocksMapShellDemo() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("coffee");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);
  const [layer, setLayer] = useState<MapLayer>("minimal");
  const [zoom, setZoom] = useState(14);
  const [bearing, setBearing] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const currentCategory =
    CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[1];

  const visiblePlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return PLACES.filter((p) => p.category === activeCategory);
    }
    return PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }, [activeCategory, searchQuery]);

  const selectedPlace = useMemo(
    () => PLACES.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  );

  const scaleFactor = Math.pow(1.18, zoom - 14);

  const focusPlace = (place: PlaceItem) => {
    setSelectedId(place.id);
    // Pan gently so the marker lands comfortably right of the sidebar
    const targetX = sidebarOpen ? 62 : 50;
    const targetY = 48;
    setPan({
      x: (targetX - place.x) * 6.5,
      y: (targetY - place.y) * 4.5,
    });
  };

  const handleLocateUser = () => {
    setPan({ x: 0, y: 0 });
    setZoom(14);
    setBearing(0);
  };

  const handleCompass = () => {
    setBearing((b) => (b === 0 ? -18 : 0));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-map-interactive]")) return;
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    setPan({
      x: Math.max(-280, Math.min(280, dragStartRef.current.panX + dx)),
      y: Math.max(-190, Math.min(190, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const routeTarget = selectedPlace ?? visiblePlaces[0] ?? null;

  return (
    <div
      className={cn(
        "shadcnblocks-map-shell-root relative h-[560px] w-full overflow-hidden rounded-xl border select-none",
        layer === "terrain"
          ? "bg-[#edf2ec] dark:bg-[#141a15]"
          : layer === "streets"
            ? "bg-[#f2f3f5] dark:bg-[#17191d]"
            : "bg-[#f5f5f5] dark:bg-[#161618]",
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ cursor: dragging ? "grabbing" : "grab" }}
    >
      {/* Interactive Pan/Zoom/Rotate Map Canvas */}
      <div
        className={cn(
          "absolute inset-0 origin-center",
          !dragging && "transition-transform duration-300 ease-out",
        )}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scaleFactor}) rotate(${bearing}deg)`,
        }}
      >
        {/* Subtle vector base texture per layer */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1200 560"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {layer === "minimal" && (
            <g className="stroke-black/[0.03] dark:stroke-white/[0.04]" fill="none">
              <path d="M 0 140 L 1200 185" strokeWidth="1.5" />
              <path d="M 0 310 L 1200 280" strokeWidth="2" />
              <path d="M 0 450 L 1200 415" strokeWidth="1.2" />
              <path d="M 460 0 L 420 560" strokeWidth="1.5" />
              <path d="M 690 0 L 735 560" strokeWidth="2" />
              <path d="M 940 0 L 900 560" strokeWidth="1.2" />
            </g>
          )}

          {layer === "streets" && (
            <g fill="none">
              <rect
                x="560"
                y="120"
                width="130"
                height="95"
                rx="12"
                className="fill-emerald-500/[0.07] dark:fill-emerald-400/[0.07]"
              />
              <rect
                x="840"
                y="310"
                width="160"
                height="110"
                rx="14"
                className="fill-emerald-500/[0.07] dark:fill-emerald-400/[0.07]"
              />
              <path
                d="M 1030 0 C 1070 180 1010 340 1120 560 L 1200 560 L 1200 0 Z"
                className="fill-sky-500/[0.09] dark:fill-sky-400/[0.08]"
              />
              <g className="stroke-black/[0.07] dark:stroke-white/[0.08]">
                <path d="M 0 120 L 1200 155" strokeWidth="6" />
                <path d="M 0 275 L 1200 260" strokeWidth="8" />
                <path d="M 0 420 L 1200 390" strokeWidth="5" />
                <path d="M 470 0 L 435 560" strokeWidth="6" />
                <path d="M 690 0 L 725 560" strokeWidth="7" />
                <path d="M 915 0 L 890 560" strokeWidth="5" />
              </g>
              <g className="stroke-black/[0.045] dark:stroke-white/[0.05]">
                <path d="M 0 65 L 1200 85" strokeWidth="2" />
                <path d="M 0 198 L 1200 212" strokeWidth="2" />
                <path d="M 0 348 L 1200 330" strokeWidth="2" />
                <path d="M 0 495 L 1200 475" strokeWidth="2" />
                <path d="M 580 0 L 570 560" strokeWidth="2" />
                <path d="M 805 0 L 810 560" strokeWidth="2" />
              </g>
            </g>
          )}

          {layer === "terrain" && (
            <g fill="none">
              <path
                d="M 380 440 C 520 380 650 430 780 350 C 900 280 1020 310 1180 220"
                className="stroke-emerald-700/15 dark:stroke-emerald-300/15"
                strokeWidth="2"
              />
              <path
                d="M 420 490 C 570 420 690 465 820 390 C 930 330 1060 350 1200 280"
                className="stroke-emerald-700/12 dark:stroke-emerald-300/12"
                strokeWidth="1.5"
              />
              <path
                d="M 360 220 C 500 170 660 210 810 130 C 940 70 1070 110 1200 60"
                className="stroke-emerald-700/15 dark:stroke-emerald-300/15"
                strokeWidth="1.5"
              />
              <ellipse
                cx="660"
                cy="255"
                rx="190"
                ry="95"
                className="stroke-emerald-800/10 dark:stroke-emerald-300/10"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <ellipse
                cx="890"
                cy="390"
                rx="145"
                ry="75"
                className="stroke-emerald-800/10 dark:stroke-emerald-300/10"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Optional walking route line */}
          {showRoute && routeTarget && (
            <g>
              <path
                d={`M ${USER_POS.x * 12} ${USER_POS.y * 5.6} Q ${((USER_POS.x + routeTarget.x) / 2) * 12} ${Math.min(USER_POS.y, routeTarget.y) * 5.6 - 24} ${routeTarget.x * 12} ${routeTarget.y * 5.6}`}
                className="shadcnblocks-map-shell-route stroke-foreground"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                fill="none"
              />
            </g>
          )}
        </svg>

        {/* User Current Location Indicator (matches screenshot grey halo + black dot) */}
        <div
          data-map-interactive
          onClick={handleLocateUser}
          title="Your current location"
          className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
          style={{ left: `${USER_POS.x}%`, top: `${USER_POS.y}%` }}
        >
          <span className="shadcnblocks-map-shell-user-pulse absolute inset-0 -m-3 rounded-full bg-neutral-400/35 dark:bg-neutral-400/25" />
          <span className="relative flex size-7 items-center justify-center rounded-full bg-neutral-400/45 dark:bg-neutral-500/40">
            <span className="size-3 rounded-full border-2 border-white bg-neutral-900 shadow-xs dark:border-neutral-900 dark:bg-white" />
          </span>
        </div>

        {/* Place Pin Markers */}
        {visiblePlaces.map((place) => {
          const isSelected = selectedId === place.id;
          return (
            <div
              key={place.id}
              data-map-interactive
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{
                left: `${place.x}%`,
                top: `${place.y}%`,
                zIndex: isSelected ? 25 : 10,
              }}
            >
              {/* Floating info popup when selected */}
              {isSelected && (
                <div
                  className="bg-background/95 text-foreground absolute bottom-[calc(100%+10px)] left-1/2 w-52 -translate-x-1/2 rounded-xl border p-2.5 shadow-lg backdrop-blur-sm"
                  style={{
                    transform: `translateX(-50%) rotate(${-bearing}deg) scale(${1 / scaleFactor})`,
                    transformOrigin: "bottom center",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">
                        {place.name}
                      </p>
                      <p className="text-muted-foreground truncate text-[11px]">
                        {place.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(null);
                      }}
                      className="text-muted-foreground hover:text-foreground rounded-md p-0.5"
                      aria-label="Close popup"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t pt-2 text-[11px]">
                    <span className="text-muted-foreground">
                      {place.distance} · {place.walkMin} min walk
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowRoute(true);
                      }}
                      className="bg-foreground text-background inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium hover:opacity-90"
                    >
                      <Navigation className="size-2.5" />
                      Route
                    </button>
                  </div>
                </div>
              )}

              {/* Teardrop black pin matching screenshot */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  focusPlace(place);
                }}
                aria-label={place.name}
                className={cn(
                  "group relative flex items-center justify-center transition-transform duration-150 focus:outline-none",
                  isSelected ? "scale-125" : "hover:scale-115",
                )}
                style={{
                  transform: `rotate(${-bearing}deg) scale(${isSelected ? 1.25 / scaleFactor : 1 / scaleFactor})`,
                  transformOrigin: "bottom center",
                }}
              >
                <svg
                  width="28"
                  height="34"
                  viewBox="0 0 28 34"
                  fill="none"
                  className="drop-shadow-sm"
                >
                  <path
                    d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14C1.5 22.8 14 32.5 14 32.5C14 32.5 26.5 22.8 26.5 14C26.5 7.1 20.9 1.5 14 1.5Z"
                    className={cn(
                      "stroke-white transition-colors dark:stroke-neutral-900",
                      isSelected
                        ? "fill-neutral-950 dark:fill-white"
                        : "fill-neutral-900 group-hover:fill-neutral-700 dark:fill-neutral-100",
                    )}
                    strokeWidth="2"
                  />
                  <circle
                    cx="14"
                    cy="13.5"
                    r="4"
                    className="fill-white dark:fill-neutral-950"
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      {/* Top-Left Floating Search Bar */}
      <div
        data-map-interactive
        className="absolute top-3.5 left-3.5 z-30 flex w-[328px] max-w-[calc(100%-28px)] flex-col gap-2"
      >
        <div className="bg-background flex h-11 items-center gap-2 rounded-full border px-3 shadow-md">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="text-muted-foreground hover:text-foreground hover:bg-accent flex size-7 shrink-0 items-center justify-center rounded-full transition-colors"
            aria-label="Toggle results panel"
          >
            <Menu className="size-4" />
          </button>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search places and addresses"
            className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-muted-foreground hover:text-foreground flex size-6 items-center justify-center rounded-full"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : (
            <Search className="text-muted-foreground size-4 shrink-0" />
          )}
          <button
            type="button"
            onClick={() => setShowRoute((v) => !v)}
            title="Toggle walking route"
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full transition-colors",
              showRoute
                ? "bg-emerald-600 text-white"
                : "bg-foreground text-background hover:opacity-90",
            )}
            aria-label="Directions"
          >
            <Route className="size-3.5" />
          </button>
        </div>

        {/* Inline directions banner when route button is toggled */}
        {showRoute && routeTarget && (
          <div className="bg-background/95 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs shadow-md backdrop-blur-sm">
            <div className="min-w-0">
              <p className="text-muted-foreground text-[10px]">
                Walking route · {routeTarget.walkMin} min ({routeTarget.distance})
              </p>
              <p className="text-foreground truncate font-medium">
                Current location → {routeTarget.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRoute(false)}
              className="text-muted-foreground hover:text-foreground rounded-md p-1"
              aria-label="Close route"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Top-Right Floating Category Chips + Avatar */}
      <div
        data-map-interactive
        className="absolute top-3.5 right-3.5 z-30 flex items-center gap-2"
      >
        <div className="hidden items-center gap-2 sm:flex">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id && !searchQuery;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSearchQuery("");
                  setSelectedId(null);
                  setSidebarOpen(true);
                }}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium shadow-sm transition-all",
                  isActive
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background text-foreground hover:bg-accent border-border",
                )}
              >
                <Icon className="size-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* User Avatar (inline crisp SVG, no external network image) */}
        <div
          className="bg-background flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border shadow-sm"
          title="Alex Rivera"
        >
          <svg viewBox="0 0 36 36" className="size-full" aria-hidden="true">
            <rect width="36" height="36" fill="#d8e4ea" />
            <circle cx="18" cy="14" r="6.2" fill="#334155" />
            <path d="M6.5 34C8.2 26.2 12.6 22.8 18 22.8C23.4 22.8 27.8 26.2 29.5 34Z" fill="#1e293b" />
          </svg>
        </div>
      </div>

      {/* Left Collapsible Results Panel + Attached Collapse Handle */}
      <div
        data-map-interactive
        className={cn(
          "absolute left-3.5 bottom-3.5 z-20 flex items-start transition-transform duration-300 ease-out",
          showRoute && routeTarget ? "top-[122px]" : "top-[66px]",
          sidebarOpen ? "translate-x-0" : "-translate-x-[342px]",
        )}
      >
        <div className="bg-background flex h-full w-[328px] flex-col overflow-hidden rounded-xl border shadow-md">
          {/* Panel header */}
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="text-foreground text-sm font-semibold">
              {searchQuery ? `Results for "${searchQuery}"` : currentCategory.heading}
            </h3>
            <span className="text-muted-foreground text-xs tabular-nums">
              {searchQuery
                ? `${visiblePlaces.length} found`
                : currentCategory.totalLabel}
            </span>
          </div>

          {/* Scrollable results list */}
          <div className="flex-1 divide-y overflow-y-auto">
            {visiblePlaces.length === 0 ? (
              <div className="text-muted-foreground flex h-40 flex-col items-center justify-center gap-1 px-4 text-center text-xs">
                <p className="text-foreground font-medium">No matching places</p>
                <p>Try searching for coffee, hotel, or clear the filter.</p>
              </div>
            ) : (
              visiblePlaces.map((place) => {
                const isSelected = selectedId === place.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => focusPlace(place)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                      isSelected
                        ? "bg-muted/80"
                        : "hover:bg-muted/40 bg-background",
                    )}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <p className="text-foreground truncate text-[13px] font-medium leading-none">
                          {place.name}
                        </p>
                      </div>
                      {/* 5-dot rating bar mirroring reference visual */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={cn(
                              "size-2 rounded-full",
                              i < place.rating
                                ? "bg-neutral-400 dark:bg-neutral-400"
                                : "bg-neutral-200 dark:bg-neutral-700",
                            )}
                          />
                        ))}
                        <span className="text-muted-foreground ml-1 text-[11px] tabular-nums">
                          {place.distance}
                        </span>
                      </div>
                      <p className="text-muted-foreground truncate text-[11px]">
                        {place.subtitle}
                      </p>
                      <p className="text-muted-foreground/80 text-[10px]">
                        {place.meta}
                      </p>
                    </div>
                    {/* Neutral rounded square thumbnail echoing screenshot skeleton tile */}
                    <div className="bg-muted/70 text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-lg border border-border/50">
                      <currentCategory.icon className="size-5 opacity-45" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Collapse / Expand Ear Button */}
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className={cn(
            "bg-background hover:bg-accent text-foreground mt-2.5 ml-2 flex h-10 w-6 shrink-0 items-center justify-center rounded-lg border shadow-sm transition-colors",
          )}
        >
          {sidebarOpen ? (
            <ChevronLeft className="size-3.5" />
          ) : (
            <ChevronRight className="size-3.5" />
          )}
        </button>
      </div>

      {/* Bottom-Center Scale Bar & Zoom Level Pill */}
      <div
        data-map-interactive
        className="bg-background/95 absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-lg border px-2.5 py-1.5 text-[11px] shadow-sm backdrop-blur-sm"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground leading-none tabular-nums">
            {SCALE_BY_ZOOM[zoom] ?? "200 m"}
          </span>
          <span className="border-muted-foreground/60 block h-1 w-12 border-x border-b" />
        </div>
        <span className="text-muted-foreground tabular-nums">Zoom {zoom}</span>
      </div>

      {/* Bottom-Right Vertical Map Control Stack */}
      <div
        data-map-interactive
        className="absolute right-3.5 bottom-3.5 z-30 flex flex-col items-end gap-2"
      >
        {/* Layer selector popover */}
        {layerMenuOpen && (
          <div className="bg-background mb-1 w-36 rounded-xl border p-1.5 shadow-lg">
            <p className="text-muted-foreground px-2 py-1 text-[10px] font-medium uppercase tracking-wider">
              Map layer
            </p>
            {(
              [
                { id: "minimal", label: "Minimal" },
                { id: "streets", label: "Streets" },
                { id: "terrain", label: "Terrain" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setLayer(item.id);
                  setLayerMenuOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors",
                  layer === item.id
                    ? "bg-foreground text-background font-medium"
                    : "text-foreground hover:bg-accent",
                )}
              >
                <span>{item.label}</span>
                {layer === item.id && (
                  <span className="size-1.5 rounded-full bg-current" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Layers button */}
        <button
          type="button"
          onClick={() => setLayerMenuOpen((v) => !v)}
          title="Switch map layer"
          className={cn(
            "bg-background hover:bg-accent text-foreground flex size-9 items-center justify-center rounded-lg border shadow-sm transition-colors",
            layerMenuOpen && "ring-foreground/20 ring-2",
          )}
          aria-label="Map layers"
        >
          <Layers className="size-4" />
        </button>

        {/* Locate button */}
        <button
          type="button"
          onClick={handleLocateUser}
          title="Center on current location"
          className="bg-background hover:bg-accent text-foreground flex size-9 items-center justify-center rounded-lg border shadow-sm transition-colors"
          aria-label="Locate me"
        >
          <LocateFixed className="size-4" />
        </button>

        {/* Zoom +/- grouped button */}
        <div className="bg-background flex flex-col overflow-hidden rounded-lg border shadow-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(17, z + 1))}
            disabled={zoom >= 17}
            className="hover:bg-accent text-foreground flex size-9 items-center justify-center border-b transition-colors disabled:opacity-40"
            aria-label="Zoom in"
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(11, z - 1))}
            disabled={zoom <= 11}
            className="hover:bg-accent text-foreground flex size-9 items-center justify-center transition-colors disabled:opacity-40"
            aria-label="Zoom out"
          >
            <Minus className="size-4" />
          </button>
        </div>

        {/* Compass button */}
        <button
          type="button"
          onClick={handleCompass}
          title={bearing === 0 ? "Rotate view" : "Reset north"}
          className="bg-background hover:bg-accent text-foreground flex size-9 items-center justify-center rounded-lg border shadow-sm transition-colors"
          aria-label="Compass"
        >
          <Compass
            className="size-4 transition-transform duration-300"
            style={{ transform: `rotate(${bearing}deg)` }}
          />
        </button>
      </div>
    </div>
  );
}
