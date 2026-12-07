export type ForecastLaneId =
  | "not-called"
  | "pipeline"
  | "best-case"
  | "commit"
  | "closed-won"
  | "closed-lost"
  | "omit";

export type DealStage =
  | "Qualified"
  | "Discovery"
  | "Proposal"
  | "Negotiation"
  | "Closed won"
  | "Closed lost";

export type RiskKey = "slipped" | "no-next-step" | "rotting" | "overdue";

export type AccountIconType =
  | "radio"
  | "briefcase"
  | "landmark"
  | "truck"
  | "code"
  | "factory"
  | "store"
  | "medical"
  | "zap"
  | "cpu";

export type NextStepIconType =
  | "call"
  | "mail"
  | "users"
  | "pin"
  | "file"
  | "monitor"
  | "none"
  | "check"
  | "x";

export interface SalesRep {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  isUnassigned?: boolean;
}

export interface ForecastDeal {
  id: string;
  code: string;
  title: string;
  account: string;
  accountTicker: string;
  accountIcon: AccountIconType;
  contactName: string;
  contactRole: string;
  plan: string;
  amount: number;
  stage: DealStage;
  forecast: ForecastLaneId;
  confidence: number; // 0-100
  closeDateLabel: string; // e.g., "Closes Sep 30" or "Won Jul 5" or "Lost Jul 6"
  closeShortDate: string; // e.g., "Sep 30"
  outsideQuarter?: boolean; // e.g., Oct 30 -> counted in "+$18K later"
  daysUntilLabel?: string; // e.g., "in 11d" or "3d overdue"
  closeOverdue?: boolean;
  slipped?: boolean;
  slipLabel?: string; // e.g. "+14d"
  slipDetail?: string;
  rotting?: boolean;
  rottingDetail?: string;
  noNextStep?: boolean;
  overdueActivity?: boolean;
  ownerId: string;
  nextStepText: string;
  nextStepDate?: string;
  nextStepIcon: NextStepIconType;
  locked?: boolean;
  lockNote?: string;
  priority: "Hot" | "Warm" | "Standard";
  dealType: "New logo" | "Renewal" | "Expansion";
  source: "Inbound" | "Outbound" | "Partner";
}

export interface LaneMeta {
  id: ForecastLaneId;
  title: string;
  dotClass: string;
  barClass: string;
  isOutsideCall?: boolean;
  canQuickAdd?: boolean;
}

export const Q3_TARGET = 600_000;
export const PACE_AMOUNT = 78_000;

export const SALES_REPS: SalesRep[] = [
  { id: "mira", name: "Mira Stone", initials: "MS", avatarBg: "bg-rose-600 text-white" },
  { id: "leo", name: "Leo Grant", initials: "LG", avatarBg: "bg-slate-700 text-white" },
  { id: "sana", name: "Sana Qureshi", initials: "SQ", avatarBg: "bg-indigo-600 text-white" },
  { id: "nora", name: "Nora Vale", initials: "NV", avatarBg: "bg-emerald-700 text-white" },
  { id: "alex", name: "Alex Johnson", initials: "AJ", avatarBg: "bg-zinc-700 text-white" },
  { id: "emma", name: "Emma Wilson", initials: "EW", avatarBg: "bg-muted text-muted-foreground border border-border" },
  { id: "unassigned", name: "Unassigned", initials: "", avatarBg: "bg-transparent border border-dashed border-muted-foreground/45", isUnassigned: true },
];

export const REP_MAP: Record<string, SalesRep> = Object.fromEntries(
  SALES_REPS.map((r) => [r.id, r])
);

