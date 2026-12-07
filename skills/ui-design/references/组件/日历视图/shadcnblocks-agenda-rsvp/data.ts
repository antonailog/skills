export type RsvpStatus = "yes" | "maybe" | "no" | "pending";
export type EventAccent = "teal" | "amber" | "coral" | "blue" | "violet";

export interface AgendaGuest {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarFg: string;
  status: "organizer" | "going" | "maybe" | "declined" | "pending";
  isSelf?: boolean;
}

export interface AgendaEvent {
  id: string;
  dayOffset: number; // 0 = Today (Wed Oct 21), 1 = Thu Oct 22, etc.
  title: string;
  allDay?: boolean;
  startLabel: string;
  endLabel?: string;
  startMinutes: number; // minutes from midnight, -1 for allDay
  durationMinutes: number;
  location: string;
  isVideo?: boolean;
  meetingUrl?: string;
  recurrence?: string;
  accent: EventAccent;
  rsvp: RsvpStatus;
  description: string;
  guests: AgendaGuest[];
}

export const ANCHOR_DATE = new Date(2026, 9, 21); // Wednesday, October 21, 2026
export const NOW_MINUTES = 10 * 60 + 5; // 10:05am

export const ACCENT_STYLES: Record<
  EventAccent,
  { bar: string; strip: string; headerBg: string; ring: string }
> = {
  amber: {
    bar: "bg-amber-400",
    strip: "bg-amber-400",
    headerBg: "bg-[#fef5d6] dark:bg-amber-950/50",
    ring: "ring-amber-400/40",
  },
  coral: {
    bar: "bg-[#f16334]",
    strip: "bg-[#f16334]",
    headerBg: "bg-[#fbe5da] dark:bg-orange-950/50",
    ring: "ring-orange-400/40",
  },
  teal: {
    bar: "bg-[#0e9384]",
    strip: "bg-[#0e9384]",
    headerBg: "bg-[#d8efe9] dark:bg-teal-950/50",
    ring: "ring-teal-500/40",
  },
  blue: {
    bar: "bg-[#1d5f83]",
    strip: "bg-[#1d5f83]",
    headerBg: "bg-[#dcebf4] dark:bg-sky-950/50",
    ring: "ring-sky-500/40",
  },
  violet: {
    bar: "bg-[#7c5cdb]",
    strip: "bg-[#7c5cdb]",
    headerBg: "bg-[#ebe6fa] dark:bg-violet-950/50",
    ring: "ring-violet-500/40",
  },
};

