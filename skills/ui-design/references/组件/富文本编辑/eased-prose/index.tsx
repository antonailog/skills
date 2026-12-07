// Source: https://eased.dev/docs/components/prose | License: MIT (easedui/ui)
// Ported prose.tsx, prose-demo.tsx, and Segmented control with scoped Eased OKLCH tokens
// inside a 1500x560 layout mini-app frame supporting interactive switching and side-by-side comparison.

import { useState } from "react";
import { Columns2, FileText, MessageSquare } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Code, Prose, type ProseDensity } from "./prose";
import { Segmented } from "./segmented";
import "./eased-prose.css";

type ViewMode = "single" | "compare";
type SampleKind = "release-notes" | "full-spec";

const VIEW_MODES: readonly { key: ViewMode; label: string }[] = [
  { key: "single", label: "原版切换（DemoFrame）" },
  { key: "compare", label: "Chat / Document 双栏对照" },
];

const SAMPLES: readonly { key: SampleKind; label: string }[] = [
  { key: "release-notes", label: "Release notes（原版）" },
  { key: "full-spec", label: "全元素（含 h1 / mark / footnotes）" },
];

function ReleaseNotesContent() {
  return (
    <>
      <h2>Webhooks v2</h2>
      <p>
        Deliveries now retry with <strong>exponential backoff</strong> for up to
        72 hours, and every attempt is signed. Read the{" "}
        <a
          href="#signing"
          onClick={(e) => e.preventDefault()}
        >
          signing guide
        </a>{" "}
        before you upgrade.
      </p>
      <h3>What changed</h3>
      <ul>
        <li>
          Payloads carry an <code>idempotency_key</code>, so a retried event is
          safe to process twice.
        </li>
        <li>
          Failed endpoints pause after 20 straight errors instead of 5.
          <ul>
            <li>Paused endpoints resume from the dashboard or the API.</li>
          </ul>
        </li>
        <li>
          The legacy <code>X-Signature</code> header is deprecated.
        </li>
      </ul>
      <pre>
        <code>{`curl -X POST https://api.acme.dev/v2/webhooks \\
  -H "Authorization: Bearer $ACME_KEY" \\
  -d url=https://example.com/hooks`}</code>
      </pre>
      <h3>Retry schedule</h3>
      <table>
        <thead>
          <tr>
            <th>Attempt</th>
            <th>Delay</th>
            <th>Cumulative</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>30 s</td>
            <td>30 s</td>
          </tr>
          <tr>
            <td>2</td>
            <td>5 min</td>
            <td>5 min 30 s</td>
          </tr>
          <tr>
            <td>3</td>
            <td>1 h</td>
            <td>1 h 5 min</td>
          </tr>
        </tbody>
      </table>
      <blockquote>
        <p>
          Retries saved us from re-running a whole day of billing events after a
          40-minute outage.
        </p>
      </blockquote>
      <hr />
      <p>
        Questions? Reply here or press <kbd>?</kbd> for shortcuts.
      </p>
    </>
  );
}

function FullSpecContent() {
  return (
    <>
      <h1>Event Delivery Architecture</h1>
      <p>
        A single element map styled from the container so AI replies and
        long-form technical docs share identical semantic tokens at two tuned
        densities.
      </p>
      <h2>Signature Verification</h2>
      <p>
        Every webhook request includes a timestamped HMAC digest. Always verify{" "}
        <mark>raw request bytes</mark> before JSON parsing;{" "}
        <del>SHA-1 fallback headers</del> were removed in v2.1.
        <sup>
          <a href="#fn-1" onClick={(e) => e.preventDefault()}>
            1
          </a>
        </sup>
      </p>
      <h3>Verification steps</h3>
      <ol>
        <li>
          Extract <code>t</code> and <code>v1</code> from the{" "}
          <code>Acme-Signature</code> header.
        </li>
        <li>
          Compute HMAC-SHA256 over <code>{`\${t}.\${rawBody}`}</code> with your
          endpoint secret.
        </li>
        <li>
          Compare digests in constant time and reject payloads older than{" "}
          <strong>300 seconds</strong>.
        </li>
      </ol>
      <pre>
        <code>{`const expected = createHmac("sha256", secret)
  .update(\`\${timestamp}.\${rawBody}\`)
  .digest("hex");`}</code>
      </pre>
      <blockquote>
        <p>
          Keep endpoint handlers idempotent—network partitions can still deliver
          an acknowledged event more than once.
        </p>
      </blockquote>
      <div className="footnotes">
        <p id="fn-1">
          <small>
            1. Legacy SHA-1 verification remains available only for pinned v1
            integrations until Q4.
          </small>
        </p>
      </div>
    </>
  );
}

