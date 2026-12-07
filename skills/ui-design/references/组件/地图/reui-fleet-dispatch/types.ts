export type VehicleStatus =
  | "on_route"
  | "returning"
  | "breakdown"
  | "at_depot"
  | "charging"
  | "maintenance";

export type VehicleType =
  | "Cargo van"
  | "Box truck"
  | "Reefer truck"
  | "Small van"
  | "Step van"
  | "Minivan";

export type StopStatus = "delivered" | "next" | "at_risk" | "queued" | "failed";

export type ExceptionCategory =
  | "breakdown"
  | "cargo_temp"
  | "low_range"
  | "late_stops"
  | "failed_attempt";

export interface DeliveryStop {
  id: string;
  code: string;
  index: number;
  customer: string;
  merchant: string;
  merchantColor: string;
  address: string;
  area: string;
  windowStart: string;
  windowEnd: string;
  status: StopStatus;
  delayMin?: number;
  lng: number;
  lat: number;
  hourSlot: 13 | 14 | 15 | 16;
}

export interface Vehicle {
  id: string;
  plate: string;
  type: VehicleType;
  powertrain: "Electric" | "Gas";
  capacity: number;
  load: number;
  area: string;
  status: VehicleStatus;
  alertSeverity: "critical" | "warning" | "none";
  alertCount: number;
  driver: string | null;
  driverInitials: string;
  driverAvatarColor: string;
  lng: number;
  lat: number;
  routePath: [number, number][];
  routeProgress: number; // 0..1 along routePath
  leftTime: string;
  backTime: string;
  nextEta: string | null;
  nextEtaDelta: string | null;
  milesLeft: number;
  routeNeedsMiles: number;
  onTimePct: number;
  energyPct: number;
  rangeMiles: number;
  cargoTempF?: number;
  speedMph: number;
  stops: DeliveryStop[];
}

export interface DispatchException {
  id: string;
  vehicleId: string;
  category: ExceptionCategory;
  severity: "critical" | "warning";
  timestamp: string;
  headline: string;
  detailText?: string;
  barCurrent?: number;
  barMax?: number;
  barLeftLabel?: string;
  barRightLabel?: string;
  lateStops?: {
    customer: string;
    merchant: string;
    merchantColor: string;
    delay: string;
  }[];
  driver: string;
  driverInitials: string;
  driverAvatarColor: string;
  area: string;
  primaryAction: "Reassign" | "Message Driver";
  acknowledged: boolean;
}

export interface MapLayerSettings {
  routeLines: boolean;
  stopDots: boolean;
  vanLabels: boolean;
}

export type SpeedOption = 1 | 5 | 20 | 60 | 120;
