export type IssueStatus = "review" | "todo" | "backlog" | "done";

export type SortOrder = "newest" | "oldest" | "unread-first";

export type ActorId = "jack" | "ilze" | "vernon" | "lin" | "rajesh" | "elena";

export interface DetailBullet {
  title: string;
  body: string;
}

export interface DetailSection {
  heading: string;
  items: DetailBullet[];
}

export interface InboxNotification {
  id: string;
  issueId: string;
  title: string;
  snippet: string;
  unread: boolean;
  status: IssueStatus;
  statusLabel: string;
  eventType: string;
  actorId: ActorId;
  actorName: string;
  timeLabel: string;
  hoursAgo: number;
  workspaceContext: string;
  lead: string;
  sections: DetailSection[];
}

export const INITIAL_NOTIFICATIONS: InboxNotification[] = [
  {
    id: "notif-1",
    issueId: "RFC-101",
    title: "Finalize issue timeline architecture",
    snippet: "Jack attached the revised rollout map",
    unread: true,
    status: "review",
    statusLabel: "Review",
    eventType: "Attachment",
    actorId: "jack",
    actorName: "Jack Alvarez",
    timeLabel: "10h",
    hoursAgo: 10,
    workspaceContext: "Project issue in review for the Renewal Forecast Console workspace.",
    lead: "The updated rollout map splits timeline hydration from filter queries so large roadmap views stay responsive on initial paint.",
    sections: [
      {
        heading: "What changed",
        items: [
          {
            title: "Revised rollout milestones attached",
            body: "Phase 1 ships read-only milestone tracks while Phase 2 introduces inline dependency connectors behind a workspace flag.",
          },
          {
            title: "Timeline store decoupled from sidebar filters",
            body: "Zoom level and pan offset now persist independently from active table or board filter predicates.",
          },
        ],
      },
      {
        heading: "What to verify",
        items: [
          {
            title: "Quarter boundary snapping",
            body: "Confirm fiscal quarter markers align with the new virtualized column widths across 1280px and 1440px viewports.",
          },
          {
            title: "Rollout fallback path",
            body: "Verify workspaces without timeline permissions fall back cleanly to the standard list view.",
          },
        ],
      },
      {
        heading: "Notes for the handoff",
        items: [
          {
            title: "Link the rollout PDF in release notes",
            body: "Engineering leads asked to keep the phase boundary table visible during launch sign-off.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-2",
    issueId: "RFC-101",
    title: "Finalize issue timeline architecture",
    snippet: "Ilze mentioned the dependency map in the launch handoff thread",
    unread: false,
    status: "review",
    statusLabel: "Review",
    eventType: "Mention",
    actorId: "ilze",
    actorName: "Ilze Ozola",
    timeLabel: "1w",
    hoursAgo: 168,
    workspaceContext: "Project issue in review for the Renewal Forecast Console workspace.",
    lead: "Ilze referenced the cross-team dependency map so release owners can trace which milestone blocks the Q4 timeline beta.",
    sections: [
      {
        heading: "Mention context",
        items: [
          {
            title: "Dependency map linked in launch handoff",
            body: "Highlighted the blocker relationship between timeline virtualization and saved view filter serialization.",
          },
          {
            title: "Open question on read-only guests",
            body: "Asked whether guest reviewers should see upstream dependency arrows or only direct milestone dates.",
          },
        ],
      },
      {
        heading: "Next steps",
        items: [
          {
            title: "Confirm guest visibility rule",
            body: "Align with product permissions before freezing the Phase 1 spec.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-3",
    issueId: "RFC-102",
    title: "Review gantt interaction states",
    snippet: "Interaction states renamed for the Gantt review",
    unread: true,
    status: "todo",
    statusLabel: "Todo",
    eventType: "Update",
    actorId: "ilze",
    actorName: "Ilze Ozola",
    timeLabel: "1d",
    hoursAgo: 24,
    workspaceContext: "Project issue queued for design review in the Renewal Forecast Console workspace.",
    lead: "Hover, drag-preview, and resize-handle state names were standardized so design specs and React state hooks share one vocabulary.",
    sections: [
      {
        heading: "What changed",
        items: [
          {
            title: "Unified bar interaction tokens",
            body: "Renamed active-drag and ghost-anchor states to dragging, snapping, and committed across the Gantt spec.",
          },
          {
            title: "Edge resize focus ring",
            body: "Keyboard users can now tab to start and end handles and nudge dates by one day with arrow keys.",
          },
        ],
      },
      {
        heading: "What to verify",
        items: [
          {
            title: "Contrast in dark and light themes",
            body: "Check that snapping guide lines stay legible over both weekend shading and quarter dividers.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-4",
    issueId: "RFC-103",
    title: "Sync issue filters with project views",
    snippet: "Filters now match the saved project view rules",
    unread: true,
    status: "review",
    statusLabel: "Review",
    eventType: "Status change",
    actorId: "vernon",
    actorName: "Vernon Desilets",
    timeLabel: "2d",
    hoursAgo: 48,
    workspaceContext: "Project issue in review for the Renewal Forecast Console workspace.",
    lead: "Saved project views and spreadsheet filters now need to tell the same story, otherwise triage changes depending on where the team opens the issue.",
    sections: [
      {
        heading: "What changed",
        items: [
          {
            title: "Saved view rules now drive the toolbar",
            body: "The spreadsheet filter state resolves from the same project view rules used elsewhere in the workspace.",
          },
          {
            title: "Display controls are synced",
            body: "Toolbar filters and issue view settings now move together instead of drifting per surface.",
          },
        ],
      },
      {
        heading: "What to verify",
        items: [
          {
            title: "Workspace cache edge case",
            body: "Vernon flagged one cache path that still needs a final browser pass before the review note goes out.",
          },
          {
            title: "Cross-surface consistency",
            body: "Confirm the inbox summary, spreadsheet state, and saved view all show the same filtered issue set.",
          },
        ],
      },
      {
        heading: "Notes for the handoff",
        items: [
          {
            title: "Mention the saved view source",
            body: "Any release note should call out that filters are now inherited from project views, not duplicated locally.",
          },
          {
            title: "Keep the QA note short",
            body: "One sentence on the fixed edge case is enough once the browser verification lands.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-5",
    issueId: "RFC-103",
    title: "Sync issue filters with project views",
    snippet: "Vernon flagged one workspace filter edge case before sign-off",
    unread: false,
    status: "review",
    statusLabel: "Review",
    eventType: "Comment",
    actorId: "vernon",
    actorName: "Vernon Desilets",
    timeLabel: "3d",
    hoursAgo: 72,
    workspaceContext: "Project issue in review for the Renewal Forecast Console workspace.",
    lead: "Switching between two saved views that share the same owner filter briefly showed stale counts from the previous workspace cache entry.",
    sections: [
      {
        heading: "Edge case details",
        items: [
          {
            title: "Cache key omitted view revision",
            body: "Including the saved view revision hash in the filter memo key resolves the stale count flicker.",
          },
          {
            title: "Regression test added",
            body: "Added a rapid tab-switch scenario covering consecutive filter updates under simulated network latency.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-6",
    issueId: "RFC-104",
    title: "Document drag and resize behavior",
    snippet: "Lín asked for one more resize edge case",
    unread: false,
    status: "backlog",
    statusLabel: "Backlog",
    eventType: "Comment",
    actorId: "lin",
    actorName: "Lín Chen",
    timeLabel: "4d",
    hoursAgo: 96,
    workspaceContext: "Project issue in backlog for the Renewal Forecast Console workspace.",
    lead: "Lín requested explicit documentation for minimum bar duration when dragging the left handle past the right boundary.",
    sections: [
      {
        heading: "Requested additions",
        items: [
          {
            title: "Zero-duration clamp behavior",
            body: "Document that dragging the start date past the due date clamps to a single-day span instead of inverting dates.",
          },
          {
            title: "Pointer cancel recovery",
            body: "Specify how Escape or window blur restores the original date range without firing a mutation.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-7",
    issueId: "RFC-105",
    title: "Create empty and loading timeline states",
    snippet: "Empty-state copy is ready for timeline QA",
    unread: false,
    status: "todo",
    statusLabel: "Todo",
    eventType: "Update",
    actorId: "rajesh",
    actorName: "Rajesh Patel",
    timeLabel: "6d",
    hoursAgo: 144,
    workspaceContext: "Project issue in todo for the Renewal Forecast Console workspace.",
    lead: "Final microcopy for zero-issue timelines and filtered-out empty ranges has been signed off by content design.",
    sections: [
      {
        heading: "What changed",
        items: [
          {
            title: "Distinct empty vs filtered copy",
            body: "Separated first-run timeline guidance from active filter reset prompts so users never hit a dead end.",
          },
          {
            title: "Reduced-motion skeleton shimmer",
            body: "Static subtle surface fills replace shimmer sweeps when prefers-reduced-motion is enabled.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-8",
    issueId: "RFC-105",
    title: "Create empty and loading timeline states",
    snippet: "Rajesh reopened the loading skeleton review after visual drift",
    unread: true,
    status: "todo",
    statusLabel: "Todo",
    eventType: "Status change",
    actorId: "rajesh",
    actorName: "Rajesh Patel",
    timeLabel: "1w",
    hoursAgo: 172,
    workspaceContext: "Project issue in todo for the Renewal Forecast Console workspace.",
    lead: "Row height in the loading skeleton drifted by 4px after the compact density update, causing a visible layout shift on hydration.",
    sections: [
      {
        heading: "What to verify",
        items: [
          {
            title: "Match compact row metrics",
            body: "Update skeleton row height from 44px to 40px and align left rail avatar placeholders with real issue rows.",
          },
          {
            title: "Zero cumulative layout shift",
            body: "Confirm transitioning from skeleton to loaded timeline causes no vertical jump in the header or scroll container.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-9",
    issueId: "RFC-106",
    title: "Add mock dependencies and handoff notes",
    snippet: "Handoff notes accepted by release owner",
    unread: false,
    status: "done",
    statusLabel: "Done",
    eventType: "Completed",
    actorId: "vernon",
    actorName: "Vernon Desilets",
    timeLabel: "1w",
    hoursAgo: 180,
    workspaceContext: "Completed project issue for the Renewal Forecast Console workspace.",
    lead: "Fixture datasets and release handoff notes were approved and merged into the staging seed script.",
    sections: [
      {
        heading: "Summary",
        items: [
          {
            title: "Realistic dependency fixtures",
            body: "Seeded 24 linked issues across three quarters so QA can exercise critical-path highlighting without manual setup.",
          },
          {
            title: "Release checklist signed off",
            body: "All migration caveats and rollback steps are archived in the workspace changelog.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-10",
    issueId: "RFC-107",
    title: "Polish the quarter view density",
    snippet: "Quarter density review is waiting on screenshots",
    unread: true,
    status: "review",
    statusLabel: "Review",
    eventType: "Review requested",
    actorId: "elena",
    actorName: "Elena Brooks",
    timeLabel: "1w",
    hoursAgo: 192,
    workspaceContext: "Project issue in review for the Renewal Forecast Console workspace.",
    lead: "Compact quarter columns look sharper after tightening horizontal padding, and design needs side-by-side before/after captures.",
    sections: [
      {
        heading: "What changed",
        items: [
          {
            title: "Tightened quarter grid rhythm",
            body: "Adjusted month sub-column spacing and truncated long milestone labels with an accessible hover tooltip.",
          },
        ],
      },
      {
        heading: "What to verify",
        items: [
          {
            title: "Attach light and dark screenshots",
            body: "Capture 1280px desktop and split-pane widths before merging into the release candidate.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-11",
    issueId: "RFC-108",
    title: "Prepare issue calendar follow-up screen",
    snippet: "Calendar follow-up screen was added to backlog",
    unread: false,
    status: "backlog",
    statusLabel: "Backlog",
    eventType: "Backlog",
    actorId: "vernon",
    actorName: "Vernon Desilets",
    timeLabel: "2w",
    hoursAgo: 336,
    workspaceContext: "Project issue in backlog for the Renewal Forecast Console workspace.",
    lead: "Scoped the monthly calendar view as a follow-up milestone so teams can inspect due dates alongside sprint boundaries.",
    sections: [
      {
        heading: "Planned scope",
        items: [
          {
            title: "Reuse shared filter bar",
            body: "Calendar view will consume the unified saved-view filter state introduced in RFC-103.",
          },
          {
            title: "Month and two-week modes",
            body: "Start with read-only issue chips and quick preview drawers before enabling drag-to-reschedule.",
          },
        ],
      },
    ],
  },
  {
    id: "notif-12",
    issueId: "RFC-108",
    title: "Prepare issue calendar follow-up screen",
    snippet: "Vernon attached the first follow-up screen checklist",
    unread: false,
    status: "backlog",
    statusLabel: "Backlog",
    eventType: "Attachment",
    actorId: "vernon",
    actorName: "Vernon Desilets",
    timeLabel: "2w",
    hoursAgo: 348,
    workspaceContext: "Project issue in backlog for the Renewal Forecast Console workspace.",
    lead: "Attached the initial engineering checklist covering timezone normalization, all-day spans, and keyboard day navigation.",
    sections: [
      {
        heading: "Checklist highlights",
        items: [
          {
            title: "Workspace timezone consistency",
            body: "Ensure issue due dates render identically for distributed reviewers regardless of local browser offset.",
          },
          {
            title: "Overflow popover on dense days",
            body: "Cap inline issue chips at three per day cell with a clean '+N more' disclosure trigger.",
          },
        ],
      },
    ],
  },
];
