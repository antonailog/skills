// Source: https://www.prompt-kit.com/docs/markdown | License: MIT (ibelick/prompt-kit)
// Ported markdown.tsx + code-block.tsx with shiki/core selective languages (tsx, typescript, bash, json)
// and dual light/dark highlighting inside a 1500x560 layout mini-app frame.

import { useEffect, useMemo, useRef, useState } from "react";
import type { Components } from "react-markdown";
import {
  Check,
  Copy,
  ExternalLink,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  CodeBlock,
  CodeBlockCode,
  CodeBlockGroup,
} from "./code-block";
import {
  extractLanguage,
  Markdown,
  parseMarkdownIntoBlocks,
} from "./markdown";
import "./promptkit-markdown.css";

type Mode = "static" | "streaming" | "custom";

const MODES: readonly { key: Mode; label: string }[] = [
  { key: "static", label: "完整文档" },
  { key: "streaming", label: "AI 流式输出" },
  { key: "custom", label: "自定义组件映射" },
];

const STATIC_MARKDOWN = `# Memoized Markdown Renderer

\`prompt-kit/markdown\` splits incoming Markdown with \`marked.lexer()\` and wraps each top-level token in \`React.memo\`. During long AI responses, completed blocks never re-parse or re-highlight.

## Key Capabilities

- **Block-level memoization** — only the active trailing block re-renders while streaming.
- **GFM extensions** — tables, ~~strikethrough~~, autolinks, and task checklists.
- **Single-newline breaks** — powered by \`remark-breaks\` for natural chat formatting.
First line in a reply
Second line preserved without trailing spaces.

### Release Checklist

- [x] Lex Markdown into independent top-level blocks
- [x] Render GFM tables, lists, and blockquotes via \`react-markdown\`
- [x] Highlight fenced code blocks with Shiki
- [ ] Attach custom heading & callout overrides

## Performance Comparison

| Strategy | Re-parsed Blocks / Token | Code Highlight Cost | Stream Smoothness |
| --- | --- | --- | --- |
| Naive \`react-markdown\` | All blocks (O(n)) | Re-runs every block | Janky on long docs |
| \`marked.lexer\` + \`React.memo\` | Last block only (O(1)) | Cached per block | 60 fps steady |

> **Design note:** Keeping the block key stable (\`\${blockId}-block-\${index}\`) lets React bail out of unchanged paragraphs, tables, and highlighted code blocks immediately.

## Code Highlighting (Shiki)

\`\`\`tsx
import { Markdown } from "@/components/prompt-kit/markdown";

export function AssistantMessage({ content }: { content: string }) {
  return (
    <Markdown id="msg-42" className="prose prose-sm dark:prose-invert">
      {content}
    </Markdown>
  );
}
\`\`\`

\`\`\`bash
npx shadcn@latest add "https://prompt-kit.com/c/markdown.json"
\`\`\`

Learn more in the [prompt-kit documentation](https://www.prompt-kit.com/docs/markdown).
`;

const STREAMING_MARKDOWN = `# Streaming Analysis: API Latency Spike

I inspected the edge gateway logs from **14:00–14:25 UTC** and isolated the bottleneck to connection pool saturation in \`us-east-1\`.

## Root Cause Summary

1. Upstream webhook retries spiked **4.2×** after a downstream TLS rotation.
2. Keep-alive sockets stayed pinned for \`65s\` while workers waited on cold reads.
3. Regional fallback routed traffic cleanly once circuit breakers tripped.

## Impact by Region

| Region | p50 Latency | p99 Latency | Error Rate |
| --- | --- | --- | --- |
| \`us-east-1\` | 42 ms | 812 ms | 1.84% |
| \`eu-central-1\` | 38 ms | 119 ms | 0.02% |
| \`ap-northeast-1\` | 51 ms | 144 ms | 0.00% |

## Recommended Patch

\`\`\`typescript
export const gatewayConfig = {
  idleTimeoutMs: 15_000,
  maxConnectionsPerHost: 128,
  retry: {
    attempts: 3,
    backoff: "exponential" as const,
  },
};
\`\`\`

> Applying a 15-second idle timeout and capping retry concurrency recovers p99 latency under 140 ms within two deploy waves.

\`\`\`json
{
  "service": "edge-gateway",
  "status": "mitigated",
  "p99TargetMs": 140
}
\`\`\`
`;

