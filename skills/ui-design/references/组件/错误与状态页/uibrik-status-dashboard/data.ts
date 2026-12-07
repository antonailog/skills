// Data models & initial seed data for the uibrik-status-dashboard imitation.

export type NavTab =
  | "overview"
  | "services"
  | "regions"
  | "incidents"
  | "alerts"
  | "on-call"
  | "deploys"
  | "settings";

export type DayStatus = "operational" | "degraded" | "outage";

export interface ServiceItem {
  id: string;
  name: string;
  uptime90d: string;
  p50: number;
  p95: number;
  incidents: number;
  errorBudgetUsed: number;
  bars90: DayStatus[];
  checkInterval: "30s" | "1m" | "5m";
  probeRegions: string[];
}

export interface RegionItem {
  code: string;
  name: string;
  latencyMs: number;
  trafficPct: number;
  color: string;
  series: number[];
}

export interface IncidentUpdate {
  status: "Investigating" | "Identified" | "Monitoring" | "Resolved";
  timeLabel: string;
  message: string;
}

export interface IncidentItem {
  id: string;
  title: string;
  severity: "Minor" | "Major" | "Critical";
  open: boolean;
  resolvedIn?: string;
  services: string[];
  startedLabel: string;
  updates: IncidentUpdate[];
}

export interface AlertRule {
  id: string;
  name: string;
  service: string;
  condition: string;
  channel: string;
  lastFired: string;
  firing: boolean;
  muted: boolean;
  enabled: boolean;
  tone: "red" | "amber" | "blue";
}

export interface DeployItem {
  id: string;
  title: string;
  service: string;
  sha: string;
  author: string;
  ago: string;
  status: "Live" | "Rolled back";
  avatarHue: string;
}

export interface AlertChannel {
  id: string;
  name: string;
  detail: string;
  connected: boolean;
  color: string;
}

export interface MaintenanceWindow {
  id: string;
  month: string;
  day: string;
  title: string;
  schedule: string;
}

function make90Bars(overrides: Record<number, DayStatus>): DayStatus[] {
  return Array.from({ length: 90 }, (_, idx) => overrides[idx] ?? "operational");
}

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: "api",
    name: "API",
    uptime90d: "99.95%",
    p50: 42,
    p95: 118,
    incidents: 1,
    errorBudgetUsed: 46,
    bars90: make90Bars({ 28: "outage", 77: "degraded" }),
    checkInterval: "30s",
    probeRegions: ["iad1", "sfo1", "gru1", "fra1", "lhr1", "bom1"],
  },
  {
    id: "web",
    name: "Web app",
    uptime90d: "99.98%",
    p50: 86,
    p95: 240,
    incidents: 0,
    errorBudgetUsed: 15,
    bars90: make90Bars({ 28: "degraded" }),
    checkInterval: "30s",
    probeRegions: ["iad1", "sfo1", "fra1", "lhr1", "sin1"],
  },
  {
    id: "db",
    name: "Database",
    uptime90d: "99.99%",
    p50: 4,
    p95: 19,
    incidents: 0,
    errorBudgetUsed: 8,
    bars90: make90Bars({ 56: "degraded" }),
    checkInterval: "30s",
    probeRegions: ["iad1", "sfo1", "fra1"],
  },
  {
    id: "auth",
    name: "Auth",
    uptime90d: "100.00%",
    p50: 31,
    p95: 74,
    incidents: 0,
    errorBudgetUsed: 0,
    bars90: make90Bars({}),
    checkInterval: "30s",
    probeRegions: ["iad1", "sfo1", "fra1", "lhr1", "sin1", "syd1"],
  },
  {
    id: "webhooks",
    name: "Webhooks",
    uptime90d: "99.97%",
    p50: 64,
    p95: 175,
    incidents: 1,
    errorBudgetUsed: 29,
    bars90: make90Bars({ 42: "degraded", 87: "degraded" }),
    checkInterval: "1m",
    probeRegions: ["iad1", "fra1", "sin1"],
  },
  {
    id: "cdn",
    name: "CDN",
    uptime90d: "99.97%",
    p50: 14,
    p95: 38,
    incidents: 0,
    errorBudgetUsed: 19,
    bars90: make90Bars({ 11: "outage" }),
    checkInterval: "30s",
    probeRegions: ["iad1", "sfo1", "gru1", "fra1", "lhr1", "bom1", "sin1", "syd1"],
  },
];

