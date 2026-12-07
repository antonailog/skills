// 来源：https://github.com/vercel/ai-chatbot （artifact.tsx / artifact-actions.tsx / artifact-close-button.tsx / artifact-messages.tsx / document-preview.tsx / greeting.tsx · 演示页 https://chat.vercel.ai） · 许可证：Apache-2.0
// 移植：去掉 Next.js、SWR、@ai-sdk/react 与数据库依赖，保留经典左窄对话流（40%）+ 右全高 Artifact 画布（60% bg-sidebar）分栏壳、framer-motion（改 motion/react）弹性展开动画、
// Greeting 空态、DocumentPreview 卡片、text/code/sheet/image 四种产物预览编辑、版本历史（v1/v2）与行级 Diff 对比、VersionFooter 回滚条及窄屏全屏覆层。

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  FileSpreadsheet,
  FileText,
  GitCompare,
  History,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Play,
  Redo2,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

/* ------------------------------------------------------------------ types */

type ArtifactKind = "text" | "code" | "sheet" | "image";

interface ArtifactVersion {
  id: string;
  createdAt: string;
  content: string;
}

interface ArtifactDoc {
  id: string;
  title: string;
  kind: ArtifactKind;
  versions: ArtifactVersion[];
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  docId?: string;
}

/* ------------------------------------------------------------- mock data */

const INITIAL_DOCS: Record<string, ArtifactDoc> = {
  "doc-text": {
    id: "doc-text",
    title: "Edge Caching Architecture Brief",
    kind: "text",
    versions: [
      {
        id: "v1",
        createdAt: "12 minutes ago",
        content: `# Edge Caching Architecture Brief

## Context
Regional API latency spikes during peak traffic when cache misses fall through to the primary database.

## Proposal
Introduce stale-while-revalidate caching at the CDN edge with tag-based invalidation on mutation endpoints.

## Metrics
- Target p95 latency: under 60ms
- Expected origin offload: 75%`,
      },
      {
        id: "v2",
        createdAt: "2 minutes ago",
        content: `# Edge Caching Architecture Brief

## Context
Regional API latency spikes during peak traffic when cache misses fall through to the primary Postgres cluster.

## Proposal
Introduce stale-while-revalidate caching at the CDN edge with surrogate-key invalidation triggered directly from write webhooks.

## Rollout Plan
1. Shadow cache read-only catalog routes for 48 hours.
2. Enable tag purges on product and pricing mutations.
3. Monitor origin CPU and cache hit ratio per region.

## Target Metrics
- Target p95 latency: under 45ms globally
- Expected origin offload: 82%+`,
      },
    ],
  },
  "doc-code": {
    id: "doc-code",
    title: "rate-limiter.ts",
    kind: "code",
    versions: [
      {
        id: "v1",
        createdAt: "9 minutes ago",
        content: `export function createTokenBucket(capacity: number, refillPerSec: number) {
  let tokens = capacity;
  let lastRefill = Date.now();

  return function allow(): boolean {
    const now = Date.now();
    const elapsed = (now - lastRefill) / 1000;
    tokens = Math.min(capacity, tokens + elapsed * refillPerSec);
    lastRefill = now;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}`,
      },
      {
        id: "v2",
        createdAt: "1 minute ago",
        content: `export interface BucketResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function createTokenBucket(capacity: number, refillPerSec: number) {
  let tokens = capacity;
  let lastRefill = Date.now();

  return function consume(cost = 1): BucketResult {
    const now = Date.now();
    const elapsed = (now - lastRefill) / 1000;
    tokens = Math.min(capacity, tokens + elapsed * refillPerSec);
    lastRefill = now;

    if (tokens < cost) {
      return {
        allowed: false,
        remaining: Math.floor(tokens),
        retryAfterMs: Math.ceil(((cost - tokens) / refillPerSec) * 1000),
      };
    }

    tokens -= cost;
    return { allowed: true, remaining: Math.floor(tokens), retryAfterMs: 0 };
  };
}`,
      },
    ],
  },
  "doc-sheet": {
    id: "doc-sheet",
    title: "Q4 Inference Cost Model.csv",
    kind: "sheet",
    versions: [
      {
        id: "v1",
        createdAt: "15 minutes ago",
        content: `Model,Input $/1M,Output $/1M,Monthly Calls,Est. Cost
gpt-5-mini,0.25,2.00,1200000,$1,420
claude-sonnet,3.00,15.00,450000,$4,950
gemini-flash,0.15,0.60,2400000,$890`,
      },
      {
        id: "v2",
        createdAt: "3 minutes ago",
        content: `Model,Input $/1M,Output $/1M,Monthly Calls,Cache Hit,Est. Cost
gpt-5-mini,0.25,2.00,1200000,42%,$1,080
claude-sonnet,3.00,15.00,450000,58%,$3,120
gemini-flash,0.15,0.60,2400000,35%,$710
Total,-,-,4050000,45%,$4,910`,
      },
    ],
  },
  "doc-image": {
    id: "doc-image",
    title: "Request Pipeline Diagram",
    kind: "image",
    versions: [
      {
        id: "v1",
        createdAt: "6 minutes ago",
        content: "pipeline-v1",
      },
      {
        id: "v2",
        createdAt: "just now",
        content: "pipeline-v2",
      },
    ],
  },
};

