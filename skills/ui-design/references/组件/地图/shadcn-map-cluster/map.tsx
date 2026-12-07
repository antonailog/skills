import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { ButtonGroup } from "./button-group";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import {
  PlaceAutocomplete,
  type PlaceAutocompleteProps,
} from "./place-autocomplete";
import type {
  DivIconOptions,
  ErrorEvent,
  LatLngExpression,
  LayerGroup,
  Map as LeafletMap,
  LocateOptions,
  LocationEvent,
  Marker,
  PointExpression,
  Popup,
  TileLayer,
  Tooltip,
} from "leaflet";
import "leaflet.fullscreen/dist/Control.FullScreen.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import {
  LayersIcon,
  LoaderCircleIcon,
  MapPinIcon,
  MaximizeIcon,
  MinimizeIcon,
  MinusIcon,
  NavigationIcon,
  PlusIcon,
} from "lucide-react";
import React, {
  Suspense,
  createContext,
  lazy,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react";
import { renderToString } from "react-dom/server";
import {
  useMap,
  useMapEvents,
  type LayerGroupProps,
  type MapContainerProps,
  type MarkerProps,
  type PopupProps,
  type TileLayerProps,
  type TooltipProps,
} from "react-leaflet";
import type { MarkerClusterGroupProps } from "react-leaflet-markercluster";

function useDocumentDark() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createLazyComponent<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
) {
  const LazyComponent = lazy(factory);

  return (props: React.ComponentProps<T>) => {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
      setIsMounted(true);
    }, []);

    if (!isMounted) {
      return null;
    }

    return (
      <Suspense>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

const LeafletMapContainer = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.MapContainer,
  })),
);
const LeafletTileLayer = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.TileLayer,
  })),
);
const LeafletMarker = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.Marker,
  })),
);
const LeafletPopup = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.Popup,
  })),
);
const LeafletTooltip = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.Tooltip,
  })),
);
const LeafletLayerGroup = createLazyComponent(() =>
  import("react-leaflet").then((mod) => ({
    default: mod.LayerGroup,
  })),
);
const LeafletMarkerClusterGroup = createLazyComponent(async () =>
  import("react-leaflet-markercluster").then((mod) => ({
    default: mod.default,
  })),
);

function Map({
  zoom = 15,
  minZoom = 1,
  maxZoom = 18,
  maxBounds = [
    [85, -180],
    [-85, 180],
  ],
  maxBoundsViscosity = 1,
  className,
  ...props
}: Omit<MapContainerProps, "zoomControl"> & {
  center: LatLngExpression;
  ref?: Ref<LeafletMap>;
}) {
  return (
    <LeafletMapContainer
      zoom={zoom}
      minZoom={minZoom}
      maxZoom={maxZoom}
      maxBounds={maxBounds}
      maxBoundsViscosity={maxBoundsViscosity}
      attributionControl={true}
      zoomControl={false}
      className={cn("z-0 size-full flex-1", className)}
      {...props}
    />
  );
}

const DEFAULT_LIGHT_RASTER_URL =
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const DEFAULT_DARK_RASTER_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const DEFAULT_RASTER_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

interface MapTileLayerOption {
  name: string;
}

interface MapLayerGroupOption
  extends Pick<
    React.ComponentProps<typeof DropdownMenuCheckboxItem>,
    "disabled"
  > {
  name: string;
}

interface MapLayersContextType {
  registerTileLayer: (layer: MapTileLayerOption) => void;
  tileLayers: MapTileLayerOption[];
  selectedTileLayer: string;
  setSelectedTileLayer: (name: string) => void;
  registerLayerGroup: (layer: MapLayerGroupOption) => void;
  layerGroups: MapLayerGroupOption[];
  activeLayerGroups: string[];
  setActiveLayerGroups: (names: string[]) => void;
}

const MapLayersContext = createContext<MapLayersContextType | null>(null);

function useMapLayersContext() {
  return useContext(MapLayersContext);
}

function MapTileLayer({
  name = "Default",
  rasterUrl = DEFAULT_LIGHT_RASTER_URL,
  darkRasterUrl = DEFAULT_DARK_RASTER_URL,
  rasterAttribution = DEFAULT_RASTER_ATTRIBUTION,
  darkRasterAttribution,
  ...props
}: Omit<Partial<TileLayerProps>, "url" | "attribution"> & {
  name?: string;
  rasterUrl?: string;
  darkRasterUrl?: string;
  rasterAttribution?: string;
  darkRasterAttribution?: string;
  ref?: Ref<TileLayer>;
}) {
  const map = useMap();
  if (map.attributionControl) {
    map.attributionControl.setPrefix("");
  }

  const context = useContext(MapLayersContext);
  const isDark = useDocumentDark();

  useEffect(() => {
    if (context) {
      context.registerTileLayer({ name });
    }
  }, [context, name]);

  if (context && context.selectedTileLayer !== name) {
    return null;
  }

  const url = isDark ? (darkRasterUrl ?? rasterUrl) : rasterUrl;
  const attribution = isDark
    ? (darkRasterAttribution ?? rasterAttribution)
    : rasterAttribution;

  return (
    <LeafletTileLayer
      key={url}
      url={url}
      attribution={attribution}
      {...props}
    />
  );
}