export const INITIAL_REGIONS: RegionItem[] = [
  {
    code: "iad1",
    name: "US East",
    latencyMs: 38,
    trafficPct: 27,
    color: "#2563eb",
    series: [36, 40, 39, 38, 35, 34, 37, 33, 35, 41, 40, 44, 41, 39, 37, 35, 36, 38],
  },
  {
    code: "sfo1",
    name: "US West",
    latencyMs: 44,
    trafficPct: 16,
    color: "#0ea5e9",
    series: [42, 44, 45, 47, 43, 41, 42, 39, 43, 45, 49, 46, 45, 42, 40, 41, 43, 44],
  },
  {
    code: "gru1",
    name: "São Paulo",
    latencyMs: 96,
    trafficPct: 6,
    color: "#16a34a",
    series: [94, 96, 98, 102, 95, 92, 90, 93, 96, 99, 101, 98, 97, 94, 91, 93, 95, 96],
  },
  {
    code: "fra1",
    name: "Frankfurt",
    latencyMs: 41,
    trafficPct: 14,
    color: "#7c3aed",
    series: [38, 43, 42, 41, 40, 36, 39, 38, 44, 44, 45, 42, 42, 41, 39, 38, 40, 41],
  },
  {
    code: "lhr1",
    name: "London",
    latencyMs: 39,
    trafficPct: 12,
    color: "#ea580c",
    series: [37, 42, 40, 41, 38, 37, 37, 37, 38, 41, 42, 44, 41, 39, 38, 37, 39, 39],
  },
  {
    code: "bom1",
    name: "Mumbai",
    latencyMs: 112,
    trafficPct: 9,
    color: "#ef4444",
    series: [110, 114, 116, 112, 109, 105, 106, 108, 111, 118, 115, 114, 112, 110, 109, 110, 111, 112],
  },
  {
    code: "sin1",
    name: "Singapore",
    latencyMs: 74,
    trafficPct: 10,
    color: "#14b8a6",
    series: [72, 76, 75, 76, 72, 71, 70, 74, 78, 79, 77, 74, 72, 71, 70, 71, 73, 74],
  },
  {
    code: "syd1",
    name: "Sydney",
    latencyMs: 88,
    trafficPct: 6,
    color: "#64748b",
    series: [85, 86, 89, 93, 86, 84, 84, 84, 87, 89, 90, 91, 88, 86, 83, 84, 87, 88],
  },
];

export const INITIAL_INCIDENTS: IncidentItem[] = [
  {
    id: "inc-1",
    title: "Delayed webhook deliveries",
    severity: "Minor",
    open: false,
    resolvedIn: "Resolved in 1h",
    services: ["Webhooks"],
    startedLabel: "started 2d ago",
    updates: [
      {
        status: "Resolved",
        timeLabel: "32m later",
        message: "The backlog has drained and deliveries are back on time.",
      },
      {
        status: "Monitoring",
        timeLabel: "28m later",
        message: "A fix is out. Retries are catching up.",
      },
      {
        status: "Investigating",
        timeLabel: "2d ago",
        message: "Some webhooks are arriving up to five minutes late.",
      },
    ],
  },
  {
    id: "inc-2",
    title: "Elevated API error rates",
    severity: "Major",
    open: false,
    resolvedIn: "Resolved in 18m",
    services: ["API", "Webhooks"],
    startedLabel: "started 12d ago",
    updates: [
      {
        status: "Resolved",
        timeLabel: "11m later",
        message: "Error rates are back to normal after a rollback.",
      },
      {
        status: "Identified",
        timeLabel: "7m later",
        message: "A bad config push on the gateway. Rolling back now.",
      },
      {
        status: "Investigating",
        timeLabel: "12d ago",
        message: "About 4% of API requests are returning 502.",
      },
    ],
  },
];

