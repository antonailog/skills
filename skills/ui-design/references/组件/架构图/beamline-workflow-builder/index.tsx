// 自建仿制：参考 https://beamline.io/components/workflow-builder，不是原作代码
// 实现：Beamline UI 暗色点阵无代码条件分支工作流构建器（左侧多工作流切换栏、Build/Runs/Changes 页签、On/Off 开关、Test run 逐步执行高亮、Publish 发布升级、可交互 If/else 条件胶囊与分支追加步骤）
import * as React from "react";
import {
  ArrowDown,
  Check,
  CheckCircle2,
  Clock,
  FlaskConical,
  GitBranch,
  Inbox,
  MessageSquare,
  PanelLeft,
  Plus,
  Upload,
  Workflow,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./beamline-workflow-builder.css";

type WorkflowStatus = "Live" | "Paused" | "Draft";
type TabKey = "build" | "runs" | "changes";

interface ConditionRow {
  conjunction: "If" | "and";
  field: string;
  operator: string;
  value: string;
  valueOptions: string[];
}

interface BranchStep {
  id: string;
  kind: "Action" | "Wait";
  icon: "inbox" | "message" | "clock";
  title: string;
  subtitle?: string;
}

interface RunEntry {
  id: string;
  actor: string;
  branch: "Yes" | "No";
  duration: string;
  timeAgo: string;
  status: "Succeeded" | "Matched No";
}

interface WorkflowDef {
  id: string;
  name: string;
  status: WorkflowStatus;
  version: number;
  enabled: boolean;
  triggerTitle: string;
  triggerSubtitle: string;
  conditionTitle: string;
  conditions: ConditionRow[];
  yesSteps: BranchStep[];
  noSteps: BranchStep[];
  runs: RunEntry[];
  draftChanges: string[];
}

const INITIAL_WORKFLOWS: WorkflowDef[] = [
  {
    id: "enterprise-routing",
    name: "Enterprise ticket routing",
    status: "Live",
    version: 3,
    enabled: true,
    triggerTitle: "A ticket is created",
    triggerSubtitle: "From email, chat, the help widget or a call note.",
    conditionTitle: "Enterprise-sized customer?",
    conditions: [
      {
        conjunction: "If",
        field: "Plan",
        operator: "is",
        value: "Business",
        valueOptions: ["Business", "Enterprise", "Scale"],
      },
      {
        conjunction: "and",
        field: "Seats",
        operator: "at least",
        value: "10 seats",
        valueOptions: ["10 seats", "25 seats", "50 seats"],
      },
    ],
    yesSteps: [
      {
        id: "y-1",
        kind: "Action",
        icon: "inbox",
        title: "Assign to Enterprise queue",
      },
      {
        id: "y-2",
        kind: "Action",
        icon: "message",
        title: "Notify #sales",
        subtitle: "New enterprise ticket from {customer}: {subject}",
      },
      {
        id: "y-3",
        kind: "Wait",
        icon: "clock",
        title: "Wait 15 minutes for first response",
        subtitle: "Escalate to TAM lead if unassigned",
      },
    ],
    noSteps: [
      {
        id: "n-1",
        kind: "Action",
        icon: "inbox",
        title: "Route to standard support triage",
      },
    ],
    runs: [
      { id: "run_984a", actor: "Acme Corp (42 seats)", branch: "Yes", duration: "142ms", timeAgo: "2m ago", status: "Succeeded" },
      { id: "run_983f", actor: "Studio K (4 seats)", branch: "No", duration: "68ms", timeAgo: "11m ago", status: "Matched No" },
      { id: "run_982c", actor: "Linearity Labs (18 seats)", branch: "Yes", duration: "155ms", timeAgo: "29m ago", status: "Succeeded" },
      { id: "run_981b", actor: "Nordic Cloud (30 seats)", branch: "Yes", duration: "131ms", timeAgo: "1h ago", status: "Succeeded" },
    ],
    draftChanges: [
      "Updated seat threshold condition from 5 seats → 10 seats",
      "Added Slack notification template variables {customer} and {subject}",
    ],
  },
  {
    id: "trial-nudge",
    name: "Trial ending nudge",
    status: "Live",
    version: 2,
    enabled: true,
    triggerTitle: "Trial reaches day 11",
    triggerSubtitle: "Evaluated daily at 09:00 workspace local time.",
    conditionTitle: "Workspace activated core flow?",
    conditions: [
      {
        conjunction: "If",
        field: "Active flows",
        operator: "at least",
        value: "2 flows",
        valueOptions: ["1 flow", "2 flows", "5 flows"],
      },
      {
        conjunction: "and",
        field: "Billing card",
        operator: "is",
        value: "Missing",
        valueOptions: ["Missing", "Expired"],
      },
    ],
    yesSteps: [
      {
        id: "tn-1",
        kind: "Action",
        icon: "message",
        title: "Send upgrade summary email",
        subtitle: "Includes usage metrics and 1-click checkout link",
      },
    ],
    noSteps: [
      {
        id: "tn-2",
        kind: "Action",
        icon: "inbox",
        title: "Book onboarding check-in",
      },
    ],
    runs: [
      { id: "run_410e", actor: "Veloce AI", branch: "Yes", duration: "94ms", timeAgo: "18m ago", status: "Succeeded" },
      { id: "run_409d", actor: "Orbit Data", branch: "No", duration: "73ms", timeAgo: "2h ago", status: "Matched No" },
    ],
    draftChanges: [],
  },
  {
    id: "churn-alert",
    name: "Churn-risk alert",
    status: "Paused",
    version: 5,
    enabled: false,
    triggerTitle: "Weekly active users drop > 40%",
    triggerSubtitle: "Computed from rolling 7-day telemetry rollup.",
    conditionTitle: "High ARR renewal window?",
    conditions: [
      {
        conjunction: "If",
        field: "ARR",
        operator: "at least",
        value: "$24k",
        valueOptions: ["$12k", "$24k", "$60k"],
      },
      {
        conjunction: "and",
        field: "Renewal",
        operator: "within",
        value: "60 days",
        valueOptions: ["30 days", "60 days", "90 days"],
      },
    ],
    yesSteps: [
      {
        id: "ca-1",
        kind: "Action",
        icon: "message",
        title: "Alert #customer-success",
        subtitle: "Flag account owner with 7-day usage delta",
      },
    ],
    noSteps: [
      {
        id: "ca-2",
        kind: "Wait",
        icon: "clock",
        title: "Re-evaluate next Monday",
      },
    ],
    runs: [
      { id: "run_205a", actor: "Meridian Bio", branch: "Yes", duration: "112ms", timeAgo: "2d ago", status: "Succeeded" },
    ],
    draftChanges: ["Paused while updating telemetry window"],
  },
  {
    id: "refund-approvals",
    name: "Refund approvals",
    status: "Draft",
    version: 1,
    enabled: false,
    triggerTitle: "Refund requested in Billing",
    triggerSubtitle: "Triggered from admin console or Stripe webhook.",
    conditionTitle: "Requires finance sign-off?",
    conditions: [
      {
        conjunction: "If",
        field: "Amount",
        operator: "above",
        value: "$500",
        valueOptions: ["$250", "$500", "$1,000"],
      },
    ],
    yesSteps: [
      {
        id: "ra-1",
        kind: "Action",
        icon: "inbox",
        title: "Request Finance Lead approval",
      },
    ],
    noSteps: [
      {
        id: "ra-2",
        kind: "Action",
        icon: "message",
        title: "Auto-approve & issue Stripe credit",
      },
    ],
    runs: [],
    draftChanges: ["Initial draft workflow created"],
  },
];

function StatusPill({ status }: { status: WorkflowStatus }) {
  if (status === "Live") {
    return (
      <span className="rounded-md bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-zinc-200">
        Live
      </span>
    );
  }
  if (status === "Paused") {
    return (
      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
        Paused
      </span>
    );
  }
  return (
    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
      Draft
    </span>
  );
}

function StepIcon({ icon }: { icon: BranchStep["icon"] }) {
  if (icon === "inbox") {
    return (
      <span className="flex size-5 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
        <Inbox className="size-3.5" />
      </span>
    );
  }
  if (icon === "message") {
    return (
      <span className="flex size-5 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
        <MessageSquare className="size-3.5" />
      </span>
    );
  }
  return (
    <span className="flex size-5 items-center justify-center rounded-md bg-sky-500/15 text-sky-400">
      <Clock className="size-3.5" />
    </span>
  );
}

export default function BeamlineWorkflowBuilderDemo() {
  const [workflows, setWorkflows] = React.useState<WorkflowDef[]>(INITIAL_WORKFLOWS);
  const [activeWorkflowId, setActiveWorkflowId] = React.useState<string>(INITIAL_WORKFLOWS[0].id);
  const [activeTab, setActiveTab] = React.useState<TabKey>("build");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [selectedCardId, setSelectedCardId] = React.useState<string>("ifelse");
  const [runningCardId, setRunningCardId] = React.useState<string | null>(null);
  const [passedCardIds, setPassedCardIds] = React.useState<Set<string>>(new Set());
  const [justPublished, setJustPublished] = React.useState(false);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const activeWf = React.useMemo(
    () => workflows.find((w) => w.id === activeWorkflowId) ?? workflows[0],
    [workflows, activeWorkflowId]
  );

  const updateActiveWf = React.useCallback(
    (updater: (wf: WorkflowDef) => WorkflowDef) => {
      setWorkflows((list) => list.map((w) => (w.id === activeWorkflowId ? updater(w) : w)));
    },
    [activeWorkflowId]
  );

  const handleCycleConditionValue = (rowIdx: number) => {
    updateActiveWf((wf) => {
      const nextConditions = wf.conditions.map((c, idx) => {
        if (idx !== rowIdx) return c;
        const currPos = c.valueOptions.indexOf(c.value);
        const nextVal = c.valueOptions[(currPos + 1) % c.valueOptions.length];
        return { ...c, value: nextVal };
      });
      const changed = nextConditions[rowIdx];
      return {
        ...wf,
        conditions: nextConditions,
        draftChanges: [
          `Changed "${changed.field}" condition value to ${changed.value}`,
          ...wf.draftChanges,
        ].slice(0, 6),
      };
    });
  };

  const handleAddStep = (branch: "yes" | "no") => {
    const newId = `${branch}-${Date.now().toString(36).slice(-4)}`;
    const newStep: BranchStep =
      branch === "yes"
        ? {
            id: newId,
            kind: "Action",
            icon: "message",
            title: "Tag ticket as priority-enterprise",
            subtitle: "Syncs SLA tier to CRM record",
          }
        : {
            id: newId,
            kind: "Wait",
            icon: "clock",
            title: "Wait 2 hours before follow-up",
          };

    updateActiveWf((wf) => ({
      ...wf,
      yesSteps: branch === "yes" ? [...wf.yesSteps, newStep] : wf.yesSteps,
      noSteps: branch === "no" ? [...wf.noSteps, newStep] : wf.noSteps,
      draftChanges: [
        `Added ${newStep.kind} "${newStep.title}" to ${branch === "yes" ? "Yes" : "No"} branch`,
        ...wf.draftChanges,
      ],
    }));
    setSelectedCardId(newId);
  };

  const handleTestRun = () => {
    clearTimers();
    setActiveTab("build");
    setPassedCardIds(new Set());

    const stepsToTrace = ["trigger", "ifelse", ...activeWf.yesSteps.map((s) => s.id)];
    stepsToTrace.forEach((cardId, idx) => {
      const t1 = window.setTimeout(() => {
        setRunningCardId(cardId);
      }, idx * 450);

      const t2 = window.setTimeout(() => {
        setPassedCardIds((prev) => new Set(prev).add(cardId));
        if (idx === stepsToTrace.length - 1) {
          setRunningCardId(null);
          updateActiveWf((wf) => ({
            ...wf,
            runs: [
              {
                id: `run_${Math.random().toString(16).slice(2, 6)}`,
                actor: "Test payload (Business · 24 seats)",
                branch: "Yes",
                duration: "118ms",
                timeAgo: "Just now",
                status: "Succeeded",
              },
              ...wf.runs,
            ],
          }));
        }
      }, idx * 450 + 360);

      timersRef.current.push(t1, t2);
    });
  };

  const handlePublish = () => {
    updateActiveWf((wf) => ({
      ...wf,
      version: wf.version + 1,
      status: "Live",
      enabled: true,
      draftChanges: [],
    }));
    setJustPublished(true);
    const t = window.setTimeout(() => setJustPublished(false), 1600);
    timersRef.current.push(t);
  };

  const totalRunsCount = activeWf.id === "enterprise-routing" ? 24 + activeWf.runs.length : activeWf.runs.length;

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#0a0a0c] text-zinc-100">
      {/* Left Sidebar */}
      {sidebarOpen && (
        <aside className="flex w-[228px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0a0a0c] select-none">
          <div className="flex h-12 items-center gap-2.5 px-4">
            <span className="font-mono text-[15px] font-bold tracking-tight text-white">N</span>
            <span className="text-[14px] font-semibold text-zinc-100">Northline</span>
          </div>

          <div className="px-3 pt-2">
            <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-zinc-300">
              <Workflow className="size-4 text-zinc-400" />
              <span>Automations</span>
            </div>
          </div>

          <div className="mt-4 px-4 text-[11px] font-medium text-zinc-500">Workflows</div>

          <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-2.5">
            {workflows.map((wf) => {
              const selected = wf.id === activeWf.id;
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => {
                    clearTimers();
                    setRunningCardId(null);
                    setPassedCardIds(new Set());
                    setActiveWorkflowId(wf.id);
                    setSelectedCardId("ifelse");
                  }}
                  className={cn(
                    "relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors",
                    selected
                      ? "bg-white/[0.08] font-medium text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                  )}
                >
                  {selected && (
                    <span className="absolute top-2 bottom-2 left-0 w-[2.5px] rounded-r-full bg-white" />
                  )}
                  <span className="flex min-w-0 items-center gap-2">
                    <GitBranch className="size-3.5 shrink-0 text-zinc-400" />
                    <span className="truncate">{wf.name}</span>
                  </span>
                  <StatusPill status={wf.status} />
                </button>
              );
            })}
          </nav>
        </aside>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#0b0b0e]">
        {/* Top breadcrumb strip */}
        <div className="flex h-10 shrink-0 items-center gap-2.5 border-b border-white/[0.07] px-4 text-xs">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="rounded p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
            aria-label="Toggle sidebar"
          >
            <PanelLeft className="size-4" />
          </button>
          <span className="h-3.5 w-px bg-white/10" />
          <span className="text-zinc-400">Automations</span>
          <span className="text-zinc-600">/</span>
          <span className="truncate font-medium text-zinc-200">{activeWf.name}</span>
        </div>

        {/* Title + controls bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-6 pt-3 pb-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[19px] font-semibold tracking-tight text-white">{activeWf.name}</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11.5px] font-medium text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              v{activeWf.version} {activeWf.status.toLowerCase()}
            </span>
            {activeWf.draftChanges.length > 0 && (
              <span className="text-xs text-zinc-400">
                {activeWf.draftChanges.length} {activeWf.draftChanges.length === 1 ? "change" : "changes"} in draft
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs text-zinc-300">
              <span>{activeWf.enabled ? "On" : "Off"}</span>
              <button
                type="button"
                role="switch"
                aria-checked={activeWf.enabled}
                onClick={() =>
                  updateActiveWf((wf) => ({
                    ...wf,
                    enabled: !wf.enabled,
                    status: !wf.enabled ? "Live" : "Paused",
                  }))
                }
                className={cn(
                  "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                  activeWf.enabled ? "bg-zinc-200" : "bg-zinc-700"
                )}
              >
                <span
                  className={cn(
                    "inline-block size-3.5 rounded-full bg-zinc-950 transition-transform",
                    activeWf.enabled ? "translate-x-[18px]" : "translate-x-[3px]"
                  )}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={handleTestRun}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-zinc-100 hover:bg-white/[0.09] transition-colors"
            >
              <FlaskConical className="size-3.5 text-zinc-300" />
              <span>Test run</span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              {justPublished ? <Check className="size-3.5 text-emerald-600" /> : <Upload className="size-3.5" />}
              <span>{justPublished ? `Published v${activeWf.version}` : `Publish v${activeWf.version + 1}`}</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 items-center gap-5 border-b border-white/[0.08] px-6 text-[13px]">
          <button
            type="button"
            onClick={() => setActiveTab("build")}
            className={cn(
              "relative py-2.5 font-medium transition-colors",
              activeTab === "build" ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            Build
            {activeTab === "build" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-blue-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("runs")}
            className={cn(
              "relative flex items-center gap-1.5 py-2.5 font-medium transition-colors",
              activeTab === "runs" ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <span>Runs</span>
            <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[11px] tabular-nums text-zinc-300">
              {totalRunsCount}
            </span>
            {activeTab === "runs" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-blue-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("changes")}
            className={cn(
              "relative flex items-center gap-1.5 py-2.5 font-medium transition-colors",
              activeTab === "changes" ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <span>Changes</span>
            <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[11px] tabular-nums text-zinc-300">
              {activeWf.draftChanges.length}
            </span>
            {activeTab === "changes" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-blue-500" />
            )}
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "build" && (
          <div className="beamline-wf-dots flex-1 overflow-y-auto px-6 py-3.5">
            <div className="mx-auto max-w-[780px] pb-6">
              {/* Trigger card */}
              <div
                onClick={() => setSelectedCardId("trigger")}
                className={cn(
                  "cursor-pointer rounded-xl bg-[#111114] px-4 py-3 transition-all",
                  selectedCardId === "trigger"
                    ? "border-2 border-white"
                    : "border border-white/[0.10] hover:border-white/20",
                  runningCardId === "trigger" && "beamline-wf-running-card border-emerald-400",
                  passedCardIds.has("trigger") && selectedCardId !== "trigger" && "border-emerald-500/50"
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="flex size-5 items-center justify-center rounded-md bg-white/[0.08] text-zinc-300">
                      <Zap className="size-3" />
                    </span>
                    <span>Trigger</span>
                  </div>
                  {passedCardIds.has("trigger") && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Fired
                    </span>
                  )}
                </div>
                <div className="text-[14px] font-semibold text-white">{activeWf.triggerTitle}</div>
                <div className="mt-0.5 text-[12.5px] text-zinc-400">{activeWf.triggerSubtitle}</div>
              </div>

              {/* Arrow */}
              <div className="flex justify-center py-1.5 text-zinc-600">
                <ArrowDown className="size-4" />
              </div>

              {/* If / else card */}
              <div
                onClick={() => setSelectedCardId("ifelse")}
                className={cn(
                  "cursor-pointer rounded-xl bg-[#111114] px-4 py-3.5 transition-all",
                  selectedCardId === "ifelse"
                    ? "border-2 border-white"
                    : "border border-white/[0.10] hover:border-white/20",
                  runningCardId === "ifelse" && "beamline-wf-running-card border-emerald-400",
                  passedCardIds.has("ifelse") && selectedCardId !== "ifelse" && "border-emerald-500/50"
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="flex size-5 items-center justify-center rounded-md bg-amber-500/15 text-amber-400">
                      <GitBranch className="size-3" />
                    </span>
                    <span>If / else</span>
                  </div>
                  {passedCardIds.has("ifelse") ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Matched Yes
                    </span>
                  ) : (
                    <span className="text-[11px] text-zinc-500">Click pills to edit</span>
                  )}
                </div>
                <div className="text-[14px] font-semibold text-white">{activeWf.conditionTitle}</div>

                <div className="mt-3 space-y-2 rounded-lg border border-white/[0.08] bg-[#0a0a0d] p-3 text-xs">
                  {activeWf.conditions.map((row, idx) => (
                    <div key={`${row.field}-${idx}`} className="flex flex-wrap items-center gap-2">
                      <span className="w-7 text-zinc-400">{row.conjunction}</span>
                      <span className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-medium text-zinc-200">
                        {row.field}
                      </span>
                      <span className="text-zinc-400">{row.operator}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCycleConditionValue(idx);
                        }}
                        title="Click to cycle condition value"
                        className="rounded-md border border-white/15 bg-white/[0.09] px-2 py-0.5 font-semibold text-white hover:border-white/35 hover:bg-white/[0.15] transition-colors"
                      >
                        {row.value}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Downward connector into Yes branch */}
              <div className="flex justify-center py-1.5 text-zinc-600">
                <ArrowDown className="size-4" />
              </div>

              {/* Yes branch rail */}
              <div className="relative pl-5">
                <span className="absolute top-0 bottom-4 left-2 w-px bg-white/[0.10]" />
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-[#151519] px-2.5 py-0.5 text-[11.5px] font-medium text-zinc-200">
                    Yes
                  </span>
                </div>

                {activeWf.yesSteps.map((step, idx) => (
                  <React.Fragment key={step.id}>
                    {idx > 0 && (
                      <div className="flex justify-center py-1.5 text-zinc-600">
                        <ArrowDown className="size-4" />
                      </div>
                    )}
                    <div
                      onClick={() => setSelectedCardId(step.id)}
                      className={cn(
                        "cursor-pointer rounded-xl bg-[#111114] px-4 py-3.5 transition-all",
                        selectedCardId === step.id
                          ? "border-2 border-white"
                          : "border border-white/[0.10] hover:border-white/20",
                        runningCardId === step.id && "beamline-wf-running-card border-emerald-400",
                        passedCardIds.has(step.id) && selectedCardId !== step.id && "border-emerald-500/50"
                      )}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <StepIcon icon={step.icon} />
                          <span>{step.kind}</span>
                        </div>
                        {passedCardIds.has(step.id) && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                            <CheckCircle2 className="size-3.5" /> Done
                          </span>
                        )}
                      </div>
                      <div className="text-[13.5px] font-semibold text-white">{step.title}</div>
                      {step.subtitle && (
                        <div className="mt-0.5 text-[12px] text-zinc-400">{step.subtitle}</div>
                      )}
                    </div>
                  </React.Fragment>
                ))}

                <div className="mt-2.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleAddStep("yes")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/15 px-2.5 py-1 text-xs text-zinc-400 hover:border-white/30 hover:text-zinc-100 transition-colors"
                  >
                    <Plus className="size-3.5" />
                    Add step to Yes branch
                  </button>
                </div>
              </div>

              {/* No branch rail */}
              <div className="relative mt-5 pl-5">
                <span className="absolute top-0 bottom-3 left-2 w-px bg-white/[0.10]" />
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-[#151519] px-2.5 py-0.5 text-[11.5px] font-medium text-zinc-400">
                    No
                  </span>
                </div>

                {activeWf.noSteps.map((step) => (
                  <div
                    key={step.id}
                    onClick={() => setSelectedCardId(step.id)}
                    className={cn(
                      "mb-2 cursor-pointer rounded-xl bg-[#111114] px-4 py-3 transition-all",
                      selectedCardId === step.id
                        ? "border-2 border-white"
                        : "border border-white/[0.10] hover:border-white/20"
                    )}
                  >
                    <div className="mb-1 flex items-center gap-2 text-xs text-zinc-400">
                      <StepIcon icon={step.icon} />
                      <span>{step.kind}</span>
                    </div>
                    <div className="text-[13.5px] font-semibold text-white">{step.title}</div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleAddStep("no")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/15 px-2.5 py-1 text-xs text-zinc-400 hover:border-white/30 hover:text-zinc-100 transition-colors"
                >
                  <Plus className="size-3.5" />
                  Add step to No branch
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "runs" && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111114]">
              <div className="grid grid-cols-5 border-b border-white/[0.08] px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                <span>Run ID</span>
                <span className="col-span-2">Trigger payload</span>
                <span>Branch</span>
                <span className="text-right">Duration</span>
              </div>
              {activeWf.runs.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-zinc-500">
                  No runs recorded yet. Click Test run to simulate an execution.
                </div>
              ) : (
                activeWf.runs.map((run) => (
                  <div
                    key={run.id}
                    className="grid grid-cols-5 items-center border-b border-white/[0.06] px-4 py-3 text-xs last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <span className="font-mono text-zinc-300">{run.id}</span>
                    <span className="col-span-2 truncate text-zinc-200">{run.actor}</span>
                    <span>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                          run.branch === "Yes"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-zinc-700/60 text-zinc-300"
                        )}
                      >
                        {run.branch} · {run.status}
                      </span>
                    </span>
                    <span className="text-right tabular-nums text-zinc-400">
                      {run.duration} · {run.timeAgo}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "changes" && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="rounded-xl border border-white/10 bg-[#111114] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold text-white">
                  Draft diff against v{activeWf.version} live
                </div>
                {activeWf.draftChanges.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateActiveWf((wf) => ({ ...wf, draftChanges: [] }))}
                    className="rounded-md border border-white/12 px-2.5 py-1 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                  >
                    Discard draft
                  </button>
                )}
              </div>
              {activeWf.draftChanges.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/10 py-8 text-center text-xs text-zinc-500">
                  Working copy matches v{activeWf.version} live. Edit any condition pill or add a step to create draft changes.
                </div>
              ) : (
                <ul className="space-y-2 text-xs">
                  {activeWf.draftChanges.map((item, i) => (
                    <li
                      key={`${item}-${i}`}
                      className="flex items-start gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2 text-zinc-200"
                    >
                      <span className="mt-0.5 font-mono text-emerald-400">+</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
