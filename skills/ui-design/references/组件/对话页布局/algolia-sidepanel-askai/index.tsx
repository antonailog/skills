// 来源：https://github.com/algolia/sitesearch （https://registry.directory/algolia/sitesearch/sidepanel-askai.md · 演示页 https://sitesearch.algolia.com/） · 许可证：MIT
// 移植：去掉 Algolia API、@ai-sdk/react 与 marked，改用本地模拟流式引擎（Reasoning → tool-searchIndex 检索状态 → react-markdown 回答 + Related sources 引用卡 + 赞踩/复制反馈）；
// 取消 document.body createPortal 与全局 ⌘I 监听，将 inline（推挤主文档 padding-right）和 floating（浮层覆罩）两种侧栏形态完整收进 560px 文档站迷你框内，支持 360px/560px 最大化切换与新建/关闭。

import {
  ArrowUp,
  BookOpen,
  Brain,
  Check,
  Copy,
  Link2,
  Maximize2,
  Minimize2,
  Sparkles,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import "./algolia-sidepanel-askai.css";

/* ------------------------------------------------------------------ types */

type PanelVariant = "inline" | "floating";

interface SourceLink {
  title: string;
  url: string;
}

interface Exchange {
  id: string;
  question: string;
  phase: "reasoning" | "searching" | "streaming" | "done";
  searchQuery?: string;
  searchHits?: number;
  answer: string;
  sources: SourceLink[];
}

/* ------------------------------------------------------------- mock data */

const SUGGESTED_QUESTIONS = [
  "How does Sidepanel Ask AI push page content in inline mode?",
  "How do I configure custom suggested questions?",
  "What endpoints does Agent Studio use for feedback?",
];

const KNOWLEDGE_ANSWERS: {
  match: RegExp;
  query: string;
  hits: number;
  answer: string;
  sources: SourceLink[];
}[] = [
  {
    match: /inline|push|floating|variant/i,
    query: "sidepanel inline variant padding-right",
    hits: 4,
    answer: `Set \`variant="inline"\` on \`SidepanelExperience\` to dock the assistant flush against the right edge and smoothly shift the host document by \`360px\` (or \`560px\` when maximized).

\`\`\`tsx
<SidepanelExperience
  applicationId="YOUR_APP_ID"
  indexName="docs_prod"
  assistantId="asst_docs"
  variant="inline"
  suggestedQuestionsEnabled
/>
\`\`\`

Switch to \`variant="floating"\` if you prefer an elevated modal sheet over a dimmed backdrop without reflowing page content.`,
    sources: [
      { title: "Sidepanel Ask AI — Layout Variants", url: "https://sitesearch.algolia.com/" },
      { title: "CSS Transition Timing", url: "https://sitesearch.algolia.com/" },
    ],
  },
  {
    match: /suggest|question/i,
    query: "suggestedQuestionsEnabled algolia_ask_ai_suggested_questions",
    hits: 3,
    answer: `Enable starter prompts by passing \`suggestedQuestionsEnabled={true}\`. When the sidepanel opens for the first time, \`useSuggestedQuestions\` queries the \`algolia_ask_ai_suggested_questions\` index filtered by \`assistantId\`.

- Up to **3 published questions** render as outline pills in the empty state.
- Clicking any pill submits the question immediately and opens a new exchange card.`,
    sources: [
      { title: "Suggested Questions Hook", url: "https://sitesearch.algolia.com/" },
      { title: "Assistant Configuration", url: "https://sitesearch.algolia.com/" },
    ],
  },
  {
    match: /feedback|studio|endpoint/i,
    query: "agent studio feedback endpoint",
    hits: 5,
    answer: `Each completed exchange exposes **Like**, **Dislike**, and **Copy** actions below the citation list.

1. In standard Ask AI mode, votes post to \`/chat/feedback\` with a cached session token.
2. When \`agentStudio={true}\`, votes route to \`/agent-studio/1/feedback\` using your app ID and API key headers.`,
    sources: [
      { title: "Agent Studio Integration", url: "https://sitesearch.algolia.com/" },
      { title: "Feedback Telemetry API", url: "https://sitesearch.algolia.com/" },
    ],
  },
];

function resolveKnowledge(prompt: string) {
  return (
    KNOWLEDGE_ANSWERS.find((k) => k.match.test(prompt)) ?? {
      query: prompt.slice(0, 36),
      hits: 3,
      answer: `Algolia SiteSearch indexes your documentation pages and pairs hybrid retrieval with streaming answers.

- Use the **Maximize** icon in the header to widen the drawer from \`360px\` to \`560px\`.
- Click **New conversation** (\`SquarePen\`) to reset thread depth and return to suggested questions.`,
      sources: [
        { title: "Algolia SiteSearch Docs", url: "https://sitesearch.algolia.com/" },
        { title: "Ask AI Quickstart", url: "https://sitesearch.algolia.com/" },
      ],
    }
  );
}

function AlgoliaWordmark() {
  return (
    <svg
      width="58"
      height="16"
      viewBox="0 0 110 28"
      aria-label="Algolia"
      role="img"
      className="shrink-0"
    >
      <circle cx="13" cy="14" r="10" fill="none" stroke="#003dff" strokeWidth="2.4" />
      <path d="M13 8v6l4 2.5" stroke="#003dff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <text
        x="29"
        y="19"
        fill="#003dff"
        fontSize="16"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        letterSpacing="-0.03em"
      >
        algolia
      </text>
    </svg>
  );
}

function ShinyText({ children }: { children: ReactNode }) {
  return (
    <span className="algolia-sidepanel-askai-shiny bg-gradient-to-r from-neutral-500/70 via-foreground to-neutral-500/70 bg-clip-text text-transparent">
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ Demo */

const MODES = [
  { key: "inline", label: "inline 推挤文档" },
  { key: "floating", label: "floating 浮层覆盖" },
  { key: "collapsed", label: "收起态（仅触发按钮）" },
] as const;
type DemoMode = (typeof MODES)[number]["key"];

export default function Demo() {
  const [demoMode, setDemoMode] = useState<DemoMode>("inline");
  const [isOpen, setIsOpen] = useState(true);
  const [variant, setVariant] = useState<PanelVariant>("inline");
  const [isMaximized, setIsMaximized] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([
    {
      id: "ex-seed",
      question: "How does Sidepanel Ask AI push page content in inline mode?",
      phase: "done",
      searchQuery: "sidepanel inline variant padding-right",
      searchHits: 4,
      answer: KNOWLEDGE_ANSWERS[0].answer,
      sources: KNOWLEDGE_ANSWERS[0].sources,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [votedIds, setVotedIds] = useState<Record<string, "up" | "down">>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const switchMode = (next: DemoMode) => {
    setDemoMode(next);
    if (next === "collapsed") {
      setIsOpen(false);
    } else {
      setVariant(next);
      setIsOpen(true);
    }
  };

  const askQuestion = (raw: string) => {
    const question = raw.trim();
    if (!question || isGenerating) return;
    clearTimers();
    setInputValue("");
    setIsGenerating(true);

    const exId = `ex-${Date.now()}`;
    const knowledge = resolveKnowledge(question);

    setExchanges((prev) => [
      ...prev,
      { id: exId, question, phase: "reasoning", answer: "", sources: [] },
    ]);

    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });

    const t1 = window.setTimeout(() => {
      setExchanges((prev) =>
        prev.map((ex) =>
          ex.id === exId ? { ...ex, phase: "searching", searchQuery: knowledge.query } : ex,
        ),
      );
    }, 520);

    const t2 = window.setTimeout(() => {
      const words = knowledge.answer.split(/(?<=\s)/);
      let built = "";
      setExchanges((prev) =>
        prev.map((ex) =>
          ex.id === exId
            ? { ...ex, phase: "streaming", searchHits: knowledge.hits }
            : ex,
        ),
      );
      words.forEach((word, idx) => {
        const tw = window.setTimeout(() => {
          built += word;
          const chunk = built;
          const done = idx === words.length - 1;
          setExchanges((prev) =>
            prev.map((ex) =>
              ex.id === exId
                ? {
                    ...ex,
                    answer: chunk,
                    phase: done ? "done" : "streaming",
                    sources: done ? knowledge.sources : [],
                  }
                : ex,
            ),
          );
          if (done) {
            setIsGenerating(false);
          }
          scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
        }, idx * 20);
        timersRef.current.push(tw);
      });
    }, 1100);

    timersRef.current.push(t1, t2);
  };

  const startNewConversation = () => {
    clearTimers();
    setIsGenerating(false);
    setExchanges([]);
  };

  const panelWidth = isMaximized ? 540 : 360;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={MODES} value={demoMode} onChange={switchMode} />
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {/* Host Documentation Page (gets pushed when variant === "inline" && isOpen) */}
        <div
          className="flex h-full w-full flex-col overflow-hidden transition-[padding-right] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ paddingRight: isOpen && variant === "inline" ? `${panelWidth}px` : "0px" }}
        >
          {/* Docs Top Nav */}
          <header className="flex h-13 shrink-0 items-center justify-between border-b border-border bg-background px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <BookOpen className="size-4" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-foreground">
                SiteSearch Docs
              </span>
              <span className="hidden rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground sm:inline">
                v5.2
              </span>
            </div>

            {/* Original Algolia Trigger Button with ⌘ I caps */}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsOpen(true);
                if (demoMode === "collapsed") setDemoMode(variant);
              }}
              className="h-auto cursor-pointer justify-between gap-4 border px-3 py-1.5 shadow-none transition-transform duration-300 hover:-translate-y-0.5 hover:bg-transparent hover:shadow-md"
            >
              <span className="flex items-center gap-2 opacity-85">
                <Sparkles className="size-3.5 text-blue-600 dark:text-blue-500" />
                <span className="text-xs font-medium text-muted-foreground">Ask AI</span>
              </span>
              <span className="hidden gap-0.5 md:flex">
                <kbd className="grid h-5 min-w-5 place-items-center rounded bg-muted text-[11px] text-muted-foreground">
                  ⌘
                </kbd>
                <kbd className="grid h-5 min-w-5 place-items-center rounded bg-muted text-[11px] text-muted-foreground">
                  I
                </kbd>
              </span>
            </Button>
          </header>

          {/* Docs Body */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <aside className="hidden w-48 shrink-0 flex-col gap-1 border-r border-border bg-muted/25 p-4 text-xs md:flex">
              <p className="mb-1 font-semibold text-foreground">Experiences</p>
              {["Search Modal", "Sidepanel Ask AI", "Inline Search", "Agent Studio"].map(
                (item) => (
                  <span
                    key={item}
                    className={cn(
                      "rounded-md px-2.5 py-1.5",
                      item === "Sidepanel Ask AI"
                        ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        : "text-muted-foreground",
                    )}
                  >
                    {item}
                  </span>
                ),
              )}
            </aside>

            <article className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Documentation Copilot
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                Sidepanel Ask AI
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Embed a docked AI assistant directly alongside your documentation. In{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                  inline
                </code>{" "}
                mode, opening the panel pushes this article smoothly to the left; in{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                  floating
                </code>{" "}
                mode, it slides over a dimmed backdrop.
              </p>

              <div className="mt-5 max-w-xl rounded-lg border border-border bg-muted/40 p-4 font-mono text-xs leading-6 text-foreground">
                <div>npx shadcn@latest add @algolia/sidepanel-askai</div>
              </div>

              <h2 className="mt-6 text-base font-semibold text-foreground">Key Capabilities</h2>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
                <li>Reasoning &amp; live index search status shimmer before streaming tokens.</li>
                <li>Automatic citation extraction rendered as Related sources link chips.</li>
                <li>One-click maximize between 360px compact rail and 540px wide reading pane.</li>
              </ul>
            </article>
          </div>
        </div>

        {/* Sidepanel Layer (in-frame absolute, no document.body portal) */}
        {isOpen && (
          <div
            className={cn(
              "pointer-events-none absolute inset-0 z-30 flex items-center justify-end transition-colors duration-200",
              variant === "inline"
                ? "bg-transparent p-0"
                : "pointer-events-auto bg-black/20 p-3 dark:bg-black/55",
            )}
            onClick={() => {
              if (variant === "floating") {
                setIsOpen(false);
                setDemoMode("collapsed");
              }
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ width: `${panelWidth}px` }}
              className={cn(
                "pointer-events-auto flex h-full max-w-full flex-col bg-background transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                variant === "inline"
                  ? "rounded-none border-l border-border"
                  : "rounded-lg border border-border shadow-2xl",
              )}
            >
              {/* Sidepanel Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Sparkles
                    className="size-[18px] shrink-0 text-blue-600 dark:text-blue-500"
                    strokeWidth={2}
                  />
                  <h2 className="text-sm font-semibold text-foreground">Ask AI</h2>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={startNewConversation}
                    disabled={exchanges.length === 0}
                    aria-label="Open new conversation"
                    title="Open new conversation"
                    className="cursor-pointer text-muted-foreground"
                  >
                    <SquarePen className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setIsMaximized((m) => !m)}
                    aria-label={isMaximized ? "Minimize" : "Maximize"}
                    title={isMaximized ? "Minimize" : "Maximize"}
                    className="cursor-pointer text-muted-foreground"
                  >
                    {isMaximized ? (
                      <Minimize2 className="size-4" />
                    ) : (
                      <Maximize2 className="size-4" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      setIsOpen(false);
                      setDemoMode("collapsed");
                    }}
                    aria-label="Close"
                    title="Close"
                    className="cursor-pointer text-muted-foreground"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>

              {/* Chat Body */}
              <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-muted p-4">
                <div className="flex flex-col gap-4">
                  {exchanges.length === 0 && (
                    <div className="flex flex-col gap-3 py-4">
                      <h3 className="text-xl font-semibold text-foreground">
                        How can I help you today?
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        I search through your content to help you find answers to your questions,
                        fast.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {SUGGESTED_QUESTIONS.map((q) => (
                          <Button
                            key={q}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => askQuestion(q)}
                            className="h-auto cursor-pointer py-2 text-left text-xs whitespace-normal"
                          >
                            {q}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {exchanges.map((ex) => (
                    <article key={ex.id} className="rounded-md bg-background p-4 shadow-2xs">
                      <div className="mb-2 text-[15px] font-semibold leading-snug text-foreground">
                        {ex.question}
                      </div>

                      {ex.phase === "reasoning" && (
                        <p className="my-2 flex items-center gap-2 text-sm text-muted-foreground">
                          <Brain className="size-4 shrink-0" />
                          <ShinyText>Reasoning...</ShinyText>
                        </p>
                      )}

                      {ex.phase === "searching" && (
                        <p className="my-2 text-sm text-muted-foreground">
                          <ShinyText>
                            Looking for &quot;{ex.searchQuery}&quot;
                          </ShinyText>
                        </p>
                      )}

                      {(ex.phase === "streaming" || ex.phase === "done") && (
                        <>
                          {ex.searchQuery && (
                            <p className="mb-2 text-xs text-muted-foreground">
                              Searched for{" "}
                              <span className="underline underline-offset-4">
                                &quot;{ex.searchQuery}&quot;
                              </span>{" "}
                              found {ex.searchHits ?? 3} results
                            </p>
                          )}
                          <div className="text-sm leading-relaxed text-foreground [&_code]:rounded [&_code]:border [&_code]:border-border [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:my-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:ps-5">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{ex.answer}</ReactMarkdown>
                          </div>
                        </>
                      )}

                      {ex.phase === "done" && ex.sources.length > 0 && (
                        <div className="mt-3 border-t border-border pt-3">
                          <h4 className="mb-2 text-xs font-medium text-muted-foreground">
                            Related sources
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {ex.sources.map((s) => (
                              <a
                                key={s.title}
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground no-underline transition-colors hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-slate-900"
                              >
                                <Link2 className="size-3.5 shrink-0" />
                                <span>{s.title}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {ex.phase === "done" && (
                        <div className="mt-3 flex items-center gap-1.5">
                          {votedIds[ex.id] ? (
                            <span className="text-xs text-muted-foreground">
                              Thanks for your feedback!
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                aria-label="Like"
                                onClick={() => setVotedIds((p) => ({ ...p, [ex.id]: "up" }))}
                                className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-blue-50 hover:text-foreground dark:hover:bg-slate-900"
                              >
                                <ThumbsUp className="size-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Dislike"
                                onClick={() => setVotedIds((p) => ({ ...p, [ex.id]: "down" }))}
                                className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-blue-50 hover:text-foreground dark:hover:bg-slate-900"
                              >
                                <ThumbsDown className="size-4" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            aria-label="Copy answer"
                            onClick={() => {
                              navigator.clipboard?.writeText(ex.answer).catch(() => {});
                              setCopiedId(ex.id);
                              window.setTimeout(() => setCopiedId(null), 1400);
                            }}
                            className={cn(
                              "cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-blue-50 hover:text-foreground dark:hover:bg-slate-900",
                              copiedId === ex.id && "text-blue-600",
                            )}
                          >
                            {copiedId === ex.id ? (
                              <Check className="size-4" />
                            ) : (
                              <Copy className="size-4" />
                            )}
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>

              {/* Input Bar */}
              <div className="shrink-0 border-t border-border bg-background px-4 pt-2.5 pb-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askQuestion(inputValue);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-blue-600 py-1.5 pr-1.5 pl-2.5 transition-all focus-within:ring-1 focus-within:ring-blue-600 dark:border-blue-500 dark:focus-within:ring-blue-500"
                >
                  <textarea
                    rows={1}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        askQuestion(inputValue);
                      }
                    }}
                    placeholder="Ask AI anything about Algolia"
                    disabled={isGenerating}
                    aria-label="Ask AI input"
                    className="flex-1 resize-none border-none bg-transparent py-1 text-sm leading-tight text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="icon-sm"
                    disabled={!inputValue.trim() || isGenerating}
                    aria-label="Send message"
                    className="size-8 shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <ArrowUp className="size-4" strokeWidth={2.25} />
                  </Button>
                </form>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <p className="m-0 truncate">
                    Answers are generated with AI which can make mistakes.
                  </p>
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span className="hidden sm:inline">Powered by</span>
                    <AlgoliaWordmark />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