const INITIAL_MESSAGES: ChatMsg[] = [
  {
    id: "u1",
    role: "user",
    text: "Draft an edge caching brief and a TypeScript token bucket limiter we can iterate on.",
  },
  {
    id: "a1",
    role: "assistant",
    text: "I created the architecture brief and updated it with a phased rollout plan. Click any preview card to open it in the Artifact canvas.",
    docId: "doc-text",
  },
  {
    id: "a2",
    role: "assistant",
    text: "Here is the companion TypeScript token bucket implementation with retry-after calculation.",
    docId: "doc-code",
  },
];

/* ------------------------------------------------------------ diff helper */

function computeLineDiff(oldStr: string, newStr: string) {
  const oldLines = oldStr.split("\n");
  const newLines = newStr.split("\n");
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);
  const rows: { type: "same" | "del" | "add"; text: string }[] = [];

  const maxLen = Math.max(oldLines.length, newLines.length);
  for (let i = 0; i < maxLen; i++) {
    const o = oldLines[i];
    const n = newLines[i];
    if (o === n && o !== undefined) {
      rows.push({ type: "same", text: o });
    } else {
      if (o !== undefined && !newSet.has(o)) rows.push({ type: "del", text: o });
      if (n !== undefined && !oldSet.has(n)) rows.push({ type: "add", text: n });
      else if (n !== undefined && o !== n) rows.push({ type: "same", text: n });
    }
  }
  return rows;
}

/* ----------------------------------------------------------- sub-renderers */

function KindIcon({ kind, className = "size-3.5" }: { kind: ArtifactKind; className?: string }) {
  if (kind === "code") return <Code2 className={className} />;
  if (kind === "sheet") return <FileSpreadsheet className={className} />;
  if (kind === "image") return <ImageIcon className={className} />;
  return <FileText className={className} />;
}

