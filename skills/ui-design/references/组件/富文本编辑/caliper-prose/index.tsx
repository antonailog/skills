// Source: https://caliperui.site/docs/components/prose | License: MIT (caliperui.site)
// Ported ui/prose.tsx + ui/prose.css verbatim with scoped Caliper UI tokens inside a 1500x560
// layout mini-app frame, adding Product/Reading/Compare switcher, 64ch measure ruler, and live Markdown wrap mode.

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, Code2, Ruler } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Prose } from "./prose";

type ViewMode = "product" | "reading" | "compare";

const VIEW_MODES: readonly { key: ViewMode; label: string }[] = [
  { key: "product", label: "Product (14/22)" },
  { key: "reading", label: "Reading (17/1.7)" },
  { key: "compare", label: "双栏对照" },
];

const INITIAL_MARKDOWN = `# Typography for Markup You Do Not Control

When a page renders output from a Markdown pipeline, a headless CMS, or a rich-text export, the component layer rarely owns the inner tags. Caliper's \`Prose\` sets a strict \`64ch\` measure and vertical rhythm from the wrapper alone.

## Quiet Links & Accessible Hierarchy

Links stay underlined by default—using a hairline \`1px\` rule that thickens to \`2px\` on hover—so colour is never the sole cue. Inspect the [design principles](#principles) or review the [token specification](#tokens) to see how restraint keeps dense pages legible.

### Core Rhythm Decisions

- **Readable measure:** capped at \`64ch\` (\`max-inline-size: 64ch\`) across both \`product\` and \`reading\` scales.
- **Grid spacing:** uniform \`16px\` vertical gap with zero collapsed margins (\`> * { margin: 0 }\`).
- **Two optical sizes:** \`14px / 22px\` for product docs and changelogs; \`17px / 1.7\` for essays and release deep-dives.

#### Recommended Usage

1. Mount \`<Prose size="product">\` around release notes, help-center articles, or legal terms.
2. Switch to \`<Prose size="reading">\` for editorial posts where eye travel benefits from softer ink contrast.

> Good prose styling gets out of the way: headings anchor the scan path, quotes step quietly off the margin, and inline code stays crisp without shouting.

\`\`\`tsx
import { Prose } from "@/components/ui/prose";

export function Article({ html }: { html: string }) {
  return (
    <Prose size="reading" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
\`\`\`

| Mode | Body Size | Line Height | Intended Surface |
| --- | --- | --- | --- |
| \`product\` | 14px | 22px (1.57) | Docs, changelogs, legal pages |
| \`reading\` | 17px | 1.7 (28.9px) | Essays, blog posts, long reads |

---

*Published with standalone \`prose.css\` · Zero global leakage · Light & dark token parity.*
`;

function StaticProseArticle() {
  return (
    <>
      <h1>Typography for Markup You Do Not Control</h1>
      <p>
        When a page renders output from a Markdown pipeline, a headless CMS, or
        a rich-text export, the component layer rarely owns the inner tags.
        Caliper&apos;s <code>Prose</code> sets a strict <code>64ch</code>{" "}
        measure and vertical rhythm from the wrapper alone.
      </p>

      <h2>Quiet Links &amp; Accessible Hierarchy</h2>
      <p>
        Links stay underlined by default—using a hairline <code>1px</code> rule
        that thickens to <code>2px</code> on hover—so colour is never the sole
        cue. Inspect the{" "}
        <a href="#principles" onClick={(e) => e.preventDefault()}>
          design principles
        </a>{" "}
        or review the{" "}
        <a href="#tokens" onClick={(e) => e.preventDefault()}>
          token specification
        </a>{" "}
        to see how restraint keeps dense pages legible.
      </p>

      <h3>Core Rhythm Decisions</h3>
      <ul>
        <li>
          <strong>Readable measure:</strong> capped at <code>64ch</code> (
          <code>max-inline-size: 64ch</code>) across both <code>product</code>{" "}
          and <code>reading</code> scales.
        </li>
        <li>
          <strong>Grid spacing:</strong> uniform <code>16px</code> vertical
          gap with zero collapsed margins.
        </li>
        <li>
          <strong>Two optical sizes:</strong> <code>14px / 22px</code> for
          product docs and changelogs; <code>17px / 1.7</code> for essays and
          long reads.
        </li>
      </ul>

      <h4>Recommended Usage</h4>
      <ol>
        <li>
          Mount <code>{`<Prose size="product">`}</code> around release notes,
          help-center articles, or legal terms.
        </li>
        <li>
          Switch to <code>{`<Prose size="reading">`}</code> for editorial posts
          where eye travel benefits from softer ink contrast.
        </li>
      </ol>

      <blockquote>
        <p>
          Good prose styling gets out of the way: headings anchor the scan path,
          quotes step quietly off the margin, and inline code stays crisp
          without shouting.
        </p>
      </blockquote>

      <pre>
        <code>{`import { Prose } from "@/components/ui/prose";

export function Article({ html }: { html: string }) {
  return (
    <Prose size="reading" dangerouslySetInnerHTML={{ __html: html }} />
  );
}`}</code>
      </pre>

      <table>
        <thead>
          <tr>
            <th>Mode</th>
            <th>Body Size</th>
            <th>Line Height</th>
            <th>Intended Surface</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>product</code>
            </td>
            <td>14px</td>
            <td>22px (1.57)</td>
            <td>Docs, changelogs, legal pages</td>
          </tr>
          <tr>
            <td>
              <code>reading</code>
            </td>
            <td>17px</td>
            <td>1.7 (28.9px)</td>
            <td>Essays, blog posts, long reads</td>
          </tr>
        </tbody>
      </table>

      <hr />
      <small>
        Standalone <code>prose.css</code> · 64ch readable measure · Hover any
        link above to test quiet underline thickening (1px → 2px).
      </small>
    </>
  );
}