function MapLayerGroup({
  name,
  disabled,
  ...props
}: LayerGroupProps & MapLayerGroupOption & { ref?: Ref<LayerGroup> }) {
  const context = useMapLayersContext();

  useEffect(() => {
    if (context) {
      context.registerLayerGroup({ name, disabled });
    }
  }, [context, name, disabled]);

  if (context && !context.activeLayerGroups.includes(name)) {
    return null;
  }

  return <LeafletLayerGroup {...props} />;
}

function MapLayers({
  defaultTileLayer,
  defaultLayerGroups = [],
  ...props
}: Omit<React.ComponentProps<typeof MapLayersContext.Provider>, "value"> & {
  defaultTileLayer?: string;
  defaultLayerGroups?: string[];
}) {
  const [tileLayers, setTileLayers] = useState<MapTileLayerOption[]>([]);
  const [selectedTileLayer, setSelectedTileLayer] = useState<string>(
    defaultTileLayer || "",
  );
  const [layerGroups, setLayerGroups] = useState<MapLayerGroupOption[]>([]);
  const [activeLayerGroups, setActiveLayerGroups] =
    useState<string[]>(defaultLayerGroups);

  function registerTileLayer(tileLayer: MapTileLayerOption) {
    setTileLayers((prevTileLayers) => {
      if (prevTileLayers.some((layer) => layer.name === tileLayer.name)) {
        return prevTileLayers;
      }
      return [...prevTileLayers, tileLayer];
    });
  }

  function registerLayerGroup(layerGroup: MapLayerGroupOption) {
    setLayerGroups((prevLayerGroups) => {
      if (prevLayerGroups.some((group) => group.name === layerGroup.name)) {
        return prevLayerGroups;
      }
      return [...prevLayerGroups, layerGroup];
    });
  }

  useEffect(() => {
    if (tileLayers.length > 0 && !selectedTileLayer) {
      const validDefaultValue =
        defaultTileLayer &&
        tileLayers.some((layer) => layer.name === defaultTileLayer)
          ? defaultTileLayer
          : tileLayers[0].name;
      setSelectedTileLayer(validDefaultValue);
    }
  }, [tileLayers, defaultTileLayer, selectedTileLayer]);

  return (
    <MapLayersContext.Provider
      value={{
        registerTileLayer,
        tileLayers,
        selectedTileLayer,
        setSelectedTileLayer,
        registerLayerGroup,
        layerGroups,
        activeLayerGroups,
        setActiveLayerGroups,
      }}
      {...props}
    />
  );
}

