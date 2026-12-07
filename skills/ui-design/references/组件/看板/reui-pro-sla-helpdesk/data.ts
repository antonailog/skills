export type TicketPriority = "Urgent" | "High" | "Normal" | "Low";

export type ColumnId =
  | "new"
  | "needs-reply"
  | "engineering"
  | "waiting-customer"
  | "sla-risk"
  | "resolved";

export type SlaTier = "critical" | "warning" | "healthy" | "paused" | "met";

export interface SupportAgent {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarRing: string;
}

export interface SupportTicket {
  id: string;
  code: string;
  title: string;
  requester: string;
  priority: TicketPriority;
  assigneeId: string;
  /** Remaining SLA time in minutes (preserved even when paused or met) */
  slaMinutes: number;
  columnId: ColumnId;
  summary?: string;
}

export interface SupportColumnMeta {
  id: ColumnId;
  title: string;
  subtitle: string;
}

export const SUPPORT_AGENTS: SupportAgent[] = [
  {
    id: "maya",
    name: "Maya Ito",
    initials: "MI",
    avatarBg: "bg-rose-600 text-white",
    avatarRing: "ring-rose-200 dark:ring-rose-900",
  },
  {
    id: "omar",
    name: "Omar Haddad",
    initials: "OH",
    avatarBg: "bg-slate-700 text-white",
    avatarRing: "ring-slate-200 dark:ring-slate-700",
  },
  {
    id: "priya",
    name: "Priya Shah",
    initials: "PS",
    avatarBg: "bg-amber-600 text-white",
    avatarRing: "ring-amber-200 dark:ring-amber-900",
  },
  {
    id: "marcus",
    name: "Marcus Chen",
    initials: "MC",
    avatarBg: "bg-zinc-800 text-white",
    avatarRing: "ring-zinc-300 dark:ring-zinc-700",
  },
  {
    id: "elena",
    name: "Elena Torres",
    initials: "ET",
    avatarBg: "bg-teal-600 text-white",
    avatarRing: "ring-teal-200 dark:ring-teal-900",
  },
];

export const AGENT_MAP: Record<string, SupportAgent> = Object.fromEntries(
  SUPPORT_AGENTS.map((a) => [a.id, a])
);

export const INITIAL_COLUMN_ORDER: ColumnId[] = [
  "new",
  "needs-reply",
  "engineering",
  "waiting-customer",
  "sla-risk",
  "resolved",
];

