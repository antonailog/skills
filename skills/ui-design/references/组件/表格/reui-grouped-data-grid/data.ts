export type RoadmapStage = "Backlog" | "To Do" | "In Progress" | "Done"
export type RoadmapSignal = "Queued" | "On track" | "At risk" | "Blocked" | "Done"
export type RoadmapIconKey =
  | "sparkles"
  | "card"
  | "book"
  | "bot"
  | "shield"
  | "bell"
  | "mobile"
  | "database"

export interface OwnerMember {
  id: string
  name: string
  initials: string
  bg: string
  fg: string
}

export interface RoadmapTask {
  id: string
  key: string
  title: string
  context: string
  stage: RoadmapStage
  icon: RoadmapIconKey
  owners: OwnerMember[]
  label: string
  labelColor: string
  dueDate: string
  completion: number | null
  signal: RoadmapSignal
}

export const OWNERS: Record<string, OwnerMember> = {
  elena: { id: "elena", name: "Elena Rostova", initials: "ER", bg: "bg-indigo-100 dark:bg-indigo-950", fg: "text-indigo-700 dark:text-indigo-300" },
  marcus: { id: "marcus", name: "Marcus Vance", initials: "MV", bg: "bg-amber-100 dark:bg-amber-950", fg: "text-amber-800 dark:text-amber-300" },
  priya: { id: "priya", name: "Priya Nair", initials: "PN", bg: "bg-emerald-100 dark:bg-emerald-950", fg: "text-emerald-700 dark:text-emerald-300" },
  liam: { id: "liam", name: "Liam O'Connor", initials: "LO", bg: "bg-sky-100 dark:bg-sky-950", fg: "text-sky-700 dark:text-sky-300" },
  hana: { id: "hana", name: "Hana Sato", initials: "HS", bg: "bg-rose-100 dark:bg-rose-950", fg: "text-rose-700 dark:text-rose-300" },
  noah: { id: "noah", name: "Noah Kim", initials: "NK", bg: "bg-violet-100 dark:bg-violet-950", fg: "text-violet-700 dark:text-violet-300" },
  clara: { id: "clara", name: "Clara Ruiz", initials: "CR", bg: "bg-teal-100 dark:bg-teal-950", fg: "text-teal-700 dark:text-teal-300" },
}

export const STAGE_META: Record<
  RoadmapStage,
  { dotClass: string; description: string }
> = {
  Backlog: {
    dotClass: "bg-neutral-400",
    description: "Ideas waiting for product shaping",
  },
  "To Do": {
    dotClass: "bg-amber-400",
    description: "Scoped work ready for owners",
  },
  "In Progress": {
    dotClass: "bg-sky-500",
    description: "Active delivery with review signals",
  },
  Done: {
    dotClass: "bg-emerald-500",
    description: "Recently shipped and verified work",
  },
}

export const STAGE_ORDER: RoadmapStage[] = ["Backlog", "To Do", "In Progress", "Done"]

export const LABEL_DOT_MAP: Record<string, string> = {
  Adoption: "bg-neutral-800 dark:bg-neutral-200",
  Revenue: "bg-emerald-500",
  Knowledge: "bg-violet-500",
  "AI Quality": "bg-indigo-500",
  Access: "bg-rose-500",
  Messaging: "bg-amber-400",
  Mobile: "bg-purple-500",
  Workflow: "bg-neutral-700 dark:bg-neutral-300",
  Insights: "bg-slate-600 dark:bg-slate-300",
  Reliability: "bg-teal-500",
}