function MapLayersControl({
  tileLayersLabel = "Map Type",
  layerGroupsLabel = "Layers",
  position = "top-2 right-2",
  className,
  ...props
}: React.ComponentProps<"button"> & {
  tileLayersLabel?: string;
  layerGroupsLabel?: string;
  position?: string;
}) {
  const map = useMap();
  const layersContext = useMapLayersContext();
  if (!layersContext) {
    throw new Error("MapLayersControl must be used within MapLayers");
  }

  const {
    tileLayers,
    selectedTileLayer,
    setSelectedTileLayer,
    layerGroups,
    activeLayerGroups,
    setActiveLayerGroups,
  } = layersContext;

  if (tileLayers.length === 0 && layerGroups.length === 0) {
    return null;
  }

  function handleLayerGroupToggle(name: string, checked: boolean) {
    setActiveLayerGroups(
      checked
        ? [...activeLayerGroups, name]
        : activeLayerGroups.filter((groupName) => groupName !== name),
    );
  }

  const showTileLayersDropdown = tileLayers.length > 1;
  const showLayerGroupsDropdown = layerGroups.length > 0;

  if (!showTileLayersDropdown && !showLayerGroupsDropdown) {
    return null;
  }

  return (
    <MapControlContainer className={cn(position, className)}>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label="Select layers"
            title="Select layers"
            className="border shadow-sm"
            {...props}
          >
            <LayersIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuPrimitive.Portal container={map.getContainer()}>
          <DropdownMenuPrimitive.Content
            align="end"
            sideOffset={4}
            className="z-[1005] min-w-[10rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
          >
            {showTileLayersDropdown && (
              <>
                <DropdownMenuLabel>{tileLayersLabel}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={selectedTileLayer}
                  onValueChange={setSelectedTileLayer}
                >
                  {tileLayers.map((tileLayer) => (
                    <DropdownMenuRadioItem
                      key={tileLayer.name}
                      value={tileLayer.name}
                    >
                      {tileLayer.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </>
            )}
            {showTileLayersDropdown && showLayerGroupsDropdown && (
              <DropdownMenuSeparator />
            )}
            {showLayerGroupsDropdown && (
              <>
                <DropdownMenuLabel>{layerGroupsLabel}</DropdownMenuLabel>
                {layerGroups.map((layerGroup) => (
                  <DropdownMenuCheckboxItem
                    key={layerGroup.name}
                    checked={activeLayerGroups.includes(layerGroup.name)}
                    disabled={layerGroup.disabled}
                    onCheckedChange={(checked) =>
                      handleLayerGroupToggle(layerGroup.name, Boolean(checked))
                    }
                  >
                    {layerGroup.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </>
            )}
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenu>
    </MapControlContainer>
  );
}

function MapMarker({
  icon = <MapPinIcon className="size-6 text-foreground drop-shadow" />,
  iconAnchor = [12, 22],
  bgPos,
  popupAnchor = [0, -20],
  tooltipAnchor = [0, -16],
  ...props
}: Omit<MarkerProps, "icon"> &
  Pick<
    DivIconOptions,
    "iconAnchor" | "bgPos" | "popupAnchor" | "tooltipAnchor"
  > & {
    icon?: ReactNode;
    ref?: Ref<Marker>;
  }) {
  const { L } = useLeaflet();
  if (!L) return null;

  return (
    <LeafletMarker
      icon={L.divIcon({
        className: "",
        html: renderToString(icon),
        iconSize: [24, 24],
        iconAnchor,
        ...(bgPos ? { bgPos } : {}),
        ...(popupAnchor ? { popupAnchor } : {}),
        ...(tooltipAnchor ? { tooltipAnchor } : {}),
      })}
      riseOnHover
      {...props}
    />
  );
}

function MapMarkerClusterGroup({
  polygonOptions = {
    className: "fill-foreground stroke-foreground stroke-2",
  },
  spiderLegPolylineOptions = {
    className: "fill-foreground stroke-foreground stroke-2",
  },
  icon,
  ...props
}: Omit<MarkerClusterGroupProps, "iconCreateFunction"> & {
  children: ReactNode;
  icon?: (markerCount: number) => ReactNode;
}) {
  const { L } = useLeaflet();
  if (!L) return null;

  const iconCreateFunction = icon
    ? (cluster: { getChildCount: () => number }) => {
        const markerCount = cluster.getChildCount();
        const iconNode = icon(markerCount);
        return L.divIcon({
          className: "",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
          html: renderToString(iconNode),
        });
      }
    : undefined;

  return (
    <LeafletMarkerClusterGroup
      polygonOptions={polygonOptions}
      spiderLegPolylineOptions={spiderLegPolylineOptions}
      iconCreateFunction={iconCreateFunction}
      {...props}
    />
  );
}

function MapPopup({
  className,
  ...props
}: Omit<PopupProps, "content"> & { ref?: Ref<Popup> }) {
  return (
    <LeafletPopup
      className={cn("font-sans outline-hidden", className)}
      {...props}
    />
  );
}

function MapTooltip({
  className,
  children,
  side = "top",
  sideOffset = 15,
  ...props
}: Omit<TooltipProps, "offset"> & {
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  ref?: Ref<Tooltip>;
}) {
  const DEFAULT_OFFSET = {
    top: [0, -sideOffset] satisfies PointExpression,
    bottom: [0, sideOffset] satisfies PointExpression,
    left: [-sideOffset, 0] satisfies PointExpression,
    right: [sideOffset, 0] satisfies PointExpression,
  };

  return (
    <LeafletTooltip
      className={cn("relative w-fit text-xs text-balance", className)}
      direction={side}
      offset={DEFAULT_OFFSET[side]}
      opacity={1}
      {...props}
    >
      {children}
    </LeafletTooltip>
  );
}

function MapZoomControl({
  position = "top-2 left-2",
  className,
  ...props
}: React.ComponentProps<"div"> & { position?: string }) {
  const map = useMap();
  const [zoomLevel, setZoomLevel] = useState(map.getZoom());

  useMapEvents({
    zoomend: () => {
      setZoomLevel(map.getZoom());
    },
  });

  return (
    <MapControlContainer className={cn(position, className)}>
      <ButtonGroup
        orientation="vertical"
        aria-label="Zoom controls"
        className="shadow-sm"
        {...props}
      >
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          aria-label="Zoom in"
          title="Zoom in"
          className="border"
          disabled={zoomLevel >= map.getMaxZoom()}
          onClick={() => map.zoomIn()}
        >
          <PlusIcon />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          aria-label="Zoom out"
          title="Zoom out"
          className="border"
          disabled={zoomLevel <= map.getMinZoom()}
          onClick={() => map.zoomOut()}
        >
          <MinusIcon />
        </Button>
      </ButtonGroup>
    </MapControlContainer>
  );
}

function MapFullscreenControl({
  position = "top-12 right-2",
  className,
  ...props
}: React.ComponentProps<"button"> & { position?: string }) {
  const map = useMap();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleToggle = () => {
    const container = map.getContainer();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      container.requestFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(document.fullscreenElement === map.getContainer());
    };
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, [map]);

  return (
    <MapControlContainer className={cn(position, className)}>
      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        onClick={handleToggle}
        aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        className="border shadow-sm"
        {...props}
      >
        {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
      </Button>
    </MapControlContainer>
  );
}

function MapLocatePulseIcon() {
  return (
    <div className="relative flex size-3 rounded-full">
      <div className="bg-primary absolute inline-flex size-full animate-ping rounded-full opacity-75" />
      <div className="bg-primary relative inline-flex size-3 rounded-full" />
    </div>
  );
}

function MapLocateControl({
  watch = false,
  onLocationFound,
  onLocationError,
  position = "right-2 bottom-8",
  className,
  ...props
}: React.ComponentProps<"button"> &
  Pick<LocateOptions, "watch"> & {
    onLocationFound?: (location: LocationEvent) => void;
    onLocationError?: (error: ErrorEvent) => void;
  } & { position?: string }) {
  const map = useMap();
  const [isLocating, setIsLocating] = useState(false);
  const [location, setLocation] = useState<LatLngExpression | null>(null);

  function startLocating() {
    setIsLocating(true);
    map.locate({ setView: true, maxZoom: 15, watch });
    map.on("locationfound", (loc: LocationEvent) => {
      setLocation(loc.latlng);
      setIsLocating(false);
      onLocationFound?.(loc);
    });
    map.on("locationerror", (error: ErrorEvent) => {
      setLocation(null);
      setIsLocating(false);
      onLocationError?.(error);
    });
  }

  function stopLocating() {
    map.stopLocate();
    map.off("locationfound");
    map.off("locationerror");
    setLocation(null);
    setIsLocating(false);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => stopLocating(), []);

  return (
    <MapControlContainer className={cn(position, className)}>
      <Button
        type="button"
        size="icon-sm"
        variant={location ? "default" : "secondary"}
        onClick={location ? stopLocating : startLocating}
        disabled={isLocating}
        title={
          isLocating
            ? "Locating..."
            : location
              ? "Stop tracking"
              : "Track location"
        }
        aria-label={
          isLocating
            ? "Locating..."
            : location
              ? "Stop location tracking"
              : "Start location tracking"
        }
        className="border shadow-sm"
        {...props}
      >
        {isLocating ? (
          <LoaderCircleIcon className="animate-spin" />
        ) : (
          <NavigationIcon />
        )}
      </Button>
      {location && (
        <MapMarker
          position={location}
          iconAnchor={[6, 6]}
          icon={<MapLocatePulseIcon />}
        />
      )}
    </MapControlContainer>
  );
}

function MapSearchControl({
  position = "top-2 left-2",
  className,
  ...props
}: PlaceAutocompleteProps & { position?: string }) {
  return (
    <MapControlContainer className={cn("z-[1001] w-72", position, className)}>
      <PlaceAutocomplete {...props} />
    </MapControlContainer>
  );
}

function MapControlContainer({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { L } = useLeaflet();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!L) return;
    const element = containerRef.current;
    if (!element) return;
    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);
  }, [L]);

  return (
    <div
      ref={containerRef}
      className={cn("absolute z-[1000] size-fit cursor-default", className)}
      {...props}
    />
  );
}

function useLeaflet() {
  const [L, setL] = useState<typeof import("leaflet") | null>(null);

  useEffect(() => {
    if (L || typeof window === "undefined") return;
    import("leaflet").then((leaflet) => {
      setL(leaflet.default);
    });
  }, [L]);

  return { L };
}

export {
  Map,
  MapControlContainer,
  MapFullscreenControl,
  MapLayerGroup,
  MapLayers,
  MapLayersControl,
  MapLocateControl,
  MapMarker,
  MapMarkerClusterGroup,
  MapPopup,
  MapSearchControl,
  MapTileLayer,
  MapTooltip,
  MapZoomControl,
  useLeaflet,
};
