// 来源：https://caliperui.site/docs/components/blog-post-template（Caliper UI），许可证 MIT
// 移植说明：全部样式和 CSS 变量作用域化到 .caliper-editorial-article（并适配宿主 html.dark），动画名加 caliper-editorial-article- 前缀；Slot 改用已安装的 radix-ui；滚动监听、阅读进度与章节跳转全部绑定到 560px 迷你应用框内滚动容器（不污染 URL hash 也不滚动宿主页面）；顶部用 VariantTabs 提供「桌面宽屏 / 窄屏折叠」切换以演示 @container 响应式顶栏菜单和折叠目录。

import * as React from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  BlogPostTemplate,
  type BlogArticle,
  type BlogArticleRelated,
  type TemplateFooter,
} from "./components";

const VIEWPORTS = [
  { key: "desktop", label: "桌面宽屏（吸顶目录 + 三栏推荐）" },
  { key: "narrow", label: "窄屏折叠（Menu 抽屉 + 折叠目录）" },
] as const;

type ViewportMode = (typeof VIEWPORTS)[number]["key"];

const NAV_ITEMS = [
  { label: "Product", href: "#product" },
  { label: "Changelog", href: "#changelog" },
  { label: "Journal", href: "#journal" },
  { label: "Pricing", href: "#pricing" },
];

const CLOSE_ROWS = [
  { task: "Stripe payout reconciliation", owner: "M. Lindqvist", status: "Matched", delta: "0.00" },
  { task: "Payroll accrual & benefits", owner: "D. Okafor", status: "Matched", delta: "0.00" },
  { task: "Deferred revenue schedule", owner: "H. Takahashi", status: "Review", delta: "1,420.00" },
  { task: "FX revaluation (EUR / GBP)", owner: "M. Lindqvist", status: "Matched", delta: "0.00" },
];

