// 自建仿制：参考 https://hextaui.com/blocks/artifact，不是原作代码
// 布局：左窄对话栏（约 37%，含内联产物缩略卡、追问建议胶囊与底部胶囊输入）+ 右大画布（Code / Preview 切换、实时网页/文档/Hook 预览、流式代码写入、刷新、复制与 Demo 预设下拉）

import {
  ArrowUp,
  Check,
  ChevronDown,
  Code2,
  Copy,
  FileText,
  Globe,
  Loader2,
  PanelRight,
  RotateCw,
  SlidersHorizontal,
  Square,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

type ArtifactKind = "web" | "doc" | "code";

interface ArtifactVersion {
  id: string;
  version: number;
  title: string;
  subtitle: string;
  kind: ArtifactKind;
  code: string;
  hasYearlyToggle?: boolean;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  lead?: string;
  tail?: string;
  text?: string;
  artifactId?: string;
}

/* ----------------------------------------------------------- mock content */

const PRICING_V1_CODE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Simple pricing</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, sans-serif;
      color: #18181b;
      background: #fafafa;
    }
    main { max-width: 960px; margin: 0 auto; padding: 48px 24px; }
    h1 { margin: 0; font-size: 36px; letter-spacing: -0.02em; text-align: center; }
    .lead { margin: 12px auto 36px; max-width: 460px; color: #52525b; text-align: center; }
    .plans { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
    .plan { display: flex; flex-direction: column; gap: 16px; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px; background: #fff; }
    .plan.featured { border-color: #18181b; }
    .price { font-size: 32px; font-weight: 700; letter-spacing: -0.02em; }
    .price span { font-size: 14px; font-weight: 400; color: #71717a; }
    ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
  </style>
</head>
<body>
  <main>
    <h1>Simple pricing</h1>
    <p class="lead">Start free, upgrade when your team grows. Every plan includes unlimited projects.</p>
    <section class="plans">
      <article class="plan">
        <h3>Hobby</h3>
        <div class="price">$0 <span>/month</span></div>
        <ul><li>3 members</li><li>1 GB storage</li><li>Community support</li></ul>
        <button>Get started</button>
      </article>
      <article class="plan featured">
        <h3>Team</h3>
        <div class="price">$24 <span>/month</span></div>
        <ul><li>Unlimited members</li><li>100 GB storage</li><li>Priority support</li></ul>
        <button class="primary">Start a trial</button>
      </article>
      <article class="plan">
        <h3>Enterprise</h3>
        <div class="price">Custom</div>
        <ul><li>SSO and audit logs</li><li>Unlimited storage</li><li>A named contact</li></ul>
        <button>Talk to sales</button>
      </article>
    </section>
  </main>
</body>
</html>`;

const PRICING_V2_CODE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Simple pricing · Yearly toggle</title>
  <style>
    .billing-toggle {
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: #f4f4f5;
      margin: 0 auto 28px;
    }
    .billing-toggle button[aria-pressed="true"] {
      background: #ffffff;
      color: #18181b;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .save-pill { color: #16a34a; font-size: 11px; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>Simple pricing</h1>
    <p class="lead">Start free, upgrade when your team grows. Switch to yearly billing to save 20%.</p>
    <div class="billing-toggle" role="group" aria-label="Billing interval">
      <button data-interval="monthly" aria-pressed="false">Monthly</button>
      <button data-interval="yearly" aria-pressed="true">Yearly <span class="save-pill">Save 20%</span></button>
    </div>
    <!-- Hobby $0 | Team $19/mo billed yearly ($228/yr) | Enterprise Custom -->
  </main>
</body>
</html>`;

const LAUNCH_PLAN_CODE = `# Q2 Product Launch Plan

> Target ship date: **May 14** · Owner: Product & Growth

## 1. Pre-launch checklist (T-14 days)
- Finalize interactive pricing page and self-serve Stripe checkout
- Publish migration guide and changelog preview for beta teams
- Complete load test at 5x projected day-one traffic

## 2. Launch day timeline
| Window (UTC) | Channel | Action |
| --- | --- | --- |
| 14:00 | Web & Docs | Flip production feature flag and publish blog post |
| 14:30 | Community | Post walkthrough video + open office hours thread |
| 16:00 | Email | Send release note to 12,400 waitlist subscribers |

## 3. Success metrics (first 7 days)
- **Activation**: ≥ 38% of new workspaces publish first artifact within 24h
- **Conversion**: 6.5% trial-to-Team upgrade rate
- **Reliability**: < 0.1% sandbox render error rate`;

const DEBOUNCE_HOOK_CODE = `import { useEffect, useState } from "react";

/**
 * Delays updating a value until the caller stops changing it
 * for the specified number of milliseconds.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// Usage:
// const [query, setQuery] = useState("");
// const debouncedQuery = useDebounce(query, 350);`;

const INITIAL_ARTIFACTS: Record<string, ArtifactVersion> = {
  "pricing-v1": {
    id: "pricing-v1",
    version: 1,
    title: "Pricing page",
    subtitle: "Web page",
    kind: "web",
    code: PRICING_V1_CODE,
    hasYearlyToggle: false,
  },
  "pricing-v2": {
    id: "pricing-v2",
    version: 2,
    title: "Pricing page",
    subtitle: "Web page · v2",
    kind: "web",
    code: PRICING_V2_CODE,
    hasYearlyToggle: true,
  },
  "launch-plan": {
    id: "launch-plan",
    version: 1,
    title: "Launch plan",
    subtitle: "Document",
    kind: "doc",
    code: LAUNCH_PLAN_CODE,
  },
  "debounce-hook": {
    id: "debounce-hook",
    version: 1,
    title: "useDebounce.ts",
    subtitle: "TypeScript hook",
    kind: "code",
    code: DEBOUNCE_HOOK_CODE,
  },
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    text: "Build a pricing page with three plans",
  },
  {
    id: "m2",
    role: "assistant",
    lead: "Here’s a clean pricing page with three plans. The middle plan is highlighted so it reads as the default choice.",
    artifactId: "pricing-v1",
    tail: "Ask for changes and I’ll write a new version. You can compare versions or go back to an earlier one at any time.",
  },
];

const SUGGESTION_PILLS = [
  { label: "Add a yearly toggle", targetId: "pricing-v2" },
  { label: "Write a launch plan", targetId: "launch-plan" },
  { label: "Write a debounce hook", targetId: "debounce-hook" },
] as const;

/* ---------------------------------------------------- syntax highlight */

function highlightCodeLine(line: string) {
  const tokens: { text: string; cls?: string }[] = [];
  const regex =
    /(\/\/.*$|<!--.*?-->|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|<\/?[a-zA-Z0-9-]+|\b(?:const|let|var|export|function|return|import|from|new|type|interface)\b|\b\d+(?:px|rem|em|%)?\b)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index) });
    }
    const val = match[0];
    let cls = "text-neutral-800 dark:text-neutral-200";
    if (val.startsWith("//") || val.startsWith("<!--")) {
      cls = "text-neutral-400 dark:text-neutral-500 italic";
    } else if (val.startsWith('"') || val.startsWith("'")) {
      cls = "text-emerald-700 dark:text-emerald-400";
    } else if (val.startsWith("<")) {
      cls = "text-sky-700 dark:text-sky-400";
    } else if (/^\d/.test(val)) {
      cls = "text-amber-700 dark:text-amber-400";
    } else {
      cls = "text-violet-700 dark:text-violet-400";
    }
    tokens.push({ text: val, cls });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex) });
  }
  return tokens;
}