function ImageArtifactCanvas({ versionKey }: { versionKey: string }) {
  const isV2 = versionKey === "pipeline-v2";
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono uppercase tracking-wider">Generated SVG Canvas</span>
          <span>{isV2 ? "v2 · With Edge Cache" : "v1 · Direct Origin"}</span>
        </div>
        <svg viewBox="0 0 520 180" className="w-full" role="img" aria-label="Request pipeline">
          <defs>
            <linearGradient id="vca-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <rect x="14" y="60" width="110" height="58" rx="12" fill="url(#vca-grad)" stroke="currentColor" strokeOpacity="0.25" />
          <text x="69" y="86" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Client</text>
          <text x="69" y="104" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">Browser / SDK</text>

          <line x1="124" y1="89" x2="188" y2="89" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />

          {isV2 ? (
            <>
              <rect x="188" y="48" width="144" height="82" rx="14" fill="#10b981" fillOpacity="0.14" stroke="#10b981" strokeWidth="1.5" />
              <text x="260" y="78" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Edge SWR Cache</text>
              <text x="260" y="96" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.72">Hit: 82% · 38ms</text>
              <text x="260" y="114" textAnchor="middle" fontSize="9.5" fill="#059669">Tag Purge Webhook</text>
              <line x1="332" y1="89" x2="394" y2="89" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />
            </>
          ) : (
            <line x1="188" y1="89" x2="394" y2="89" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
          )}

          <rect x="394" y="60" width="112" height="58" rx="12" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.25" />
          <text x="450" y="86" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Primary DB</text>
          <text x="450" y="104" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">Postgres US-East</text>
        </svg>
      </div>
    </div>
  );
}

