export type ReleaseTrack = "web" | "ios" | "android" | "marketing"

export interface ReleaseWorkstream {
  id: string
  title: string
  track: ReleaseTrack
  /** YYYY-MM-DD inclusive */
  start: string
  /** YYYY-MM-DD inclusive */
  end: string
  owner: string
  summary: string
}

export interface ReleaseMilestone {
  id: string
  title: string
  track: ReleaseTrack
  /** YYYY-MM-DD */
  date: string
  owner: string
  summary: string
}

export interface FreezeWindow {
  id: string
  label: string
  /** YYYY-MM-DD inclusive */
  start: string
  /** YYYY-MM-DD inclusive */
  end: string
}

export const RELEASE_TODAY_KEY = "2026-10-21"

export const TRACK_META: Record<
  ReleaseTrack,
  {
    label: string
    dot: string
    diamond: string
    bar: string
    badge: string
  }
> = {
  web: {
    label: "Web",
    dot: "bg-[#f05228]",
    diamond: "bg-[#f05228]",
    bar: "bg-[#ffede4]/90 border-[#f49d79] text-zinc-900 hover:bg-[#ffe1d2] dark:bg-orange-950/80 dark:border-orange-700/80 dark:text-orange-100",
    badge: "bg-[#ffede4] text-[#b43817] dark:bg-orange-950 dark:text-orange-200",
  },
  ios: {
    label: "iOS",
    dot: "bg-[#149187]",
    diamond: "bg-[#149187]",
    bar: "bg-[#ddf3f0]/90 border-[#6ec1b9] text-zinc-900 hover:bg-[#ceece8] dark:bg-teal-950/80 dark:border-teal-700/80 dark:text-teal-100",
    badge: "bg-[#ddf3f0] text-[#0e6b64] dark:bg-teal-950 dark:text-teal-200",
  },
  android: {
    label: "Android",
    dot: "bg-[#2c5d73]",
    diamond: "bg-[#2c5d73]",
    bar: "bg-[#dce7ed]/90 border-[#84a6b8] text-zinc-900 hover:bg-[#cedde6] dark:bg-sky-950/80 dark:border-sky-700/80 dark:text-sky-100",
    badge: "bg-[#dce7ed] text-[#1e4354] dark:bg-sky-950 dark:text-sky-200",
  },
  marketing: {
    label: "Marketing",
    dot: "bg-[#eab308]",
    diamond: "bg-[#eab308]",
    bar: "bg-[#fef5d6]/90 border-[#e7c556] text-zinc-900 hover:bg-[#fdedbd] dark:bg-amber-950/80 dark:border-amber-700/80 dark:text-amber-100",
    badge: "bg-[#fef5d6] text-[#8a6500] dark:bg-amber-950 dark:text-amber-200",
  },
}

export const INITIAL_WORKSTREAMS: ReleaseWorkstream[] = [
  // October 2026 (matches reference screenshot exactly)
  {
    id: "w-1",
    title: "Onboarding experiment",
    track: "web",
    start: "2026-09-30",
    end: "2026-10-09",
    owner: "Growth Web",
    summary: "50/50 split test for guided workspace setup and template import.",
  },
  {
    id: "w-2",
    title: "Billing revamp beta",
    track: "web",
    start: "2026-10-05",
    end: "2026-10-16",
    owner: "Monetization",
    summary: "Seat-based usage invoicing rollout for 20% of Pro workspaces.",
  },
  {
    id: "w-3",
    title: "Accessibility audit",
    track: "web",
    start: "2026-10-12",
    end: "2026-10-23",
    owner: "Design Systems",
    summary: "WCAG 2.2 AA contrast, focus trap, and screen-reader pass.",
  },
  {
    id: "w-4",
    title: "App Store review",
    track: "ios",
    start: "2026-10-13",
    end: "2026-10-15",
    owner: "Mobile iOS",
    summary: "Binary submission and review window for iOS 4.2.",
  },
  {
    id: "w-5",
    title: "Docs refresh",
    track: "marketing",
    start: "2026-10-19",
    end: "2026-10-27",
    owner: "DevRel & Docs",
    summary: "Updated API guides, migration notes, and interactive sandboxes.",
  },
  {
    id: "w-6",
    title: "Staged rollout 10% → 100%",
    track: "android",
    start: "2026-10-20",
    end: "2026-10-26",
    owner: "Mobile Android",
    summary: "Gradual Play Store release monitoring crash-free sessions.",
  },
  {
    id: "w-7",
    title: "Widget kit",
    track: "ios",
    start: "2026-10-21",
    end: "2026-11-01",
    owner: "Mobile iOS",
    summary: "Lock-screen and home-screen agenda widgets for iOS 4.3.",
  },
  // November 2026 samples for month navigation
  {
    id: "w-8",
    title: "4.3 GA launch campaign",
    track: "marketing",
    start: "2026-11-02",
    end: "2026-11-10",
    owner: "Product Marketing",
    summary: "Launch blog, customer case studies, and live webinar series.",
  },
  {
    id: "w-9",
    title: "Offline sync v2",
    track: "android",
    start: "2026-11-09",
    end: "2026-11-19",
    owner: "Mobile Android",
    summary: "Background conflict resolution and local cache compaction.",
  },
]

export const INITIAL_MILESTONES: ReleaseMilestone[] = [
  {
    id: "m-1",
    title: "Web 4.2",
    track: "web",
    date: "2026-10-08",
    owner: "Core Web",
    summary: "Production deploy of Web 4.2 with new command bar and table engine.",
  },
  {
    id: "m-2",
    title: "Changelog post",
    track: "marketing",
    date: "2026-10-08",
    owner: "Product Marketing",
    summary: "October release digest email and public changelog announcement.",
  },
  {
    id: "m-3",
    title: "iOS 4.2",
    track: "ios",
    date: "2026-10-16",
    owner: "Mobile iOS",
    summary: "Public App Store release following approval.",
  },
  {
    id: "m-4",
    title: "Android 4.2",
    track: "android",
    date: "2026-10-20",
    owner: "Mobile Android",
    summary: "Initial 10% Play Store production track cut.",
  },
  {
    id: "m-5",
    title: "4.3 public beta",
    track: "web",
    date: "2026-10-30",
    owner: "Core Web",
    summary: "Opt-in beta channel opens for all workspace admins.",
  },
  {
    id: "m-6",
    title: "Web 4.3 GA",
    track: "web",
    date: "2026-11-12",
    owner: "Core Web",
    summary: "General availability rollout across all regions.",
  },
]

export const INITIAL_FREEZE_WINDOWS: FreezeWindow[] = [
  {
    id: "f-1",
    label: "Code freeze",
    start: "2026-10-14",
    end: "2026-10-15",
  },
  {
    id: "f-2",
    label: "Release freeze",
    start: "2026-10-27",
    end: "2026-10-29",
  },
  {
    id: "f-3",
    label: "Holiday freeze",
    start: "2026-11-25",
    end: "2026-11-27",
  },
]