/* ----------------------------------------------------- mini thumbnails */

function ArtifactThumb({ kind }: { kind: ArtifactKind }) {
  if (kind === "doc") {
    return (
      <div className="flex h-10 w-14 shrink-0 flex-col justify-center gap-1 rounded-lg border border-neutral-200/80 bg-neutral-50 p-1.5 dark:border-neutral-700 dark:bg-neutral-900">
        <div className="h-1.5 w-8 rounded-full bg-neutral-700 dark:bg-neutral-300" />
        <div className="h-1 w-full rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <div className="h-1 w-9 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        <div className="h-1 w-10 rounded-full bg-neutral-200 dark:bg-neutral-700" />
      </div>
    );
  }
  if (kind === "code") {
    return (
      <div className="flex h-10 w-14 shrink-0 flex-col justify-center gap-1 rounded-lg border border-neutral-200/80 bg-neutral-900 p-1.5 dark:border-neutral-700">
        <div className="flex gap-1">
          <div className="h-1 w-3 rounded-full bg-violet-400" />
          <div className="h-1 w-5 rounded-full bg-sky-300" />
        </div>
        <div className="ml-1.5 h-1 w-7 rounded-full bg-emerald-400/80" />
        <div className="ml-1.5 h-1 w-6 rounded-full bg-neutral-500" />
      </div>
    );
  }
  return (
    <div className="flex h-10 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-neutral-200/80 bg-neutral-50 p-1 dark:border-neutral-700 dark:bg-neutral-900">
      <div className="h-1 w-6 rounded-full bg-neutral-700 dark:bg-neutral-300" />
      <div className="grid w-full grid-cols-3 gap-0.5">
        <div className="h-4 rounded-[3px] border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-800" />
        <div className="h-4 rounded-[3px] border border-neutral-800 bg-white dark:border-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 rounded-[3px] border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-800" />
      </div>
    </div>
  );
}