export default function EasedProseDemo() {
  const [viewMode, setViewMode] = useState<ViewMode>("single");
  const [density, setDensity] = useState<ProseDensity>("chat");
  const [sample, setSample] = useState<SampleKind>("release-notes");

  const body =
    sample === "release-notes" ? <ReleaseNotesContent /> : <FullSpecContent />;

  return (
    <div className="eased-prose-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-(--ep-line-subtle) bg-(--ep-surface-sunken) text-(--ep-text)">
      {/* Top Workspace Controls */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-(--ep-line-subtle) bg-(--ep-surface) px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold tracking-tight text-(--ep-text)">
            Eased · Prose
          </span>
          <VariantTabs
            items={VIEW_MODES}
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="展示模式"
          />
        </div>

        <div className="flex items-center gap-2">
          <Segmented<SampleKind>
            aria-label="内容样本"
            size="sm"
            value={sample}
            onValueChange={setSample}
            options={SAMPLES.map((s) => ({ value: s.key, label: s.label }))}
          />
        </div>
      </div>

      {/* Workspace Body */}
      {viewMode === "single" ? (
        <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
          {/* Authentic Eased DemoFrame shell */}
          <div className="flex h-full w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-(--ep-radius-panel) border border-(--ep-line-subtle) bg-(--ep-surface) text-[0.875rem]/[1.45] tracking-[-0.006em] text-(--ep-text) shadow-(--ep-shadow-resting) [--pad:20px] [--radius-outer:var(--ep-radius-panel)]">
            <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--ep-line-subtle) px-(--pad)">
              <div className="flex min-w-0 items-center gap-2 font-medium text-(--ep-text)">
                <p className="truncate">
                  {sample === "release-notes"
                    ? "Release notes"
                    : "Event Delivery Architecture"}
                </p>
                <span className="hidden rounded-(--ep-radius-control-2xs) bg-(--ep-surface-sunken) px-1.5 py-0.5 font-mono text-[0.75rem]/[1.35] text-(--ep-text-muted) sm:inline-block">
                  density=&quot;{density}&quot;
                </span>
              </div>
              <Segmented<ProseDensity>
                aria-label="Density"
                value={density}
                onValueChange={setDensity}
                options={[
                  { value: "chat", label: "Chat" },
                  { value: "document", label: "Document" },
                ]}
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-(--pad) py-5">
              <Prose density={density} as="article">
                {body}
              </Prose>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-(--ep-line-subtle) bg-(--ep-surface-sunken) px-(--pad) py-2 text-[0.75rem]/[1.35] text-(--ep-text-muted)">
              <span>
                {density === "chat"
                  ? "Chat: 14px body · UI-sized headings · tight 12px/20px rhythm"
                  : "Document: 16px body · display h1–h3 scale · generous 16px/40px rhythm"}
              </span>
              <span className="hidden sm:inline">
                Inline export: <Code>{`<Prose density="${density}" />`}</Code>
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Side-by-side comparison filling the wide 1500x560 layout frame */
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-(--ep-line-subtle) md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Left: Chat Density */}
          <section className="flex min-h-0 flex-col bg-(--ep-surface)">
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--ep-line-subtle) bg-(--ep-surface-sunken) px-5">
              <div className="flex items-center gap-2 text-[0.8125rem]/[1.4] font-medium text-(--ep-text)">
                <MessageSquare className="size-3.5 text-(--ep-text-muted)" />
                <span>density=&quot;chat&quot;</span>
              </div>
              <span className="font-mono text-[0.75rem]/[1.35] text-(--ep-text-muted)">
                14px · 紧凑对话态
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <div className="mx-auto max-w-xl rounded-(--ep-radius-panel) border border-(--ep-line-subtle) bg-(--ep-surface) p-5 shadow-(--ep-shadow-resting)">
                <Prose density="chat" as="div">
                  {body}
                </Prose>
              </div>
            </div>
          </section>

          {/* Right: Document Density */}
          <section className="flex min-h-0 flex-col bg-(--ep-surface)">
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--ep-line-subtle) bg-(--ep-surface-sunken) px-5">
              <div className="flex items-center gap-2 text-[0.8125rem]/[1.4] font-medium text-(--ep-text)">
                <FileText className="size-3.5 text-(--ep-text-muted)" />
                <span>density=&quot;document&quot;</span>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-[0.75rem]/[1.35] text-(--ep-text-muted)">
                <Columns2 className="size-3" />
                16px · 长文文档态
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
              <div className="mx-auto max-w-2xl">
                <Prose density="document" as="article">
                  {body}
                </Prose>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