const CUSTOM_MARKDOWN = `# Custom Component Mapping

Pass a \`components\` prop to override how headings, links, blockquotes, tables, and code blocks render while keeping \`marked.lexer\` block memoization intact.

## Interactive Code Header

\`\`\`tsx
function CustomCodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <CodeBlock>
      <CodeBlockGroup className="border-b px-4 py-2">
        <span>{language}</span>
        <CopyButton value={code} />
      </CodeBlockGroup>
      <CodeBlockCode code={code} language={language} />
    </CodeBlock>
  );
}
\`\`\`

## Styled Callouts & External Links

> Custom blockquotes can render as structured callout cards with accent rails, ideal for documentation portals and AI citation summaries.

Reference links such as [React Markdown](https://github.com/remarkjs/react-markdown) and [Shiki](https://shiki.style) automatically receive an external link indicator.

## Token Configuration

| Override Slot | Default Element | Custom Behavior |
| --- | --- | --- |
| \`h1\` / \`h2\` | Plain heading | Section pill + anchor marker |
| \`blockquote\` | Border-left quote | Tinted info callout panel |
| \`code\` (block) | Bare \`CodeBlock\` | \`CodeBlockGroup\` header + Copy button |
| \`a\` | Standard link | Accent underline + external icon |
`;

function CopyCodeButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

const CUSTOM_COMPONENTS: Partial<Components> = {
  h1: ({ children }) => (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sparkles className="size-3.5" />
      </span>
      <h1 className="m-0! border-0! pb-0! text-2xl font-bold tracking-tight">
        {children}
      </h1>
    </div>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-2.5 flex items-center gap-2 border-b border-border pb-2 text-lg font-semibold tracking-tight">
      <span className="font-mono text-xs text-muted-foreground">#</span>
      <span>{children}</span>
    </h2>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-4 rounded-lg border border-border border-l-4 border-l-primary bg-muted/50 px-4 py-3 not-italic text-foreground/90 [&>p]:m-0">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
    >
      <span>{children}</span>
      <ExternalLink className="size-3 shrink-0 opacity-70" />
    </a>
  ),
  code: function CustomCodeComponent({ className, children, ...props }) {
    const isInline =
      !props.node?.position?.start.line ||
      props.node?.position?.start.line === props.node?.position?.end.line;

    if (isInline) {
      return (
        <code
          className={cn(
            "rounded-md border border-border/70 bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground",
            className,
          )}
        >
          {children}
        </code>
      );
    }

    const language = extractLanguage(className);
    const codeText = String(children ?? "").replace(/\n$/, "");

    return (
      <CodeBlock className={className}>
        <CodeBlockGroup className="border-b border-border bg-muted/40 px-4 py-2">
          <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
            {language}
          </span>
          <CopyCodeButton value={codeText} />
        </CodeBlockGroup>
        <CodeBlockCode code={codeText} language={language} />
      </CodeBlock>
    );
  },
  pre: ({ children }) => <>{children}</>,
};