export const INITIAL_TASKS: RoadmapTask[] = [
  // Backlog (6)
  {
    id: "t-1",
    key: "RM-101",
    title: "Draft first-run board tips",
    context: "Inline contextual prompts for new workspaces with zero columns configured.",
    stage: "Backlog",
    icon: "sparkles",
    owners: [OWNERS.elena, OWNERS.marcus],
    label: "Adoption",
    labelColor: LABEL_DOT_MAP.Adoption,
    dueDate: "22 Dec",
    completion: 18,
    signal: "Queued",
  },
  {
    id: "t-2",
    key: "RM-102",
    title: "Map invoice retries to health cards",
    context: "Surface failed renewal attempts inside account health summary panels.",
    stage: "Backlog",
    icon: "card",
    owners: [OWNERS.priya],
    label: "Revenue",
    labelColor: LABEL_DOT_MAP.Revenue,
    dueDate: "03 Mar",
    completion: 34,
    signal: "At risk",
  },
  {
    id: "t-3",
    key: "RM-103",
    title: "Guard archived pages",
    context: "Prevent stale wiki links from leaking into assistant retrieval snippets.",
    stage: "Backlog",
    icon: "book",
    owners: [OWNERS.marcus],
    label: "Knowledge",
    labelColor: LABEL_DOT_MAP.Knowledge,
    dueDate: "18 Aug",
    completion: 12,
    signal: "Queued",
  },
  {
    id: "t-4",
    key: "RM-104",
    title: "Audit assistant fallback prompts for unsupported locales",
    context: "Evaluate refusal phrasing and language retention across 14 regions.",
    stage: "Backlog",
    icon: "bot",
    owners: [OWNERS.liam, OWNERS.elena],
    label: "AI Quality",
    labelColor: LABEL_DOT_MAP["AI Quality"],
    dueDate: "29 Nov",
    completion: 42,
    signal: "On track",
  },
  {
    id: "t-5",
    key: "RM-105",
    title: "Scope vendor admin roles",
    context: "Separate temporary external contractor permissions from org admins.",
    stage: "Backlog",
    icon: "shield",
    owners: [OWNERS.noah, OWNERS.clara],
    label: "Access",
    labelColor: LABEL_DOT_MAP.Access,
    dueDate: "14 Jan",
    completion: 9,
    signal: "Blocked",
  },
  {
    id: "t-6",
    key: "RM-106",
    title: "Define regional quiet hours for digest notifications",
    context: "Respect local timezone mute windows before queuing daily summary emails.",
    stage: "Backlog",
    icon: "bell",
    owners: [],
    label: "Messaging",
    labelColor: LABEL_DOT_MAP.Messaging,
    dueDate: "11 Feb",
    completion: null,
    signal: "Queued",
  },

  // To Do (5)
  {
    id: "t-7",
    key: "RM-107",
    title: "Prototype mobile composer",
    context: "Compact sheet toolbar with quick mention picker and attachment strip.",
    stage: "To Do",
    icon: "mobile",
    owners: [OWNERS.liam],
    label: "Mobile",
    labelColor: LABEL_DOT_MAP.Mobile,
    dueDate: "27 Apr",
    completion: 46,
    signal: "On track",
  },
  {
    id: "t-8",
    key: "RM-108",
    title: "Connect revenue alerts to renewals",
    context: "Trigger Slack digest when high-ACV accounts drop below 60% seat usage.",
    stage: "To Do",
    icon: "card",
    owners: [OWNERS.priya, OWNERS.elena],
    label: "Revenue",
    labelColor: LABEL_DOT_MAP.Revenue,
    dueDate: "14 Oct",
    completion: 58,
    signal: "At risk",
  },
  {
    id: "t-9",
    key: "RM-109",
    title: "Write handoff checklist for knowledge base imports",
    context: "Standardize post-migration broken link audit and permission signoff.",
    stage: "To Do",
    icon: "book",
    owners: [OWNERS.marcus, OWNERS.noah],
    label: "Workflow",
    labelColor: LABEL_DOT_MAP.Workflow,
    dueDate: "30 Sep",
    completion: 37,
    signal: "Queued",
  },
  {
    id: "t-10",
    key: "RM-110",
    title: "Separate SSO exception review from the access queue",
    context: "Route SAML certificate overrides to security reviewers with 4h SLA.",
    stage: "To Do",
    icon: "shield",
    owners: [OWNERS.hana, OWNERS.clara, OWNERS.noah],
    label: "Access",
    labelColor: LABEL_DOT_MAP.Access,
    dueDate: "08 May",
    completion: 29,
    signal: "Blocked",
  },
  {
    id: "t-11",
    key: "RM-111",
    title: "Preview announcement routing",
    context: "Dry-run audience estimator showing exact workspace members before send.",
    stage: "To Do",
    icon: "bell",
    owners: [OWNERS.elena],
    label: "Messaging",
    labelColor: LABEL_DOT_MAP.Messaging,
    dueDate: "21 Jul",
    completion: 51,
    signal: "On track",
  },

  // In Progress (5)
  {
    id: "t-12",
    key: "RM-112",
    title: "Tune citation scoring for generated release notes",
    context: "Raise source grounding threshold and prune low-confidence PR links.",
    stage: "In Progress",
    icon: "bot",
    owners: [OWNERS.clara, OWNERS.marcus],
    label: "AI Quality",
    labelColor: LABEL_DOT_MAP["AI Quality"],
    dueDate: "19 Dec",
    completion: 76,
    signal: "On track",
  },
  {
    id: "t-13",
    key: "RM-113",
    title: "Ship onboarding status badges",
    context: "Display live setup milestones in workspace sidebar for first 14 days.",
    stage: "In Progress",
    icon: "sparkles",
    owners: [OWNERS.elena, OWNERS.liam],
    label: "Adoption",
    labelColor: LABEL_DOT_MAP.Adoption,
    dueDate: "25 Aug",
    completion: 88,
    signal: "On track",
  },
  {
    id: "t-14",
    key: "RM-114",
    title: "Review swipe-to-archive recovery",
    context: "Ensure undo toast remains accessible during rapid gesture triage.",
    stage: "In Progress",
    icon: "mobile",
    owners: [OWNERS.hana, OWNERS.noah],
    label: "Mobile",
    labelColor: LABEL_DOT_MAP.Mobile,
    dueDate: "02 Nov",
    completion: 67,
    signal: "At risk",
  },
  {
    id: "t-15",
    key: "RM-115",
    title: "Show warehouse lag in ops dashboards",
    context: "Highlight sync latency spikes above 5 minutes on executive metric cards.",
    stage: "In Progress",
    icon: "database",
    owners: [],
    label: "Insights",
    labelColor: LABEL_DOT_MAP.Insights,
    dueDate: "06 Jun",
    completion: 41,
    signal: "Blocked",
  },
  {
    id: "t-16",
    key: "RM-116",
    title: "Clarify webhook retry copy",
    context: "Explain exponential backoff intervals and dead-letter replay steps clearly.",
    stage: "In Progress",
    icon: "bell",
    owners: [OWNERS.priya, OWNERS.elena],
    label: "Reliability",
    labelColor: LABEL_DOT_MAP.Reliability,
    dueDate: "03 Apr",
    completion: 82,
    signal: "On track",
  },

  // Done (3)
  {
    id: "t-17",
    key: "RM-117",
    title: "Publish renewal alert audit trail",
    context: "Log every notification dispatch and owner acknowledgement in billing history.",
    stage: "Done",
    icon: "card",
    owners: [OWNERS.priya, OWNERS.elena],
    label: "Revenue",
    labelColor: LABEL_DOT_MAP.Revenue,
    dueDate: "18 Mar",
    completion: 100,
    signal: "Done",
  },
  {
    id: "t-18",
    key: "RM-118",
    title: "Launch knowledge import validator",
    context: "Pre-flight markdown and Notion zip checks before creating workspace pages.",
    stage: "Done",
    icon: "book",
    owners: [OWNERS.marcus, OWNERS.clara],
    label: "Knowledge",
    labelColor: LABEL_DOT_MAP.Knowledge,
    dueDate: "26 Mar",
    completion: 100,
    signal: "Done",
  },
  {
    id: "t-19",
    key: "RM-119",
    title: "Release mobile undo affordance",
    context: "Persistent 5-second undo bar with haptic confirmation on iOS and Android.",
    stage: "Done",
    icon: "mobile",
    owners: [OWNERS.liam, OWNERS.hana],
    label: "Mobile",
    labelColor: LABEL_DOT_MAP.Mobile,
    dueDate: "12 Apr",
    completion: 100,
    signal: "Done",
  },
]