function SheetArtifactTable({ content }: { content: string }) {
  const rows = content
    .trim()
    .split("\n")
    .map((r) => r.split(","));
  const header = rows[0] ?? [];
  const body = rows.slice(1);
  return (
    <div className="p-4">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-muted/70 text-muted-foreground">
            <tr>
              {header.map((col, idx) => (
                <th key={idx} className="border-b border-border px-3 py-2 font-medium">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-border/60 last:border-b-0 hover:bg-muted/40">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={cn(
                      "px-3 py-2 tabular-nums",
                      cIdx === 0 ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DocumentPreviewCard({
  doc,
  isActive,
  onOpen,
}: {
  doc: ArtifactDoc;
  isActive: boolean;
  onOpen: () => void;
}) {
  const latest = doc.versions[doc.versions.length - 1];
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group relative mt-2 block w-full max-w-[380px] cursor-pointer text-left transition-all",
        isActive && "ring-2 ring-ring/40 rounded-2xl",
      )}
    >
      <div className="flex items-center justify-between gap-2 rounded-t-2xl border border-b-0 border-border/70 bg-background px-3.5 py-2.5 dark:bg-muted/60">
        <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
          <KindIcon kind={doc.kind} className="size-3.5 shrink-0" />
          <span className="truncate text-xs font-medium text-foreground">{doc.title}</span>
        </div>
        <span className="rounded-md p-1 text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground">
          <Maximize2 className="size-3.5" />
        </span>
      </div>
      <div className="relative h-[108px] overflow-hidden rounded-b-2xl border border-t border-border/70 bg-muted/40 p-3">
        {doc.kind === "code" ? (
          <pre className="font-mono text-[11px] leading-4 text-muted-foreground">{latest.content}</pre>
        ) : (
          <p className="whitespace-pre-line text-xs leading-5 text-muted-foreground">
            {latest.content}
          </p>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background/95 to-transparent dark:from-muted" />
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ Demo */

const MODES = [
  { key: "split", label: "分栏展开（4 种产物）" },
  { key: "chat", label: "纯对话含产物卡" },
  { key: "empty", label: "空态 Greeting" },
  { key: "mobile", label: "窄屏全屏覆层" },
] as const;
type DemoMode = (typeof MODES)[number]["key"];

export default function Demo() {
  const [demoMode, setDemoMode] = useState<DemoMode>("split");
  const [docs, setDocs] = useState<Record<string, ArtifactDoc>>(INITIAL_DOCS);
  const [messages, setMessages] = useState<ChatMsg[]>(INITIAL_MESSAGES);
  const [activeDocId, setActiveDocId] = useState<string | null>("doc-text");
  const [versionIndex, setVersionIndex] = useState<number>(1);
  const [editorMode, setEditorMode] = useState<"edit" | "diff">("edit");
  const [dirty, setDirty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [runOutput, setRunOutput] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);

  const saveTimerRef = useRef<number | null>(null);
  const activeDoc = activeDocId ? docs[activeDocId] : null;
  const isCurrentVersion = activeDoc ? versionIndex === activeDoc.versions.length - 1 : true;
  const displayedVersion = activeDoc?.versions[versionIndex] ?? activeDoc?.versions[0];
  const prevVersion = activeDoc && versionIndex > 0 ? activeDoc.versions[versionIndex - 1] : null;

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const openDocument = useCallback(
    (docId: string) => {
      const target = docs[docId];
      if (!target) return;
      setActiveDocId(docId);
      setVersionIndex(target.versions.length - 1);
      setEditorMode("edit");
      setRunOutput(null);
    },
    [docs],
  );

  const switchDemoMode = (next: DemoMode) => {
    setDemoMode(next);
    setEditorMode("edit");
    setRunOutput(null);
    if (next === "empty") {
      setMessages([]);
      setActiveDocId(null);
    } else if (next === "chat") {
      setMessages(INITIAL_MESSAGES);
      setActiveDocId(null);
    } else if (next === "split" || next === "mobile") {
      setMessages(INITIAL_MESSAGES);
      setActiveDocId("doc-text");
      setVersionIndex(docs["doc-text"].versions.length - 1);
    }
  };

  const handleEditContent = (nextText: string) => {
    if (!activeDoc) return;
    setDirty(true);
    setDocs((prev) => {
      const cur = prev[activeDoc.id];
      const nextVersions = cur.versions.map((v, i) =>
        i === cur.versions.length - 1 ? { ...v, content: nextText } : v,
      );
      return { ...prev, [activeDoc.id]: { ...cur, versions: nextVersions } };
    });
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setDirty(false), 650);
  };

  const handleRestoreVersion = () => {
    if (!activeDoc || !displayedVersion) return;
    setDocs((prev) => {
      const cur = prev[activeDoc.id];
      const sliced = cur.versions.slice(0, versionIndex + 1);
      return { ...prev, [activeDoc.id]: { ...cur, versions: sliced } };
    });
    setEditorMode("edit");
  };

  const handleSend = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || streaming) return;
    setInput("");
    setStreaming(true);
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    if (demoMode === "empty") setDemoMode("split");

    window.setTimeout(() => {
      const targetId = trimmed.toLowerCase().includes("cost") || trimmed.toLowerCase().includes("sheet")
        ? "doc-sheet"
        : trimmed.toLowerCase().includes("diagram") || trimmed.toLowerCase().includes("image")
          ? "doc-image"
          : "doc-text";
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: `Updated and opened "${docs[targetId].title}" in the artifact canvas.`,
          docId: targetId,
        },
      ]);
      openDocument(targetId);
      setStreaming(false);
    }, 650);
  };

  const isMobile = demoMode === "mobile";
  const isSplitOpen = Boolean(activeDoc);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={MODES} value={demoMode} onChange={switchDemoMode} />
        {isSplitOpen && (
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1 text-xs">
            {(Object.values(docs) as ArtifactDoc[]).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => openDocument(d.id)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors",
                  activeDocId === d.id
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <KindIcon kind={d.kind} className="size-3" />
                {d.kind}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          className={cn(
            "relative mx-auto flex h-full overflow-hidden bg-background transition-[max-width] duration-300",
            isMobile ? "max-w-[420px] border-x border-border" : "w-full",
          )}
        >
          {/* Left Chat Column */}
          <div
            className={cn(
              "flex h-full min-w-0 flex-col bg-background transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
              isSplitOpen && !isMobile ? "w-[40%] shrink-0" : "flex-1",
            )}
          >
            <header className="flex h-[57px] shrink-0 items-center justify-between border-b border-border/50 px-4">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
                  <Sparkles className="size-3.5" />
                </span>
                <span className="text-sm font-semibold tracking-tight">AI Chatbot</span>
              </div>
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                Claude Sonnet
              </span>
            </header>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5">
              {messages.length === 0 ? (
                <div className="my-auto flex flex-col items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center text-2xl font-semibold tracking-tight text-foreground"
                  >
                    What can I help with?
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-2 text-center text-sm text-muted-foreground"
                  >
                    Ask a question, write code, or explore ideas.
                  </motion.div>
                  <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-2">
                    {[
                      "Draft an edge caching brief",
                      "Build Q4 inference cost sheet",
                      "Draw request pipeline diagram",
                      "Write a token bucket limiter",
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSend(prompt)}
                        className="cursor-pointer rounded-xl border border-border bg-card px-3 py-2.5 text-left text-xs text-foreground transition-colors hover:bg-muted"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        msg.role === "user" ? "items-end" : "items-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                          msg.role === "user"
                            ? "bg-foreground text-background"
                            : "bg-transparent px-0 text-foreground",
                        )}
                      >
                        {msg.text}
                      </div>
                      {msg.docId && docs[msg.docId] && (
                        <DocumentPreviewCard
                          doc={docs[msg.docId]}
                          isActive={activeDocId === msg.docId}
                          onOpen={() => openDocument(msg.docId!)}
                        />
                      )}
                    </div>
                  ))}
                  {streaming && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" />
                      Thinking…
                    </div>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="shrink-0 p-3 pt-1"
            >
              <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-2xl border border-border bg-muted/40 px-3 py-2 focus-within:border-ring">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Send a message…"
                  aria-label="Send a message"
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || streaming}
                  aria-label="Send"
                  className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="size-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Artifact Canvas (Desktop 60% split OR Mobile spring overlay) */}
          <AnimatePresence>
            {activeDoc && displayedVersion && (
              <motion.aside
                key={isMobile ? "mobile-artifact" : "desktop-artifact"}
                initial={isMobile ? { opacity: 0, y: 24, scale: 0.96 } : { width: 0, opacity: 0.4 }}
                animate={
                  isMobile
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { width: "60%", opacity: 1 }
                }
                exit={isMobile ? { opacity: 0, scale: 0.96 } : { width: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className={cn(
                  "flex h-full shrink-0 flex-col overflow-hidden bg-sidebar",
                  isMobile
                    ? "absolute inset-0 z-40 w-full"
                    : "border-l border-border/60",
                )}
              >
                {/* Artifact Header */}
                <div className="flex h-[57px] shrink-0 items-center justify-between border-b border-border/50 px-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveDocId(null)}
                      aria-label="Close artifact"
                      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-all hover:border-border hover:bg-muted hover:text-foreground active:scale-95"
                    >
                      <X className="size-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
                        {activeDoc.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        {dirty ? (
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                            Saving...
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Updated {displayedVersion.createdAt}
                          </span>
                        )}
                        {activeDoc.versions.length > 1 && (
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
                            v{versionIndex + 1}/{activeDoc.versions.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Horizontal Action Controls */}
                  <div className="flex items-center gap-1">
                    {activeDoc.kind === "code" && (
                      <button
                        type="button"
                        onClick={() =>
                          setRunOutput(
                            `> consume(1) => { allowed: true, remaining: 9, retryAfterMs: 0 }\n> consume(12) => { allowed: false, remaining: 9, retryAfterMs: 600 }`,
                          )
                        }
                        title="Run code"
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <Play className="size-3" />
                        Run
                      </button>
                    )}
                    {activeDoc.versions.length > 1 && activeDoc.kind !== "image" && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditorMode((m) => (m === "edit" ? "diff" : "edit"))
                        }
                        title="View changes"
                        className={cn(
                          "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                          editorMode === "diff"
                            ? "bg-foreground text-background"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <GitCompare className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={versionIndex <= 0}
                      onClick={() => setVersionIndex((v) => Math.max(0, v - 1))}
                      title="Previous version"
                      aria-label="Previous version"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Undo2 className="size-4" />
                    </button>
                    <button
                      type="button"
                      disabled={versionIndex >= activeDoc.versions.length - 1}
                      onClick={() =>
                        setVersionIndex((v) => Math.min(activeDoc.versions.length - 1, v + 1))
                      }
                      title="Next version"
                      aria-label="Next version"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Redo2 className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(displayedVersion.content).catch(() => {});
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1400);
                      }}
                      title="Copy to clipboard"
                      aria-label="Copy to clipboard"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                    </button>
                  </div>
                </div>

                {/* Artifact Content Area */}
                <div className="relative min-h-0 flex-1 overflow-y-auto bg-background">
                  {editorMode === "diff" && prevVersion ? (
                    <div className="p-5 font-mono text-xs leading-6">
                      <div className="mb-3 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <History className="size-3.5" />
                        Comparing v{versionIndex} → v{versionIndex + 1}
                      </div>
                      <div className="overflow-hidden rounded-lg border border-border">
                        {computeLineDiff(prevVersion.content, displayedVersion.content).map(
                          (row, idx) => (
                            <div
                              key={idx}
                              className={cn(
                                "px-3 py-0.5 whitespace-pre-wrap",
                                row.type === "add" &&
                                  "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
                                row.type === "del" &&
                                  "bg-red-500/15 text-red-800 line-through dark:text-red-300",
                                row.type === "same" && "text-muted-foreground",
                              )}
                            >
                              <span className="me-2 inline-block w-3 select-none opacity-60">
                                {row.type === "add" ? "+" : row.type === "del" ? "-" : " "}
                              </span>
                              {row.text || " "}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  ) : activeDoc.kind === "image" ? (
                    <ImageArtifactCanvas versionKey={displayedVersion.content} />
                  ) : activeDoc.kind === "sheet" ? (
                    <SheetArtifactTable content={displayedVersion.content} />
                  ) : activeDoc.kind === "code" ? (
                    <div className="flex h-full flex-col">
                      <textarea
                        value={displayedVersion.content}
                        readOnly={!isCurrentVersion}
                        onChange={(e) => handleEditContent(e.target.value)}
                        spellCheck={false}
                        aria-label="Code artifact editor"
                        className="min-h-0 flex-1 resize-none bg-zinc-950 p-5 font-mono text-[13px] leading-6 text-zinc-100 outline-none"
                      />
                      {runOutput && (
                        <div className="shrink-0 border-t border-zinc-800 bg-zinc-900 px-4 py-3 font-mono text-xs text-emerald-400">
                          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
                            <span>Console Output</span>
                            <button
                              type="button"
                              onClick={() => setRunOutput(null)}
                              className="cursor-pointer hover:text-zinc-200"
                            >
                              Clear
                            </button>
                          </div>
                          <pre className="whitespace-pre-wrap">{runOutput}</pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <textarea
                      value={displayedVersion.content}
                      readOnly={!isCurrentVersion}
                      onChange={(e) => handleEditContent(e.target.value)}
                      aria-label="Text artifact editor"
                      className="h-full min-h-[380px] w-full resize-none bg-background px-8 py-6 text-sm leading-7 text-foreground outline-none"
                    />
                  )}
                </div>

                {/* Version Footer when viewing older version */}
                <AnimatePresence>
                  {!isCurrentVersion && (
                    <motion.div
                      initial={{ y: 40, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 40, opacity: 0 }}
                      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-sidebar px-4 py-2.5 text-xs"
                    >
                      <span className="text-muted-foreground">
                        You are viewing a previous version (v{versionIndex + 1}).
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleRestoreVersion}
                          className="cursor-pointer rounded-md bg-foreground px-2.5 py-1 font-medium text-background hover:opacity-90"
                        >
                          Restore this version
                        </button>
                        <button
                          type="button"
                          onClick={() => setVersionIndex(activeDoc.versions.length - 1)}
                          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground hover:bg-muted"
                        >
                          Back to latest
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
