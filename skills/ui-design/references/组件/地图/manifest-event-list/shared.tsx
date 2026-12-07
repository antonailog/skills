import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { lazy, useEffect } from "react";
import type { ComponentType } from "react";

export type LeafletMarkerAttrs = {
  position: [number, number];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon?: any;
  zIndexOffset?: number;
  eventHandlers?: {
    click?: () => void;
  };
  children?: React.ReactNode;
};

export interface LazyLeafletMapConfig {
  center: [number, number];
  zoom: number;
  focusCenter?: [number, number] | null;
  style?: React.CSSProperties;
  scrollWheelZoom?: boolean;
  tileUrl?: string;
  tileAttribution?: string;
  renderMarkers: (ctx: {
    Marker: ComponentType<LeafletMarkerAttrs>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Popup: ComponentType<any>;
    L: typeof import("leaflet");
  }) => React.ReactNode;
}

export const LazyLeafletMap = lazy<ComponentType<LazyLeafletMapConfig>>(
  async () => {
    if (typeof window === "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return { default: (() => null) as any };
    }

    const { MapContainer, TileLayer, Marker, Popup, useMap } = await import(
      "react-leaflet"
    );
    const L = (await import("leaflet")).default;

    function PanController({
      focusCenter,
    }: {
      focusCenter?: [number, number] | null;
    }) {
      const map = useMap();
      useEffect(() => {
        if (!focusCenter) return;
        map.panTo(focusCenter, { animate: true, duration: 0.45 });
      }, [map, focusCenter]);
      return null;
    }

    function LazyLeafletMapComponent(props: LazyLeafletMapConfig) {
      const tileUrl =
        props.tileUrl ??
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
      const tileAttribution =
        props.tileAttribution ??
        'Tiles &copy; <a href="https://www.esri.com/">Esri</a>';

      return (
        <MapContainer
          center={props.center}
          zoom={props.zoom}
          style={props.style ?? { height: "100%", width: "100%" }}
          zoomControl={true}
          scrollWheelZoom={props.scrollWheelZoom ?? true}
        >
          <TileLayer key={tileUrl} attribution={tileAttribution} url={tileUrl} />
          <PanController focusCenter={props.focusCenter} />
          {props.renderMarkers({
            Marker: Marker as ComponentType<LeafletMarkerAttrs>,
            Popup,
            L,
          })}
        </MapContainer>
      );
    }

    return { default: LazyLeafletMapComponent };
  },
);

export function MapPlaceholder() {
  return (
    <div className="flex h-full items-center justify-center bg-muted/30">
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <MapPin className="h-8 w-8" />
        <span className="text-sm">Loading map...</span>
      </div>
    </div>
  );
}