function MeasureFrame({
  showGuide,
  size,
  children,
}: {
  showGuide: boolean;
  size: "product" | "reading";
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-fit max-w-full">
      {showGuide && (
        <div className="mb-2 flex items-center justify-between border-b border-dashed border-(--border-strong)/60 pb-1 font-mono text-[11px] text-(--muted-foreground)">
          <span>0ch</span>
          <span>
            max-inline-size: 64ch · data-size=&quot;{size}&quot;
          </span>
          <span>64ch</span>
        </div>
      )}
      <div
        className={
          showGuide
            ? "border-x border-dashed border-(--border-strong)/50 px-3 -mx-3"
            : ""
        }
      >
        {children}
      </div>
    </div>
  );
}

export default function CaliperProseDemo() {
  const [viewMode, setViewMode] = useState<ViewMode>("product");
  const [showGuide, setShowGuide] = useState(true);
  const [liveMarkdownMode, setLiveMarkdownMode] = useState(false);
  const [markdownSource, setMarkdownSource] = useState(INITIAL_MARKDOWN);

  const renderProseContent = () =>
    liveMarkdownMode ? (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} onClick={(e) => e.preventDefault()}>
              {children}
            </a>
          ),
        }}
      >
        {markdownSource}
      </ReactMarkdown>
    ) : (
      <StaticProseArticle />
    );

  return (
    <div className="caliper-prose-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-(--border)">
      {/* Top Workspace Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-(--border) bg-(--surface) px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold tracking-tight text-(--foreground)">
            Caliper UI · Prose
          </span>
          <VariantTabs
            items={VIEW_MODES}
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="字号密度切换"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={showGuide ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setShowGuide((v) => !v)}
          >
            <Ruler className="size-3.5" />
            64ch 标尺
          </Button>
          <Button
            type="button"
            variant={liveMarkdownMode ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setLiveMarkdownMode((v) => !v)}
          >
            {liveMarkdownMode ? (
              <>
                <BookOpen className="size-3.5" />
                Markdown 实时包壳
              </>
            ) : (
              <>
                <Code2 className="size-3.5" />
                试试 Markdown 编辑
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === "compare" ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-(--border) md:grid-cols-2 md:divide-x md:divide-y-0">
          <section className="flex min-h-0 flex-col bg-(--surface)">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--border) bg-(--background) px-5 font-mono text-[11px] text-(--muted-foreground)">
              <span>size=&quot;product&quot;</span>
              <span>14px / 22px · 文档与更新日志</span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              <MeasureFrame showGuide={showGuide} size="product">
                <Prose size="product">{renderProseContent()}</Prose>
              </MeasureFrame>
            </div>
          </section>

          <section className="flex min-h-0 flex-col bg-(--surface)">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--border) bg-(--background) px-5 font-mono text-[11px] text-(--muted-foreground)">
              <span>size=&quot;reading&quot;</span>
              <span>17px / 1.7 · 长文阅读态</span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              <MeasureFrame showGuide={showGuide} size="reading">
                <Prose size="reading">{renderProseContent()}</Prose>
              </MeasureFrame>
            </div>
          </section>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {liveMarkdownMode && (
            <div className="flex w-2/5 min-w-[260px] shrink-0 flex-col border-r border-(--border) bg-(--background)">
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--border) px-4 font-mono text-[11px] text-(--muted-foreground)">
                <span>Markdown 源码（实时套入 &lt;Prose&gt;）</span>
                <button
                  type="button"
                  onClick={() => setMarkdownSource(INITIAL_MARKDOWN)}
                  className="cursor-pointer underline decoration-(--border-strong) underline-offset-2 hover:text-(--foreground)"
                >
                  重置
                </button>
              </div>
              <textarea
                aria-label="Markdown source"
                value={markdownSource}
                onChange={(e) => setMarkdownSource(e.target.value)}
                spellCheck={false}
                className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-(--foreground) outline-none"
              />
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto bg-(--surface) px-6 py-7 lg:px-12">
            <MeasureFrame showGuide={showGuide} size={viewMode}>
              <Prose size={viewMode}>{renderProseContent()}</Prose>
            </MeasureFrame>
          </div>
        </div>
      )}
    </div>
  );
}