export const FORECAST_LANES: LaneMeta[] = [
  {
    id: "not-called",
    title: "Not called",
    dotClass: "border border-dashed border-muted-foreground/70 bg-transparent",
    barClass: "bg-zinc-400 dark:bg-zinc-500",
    canQuickAdd: true,
  },
  {
    id: "pipeline",
    title: "Pipeline",
    dotClass: "bg-sky-300",
    barClass: "bg-sky-400",
    canQuickAdd: true,
  },
  {
    id: "best-case",
    title: "Best case",
    dotClass: "bg-blue-400",
    barClass: "bg-blue-400",
    canQuickAdd: true,
  },
  {
    id: "commit",
    title: "Commit",
    dotClass: "bg-blue-600",
    barClass: "bg-blue-600",
    canQuickAdd: true,
  },
  {
    id: "closed-won",
    title: "Closed won",
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    canQuickAdd: false,
  },
  {
    id: "closed-lost",
    title: "Closed lost",
    dotClass: "bg-rose-500",
    barClass: "bg-rose-500",
    isOutsideCall: true,
    canQuickAdd: false,
  },
  {
    id: "omit",
    title: "Omit",
    dotClass: "bg-zinc-400",
    barClass: "bg-zinc-400",
    isOutsideCall: true,
    canQuickAdd: true,
  },
];

export const LANE_MAP: Record<ForecastLaneId, LaneMeta> = Object.fromEntries(
  FORECAST_LANES.map((l) => [l.id, l])
) as Record<ForecastLaneId, LaneMeta>;

export const DEAL_STAGES: DealStage[] = [
  "Qualified",
  "Discovery",
  "Proposal",
  "Negotiation",
  "Closed won",
  "Closed lost",
];

