// 来源：https://eased.dev/components/tabs （easedui/ui，MIT License）
// 移植说明：作用域化 Eased CSS 变量与工具类到 eased-tabs.css；本地补全 DemoFrame / Avatar / rowGrid 以便完整还原官方项目页 Demo，顶部用 VariantTabs 切换 Underline / Pill / Vertical 变体。

import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Tab, Tabs, TabsList, TabsPanel, TabsPanels } from "./tabs";
import "./eased-tabs.css";

const VARIANTS = [
  { key: "underline", label: "Underline" },
  { key: "pill", label: "Pill" },
  { key: "vertical", label: "Vertical" },
] as const;

type DemoMode = (typeof VARIANTS)[number]["key"];

const STATS = [
  { label: "Deploys this week", value: "18", note: "4 more than last week" },
  { label: "Success rate", value: "97.2%", note: "1 failed on Tuesday" },
  { label: "Median build", value: "1m\u00a042s", note: "12s slower" },
  { label: "Edge requests", value: "2.4M", note: "8% up on last week" },
  { label: "Bandwidth", value: "86 GB", note: "62% of the monthly limit" },
];

const ACTIVITY: { who: string; what: string; target: string; when: string; prose?: boolean }[] = [
  { who: "Maya Okafor", what: "deployed", target: "main@4f2a91c", when: "4m ago" },
  { who: "Jonas Berg", what: "opened", target: "Checkout copy tweaks", when: "38m ago", prose: true },
  { who: "Preview bot", what: "built", target: "feat/gift-cards", when: "1h ago" },
  { who: "Lena Park", what: "rolled back", target: "main@a19e03d", when: "Yesterday" },
  { who: "Maya Okafor", what: "added a domain", target: "shop.acme.co", when: "Mon" },
];

const MEMBERS = [
  { name: "Maya Okafor", email: "maya@acme.co", role: "Owner" },
  { name: "Jonas Berg", email: "jonas@acme.co", role: "Developer" },
  { name: "Lena Park", email: "lena@acme.co", role: "Developer" },
  { name: "Tomás Rivera", email: "tomas@acme.co", role: "Developer" },
  { name: "Aiko Tanaka", email: "aiko@acme.co", role: "Viewer" },
];

const SETTINGS = [
  ["Framework", "Next.js"],
  ["Root directory", "apps/web"],
  ["Build command", "pnpm build"],
  ["Output directory", ".next"],
  ["Node.js", "22.x"],
  ["Region", "Frankfurt (fra1)"],
] as const;

const AVATAR_TONES = [
  "bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
  "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200",
] as const;

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  const tone = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-medium select-none ${
        size === "sm" ? "size-6 text-[10px]" : "size-8 text-xs"
      } ${tone}`}
    >
      {initials}
    </span>
  );
}

function DemoFrame({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div
      className="eased-tabs-root w-full max-w-[520px] overflow-hidden rounded-(--eased-tabs-radius-panel) bg-(--eased-tabs-surface) text-(--eased-tabs-text)"
      style={{ boxShadow: "var(--eased-tabs-shadow-resting)" }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-(--eased-tabs-line-subtle) px-4 py-3">
        <span className="eased-tabs-ui font-medium text-(--eased-tabs-text)">{title}</span>
        <span className="eased-tabs-ui-xs rounded-full bg-(--eased-tabs-surface-sunken) px-2 py-0.5 text-(--eased-tabs-text-muted)">
          {meta}
        </span>
      </div>
      {children}
    </div>
  );
}

export default function EasedTabsDemo() {
  const [mode, setMode] = useState<DemoMode>("underline");
  const variant = mode === "pill" ? "pill" : "underline";
  const orientation = mode === "vertical" ? "vertical" : "horizontal";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={mode} onChange={setMode} />

      <DemoFrame title="acme-storefront" meta="Production">
        <div className="px-4 pt-2 pb-4">
          <Tabs key={mode} defaultValue="overview" variant={variant} orientation={orientation}>
            <TabsList aria-label="Project">
              <Tab value="overview">Overview</Tab>
              <Tab value="activity">Activity</Tab>
              <Tab value="members">Members</Tab>
              <Tab value="settings">Settings</Tab>
            </TabsList>

            <TabsPanels className={orientation === "horizontal" ? "mt-3" : ""}>
              <TabsPanel value="overview">
                <dl className="flex flex-col">
                  {STATS.map((s) => (
                    <div
                      key={s.label}
                      className="flex items-baseline justify-between gap-3 border-b border-(--eased-tabs-line-subtle) py-2.5 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <dt className="eased-tabs-ui-sm text-(--eased-tabs-text-secondary)">{s.label}</dt>
                        <p className="eased-tabs-ui-xs text-(--eased-tabs-text-muted)">{s.note}</p>
                      </div>
                      <dd className="eased-tabs-ui-lg font-medium text-(--eased-tabs-text) tabular-nums">
                        {s.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </TabsPanel>

              <TabsPanel value="activity">
                <ol className="flex flex-col">
                  {ACTIVITY.map((a, i) => (
                    <li key={i} className="flex h-11 min-w-0 items-center gap-3">
                      <Avatar name={a.who} size="sm" />
                      <p className="eased-tabs-ui-sm min-w-0 flex-1 truncate text-(--eased-tabs-text-secondary)">
                        <span className="text-(--eased-tabs-text)">{a.who}</span> {a.what}{" "}
                        <span
                          className={
                            a.prose
                              ? "text-(--eased-tabs-text)"
                              : "eased-tabs-ui-xs font-mono text-(--eased-tabs-text)"
                          }
                        >
                          {a.target}
                        </span>
                      </p>
                      <span className="eased-tabs-ui-xs shrink-0 text-(--eased-tabs-text-muted) tabular-nums">
                        {a.when}
                      </span>
                    </li>
                  ))}
                </ol>
              </TabsPanel>

              <TabsPanel value="members">
                <ul className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3">
                  {MEMBERS.map((m) => (
                    <li key={m.email} className="col-span-full grid h-12 grid-cols-subgrid items-center">
                      <Avatar name={m.name} size="md" />
                      <div className="min-w-0">
                        <p className="eased-tabs-ui-sm truncate text-(--eased-tabs-text)">{m.name}</p>
                        <p className="eased-tabs-ui-xs truncate text-(--eased-tabs-text-muted)">{m.email}</p>
                      </div>
                      <span className="eased-tabs-ui-xs truncate text-(--eased-tabs-text-muted)">{m.role}</span>
                    </li>
                  ))}
                </ul>
              </TabsPanel>

              <TabsPanel value="settings">
                <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3">
                  {SETTINGS.map(([k, v]) => (
                    <div
                      key={k}
                      className="col-span-full grid h-10 grid-cols-subgrid items-center border-b border-(--eased-tabs-line-subtle) last:border-b-0"
                    >
                      <dt className="eased-tabs-ui-sm text-(--eased-tabs-text-secondary)">{k}</dt>
                      <dd className="eased-tabs-ui-xs truncate font-mono text-(--eased-tabs-text)">{v}</dd>
                    </div>
                  ))}
                </dl>
              </TabsPanel>
            </TabsPanels>
          </Tabs>
        </div>
      </DemoFrame>
    </div>
  );
}