function CloseChecklistCover() {
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="m-0 text-xs font-medium tracking-[0.06em] uppercase text-[var(--k-muted)]">
            Period · October 2026
          </p>
          <p className="m-0 mt-0.5 text-base font-semibold text-[var(--k-ink)]">
            Month-end close ledger
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--k-sunken)] px-3 py-1 text-xs font-medium text-[var(--k-ink)]">
          <Clock className="size-3.5 text-[var(--k-muted)]" />
          Day 2 of 3 · 3 of 4 cleared
        </span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[var(--k-line)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--k-line)] bg-[var(--k-sunken)] text-[var(--k-muted)]">
              <th className="px-3.5 py-2.5 font-medium">Schedule</th>
              <th className="px-3.5 py-2.5 font-medium">Owner</th>
              <th className="px-3.5 py-2.5 font-medium">Status</th>
              <th className="px-3.5 py-2.5 text-right font-medium">Variance</th>
            </tr>
          </thead>
          <tbody>
            {CLOSE_ROWS.map((row) => (
              <tr key={row.task} className="border-b border-[var(--k-line)] last:border-0">
                <td className="px-3.5 py-2.5 font-medium text-[var(--k-ink)]">{row.task}</td>
                <td className="px-3.5 py-2.5 text-[var(--k-muted)]">{row.owner}</td>
                <td className="px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--k-ink)]">
                    <CheckCircle2
                      className={cn(
                        "size-3.5",
                        row.status === "Matched"
                          ? "text-[var(--success)]"
                          : "text-[var(--warning)]",
                      )}
                    />
                    {row.status}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-right font-mono text-xs text-[var(--k-muted)]">
                  ${row.delta}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const SAMPLE_POST: BlogArticle = {
  category: "Engineering",
  title: "Why we moved our close ledger to a 3-day cadence",
  lead: "Closing the books used to consume eleven calendar days of spreadsheet reconciliations. Here is how deterministic sub-ledgers and stricter cut-offs cut that cycle down to seventy-two hours.",
  date: "2026-10-07",
  readingMinutes: 6,
  url: "https://halden.app/journal/three-day-close-ledger",
  author: {
    name: "Maja Lindqvist",
    role: "Staff Ledger Engineer · Halden",
    href: "#author-maja",
    bio: "Maja leads the core accounting engine at Halden. Previously she worked on clearing pipelines and multi-currency settlement systems in Stockholm.",
  },
  cover: <CloseChecklistCover />,
  coverTitle: "halden.app/close",
  coverCaption: "Live reconciliation view inside Halden Close, captured on business day two of October.",
  sections: [
    {
      id: "why-we-moved",
      title: "The hidden tax of an eleven-day close",
      body: (
        <>
          <p>
            Every finance team inherits the same choreography: bank statements arrive on the first
            business day, billing exports follow on day three, and manual accrual adjustments
            stretch well into the second week. By the time leadership sees October’s margin,
            November is already half spent.
          </p>
          <p>
            The bottleneck was never human diligence—it was <strong>late exception discovery</strong>.
            A missing payout reference or an unmapped tax code would sit unnoticed for nine days
            until a single analyst reconciled the entire month in one sitting.
          </p>
          <blockquote>
            “A fast close is not an accounting sprint at month-end; it is the absence of unverified
            state accumulating during the month.”
          </blockquote>
        </>
      ),
    },
    {
      id: "continuous-matching",
      title: "Continuous matching over batch exports",
      body: (
        <>
          <p>
            We replaced end-of-month CSV merges with an append-only event stream. Each settlement
            event carries an idempotent key and is matched against open invoices within seconds of
            clearing.
          </p>
          <ul>
            <li>
              <strong>Exact-amount rules</strong> clear 91% of card and ACH payouts automatically
              using <code>settlement_batch_id</code>.
            </li>
            <li>
              <strong>Tolerance queues</strong> isolate FX rounding deltas under $0.50 into a
              single reviewable ledger entry instead of halting the pipeline.
            </li>
            <li>
              <strong>Immutable audit trails</strong> record every override with the operator’s
              identity and supporting invoice attachment.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "cutoff-discipline",
      title: "Designing cut-offs people actually keep",
      body: (
        <>
          <p>
            Speeding up software only gets you halfway if vendor invoices keep arriving after the
            period closes. We split our close checklist into three clear gates:
          </p>
          <ol>
            <li>
              <strong>Day 1 (14:00 UTC):</strong> Cash, card processors, and automated payroll
              journals freeze.
            </li>
            <li>
              <strong>Day 2 (17:00 UTC):</strong> Deferred revenue schedules and FX revaluations
              complete peer sign-off.
            </li>
            <li>
              <strong>Day 3 (11:00 UTC):</strong> Variance notes publish to the board pack and the
              period locks.
            </li>
          </ol>
          <p>
            Materiality thresholds did the rest. Any late receipt below $250 automatically rolls
            forward into the next open period rather than reopening a signed-off schedule.
          </p>
        </>
      ),
    },
    {
      id: "what-changed",
      title: "What changed after six quarters",
      body: (
        <>
          <p>
            Across six consecutive quarters on the new cadence, our median close time settled at{" "}
            <code>64 hours</code> with zero restatements. More importantly, accountants stopped
            spending their first week hunting for missing payout metadata and started reviewing
            unit economics while product decisions were still in flight.
          </p>
          <p>
            If your team is planning a similar transition, start by measuring where exceptions
            originate rather than buying another spreadsheet macro. Nine times out of ten, fixing
            two upstream webhook schemas removes half the close.
          </p>
        </>
      ),
    },
  ],
};

const RELATED_POSTS: BlogArticleRelated[] = [
  {
    title: "Designing double-entry schemas that never drift",
    href: "#double-entry-schemas",
    category: "Architecture",
    date: "2026-09-18",
    excerpt: "How integer minor units, balanced journal constraints, and idempotency keys protect ledger integrity.",
  },
  {
    title: "Readable numbers: tabular typography in financial UI",
    href: "#tabular-typography",
    category: "Design",
    date: "2026-08-29",
    excerpt: "Why aligned decimals, restrained colour, and calm hierarchy reduce reconciliation errors.",
  },
  {
    title: "Multi-currency FX revaluation without surprises",
    href: "#fx-revaluation",
    category: "Finance Ops",
    date: "2026-07-14",
    excerpt: "Separating realized settlement gains from unrealized month-end remeasurement cleanly.",
  },
];

const FOOTER_CONFIG: TemplateFooter = {
  tagline: "Continuous close and deterministic ledgers for modern finance teams.",
  newsletter: {
    label: "Read the engineering journal",
    note: "One essay a month. No marketing blasts.",
    onSubmit: async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    },
  },
  columns: [
    {
      title: "Product",
      links: [
        { label: "Close checklist", href: "#close" },
        { label: "Sub-ledgers", href: "#subledgers" },
        { label: "FX engine", href: "#fx" },
        { label: "Audit log", href: "#audit" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "#about" },
        { label: "Journal", href: "#journal" },
        { label: "Careers", href: "#careers" },
        { label: "Security", href: "#security" },
      ],
    },
    {
      title: "Developers",
      links: [
        { label: "API reference", href: "#api" },
        { label: "Webhooks", href: "#webhooks" },
        { label: "Status", href: "#status" },
      ],
    },
  ],
  legal: "© 2026 Halden Ltd · Privacy · Terms",
  status: { label: "All systems normal", href: "#status" },
  wordmark: true,
};

export default function CaliperEditorialArticleDemo() {
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop");
  const [activeNav, setActiveNav] = React.useState("#journal");
  const [bannerNote, setBannerNote] = React.useState<string | null>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);

  const showNote = (text: string) => {
    setBannerNote(text);
    window.setTimeout(() => {
      setBannerNote((curr) => (curr === text ? null : curr));
    }, 2200);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEWPORTS} value={viewport} onChange={setViewport} />
        {bannerNote && (
          <span className="rounded-md border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
            {bannerNote}
          </span>
        )}
      </div>

      <div
        className={cn(
          "caliper-editorial-article relative h-[560px] overflow-hidden rounded-xl border border-border transition-[max-width] duration-200",
          viewport === "narrow" ? "mx-auto w-full max-w-[440px]" : "w-full",
        )}
      >
        <div
          key={viewport}
          ref={scrollerRef}
          className="h-full w-full overflow-y-auto @container"
        >
          <BlogPostTemplate
            brand="Halden"
            nav={NAV_ITEMS.map((item) => ({ ...item, current: item.href === activeNav }))}
            onSelectNav={(href) => setActiveNav(href)}
            signIn={{ label: "Sign in", onClick: () => showNote("Opened Sign in") }}
            primary={{ label: "Start free", onClick: () => showNote("Started free workspace") }}
            post={SAMPLE_POST}
            related={RELATED_POSTS}
            onSelectRelated={(item) => {
              showNote(`Selected related post: ${item.title}`);
              scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            next={{
              label: "Try the close checklist",
              href: "#checklist",
              onClick: () => showNote("Opened interactive close checklist"),
            }}
            footer={FOOTER_CONFIG}
          />
        </div>
      </div>
    </div>
  );
}