export const INITIAL_DEALS: ForecastDeal[] = [
  // Not called (3 deals -> $42,960 -> $43K, 7% of target)
  {
    id: "deal-4903",
    code: "DEAL-4903",
    title: "Media team, 20 seats",
    account: "Brightwave Media",
    accountTicker: "BRW",
    accountIcon: "radio",
    contactName: "Priya Raman",
    contactRole: "Head of Marketing",
    plan: "Pro Annual · 20 seats",
    amount: 21000,
    stage: "Qualified",
    forecast: "not-called",
    confidence: 20,
    closeDateLabel: "Closes Sep 30",
    closeShortDate: "Sep 30",
    ownerId: "emma",
    nextStepText: "Discovery call",
    nextStepDate: "Jul 14",
    nextStepIcon: "call",
    priority: "Warm",
    dealType: "New logo",
    source: "Inbound",
  },
  {
    id: "deal-4904",
    code: "DEAL-4904",
    title: "Pro Annual, 12 seats",
    account: "Cedar & Co",
    accountTicker: "CDR",
    accountIcon: "briefcase",
    contactName: "Hannah Brooks",
    contactRole: "Operations Lead",
    plan: "Pro Annual · 12 seats",
    amount: 12960,
    stage: "Qualified",
    forecast: "not-called",
    confidence: 20,
    closeDateLabel: "Closes Aug 14",
    closeShortDate: "Aug 14",
    ownerId: "emma",
    nextStepText: "Intro call",
    nextStepDate: "Jul 17",
    nextStepIcon: "call",
    priority: "Standard",
    dealType: "New logo",
    source: "Inbound",
  },
  {
    id: "deal-4905",
    code: "DEAL-4905",
    title: "Compliance add-on",
    account: "Summit Financial",
    accountTicker: "SMF",
    accountIcon: "landmark",
    contactName: "David Okafor",
    contactRole: "VP Risk",
    plan: "Add-on · Compliance",
    amount: 9000,
    stage: "Qualified",
    forecast: "not-called",
    confidence: 20,
    closeDateLabel: "Closes Sep 30",
    closeShortDate: "Sep 30",
    noNextStep: true,
    ownerId: "unassigned",
    nextStepText: "No next step booked",
    nextStepIcon: "none",
    priority: "Warm",
    dealType: "Expansion",
    source: "Inbound",
  },

  // Pipeline (4 deals -> $229.2K Q3 + $18K later)
  {
    id: "deal-4910",
    code: "DEAL-4910",
    title: "Warehouse module",
    account: "Cobalt Logistics",
    accountTicker: "CBL",
    accountIcon: "truck",
    contactName: "Samir Patel",
    contactRole: "Director of Supply Chain",
    plan: "Expansion · Warehouse",
    amount: 18000,
    stage: "Qualified",
    forecast: "pipeline",
    confidence: 20,
    closeDateLabel: "Closes Oct 30",
    closeShortDate: "Oct 30",
    outsideQuarter: true,
    overdueActivity: true,
    ownerId: "leo",
    nextStepText: "Scoping call",
    nextStepDate: "Was due Jul 3",
    nextStepIcon: "call",
    priority: "Standard",
    dealType: "Expansion",
    source: "Outbound",
  },
  {
    id: "deal-4911",
    code: "DEAL-4911",
    title: "API overage plan",
    account: "Orbit Software",
    accountTicker: "ORB",
    accountIcon: "code",
    contactName: "Tessa Lin",
    contactRole: "Platform Architect",
    plan: "Usage · API Tier",
    amount: 12000,
    stage: "Qualified",
    forecast: "pipeline",
    confidence: 20,
    closeDateLabel: "Closes Sep 30",
    closeShortDate: "Sep 30",
    ownerId: "alex",
    nextStepText: "Send usage report",
    nextStepDate: "Aug 2",
    nextStepIcon: "mail",
    priority: "Standard",
    dealType: "Expansion",
    source: "Inbound",
  },
  {
    id: "deal-4912",
    code: "DEAL-4912",
    title: "Enterprise Plan renewal",
    account: "Apex Manufacturing",
    accountTicker: "APX",
    accountIcon: "factory",
    contactName: "Martin Alvarez",
    contactRole: "CIO",
    plan: "Enterprise · 220 seats",
    amount: 156000,
    stage: "Discovery",
    forecast: "pipeline",
    confidence: 50,
    closeDateLabel: "Closes Sep 30",
    closeShortDate: "Sep 30",
    rotting: true,
    rottingDetail: "No activity for 12 days, this stage allows 10",
    ownerId: "alex",
    nextStepText: "Renewal kickoff",
    nextStepDate: "Jul 22",
    nextStepIcon: "users",
    priority: "Hot",
    dealType: "Renewal",
    source: "Outbound",
  },
  {
    id: "deal-4913",
    code: "DEAL-4913",
    title: "Pro Annual, 60 seats",
    account: "Vertex Health",
    accountTicker: "VTX",
    accountIcon: "medical",
    contactName: "Dr. Evelyn Park",
    contactRole: "Clinical Ops Director",
    plan: "Pro Annual · 60 seats",
    amount: 61200,
    stage: "Discovery",
    forecast: "pipeline",
    confidence: 35,
    closeDateLabel: "Closes Aug 31",
    closeShortDate: "Aug 31",
    ownerId: "nora",
    nextStepText: "Clinical workflow demo",
    nextStepDate: "Jul 14",
    nextStepIcon: "monitor",
    priority: "Warm",
    dealType: "New logo",
    source: "Partner",
  },

  // Best case (4 deals -> $381,000 -> $381K, 64% of target)
  {
    id: "deal-4920",
    code: "DEAL-4920",
    title: "Plant floor tablets, 120 seats",
    account: "Apex Manufacturing",
    accountTicker: "APX",
    accountIcon: "factory",
    contactName: "Martin Alvarez",
    contactRole: "CIO",
    plan: "Pro Annual · 120 seats",
    amount: 57600,
    stage: "Proposal",
    forecast: "best-case",
    confidence: 55,
    closeDateLabel: "Closes Aug 14",
    closeShortDate: "Aug 14",
    ownerId: "alex",
    nextStepText: "Shutdown walkthrough",
    nextStepDate: "Jul 18",
    nextStepIcon: "pin",
    priority: "Warm",
    dealType: "Expansion",
    source: "Outbound",
  },
  {
    id: "deal-4921",
    code: "DEAL-4921",
    title: "Enterprise Plan, 250 seats",
    account: "Larkspur Retail",
    accountTicker: "LKR",
    accountIcon: "store",
    contactName: "claire.wu@larkspur.io",
    contactRole: "VP Digital",
    plan: "Enterprise · 250 seats",
    amount: 210000,
    stage: "Proposal",
    forecast: "best-case",
    confidence: 55,
    closeDateLabel: "Closes Sep 30",
    closeShortDate: "Sep 30",
    ownerId: "leo",
    nextStepText: "Exec sponsor review",
    nextStepDate: "Jul 23",
    nextStepIcon: "users",
    priority: "Hot",
    dealType: "New logo",
    source: "Outbound",
  },
  {
    id: "deal-4922",
    code: "DEAL-4922",
    title: "Pro Annual, 80 seats",
    account: "Summit Financial",
    accountTicker: "SMF",
    accountIcon: "landmark",
    contactName: "Rachel Cho",
    contactRole: "Head of IT",
    plan: "Pro Annual · 80 seats",
    amount: 86400,
    stage: "Discovery",
    forecast: "best-case",
    confidence: 35,
    closeDateLabel: "Closes Aug 31",
    closeShortDate: "Aug 31",
    ownerId: "mira",
    nextStepText: "Security questionnaire",
    nextStepDate: "Jul 15",
    nextStepIcon: "users",
    priority: "Warm",
    dealType: "New logo",
    source: "Inbound",
  },
  {
    id: "deal-4923",
    code: "DEAL-4923",
    title: "Pro Annual, 25 seats",
    account: "Northstar Clinics",
    accountTicker: "NSC",
    accountIcon: "medical",
    contactName: "Dr. Owen Meyer",
    contactRole: "COO",
    plan: "Pro Annual · 25 seats",
    amount: 27000,
    stage: "Negotiation",
    forecast: "best-case",
    confidence: 40,
    closeDateLabel: "Closes Jul 10",
    closeShortDate: "Jul 10",
    daysUntilLabel: "3d overdue",
    closeOverdue: true,
    slipped: true,
    slipLabel: "+14d",
    slipDetail: "Pushed 2 times from Jun 26, 2026",
    rotting: true,
    rottingDetail: "No activity for 6 days, this stage allows 5",
    overdueActivity: true,
    ownerId: "leo",
    nextStepText: "Re-date close",
    nextStepDate: "Was due Jul 10",
    nextStepIcon: "call",
    priority: "Hot",
    dealType: "New logo",
    source: "Inbound",
  },

  // Commit (4 deals -> $369,600 -> $370K, 62% of target)
  {
    id: "deal-4930",
    code: "DEAL-4930",
    title: "Growth Plan, 60 seats",
    account: "Brightwave Media",
    accountTicker: "BRW",
    accountIcon: "radio",
    contactName: "Priya Raman",
    contactRole: "Head of Marketing",
    plan: "Growth · 60 seats",
    amount: 57600,
    stage: "Negotiation",
    forecast: "commit",
    confidence: 75,
    closeDateLabel: "Closes Jul 31",
    closeShortDate: "Jul 31",
    slipped: true,
    slipLabel: "+14d",
    slipDetail: "Pushed once from Jul 17, 2026",
    ownerId: "mira",
    nextStepText: "Pricing review",
    nextStepDate: "Jul 14",
    nextStepIcon: "users",
    priority: "Hot",
    dealType: "Expansion",
    source: "Inbound",
  },
  {
    id: "deal-4931",
    code: "DEAL-4931",
    title: "Enterprise Plan renewal",
    account: "Cobalt Logistics",
    accountTicker: "CBL",
    accountIcon: "truck",
    contactName: "Samir Patel",
    contactRole: "Director of Supply Chain",
    plan: "Enterprise · 160 seats",
    amount: 132000,
    stage: "Negotiation",
    forecast: "commit",
    confidence: 75,
    closeDateLabel: "Closes Jul 31",
    closeShortDate: "Jul 31",
    ownerId: "sana",
    nextStepText: "Renewal terms",
    nextStepDate: "Jul 13",
    nextStepIcon: "users",
    priority: "Hot",
    dealType: "Renewal",
    source: "Outbound",
  },
  {
    id: "deal-4932",
    code: "DEAL-4932",
    title: "SSO add-on",
    account: "Orbit Software",
    accountTicker: "ORB",
    accountIcon: "code",
    contactName: "Tessa Lin",
    contactRole: "Platform Architect",
    plan: "Add-on · SAML SSO",
    amount: 7200,
    stage: "Negotiation",
    forecast: "commit",
    confidence: 75,
    closeDateLabel: "Closes Jul 24",
    closeShortDate: "Jul 24",
    daysUntilLabel: "in 11d",
    slipped: true,
    slipLabel: "+7d",
    slipDetail: "Pushed once from Jul 17, 2026",
    ownerId: "leo",
    nextStepText: "Send security docs",
    nextStepDate: "Jul 15",
    nextStepIcon: "mail",
    priority: "Warm",
    dealType: "Expansion",
    source: "Inbound",
  },
  {
    id: "deal-4933",
    code: "DEAL-4933",
    title: "Enterprise Plan, 180 seats",
    account: "Ridgeline Energy",
    accountTicker: "RDG",
    accountIcon: "zap",
    contactName: "Grant Holloway",
    contactRole: "VP Infrastructure",
    plan: "Enterprise · 180 seats",
    amount: 172800,
    stage: "Negotiation",
    forecast: "commit",
    confidence: 60,
    closeDateLabel: "Closes Jul 31",
    closeShortDate: "Jul 31",
    slipped: true,
    slipLabel: "+30d",
    slipDetail: "Pushed 2 times from Jul 1, 2026",
    ownerId: "mira",
    nextStepText: "Legal redlines",
    nextStepDate: "Jul 20",
    nextStepIcon: "file",
    priority: "Hot",
    dealType: "New logo",
    source: "Outbound",
  },

  // Closed won (3 deals -> $34,200 -> $34K, 6% of target)
  {
    id: "deal-4940",
    code: "DEAL-4940",
    title: "Pilot, 10 seats",
    account: "Brightwave Media",
    accountTicker: "BRW",
    accountIcon: "radio",
    contactName: "Priya Raman",
    contactRole: "Head of Marketing",
    plan: "Pilot · 10 seats",
    amount: 4800,
    stage: "Closed won",
    forecast: "closed-won",
    confidence: 100,
    closeDateLabel: "Won Jul 5",
    closeShortDate: "Jul 5",
    ownerId: "mira",
    nextStepText: "Order form countersigned",
    nextStepIcon: "check",
    locked: true,
    lockNote: "Countersigned. Locked by finance.",
    priority: "Standard",
    dealType: "New logo",
    source: "Inbound",
  },
  {
    id: "deal-4941",
    code: "DEAL-4941",
    title: "Quality module",
    account: "Apex Manufacturing",
    accountTicker: "APX",
    accountIcon: "factory",
    contactName: "Martin Alvarez",
    contactRole: "CIO",
    plan: "Add-on · QA Suite",
    amount: 21000,
    stage: "Closed won",
    forecast: "closed-won",
    confidence: 100,
    closeDateLabel: "Won Jul 9",
    closeShortDate: "Jul 9",
    ownerId: "alex",
    nextStepText: "Order form countersigned",
    nextStepIcon: "check",
    locked: true,
    lockNote: "Countersigned. Locked by finance.",
    priority: "Warm",
    dealType: "Expansion",
    source: "Outbound",
  },
  {
    id: "deal-4942",
    code: "DEAL-4942",
    title: "Dispatch add-on",
    account: "Atlas Freight",
    accountTicker: "ATF",
    accountIcon: "truck",
    contactName: "Carlos Mendez",
    contactRole: "Fleet Director",
    plan: "Add-on · Dispatch",
    amount: 8400,
    stage: "Closed won",
    forecast: "closed-won",
    confidence: 100,
    closeDateLabel: "Won Jul 10",
    closeShortDate: "Jul 10",
    ownerId: "sana",
    nextStepText: "Countersign pending",
    nextStepIcon: "check",
    priority: "Standard",
    dealType: "Expansion",
    source: "Outbound",
  },

  // Closed lost (3 deals -> $68,400 -> $68K, Outside the call)
  {
    id: "deal-4950",
    code: "DEAL-4950",
    title: "Driver app, 150 seats",
    account: "Cobalt Logistics",
    accountTicker: "CBL",
    accountIcon: "truck",
    contactName: "Samir Patel",
    contactRole: "Director of Supply Chain",
    plan: "Mobile · 150 seats",
    amount: 54000,
    stage: "Closed lost",
    forecast: "closed-lost",
    confidence: 0,
    closeDateLabel: "Lost Jul 6",
    closeShortDate: "Jul 6",
    ownerId: "sana",
    nextStepText: "Lost to a competitor",
    nextStepIcon: "x",
    priority: "Standard",
    dealType: "Expansion",
    source: "Outbound",
  },
  {
    id: "deal-4951",
    code: "DEAL-4951",
    title: "Data residency",
    account: "Vertex Health",
    accountTicker: "VTX",
    accountIcon: "medical",
    contactName: "Dr. Evelyn Park",
    contactRole: "Clinical Ops Director",
    plan: "Add-on · Residency",
    amount: 12000,
    stage: "Closed lost",
    forecast: "closed-lost",
    confidence: 0,
    closeDateLabel: "Lost Jul 7",
    closeShortDate: "Jul 7",
    ownerId: "nora",
    nextStepText: "Stalled in security review",
    nextStepIcon: "x",
    priority: "Standard",
    dealType: "Expansion",
    source: "Partner",
  },
  {
    id: "deal-4952",
    code: "DEAL-4952",
    title: "Starter, 5 seats",
    account: "Cedar & Co",
    accountTicker: "CDR",
    accountIcon: "briefcase",
    contactName: "Hannah Brooks",
    contactRole: "Operations Lead",
    plan: "Starter · 5 seats",
    amount: 2400,
    stage: "Closed lost",
    forecast: "closed-lost",
    confidence: 0,
    closeDateLabel: "Lost Jul 8",
    closeShortDate: "Jul 8",
    ownerId: "emma",
    nextStepText: "Budget never confirmed",
    nextStepIcon: "x",
    priority: "Standard",
    dealType: "New logo",
    source: "Inbound",
  },

  // Omit (2 deals -> $21,600 -> $22K, Outside the call)
  {
    id: "deal-4960",
    code: "DEAL-4960",
    title: "Route optimizer",
    account: "Atlas Freight",
    accountTicker: "ATF",
    accountIcon: "truck",
    contactName: "Carlos Mendez",
    contactRole: "Fleet Director",
    plan: "Pro Annual · 20 seats",
    amount: 15600,
    stage: "Qualified",
    forecast: "omit",
    confidence: 20,
    closeDateLabel: "Closes Aug 31",
    closeShortDate: "Aug 31",
    rotting: true,
    rottingDetail: "No activity for 20 days, this stage allows 14",
    overdueActivity: true,
    ownerId: "sana",
    nextStepText: "Chase new champion",
    nextStepDate: "Was due Jul 7",
    nextStepIcon: "call",
    priority: "Standard",
    dealType: "Expansion",
    source: "Outbound",
  },
  {
    id: "deal-4961",
    code: "DEAL-4961",
    title: "Hardware kits",
    account: "Quanta Devices",
    accountTicker: "QNT",
    accountIcon: "cpu",
    contactName: "Benji Sato",
    contactRole: "Ops Manager",
    plan: "Hardware · Pilot",
    amount: 6000,
    stage: "Qualified",
    forecast: "omit",
    confidence: 20,
    closeDateLabel: "Closes Aug 31",
    closeShortDate: "Aug 31",
    noNextStep: true,
    ownerId: "unassigned",
    nextStepText: "No next step booked",
    nextStepIcon: "none",
    priority: "Standard",
    dealType: "New logo",
    source: "Inbound",
  },
];

export function formatCompactCurrency(amount: number): string {
  if (amount === 0) return "$0";
  if (amount >= 1000) {
    return `$${Math.round(amount / 1000)}K`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export function formatExactCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function dealHasRisk(deal: ForecastDeal, risk: RiskKey): boolean {
  switch (risk) {
    case "slipped":
      return Boolean(deal.slipped);
    case "no-next-step":
      return Boolean(deal.noNextStep);
    case "rotting":
      return Boolean(deal.rotting);
    case "overdue":
      return Boolean(deal.overdueActivity);
  }
}