export const INITIAL_EVENTS: AgendaEvent[] = [
  // Day 0 — Today · Wednesday, October 21
  {
    id: "evt-offsite",
    dayOffset: 0,
    title: "Company offsite",
    allDay: true,
    startLabel: "All day",
    startMinutes: -1,
    durationMinutes: 480,
    location: "Lakehouse retreat",
    accent: "amber",
    rsvp: "yes",
    description:
      "Annual cross-functional planning summit by the lake. Breakfast opens at 8:30am; breakout sessions start promptly at 10am.",
    guests: [
      {
        id: "g-you-1",
        name: "You",
        initials: "YO",
        avatarBg: "#18181b",
        avatarFg: "#fafafa",
        status: "going",
        isSelf: true,
      },
      {
        id: "g-ilze-1",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#f97316",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-jack-1",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0284c7",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },
  {
    id: "evt-standup-0",
    dayOffset: 0,
    title: "Design standup",
    startLabel: "9am",
    endLabel: "9:15am",
    startMinutes: 9 * 60,
    durationMinutes: 15,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/design-standup",
    recurrence: "Weekdays",
    accent: "coral",
    rsvp: "yes",
    description:
      "Quick 15-minute check-in on active Figma branches, handoff blockers, and prototype reviews.",
    guests: [
      {
        id: "g-jack-2",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0284c7",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-kim-2",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#64748b",
        avatarFg: "#ffffff",
        status: "going",
      },
      {
        id: "g-yuki-2",
        name: "Yuki Tanaka",
        initials: "YT",
        avatarBg: "#db2777",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },
  {
    id: "evt-brand-review",
    dayOffset: 0,
    title: "Brand refresh review",
    startLabel: "11am",
    endLabel: "12pm",
    startMinutes: 11 * 60,
    durationMinutes: 60,
    location: "Room 3 · Level 2",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/brand-refresh",
    accent: "teal",
    rsvp: "pending",
    description:
      "Walk through the new logo lockups, color tokens, and the homepage hero. Bring feedback on the type scale.",
    guests: [
      {
        id: "g-ilze-3",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-jack-3",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "going",
      },
      {
        id: "g-kim-3",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#64748b",
        avatarFg: "#ffffff",
        status: "going",
      },
      {
        id: "g-yuki-3",
        name: "Yuki Tanaka",
        initials: "YT",
        avatarBg: "#1e293b",
        avatarFg: "#ffffff",
        status: "declined",
      },
      {
        id: "g-tariq-3",
        name: "Tariq Mansour",
        initials: "TM",
        avatarBg: "#7c3aed",
        avatarFg: "#ffffff",
        status: "maybe",
      },
    ],
  },
  {
    id: "evt-lunch-kim",
    dayOffset: 0,
    title: "Lunch with Kim",
    startLabel: "12:30pm",
    endLabel: "1:30pm",
    startMinutes: 12 * 60 + 30,
    durationMinutes: 60,
    location: "Corner Deli",
    accent: "blue",
    rsvp: "yes",
    description:
      "Catch up on Q4 design systems roadmap and grab sandwiches at the deli down the block.",
    guests: [
      {
        id: "g-kim-4",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#475569",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-you-4",
        name: "You",
        initials: "YO",
        avatarBg: "#18181b",
        avatarFg: "#fafafa",
        status: "going",
        isSelf: true,
      },
    ],
  },
  {
    id: "evt-hiring-sync",
    dayOffset: 0,
    title: "Hiring sync",
    startLabel: "3pm",
    endLabel: "3:30pm",
    startMinutes: 15 * 60,
    durationMinutes: 30,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/hiring-sync",
    accent: "amber",
    rsvp: "maybe",
    description:
      "Calibrate rubric notes for the two Staff Design Engineer finalists before Friday debriefs.",
    guests: [
      {
        id: "g-tariq-5",
        name: "Tariq Mansour",
        initials: "TM",
        avatarBg: "#7c3aed",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-ilze-5",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },

  // Day 1 — Tomorrow · Thursday, October 22
  {
    id: "evt-standup-1",
    dayOffset: 1,
    title: "Design standup",
    startLabel: "9am",
    endLabel: "9:15am",
    startMinutes: 9 * 60,
    durationMinutes: 15,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/design-standup",
    recurrence: "Weekdays",
    accent: "coral",
    rsvp: "yes",
    description:
      "Daily sync on UI polish, QA tickets, and component tokens ahead of the milestone freeze.",
    guests: [
      {
        id: "g-jack-6",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-you-6",
        name: "You",
        initials: "YO",
        avatarBg: "#18181b",
        avatarFg: "#fafafa",
        status: "going",
        isSelf: true,
      },
    ],
  },
  {
    id: "evt-quarterly-planning",
    dayOffset: 1,
    title: "Quarterly planning",
    startLabel: "1pm",
    endLabel: "3pm",
    startMinutes: 13 * 60,
    durationMinutes: 120,
    location: "Boardroom",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/q4-planning",
    accent: "teal",
    rsvp: "pending",
    description:
      "Lock in Q4 product bets, staffing allocations, and launch dates across core platform squads.",
    guests: [
      {
        id: "g-ilze-7",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-jack-7",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "going",
      },
      {
        id: "g-kim-7",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#475569",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },

  // Day 2 — Friday, October 23
  {
    id: "evt-demo-day",
    dayOffset: 2,
    title: "Product demo & showcase",
    startLabel: "2pm",
    endLabel: "3pm",
    startMinutes: 14 * 60,
    durationMinutes: 60,
    location: "Atrium · Level 1",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/friday-demos",
    accent: "blue",
    rsvp: "yes",
    description:
      "Bi-weekly 5-minute lightning demos from every team. Sign up in the shared doc before noon.",
    guests: [
      {
        id: "g-yuki-8",
        name: "Yuki Tanaka",
        initials: "YT",
        avatarBg: "#1e293b",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-kim-8",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#475569",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },

  // Day 3 — Saturday, October 24
  {
    id: "evt-community-coffee",
    dayOffset: 3,
    title: "Designers morning coffee",
    startLabel: "10am",
    endLabel: "11:30am",
    startMinutes: 10 * 60,
    durationMinutes: 90,
    location: "Sightglass Roasters",
    accent: "amber",
    rsvp: "yes",
    description:
      "Casual weekend espresso meetup with local product designers and creative coders.",
    guests: [
      {
        id: "g-ilze-9",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "organizer",
      },
    ],
  },

  // Day 5 — Monday, October 26
  {
    id: "evt-sprint-kickoff",
    dayOffset: 5,
    title: "Sprint 14 kickoff",
    startLabel: "10am",
    endLabel: "10:45am",
    startMinutes: 10 * 60,
    durationMinutes: 45,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/sprint-14",
    accent: "coral",
    rsvp: "yes",
    description:
      "Review sprint commitments, assign owners for P0 bugs, and confirm QA windows.",
    guests: [
      {
        id: "g-jack-10",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-tariq-10",
        name: "Tariq Mansour",
        initials: "TM",
        avatarBg: "#7c3aed",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },
  {
    id: "evt-customer-advisory",
    dayOffset: 5,
    title: "Customer advisory call",
    startLabel: "2pm",
    endLabel: "3pm",
    startMinutes: 14 * 60,
    durationMinutes: 60,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/cab-oct",
    accent: "amber",
    rsvp: "pending",
    description:
      "Preview upcoming enterprise calendar features with 4 design-partner accounts and gather prioritization feedback.",
    guests: [
      {
        id: "g-ilze-11",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-yuki-11",
        name: "Yuki Tanaka",
        initials: "YT",
        avatarBg: "#1e293b",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },

  // Day 7 — Wednesday, October 28
  {
    id: "evt-a11y-audit",
    dayOffset: 7,
    title: "Accessibility & keyboard audit",
    startLabel: "11am",
    endLabel: "12pm",
    startMinutes: 11 * 60,
    durationMinutes: 60,
    location: "Room 2 · Level 3",
    accent: "teal",
    rsvp: "yes",
    description:
      "Verify focus traps, roving tabindex, and screen-reader announcements across the new date strip.",
    guests: [
      {
        id: "g-kim-12",
        name: "Kim Jihoon",
        initials: "KJ",
        avatarBg: "#475569",
        avatarFg: "#ffffff",
        status: "organizer",
      },
    ],
  },

  // Day 8 — Thursday, October 29
  {
    id: "evt-hackathon",
    dayOffset: 8,
    title: "AI Prototype Hackathon",
    allDay: true,
    startLabel: "All day",
    startMinutes: -1,
    durationMinutes: 480,
    location: "Main Studio · Floor 4",
    accent: "amber",
    rsvp: "yes",
    description:
      "Full-day internal build jam exploring generative UI, scheduling assistants, and micro-interactions.",
    guests: [
      {
        id: "g-tariq-13",
        name: "Tariq Mansour",
        initials: "TM",
        avatarBg: "#7c3aed",
        avatarFg: "#ffffff",
        status: "organizer",
      },
      {
        id: "g-jack-13",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "going",
      },
      {
        id: "g-ilze-13",
        name: "Ilze Pērkone",
        initials: "IP",
        avatarBg: "#ea580c",
        avatarFg: "#ffffff",
        status: "going",
      },
    ],
  },

  // Day 10 — Saturday, October 31
  {
    id: "evt-release-cut",
    dayOffset: 10,
    title: "v2.4 Release wrap-up",
    startLabel: "11am",
    endLabel: "11:45am",
    startMinutes: 11 * 60,
    durationMinutes: 45,
    location: "Video call",
    isVideo: true,
    meetingUrl: "https://meet.acme.dev/release-24",
    accent: "coral",
    rsvp: "yes",
    description:
      "Final smoke-test signoff and changelog review before pushing the October release.",
    guests: [
      {
        id: "g-jack-14",
        name: "Jack Walsh",
        initials: "JW",
        avatarBg: "#0369a1",
        avatarFg: "#ffffff",
        status: "organizer",
      },
    ],
  },
];