export const INITIAL_ALERTS: AlertRule[] = [
  {
    id: "al-1",
    name: "Webhook queue backing up",
    service: "Webhooks",
    condition: "Queue depth over 5,000 for 5 min",
    channel: "#oncall-platform",
    lastFired: "Fired 7m ago",
    firing: true,
    muted: false,
    enabled: true,
    tone: "red",
  },
  {
    id: "al-2",
    name: "API error rate",
    service: "API",
    condition: "5xx over 1% for 3 min",
    channel: "PagerDuty",
    lastFired: "Fired 12d ago",
    firing: false,
    muted: false,
    enabled: true,
    tone: "amber",
  },
  {
    id: "al-3",
    name: "API latency",
    service: "API",
    condition: "p95 over 300 ms for 5 min",
    channel: "#oncall-platform",
    lastFired: "Fired 3h ago",
    firing: false,
    muted: false,
    enabled: true,
    tone: "blue",
  },
  {
    id: "al-4",
    name: "Replica lag",
    service: "Database",
    condition: "Lag over 10 s for 2 min",
    channel: "PagerDuty",
    lastFired: "Fired 33d ago",
    firing: false,
    muted: false,
    enabled: true,
    tone: "amber",
  },
  {
    id: "al-5",
    name: "Login failures",
    service: "Auth",
    condition: "Failed logins over 3× baseline",
    channel: "#security",
    lastFired: "Never fired",
    firing: false,
    muted: false,
    enabled: true,
    tone: "blue",
  },
  {
    id: "al-6",
    name: "Cache hit ratio",
    service: "CDN",
    condition: "Hit ratio under 85% for 15 min",
    channel: "#edge",
    lastFired: "Fired 4d ago",
    firing: false,
    muted: false,
    enabled: false,
    tone: "blue",
  },
  {
    id: "al-7",
    name: "Certificate expiry",
    service: "Web app",
    condition: "TLS cert expires in under 14 days",
    channel: "Email",
    lastFired: "Never fired",
    firing: false,
    muted: false,
    enabled: true,
    tone: "blue",
  },
];

export const ONCALL_PEOPLE = [
  { name: "Priya Shah", short: "Priya", bg: "#dbeafe" },
  { name: "Sam Okafor", short: "Sam", bg: "#e9d5ff" },
  { name: "Jonas Weber", short: "Jonas", bg: "#ede9fe" },
  { name: "Leo Park", short: "Leo", bg: "#e0e7ff" },
  { name: "Ana Silva", short: "Ana", bg: "#e0f2fe" },
  { name: "Maya Chen", short: "Maya", bg: "#f3e8ff" },
];

export const ONCALL_SCHEDULE = [
  { team: "Platform", days: ["Leo", "Leo", "Priya", "Priya", "Priya", "Maya", "Maya"] },
  { team: "Data", days: ["Ana", "Ana", "Ana", "Sam", "Sam", "Sam", "Sam"] },
  { team: "Edge", days: ["Maya", "Jonas", "Jonas", "Jonas", "Jonas", "Leo", "Leo"] },
];

export const ESCALATION_STEPS = [
  { step: 1, text: "Page the primary on call", timing: "now" },
  { step: 2, text: "Page the secondary", timing: "after 10 min" },
  { step: 3, text: "Page the engineering manager", timing: "after 25 min" },
  { step: 4, text: "Post in #incidents and call the team", timing: "after 40 min" },
];

export const DEPLOYS_PER_DAY = [
  { day: 4, count: 6 },
  { day: 5, count: 9 },
  { day: 6, count: 4 },
  { day: 7, count: 11 },
  { day: 8, count: 8 },
  { day: 9, count: 3 },
  { day: 10, count: 2 },
  { day: 11, count: 7 },
  { day: 12, count: 12 },
  { day: 13, count: 9 },
  { day: 14, count: 10 },
  { day: 15, count: 6 },
  { day: 16, count: 5 },
  { day: 17, count: 10 },
];