function summarizeBlock(raw: string): { kind: string; preview: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: "space", preview: "(whitespace)" };
  if (trimmed.startsWith("```")) {
    const lang = trimmed.slice(3).split(/\s/)[0] || "code";
    return { kind: `code:${lang}`, preview: trimmed.split("\n")[1] ?? "…" };
  }
  if (trimmed.startsWith("#")) {
    const level = trimmed.match(/^#+/)?.[0].length ?? 1;
    return { kind: `h${level}`, preview: trimmed.replace(/^#+\s*/, "") };
  }
  if (trimmed.startsWith("|")) return { kind: "table", preview: trimmed.split("\n")[0] };
  if (trimmed.startsWith(">")) return { kind: "quote", preview: trimmed.replace(/^>\s*/, "") };
  if (/^[-*+]\s|\d+\.\s/.test(trimmed)) return { kind: "list", preview: trimmed.split("\n")[0] };
  return { kind: "paragraph", preview: trimmed.split("\n")[0] };
}

export default function PromptKitMarkdownDemo() {
  const [mode, setMode] = useState<Mode>("static");
  const [showInspector, setShowInspector] = useState(true);
  const [streamPos, setStreamPos] = useState<number>(STREAMING_MARKDOWN.length);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const startStream = () => {
    setStreamPos(0);
    setIsStreaming(true);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (mode === "streaming") {
      setStreamPos(0);
      setIsStreaming(true);
      scrollRef.current?.scrollTo({ top: 0 });
    } else {
      setIsStreaming(false);
    }
  }, [mode]);

  useEffect(() => {
    if (!isStreaming) return;
    const id = window.setInterval(() => {
      setStreamPos((prev) => {
        const next = Math.min(prev + 14, STREAMING_MARKDOWN.length);
        if (next >= STREAMING_MARKDOWN.length) {
          setIsStreaming(false);
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [isStreaming]);

  const activeMarkdown =
    mode === "static"
      ? STATIC_MARKDOWN
      : mode === "streaming"
        ? STREAMING_MARKDOWN.slice(0, streamPos)
        : CUSTOM_MARKDOWN;

  const blocks = useMemo(
    () => parseMarkdownIntoBlocks(activeMarkdown).filter((b) => b.trim().length > 0),
    [activeMarkdown],
  );

  const progress = Math.round((streamPos / STREAMING_MARKDOWN.length) * 100);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Workspace Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-tight text-foreground">
            prompt-kit · Markdown
          </span>
          <VariantTabs
            items={MODES}
            value={mode}
            onChange={setMode}
            ariaLabel="Markdown 渲染模式"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {mode === "streaming" && (
            <>
              <span className="mr-1 font-mono text-xs text-muted-foreground tabular-nums">
                {progress}% · {blocks.length} blocks
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2.5 text-xs"
                onClick={() => {
                  if (streamPos >= STREAMING_MARKDOWN.length) {
                    startStream();
                  } else {
                    setIsStreaming((s) => !s);
                  }
                }}
              >
                {isStreaming ? (
                  <>
                    <Pause className="size-3" />
                    暂停
                  </>
                ) : (
                  <>
                    <Play className="size-3" />
                    {streamPos >= STREAMING_MARKDOWN.length ? "重播" : "继续"}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                onClick={startStream}
              >
                <RotateCcw className="size-3" />
                重放
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                disabled={streamPos >= STREAMING_MARKDOWN.length}
                onClick={() => {
                  setStreamPos(STREAMING_MARKDOWN.length);
                  setIsStreaming(false);
                }}
              >
                <SkipForward className="size-3" />
                直达完成
              </Button>
            </>
          )}
          <Button
            type="button"
            variant={showInspector ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setShowInspector((v) => !v)}
          >
            <Layers className="size-3.5" />
            分块监测 ({blocks.length})
          </Button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Rendered Markdown Canvas */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5 lg:px-10"
        >
          <div className="mx-auto max-w-3xl">
            <Markdown
              id={`promptkit-${mode}`}
              className="promptkit-markdown-prose"
              components={mode === "custom" ? CUSTOM_COMPONENTS : undefined}
            >
              {activeMarkdown}
            </Markdown>
            {mode === "streaming" && isStreaming && (
              <span className="promptkit-markdown-cursor ml-0.5" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Right Block Memoization Inspector */}
        {showInspector && (
          <aside className="hidden w-72 shrink-0 flex-col border-l bg-muted/20 md:flex">
            <div className="flex items-center justify-between border-b px-3.5 py-2.5">
              <span className="text-xs font-medium text-foreground">
                marked.lexer 分块缓存
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                {blocks.length}
              </span>
            </div>
            <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">
              {blocks.map((raw, idx) => {
                const { kind, preview } = summarizeBlock(raw);
                const isActive =
                  mode === "streaming" && isStreaming && idx === blocks.length - 1;
                return (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-lg border px-2.5 py-2 text-xs transition-colors",
                      isActive
                        ? "border-primary/40 bg-primary/5"
                        : "border-border/70 bg-background/80",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-foreground">
                        #{idx + 1} · {kind}
                      </span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-medium",
                          isActive
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                        )}
                      >
                        {isActive ? "streaming" : "memoized"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-muted-foreground">
                      {preview}
                    </p>
                  </div>
                );
              })}
              {blocks.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Waiting for tokens…
                </p>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