/* ----------------------------------------------------- live previews */

function PricingPreview({ hasYearlyToggle }: { hasYearlyToggle: boolean }) {
  const [yearly, setYearly] = useState(hasYearlyToggle);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    setYearly(hasYearlyToggle);
  }, [hasYearlyToggle]);

  const teamPrice = yearly ? "$19" : "$24";

  return (
    <div className="mx-auto max-w-[660px] px-7 py-9 text-neutral-900 dark:text-neutral-100">
      <div className="text-center">
        <h2 className="text-[30px] font-bold tracking-tight text-neutral-900 dark:text-white">
          Simple pricing
        </h2>
        <p className="mx-auto mt-2.5 max-w-[430px] text-[13.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          Start free, upgrade when your team grows. Every plan includes unlimited projects.
        </p>

        {hasYearlyToggle && (
          <div className="mt-5 inline-flex items-center gap-1 rounded-full bg-neutral-200/70 p-1 text-xs dark:bg-neutral-800">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-full px-3.5 py-1 font-medium transition-all",
                !yearly
                  ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-700 dark:text-white"
                  : "text-neutral-600 dark:text-neutral-400",
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3.5 py-1 font-medium transition-all",
                yearly
                  ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-700 dark:text-white"
                  : "text-neutral-600 dark:text-neutral-400",
              )}
            >
              Yearly
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                -20%
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        {/* Hobby */}
        <div className="flex flex-col rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
          <div className="text-[14px] font-semibold">Hobby</div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-[30px] font-bold tracking-tight">$0</span>
            <span className="text-xs text-neutral-500">/month</span>
          </div>
          <ul className="mt-4 space-y-2 text-[12.5px] text-neutral-600 dark:text-neutral-400">
            {["3 members", "1 GB storage", "Community support"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSelectedPlan("Hobby")}
            className="mt-5 w-full rounded-xl bg-neutral-100 py-2 text-[13px] font-semibold text-neutral-900 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
          >
            {selectedPlan === "Hobby" ? "Selected ✓" : "Get started"}
          </button>
        </div>

        {/* Team (highlighted) */}
        <div className="flex flex-col rounded-2xl border-[1.5px] border-neutral-900 bg-white p-5 shadow-xs dark:border-neutral-200 dark:bg-neutral-900">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold">Team</span>
            {yearly && (
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Billed yearly
              </span>
            )}
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-[30px] font-bold tracking-tight">{teamPrice}</span>
            <span className="text-xs text-neutral-500">/month</span>
          </div>
          <ul className="mt-4 space-y-2 text-[12.5px] text-neutral-600 dark:text-neutral-400">
            {["Unlimited members", "100 GB storage", "Priority support"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSelectedPlan("Team")}
            className="mt-5 w-full rounded-xl bg-neutral-900 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {selectedPlan === "Team" ? "Trial started ✓" : "Start a trial"}
          </button>
        </div>

        {/* Enterprise */}
        <div className="flex flex-col rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
          <div className="text-[14px] font-semibold">Enterprise</div>
          <div className="mt-2.5 text-[28px] font-bold tracking-tight">Custom</div>
          <ul className="mt-4 space-y-2 text-[12.5px] text-neutral-600 dark:text-neutral-400">
            {["SSO and audit logs", "Unlimited storage", "A named contact"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSelectedPlan("Enterprise")}
            className="mt-5 w-full rounded-xl bg-neutral-100 py-2 text-[13px] font-semibold text-neutral-900 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
          >
            {selectedPlan === "Enterprise" ? "Request sent ✓" : "Talk to sales"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LaunchPlanPreview() {
  const [checked, setChecked] = useState<Record<number, boolean>>({ 0: true });
  const tasks = [
    "Finalize interactive pricing page and self-serve Stripe checkout",
    "Publish migration guide and changelog preview for beta teams",
    "Complete load test at 5x projected day-one traffic",
  ];

  return (
    <div className="mx-auto max-w-[580px] px-7 py-8 text-neutral-900 dark:text-neutral-100">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="text-xl font-bold tracking-tight">Q2 Product Launch Plan</h2>
        <div className="mt-3 border-l-2 border-neutral-900 pl-3 text-xs text-neutral-600 dark:border-neutral-300 dark:text-neutral-400">
          Target ship date: <strong className="text-neutral-900 dark:text-white">May 14</strong> · Owner: Product &amp; Growth
        </div>

        <h3 className="mt-6 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
          1. Pre-launch checklist (T-14 days)
        </h3>
        <div className="mt-2.5 space-y-2">
          {tasks.map((task, idx) => (
            <button
              key={task}
              type="button"
              onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              className="flex w-full items-start gap-2.5 rounded-lg p-1.5 text-left text-[13px] hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                  checked[idx]
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                    : "border-neutral-300 dark:border-neutral-600",
                )}
              >
                {checked[idx] && <Check className="size-3" />}
              </span>
              <span className={cn(checked[idx] && "text-neutral-400 line-through")}>{task}</span>
            </button>
          ))}
        </div>

        <h3 className="mt-6 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
          2. Launch day timeline
        </h3>
        <div className="mt-2.5 overflow-hidden rounded-xl border border-neutral-200 text-xs dark:border-neutral-800">
          <table className="w-full text-left">
            <thead className="bg-neutral-50 text-neutral-500 dark:bg-neutral-800/70">
              <tr>
                <th className="px-3 py-2 font-medium">Window</th>
                <th className="px-3 py-2 font-medium">Channel</th>
                <th className="px-3 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="px-3 py-2 font-mono">14:00 UTC</td>
                <td className="px-3 py-2">Web &amp; Docs</td>
                <td className="px-3 py-2">Flip flag &amp; publish blog post</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono">14:30 UTC</td>
                <td className="px-3 py-2">Community</td>
                <td className="px-3 py-2">Post walkthrough video &amp; Q&amp;A</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono">16:00 UTC</td>
                <td className="px-3 py-2">Email</td>
                <td className="px-3 py-2">Send note to 12,400 subscribers</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function DebouncePlaygroundPreview() {
  const [raw, setRaw] = useState("pricing");
  const [delay, setDelay] = useState(400);
  const [debounced, setDebounced] = useState("pricing");

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(raw), delay);
    return () => window.clearTimeout(t);
  }, [raw, delay]);

  return (
    <div className="mx-auto max-w-[520px] px-7 py-10">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">useDebounce Sandbox</h3>
          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-mono text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            delay: {delay}ms
          </span>
        </div>
        <p className="mt-1 text-xs text-neutral-500">
          Type below to test the live debounced value emitted by the hook.
        </p>
        <input
          type="text"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="Type rapidly..."
          className="mt-4 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950"
        />
        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-neutral-500">Delay</span>
          {[200, 400, 800].map((ms) => (
            <button
              key={ms}
              type="button"
              onClick={() => setDelay(ms)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium",
                delay === ms
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                  : "border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-400",
              )}
            >
              {ms}ms
            </button>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="text-neutral-500">Live input</div>
            <div className="mt-1 truncate font-mono font-semibold text-neutral-900 dark:text-white">
              {raw || '""'}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
            <div className="text-emerald-700 dark:text-emerald-400">Debounced output</div>
            <div className="mt-1 truncate font-mono font-semibold text-emerald-900 dark:text-emerald-200">
              {debounced || '""'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- main demo */

export default function HextaUIArtifactPanelDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [activeArtifactId, setActiveArtifactId] = useState<string>("pricing-v1");
  const [panelOpen, setPanelOpen] = useState(true);
  const [tab, setTab] = useState<"code" | "preview">("preview");
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Streaming simulation state
  const [streamingArtifactId, setStreamingArtifactId] = useState<string | null>(null);
  const [streamedLines, setStreamedLines] = useState<number>(0);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<number | null>(null);

  const activeArtifact = INITIAL_ARTIFACTS[activeArtifactId] ?? INITIAL_ARTIFACTS["pricing-v1"];
  const allCodeLines = useMemo(() => activeArtifact.code.split("\n"), [activeArtifact.code]);

  const stopStreaming = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setStreamingArtifactId(null);
  };

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  const triggerArtifactGeneration = (targetId: string, promptLabel: string, appendChat: boolean) => {
    stopStreaming();
    const target = INITIAL_ARTIFACTS[targetId];
    if (!target) return;

    if (appendChat) {
      const uid = `u-${Date.now()}`;
      const aid = `a-${Date.now()}`;
      const leadMap: Record<string, string> = {
        "pricing-v2":
          "Updated the pricing page with an interactive Monthly / Yearly billing toggle and 20% annual savings.",
        "launch-plan":
          "Drafted a structured Q2 launch plan with a pre-launch checklist, release window table, and first-week KPIs.",
        "debounce-hook":
          "Created a reusable TypeScript useDebounce hook along with an interactive live sandbox to verify the delay.",
        "pricing-v1":
          "Here’s a clean pricing page with three plans. The middle plan is highlighted so it reads as the default choice.",
      };
      setMessages((prev) => [
        ...prev,
        { id: uid, role: "user", text: promptLabel },
        {
          id: aid,
          role: "assistant",
          lead: leadMap[targetId] ?? "Updated the artifact based on your request.",
          artifactId: targetId,
          tail: "Click the artifact card at any time to switch back to an earlier version.",
        },
      ]);
      window.setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 40);
    }

    setActiveArtifactId(targetId);
    setPanelOpen(true);
    setTab("code");
    setStreamingArtifactId(targetId);
    setStreamedLines(3);

    const total = target.code.split("\n").length;
    streamTimerRef.current = window.setInterval(() => {
      setStreamedLines((prev) => {
        if (prev + 3 >= total) {
          stopStreaming();
          setTab("preview");
          return total;
        }
        return prev + 3;
      });
    }, 65);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (streamingArtifactId) {
      stopStreaming();
      setTab("preview");
      return;
    }
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue("");
    const lower = trimmed.toLowerCase();
    const nextId = lower.includes("launch") || lower.includes("plan")
      ? "launch-plan"
      : lower.includes("debounce") || lower.includes("hook")
        ? "debounce-hook"
        : "pricing-v2";
    triggerArtifactGeneration(nextId, trimmed, true);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(activeArtifact.code).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1400);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    window.setTimeout(() => setRefreshing(false), 450);
  };

  const isStreamingActive = streamingArtifactId === activeArtifact.id;
  const visibleLines = isStreamingActive ? allCodeLines.slice(0, streamedLines) : allCodeLines;

  const KindIcon =
    activeArtifact.kind === "doc" ? FileText : activeArtifact.kind === "code" ? Code2 : Globe;

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Left Chat Column */}
      <div
        className={cn(
          "flex h-full flex-col bg-white transition-all duration-200 dark:bg-neutral-950",
          panelOpen
            ? "w-[37%] min-w-[300px] max-w-[430px] border-r border-neutral-200/90 dark:border-neutral-800"
            : "mx-auto w-full max-w-[680px]",
        )}
      >
        {/* Message Stream */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6">
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[84%] rounded-2xl bg-neutral-100 px-4 py-2.5 text-[13.5px] leading-snug text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                    {msg.text}
                  </div>
                </div>
              );
            }

            const artifact = msg.artifactId ? INITIAL_ARTIFACTS[msg.artifactId] : undefined;
            const isCardActive = panelOpen && artifact && activeArtifactId === artifact.id;
            const isCardStreaming = artifact && streamingArtifactId === artifact.id;
            const CardIcon =
              artifact?.kind === "doc" ? FileText : artifact?.kind === "code" ? Code2 : Globe;

            return (
              <div key={msg.id} className="space-y-3.5 text-[13.5px] leading-relaxed">
                {msg.lead && (
                  <p className="text-neutral-800 dark:text-neutral-200">{msg.lead}</p>
                )}

                {artifact && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveArtifactId(artifact.id);
                      setPanelOpen(true);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all",
                      isCardActive
                        ? "border-neutral-300 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900"
                        : "border-neutral-200/80 bg-neutral-50/40 hover:border-neutral-300 hover:bg-white dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700",
                    )}
                  >
                    <ArtifactThumb kind={artifact.kind} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                        <CardIcon className="size-3.5 shrink-0 text-neutral-500" />
                        <span className="truncate">{artifact.title}</span>
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                        {isCardStreaming ? `Writing · ${streamedLines} lines` : artifact.subtitle}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pr-1 text-neutral-500">
                      {isCardActive && (
                        <span className="text-[11px] font-medium text-neutral-500">Viewing</span>
                      )}
                      <PanelRight
                        className={cn(
                          "size-4",
                          isCardActive ? "text-neutral-900 dark:text-white" : "text-neutral-400",
                        )}
                      />
                    </div>
                  </button>
                )}

                {msg.tail && (
                  <p className="text-neutral-800 dark:text-neutral-200">{msg.tail}</p>
                )}

                <div>
                  <button
                    type="button"
                    aria-label="Copy message"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(`${msg.lead ?? ""}\n${msg.tail ?? ""}`.trim())
                        .catch(() => {});
                      setCopiedMsgId(msg.id);
                      window.setTimeout(() => setCopiedMsgId(null), 1200);
                    }}
                    className="inline-flex size-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                  >
                    {copiedMsgId === msg.id ? (
                      <Check className="size-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Bottom Suggestions + Composer */}
        <div className="space-y-2.5 px-4 pt-1 pb-4">
          {!streamingArtifactId && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {SUGGESTION_PILLS.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => triggerArtifactGeneration(pill.targetId, pill.label, true)}
                  className="rounded-full border border-neutral-200/90 bg-white px-3 py-1 text-[12px] font-medium text-neutral-800 shadow-2xs transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700"
                >
                  {pill.label}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pr-1.5 pl-4 shadow-2xs transition-colors focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:focus-within:border-neutral-600"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask for an artifact or a change"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100"
            />
            <button
              type="submit"
              aria-label={streamingArtifactId ? "Stop generating" : "Send message"}
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
                streamingArtifactId
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : inputValue.trim()
                    ? "bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                    : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400",
              )}
            >
              {streamingArtifactId ? (
                <Square className="size-3 fill-current" />
              ) : (
                <ArrowUp className="size-4" />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right Artifact Panel */}
      {panelOpen && (
        <div className="relative flex min-w-0 flex-1 flex-col bg-[#fafafa] dark:bg-neutral-950/60">
          {/* Panel Header */}
          <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-neutral-200/90 bg-white px-3.5 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex min-w-0 items-center gap-3">
              {/* Code / Preview Segmented Toggle */}
              <div className="inline-flex items-center rounded-lg bg-neutral-100 p-0.5 text-[12.5px] dark:bg-neutral-900">
                <button
                  type="button"
                  onClick={() => setTab("code")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium transition-all",
                    tab === "code"
                      ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                  )}
                >
                  Code
                </button>
                <button
                  type="button"
                  onClick={() => setTab("preview")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium transition-all",
                    tab === "preview"
                      ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                  )}
                >
                  Preview
                </button>
              </div>

              {/* Active Artifact Title */}
              <div className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                <KindIcon className="size-3.5 shrink-0 text-neutral-500" />
                <span className="truncate">{activeArtifact.title}</span>
                {activeArtifact.version > 1 && (
                  <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10.5px] font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                    v{activeArtifact.version}
                  </span>
                )}
                {isStreamingActive && (
                  <span className="ml-1 inline-flex items-center gap-1 text-[12px] font-normal text-neutral-500">
                    <Loader2 className="size-3 animate-spin" />
                    Writing
                  </span>
                )}
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Refresh preview"
                onClick={handleRefresh}
                className="inline-flex size-8 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <RotateCw className={cn("size-3.5", refreshing && "animate-spin")} />
              </button>
              <button
                type="button"
                aria-label="Copy code"
                onClick={handleCopyCode}
                className="inline-flex size-8 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                {copiedCode ? (
                  <Check className="size-3.5 text-emerald-600" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>

              {/* Demo Preset Dropdown */}
              <div className="relative ml-1">
                <button
                  type="button"
                  onClick={() => setDemoMenuOpen((o) => !o)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-[12.5px] font-medium text-neutral-800 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <SlidersHorizontal className="size-3.5 text-neutral-500" />
                  Demo
                  <ChevronDown className="size-3 text-neutral-400" />
                </button>

                {demoMenuOpen && (
                  <div className="absolute top-10 right-0 z-30 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-400">
                      Switch preset
                    </div>
                    {[
                      { id: "pricing-v1", label: "Pricing page (v1)" },
                      { id: "pricing-v2", label: "Pricing + yearly toggle (v2)" },
                      { id: "launch-plan", label: "Launch plan (Document)" },
                      { id: "debounce-hook", label: "useDebounce hook (Code)" },
                    ].map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDemoMenuOpen(false);
                          setActiveArtifactId(preset.id);
                          stopStreaming();
                          setTab("preview");
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800",
                          activeArtifactId === preset.id && "font-semibold text-neutral-900 dark:text-white",
                        )}
                      >
                        <span>{preset.label}</span>
                        {activeArtifactId === preset.id && <Check className="size-3.5" />}
                      </button>
                    ))}
                    <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
                    <button
                      type="button"
                      onClick={() => {
                        setDemoMenuOpen(false);
                        triggerArtifactGeneration(activeArtifactId, "", false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <span>Replay code streaming</span>
                      <RotateCw className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDemoMenuOpen(false);
                        setPanelOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-500 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span>Hide artifact panel</span>
                      <PanelRight className="size-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main Artifact Canvas */}
          <div key={refreshKey} className="flex-1 overflow-auto">
            {tab === "code" ? (
              <div className="min-h-full bg-white p-4 font-mono text-[12px] leading-6 dark:bg-neutral-950">
                {visibleLines.map((line, idx) => (
                  <div key={idx} className="flex gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/60">
                    <span className="w-7 shrink-0 text-right text-neutral-300 select-none dark:text-neutral-600">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">
                      {highlightCodeLine(line).map((tok, tIdx) => (
                        <span key={tIdx} className={tok.cls}>
                          {tok.text}
                        </span>
                      ))}
                      {isStreamingActive && idx === visibleLines.length - 1 && (
                        <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-neutral-700 align-middle dark:bg-neutral-300" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : activeArtifact.kind === "web" ? (
              <PricingPreview hasYearlyToggle={!!activeArtifact.hasYearlyToggle} />
            ) : activeArtifact.kind === "doc" ? (
              <LaunchPlanPreview />
            ) : (
              <DebouncePlaygroundPreview />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