export const COLUMNS_META: Record<ColumnId, SupportColumnMeta> = {
  new: { id: "new", title: "New", subtitle: "New intake" },
  "needs-reply": {
    id: "needs-reply",
    title: "Needs Reply",
    subtitle: "Reply due",
  },
  engineering: {
    id: "engineering",
    title: "Engineering",
    subtitle: "Escalated handoff",
  },
  "waiting-customer": {
    id: "waiting-customer",
    title: "Waiting Customer",
    subtitle: "SLA clock paused",
  },
  "sla-risk": {
    id: "sla-risk",
    title: "SLA Risk",
    subtitle: "Breach imminent",
  },
  resolved: { id: "resolved", title: "Resolved", subtitle: "SLA met" },
};

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: "t-10482",
    code: "SUP-10482",
    title: "Export job stuck after regional data residency switch",
    requester: "Alicia Wong at Northstar Bio",
    priority: "High",
    assigneeId: "maya",
    slaMinutes: 105, // 1h 45m
    columnId: "new",
    summary:
      "EU-to-US tenant export stalls at 68% following residency migration; retries time out on signed bucket handoff.",
  },
  {
    id: "t-10483",
    code: "SUP-10483",
    title: "SSO group mapping not applying to new finance workspace",
    requester: "Jon Bell at Meridian Works",
    priority: "Normal",
    assigneeId: "omar",
    slaMinutes: 200, // 3h 20m
    columnId: "new",
    summary:
      "Okta SAML assertions include finance-approvers claim, but default member role is assigned on first sign-in.",
  },
  {
    id: "t-10451",
    code: "SUP-10451",
    title: "Workspace audit stream missing approval events",
    requester: "Sofia Klein at Aster Capital",
    priority: "High",
    assigneeId: "priya",
    slaMinutes: 52, // 52m
    columnId: "needs-reply",
    summary:
      "SIEM webhook receives login events normally, while policy approval events after 09:00 UTC are absent.",
  },
  {
    id: "t-10459",
    code: "SUP-10459",
    title: "Billing contact cannot download April invoice bundle",
    requester: "Theo Martins at Civic Cloud",
    priority: "Normal",
    assigneeId: "marcus",
    slaMinutes: 245, // 4h 05m
    columnId: "needs-reply",
    summary:
      "PDF zip download returns 403 for delegated billing role when multi-entity consolidation is enabled.",
  },
  {
    id: "t-10466",
    code: "SUP-10466",
    title: "Saved view permissions differ between parent and child teams",
    requester: "Nina Patel at Harbor Grid",
    priority: "Low",
    assigneeId: "elena",
    slaMinutes: 430, // 7h 10m
    columnId: "needs-reply",
    summary:
      "Child workspace viewers can edit shared filter presets inherited from the parent org template.",
  },
  {
    id: "t-10392",
    code: "SUP-10392",
    title: "Webhook retries duplicate seat change events",
    requester: "Iris Novak at LedgerPoint",
    priority: "Urgent",
    assigneeId: "priya",
    slaMinutes: 36, // 36m
    columnId: "engineering",
    summary:
      "Idempotency key regenerates on backoff attempt #2, triggering duplicate provisioning calls downstream.",
  },
  {
    id: "t-10410",
    code: "SUP-10410",
    title: "EU shard search results omit recently migrated projects",
    requester: "Mateo Ruiz at Atlas Legal",
    priority: "High",
    assigneeId: "omar",
    slaMinutes: 135, // 2h 15m
    columnId: "engineering",
    summary:
      "Projects moved onto eu-central-2 do not appear in global search until manual re-indexing finishes.",
  },
  {
    id: "t-10437",
    code: "SUP-10437",
    title: "Confirm SCIM token rotation window for APAC tenant",
    requester: "Grace Liu at Quantix Bank",
    priority: "Normal",
    assigneeId: "maya",
    slaMinutes: 195,
    columnId: "waiting-customer",
    summary:
      "Waiting on customer security team to confirm Saturday 02:00 SGT maintenance window.",
  },
  {
    id: "t-10444",
    code: "SUP-10444",
    title: "Approve temporary allowlist for partner sandbox",
    requester: "Evan Brooks at Fieldstone Labs",
    priority: "Low",
    assigneeId: "elena",
    slaMinutes: 310,
    columnId: "waiting-customer",
    summary:
      "Requested static egress CIDR block from partner ops before enabling sandbox firewall exception.",
  },
  {
    id: "t-10472",
    code: "SUP-10472",
    title: "Production admins locked out after enforced SAML change",
    requester: "Noah Grant at Summit Health",
    priority: "Urgent",
    assigneeId: "marcus",
    slaMinutes: 18, // 18m
    columnId: "sla-risk",
    summary:
      "IdP certificate rolled early; break-glass recovery link requested for two primary org owners.",
  },
  {
    id: "t-10476",
    code: "SUP-10476",
    title: "Regional failover report not visible to compliance team",
    requester: "Leah Stern at BluePeak Energy",
    priority: "High",
    assigneeId: "omar",
    slaMinutes: 41, // 41m
    columnId: "sla-risk",
    summary:
      "Quarterly DR attestation PDF failed to attach to the compliance portal before audit cutoff.",
  },
  {
    id: "t-10370",
    code: "SUP-10370",
    title: "Renewal dashboard showing stale workspace counts",
    requester: "Mira Stone at Oakline Retail",
    priority: "Normal",
    assigneeId: "priya",
    slaMinutes: 240,
    columnId: "resolved",
    summary:
      "Cleared stale billing cache snapshot and verified active seat totals match Stripe subscription.",
  },
  {
    id: "t-10381",
    code: "SUP-10381",
    title: "Partner API key rotation reminder sent to wrong owner",
    requester: "Caleb Reed at Orbit Systems",
    priority: "Low",
    assigneeId: "maya",
    slaMinutes: 360,
    columnId: "resolved",
    summary:
      "Updated service account ownership record and re-issued verified rotation notice.",
  },
];

export function getTicketSlaTier(ticket: SupportTicket): SlaTier {
  if (ticket.columnId === "waiting-customer") return "paused";
  if (ticket.columnId === "resolved") return "met";
  if (ticket.columnId === "sla-risk" || ticket.slaMinutes <= 45) {
    return "critical";
  }
  if (ticket.slaMinutes <= 150) {
    return "warning";
  }
  return "healthy";
}

export function formatSlaDuration(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}