export const INITIAL_DEPLOYS: DeployItem[] = [
  {
    id: "dep-1",
    title: "Raise gateway timeout to 30s",
    service: "API",
    sha: "a91f3c2",
    author: "Priya Shah",
    ago: "12m ago",
    status: "Live",
    avatarHue: "#dbeafe",
  },
  {
    id: "dep-2",
    title: "Batch retries per endpoint",
    service: "Webhooks",
    sha: "4be0d17",
    author: "Leo Park",
    ago: "48m ago",
    status: "Live",
    avatarHue: "#e0e7ff",
  },
  {
    id: "dep-3",
    title: "New billing settings page",
    service: "Web app",
    sha: "c3d92aa",
    author: "Maya Chen",
    ago: "2h ago",
    status: "Live",
    avatarHue: "#f3e8ff",
  },
  {
    id: "dep-4",
    title: "Rotate token signing keys",
    service: "Auth",
    sha: "77e1b05",
    author: "Sam Okafor",
    ago: "4h ago",
    status: "Rolled back",
    avatarHue: "#e9d5ff",
  },
  {
    id: "dep-5",
    title: "Purge edge cache on deploy",
    service: "CDN",
    sha: "19af6e3",
    author: "Jonas Weber",
    ago: "7h ago",
    status: "Live",
    avatarHue: "#ede9fe",
  },
  {
    id: "dep-6",
    title: "Add read replica health probe",
    service: "Database",
    sha: "8f41c09",
    author: "Ana Silva",
    ago: "9h ago",
    status: "Live",
    avatarHue: "#e0f2fe",
  },
  {
    id: "dep-7",
    title: "Tighten webhook HMAC check",
    service: "Webhooks",
    sha: "51d0e8a",
    author: "Priya Shah",
    ago: "1d ago",
    status: "Live",
    avatarHue: "#dbeafe",
  },
  {
    id: "dep-8",
    title: "Upgrade TLS 1.3 cipher suite",
    service: "CDN",
    sha: "b09c24f",
    author: "Jonas Weber",
    ago: "1d ago",
    status: "Live",
    avatarHue: "#ede9fe",
  },
  {
    id: "dep-9",
    title: "Switch session store to Redis 7",
    service: "Auth",
    sha: "e721a4b",
    author: "Sam Okafor",
    ago: "2d ago",
    status: "Rolled back",
    avatarHue: "#e9d5ff",
  },
  {
    id: "dep-10",
    title: "Stream audit logs to warehouse",
    service: "API",
    sha: "30ca19d",
    author: "Leo Park",
    ago: "2d ago",
    status: "Live",
    avatarHue: "#e0e7ff",
  },
];

export const INITIAL_CHANNELS: AlertChannel[] = [
  { id: "slack", name: "Slack", detail: "#oncall-platform", connected: true, color: "#4a154b" },
  { id: "pd", name: "PagerDuty", detail: "Platform escalation", connected: true, color: "#06ac38" },
  { id: "teams", name: "Microsoft Teams", detail: "Not connected", connected: false, color: "#5059c9" },
  { id: "email", name: "Email", detail: "oncall@northwind.io", connected: true, color: "#2563eb" },
  { id: "sms", name: "Text message", detail: "Not connected", connected: false, color: "#ea580c" },
  { id: "webhook", name: "Webhook", detail: "Not connected", connected: false, color: "#6b7280" },
];

export const INITIAL_MAINTENANCE: MaintenanceWindow[] = [
  {
    id: "mw-1",
    month: "OCT",
    day: "25",
    title: "Database version upgrade",
    schedule: "02:00 to 03:00 UTC · Database, API",
  },
  {
    id: "mw-2",
    month: "NOV",
    day: "4",
    title: "CDN provider migration",
    schedule: "22:00 to 23:30 UTC · CDN",
  },
];

export const BRAND_SWATCHES = [
  { name: "Emerald", hex: "#16a34a" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Violet", hex: "#7c3aed" },
  { name: "Amber", hex: "#d97706" },
  { name: "Red", hex: "#ef4444" },
];
