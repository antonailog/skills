// 来源：https://r.assistant-ui.com/assistant-sidebar.json 与 https://github.com/assistant-ui/assistant-ui/tree/main/examples/with-agent-document-editor （演示页 https://www.assistant-ui.com/elements/assistant-sidebar） · 许可证：MIT
// 移植：去掉 @assistant-ui/react 运行时与 react-resizable-panels，手写指针拖拽分割线（保持上次拖宽的记忆逻辑）；
// 通过 VariantTabs 呈现原作的「文档协作副驾工作区」（左侧可编辑文档 + 右侧可拖宽 Chat/Comments/History 多页签副驾 + 会话切换菜单 + 关闭展开）、极简「AssistantSidebar 原语」及「窄屏浮层抽屉」。

import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  GripVertical,
  History,
  MessageSquare,
  MessagesSquare,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

/* ------------------------------------------------------------------ types */

type PanelId = "chat" | "comments" | "history";

interface DocComment {
  id: string;
  author: string;
  quote: string;
  body: string;
  time: string;
  resolved: boolean;
}

interface DocRevision {
  id: string;
  label: string;
  author: "Assistant" | "You";
  time: string;
  summary: string;
  body: string;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  editMarker?: string;
}

/* ------------------------------------------------------------- mock data */

const INITIAL_DOC_BODY = `Q4 Product Launch — Messaging Brief

1. Executive Summary
Our Q4 release introduces workspace-aware AI assistance embedded directly beside live documents. Teams edit copy, review inline comments, and inspect revision history without leaving the editor.

2. Key Milestones
- Oct 14: Internal beta with design & docs teams
- Oct 28: Public preview with resizable copilot sidebar
- Nov 12: General availability & enterprise audit logs

3. Open Risks
Latency spikes on long documents over 20k tokens should be mitigated with section-scoped diffs.`;

const INITIAL_COMMENTS: DocComment[] = [
  {
    id: "c1",
    author: "Elena Vance",
    quote: "section-scoped diffs",
    body: "Should we mention the 400ms target for inline edit previews here?",
    time: "18m ago",
    resolved: false,
  },
  {
    id: "c2",
    author: "Marcus Chen",
    quote: "Oct 28: Public preview",
    body: "Confirmed with marketing — blog post is scheduled for 9:00 AM PT.",
    time: "2h ago",
    resolved: true,
  },
];

const INITIAL_REVISIONS: DocRevision[] = [
  {
    id: "rev-2",
    label: "v2 · Assistant tightened milestones",
    author: "Assistant",
    time: "4m ago",
    summary: "Added concrete dates for internal beta, public preview, and GA.",
    body: INITIAL_DOC_BODY,
  },
  {
    id: "rev-1",
    label: "v1 · Initial rough draft",
    author: "You",
    time: "25m ago",
    summary: "Created outline for Q4 Product Launch brief.",
    body: `Q4 Product Launch — Messaging Brief\n\n1. Executive Summary\nIntroducing an AI copilot sidebar for the document editor.\n\n2. Key Milestones\nTBD with product marketing.`,
  },
];

const INITIAL_CHATS: Record<string, { title: string; messages: ChatItem[] }> = {
  "chat-1": {
    title: "Tighten launch milestones",
    messages: [
      { id: "m1", role: "user", text: "Add concrete milestone dates to section 2." },
      {
        id: "m2",
        role: "assistant",
        text: "I added target dates for internal beta, public preview, and GA to Key Milestones.",
        editMarker: "Updated document · v2",
      },
    ],
  },
  "chat-2": {
    title: "Review risk section",
    messages: [
      { id: "m3", role: "user", text: "Are there any blind spots in Open Risks?" },
      {
        id: "m4",
        role: "assistant",
        text: "Consider adding a note on permission scoping when sharing documents externally.",
      },
    ],
  },
};

/* ------------------------------------------------------------------ Demo */

const VIEW_MODES = [
  { key: "workspace", label: "文档副驾工作区" },
  { key: "primitive", label: "极简 AssistantSidebar 原语" },
  { key: "narrow", label: "窄屏抽屉态" },
] as const;
type ViewMode = (typeof VIEW_MODES)[number]["key"];

export default function Demo() {
  const [viewMode, setViewMode] = useState<ViewMode>("workspace");
  const [panel, setPanel] = useState<PanelId | null>("chat");
  const [sideWidth, setSideWidth] = useState<number>(380);
  const [isDragging, setIsDragging] = useState(false);

  const [docTitle, setDocTitle] = useState("Q4 Launch Strategy Memo");
  const [docBody, setDocBody] = useState(INITIAL_DOC_BODY);
  const [comments, setComments] = useState<DocComment[]>(INITIAL_COMMENTS);
  const [revisions, setRevisions] = useState<DocRevision[]>(INITIAL_REVISIONS);
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState("chat-1");
  const [chatsMenuOpen, setChatsMenuOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const fromRight = rect.right - e.clientX;
      const clamped = Math.max(288, Math.min(Math.round(rect.width * 0.6), fromRight));
      setSideWidth(clamped);
    };
    const handleUp = () => setIsDragging(false);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [isDragging]);

  const switchMode = (next: ViewMode) => {
    setViewMode(next);
    setChatsMenuOpen(false);
    if (next === "narrow") {
      setPanel("chat");
    } else if (next === "primitive") {
      setPanel("chat");
    } else {
      setPanel("chat");
    }
  };

  const togglePanel = (target: PanelId) => {
    setPanel((prev) => (prev === target ? null : target));
    setChatsMenuOpen(false);
  };

  const handleSend = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setDraft("");
    setBusy(true);
    const chatId = activeChatId;
    const userMsg: ChatItem = { id: `u-${Date.now()}`, role: "user", text };

    setChats((prev) => ({
      ...prev,
      [chatId]: { ...prev[chatId], messages: [...prev[chatId].messages, userMsg] },
    }));

    window.setTimeout(() => {
      const shouldAppendNote =
        text.toLowerCase().includes("add") ||
        text.toLowerCase().includes("polish") ||
        text.toLowerCase().includes("edit");

      let editMarker: string | undefined;
      if (shouldAppendNote) {
        const nextRevNum = revisions.length + 1;
        const appended = `${docBody}\n\n4. Next Action\n${text} — drafted by Assistant Copilot.`;
        setDocBody(appended);
        setRevisions((prev) => [
          {
            id: `rev-${Date.now()}`,
            label: `v${nextRevNum} · Copilot edit`,
            author: "Assistant",
            time: "just now",
            summary: `Applied instruction: "${text}"`,
            body: appended,
          },
          ...prev,
        ]);
        editMarker = `Updated document · v${nextRevNum}`;
      }

      const reply: ChatItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: shouldAppendNote
          ? "I updated the document directly and logged a new snapshot in History."
          : "Based on the current memo, the Oct 28 public preview milestone aligns with the resizable sidebar scope. Want me to add a rollout checklist?",
        editMarker,
      };
      setChats((prev) => ({
        ...prev,
        [chatId]: { ...prev[chatId], messages: [...prev[chatId].messages, reply] },
      }));
      setBusy(false);
    }, 550);
  };

  const isNarrow = viewMode === "narrow";
  const activeChat = chats[activeChatId] ?? Object.values(chats)[0];
  const openCommentsCount = comments.filter((c) => !c.resolved).length;

  const renderSidePanelContent = () => {
    if (!panel) return null;
    const titles: Record<PanelId, string> = {
      chat: "Chat",
      comments: "Comments",
      history: "History",
    };

    return (
      <aside aria-label={titles[panel]} className="flex h-full min-w-72 flex-col bg-background">
        <div className="relative flex h-11 shrink-0 items-center gap-1 border-b border-foreground/10 ps-4 pe-2">
          <h2 className="me-auto text-sm font-medium text-foreground">{titles[panel]}</h2>

          {panel === "chat" && viewMode !== "primitive" && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setChatsMenuOpen((o) => !o)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <span className="max-w-[115px] truncate">{activeChat.title}</span>
                <ChevronDown className="size-3.5" />
              </button>
              {chatsMenuOpen && (
                <div className="absolute top-8 right-0 z-30 flex w-48 flex-col rounded-lg border border-border bg-popover p-1 shadow-lg">
                  {Object.entries(chats).map(([id, c]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(id);
                        setChatsMenuOpen(false);
                      }}
                      className={cn(
                        "cursor-pointer truncate rounded-md px-2.5 py-1.5 text-left text-xs",
                        id === activeChatId
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {c.title}
                    </button>
                  ))}
                  <div className="my-1 h-px bg-border" />
                  <button
                    type="button"
                    onClick={() => {
                      const newId = `chat-${Date.now()}`;
                      setChats((prev) => ({
                        ...prev,
                        [newId]: { title: "New thread", messages: [] },
                      }));
                      setActiveChatId(newId);
                      setChatsMenuOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground hover:bg-muted"
                  >
                    <Plus className="size-3.5" />
                    New chat
                  </button>
                </div>
              )}
            </div>
          )}

          {viewMode !== "primitive" && (
            <button
              type="button"
              onClick={() => setPanel(null)}
              aria-label="Close panel"
              title="Close panel"
              className="flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {panel === "chat" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
              {activeChat.messages.length === 0 ? (
                <div className="my-auto flex flex-col items-center gap-2 text-center">
                  <Sparkles className="size-5 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">Ask Copilot about this doc</p>
                  <p className="text-xs text-muted-foreground">
                    Suggest edits, summarize sections, or flag missing risks.
                  </p>
                </div>
              ) : (
                activeChat.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn("flex flex-col gap-1.5", m.role === "user" ? "items-end" : "items-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-xl px-3 py-2 text-[13px] leading-relaxed",
                        m.role === "user"
                          ? "bg-muted text-foreground"
                          : "bg-transparent px-0 text-foreground",
                      )}
                    >
                      {m.text}
                    </div>
                    {m.editMarker && (
                      <button
                        type="button"
                        onClick={() => setPanel("history")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <FileText className="size-3 text-emerald-600" />
                        {m.editMarker}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="shrink-0 border-t border-foreground/10 p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {["Add a rollout checklist", "Summarize key risks"].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSend(chip)}
                    className="cursor-pointer rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(draft);
                }}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 focus-within:border-ring"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about this document…"
                  aria-label="Ask assistant"
                  className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || busy}
                  aria-label="Send"
                  className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-foreground text-background disabled:opacity-40"
                >
                  <ArrowUp className="size-3.5" />
                </button>
              </form>
            </div>
          </div>
        ) : panel === "comments" ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            {comments.map((c) => (
              <div
                key={c.id}
                className={cn(
                  "rounded-xl border border-border p-3 text-xs",
                  c.resolved ? "bg-muted/40 opacity-70" : "bg-card",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{c.author}</span>
                  <span className="text-[11px] text-muted-foreground">{c.time}</span>
                </div>
                <blockquote className="mt-1.5 border-l-2 border-border pl-2 text-[11px] italic text-muted-foreground">
                  &ldquo;{c.quote}&rdquo;
                </blockquote>
                <p className="mt-2 leading-relaxed text-foreground">{c.body}</p>
                <button
                  type="button"
                  onClick={() =>
                    setComments((prev) =>
                      prev.map((item) =>
                        item.id === c.id ? { ...item, resolved: !item.resolved } : item,
                      ),
                    )
                  }
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <CheckCircle2 className="size-3.5" />
                  {c.resolved ? "Reopen" : "Resolve"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-4">
            {revisions.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-border bg-card p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{rev.label}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3" />
                    {rev.time}
                  </span>
                </div>
                <p className="mt-1 text-muted-foreground">{rev.summary}</p>
                <button
                  type="button"
                  onClick={() => setDocBody(rev.body)}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
                >
                  <RotateCcw className="size-3" />
                  Restore snapshot
                </button>
              </div>
            ))}
          </div>
        )}
      </aside>
    );
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VIEW_MODES} value={viewMode} onChange={switchMode} />
        {!panel && (
          <button
            type="button"
            onClick={() => setPanel("chat")}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
          >
            <Sparkles className="size-3.5" />
            重新打开右侧副驾
          </button>
        )}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          ref={containerRef}
          className={cn(
            "relative mx-auto flex h-full flex-col overflow-hidden bg-background transition-[max-width] duration-300",
            isNarrow ? "max-w-[440px] border-x border-border" : "w-full",
            isDragging && "select-none",
          )}
        >
          {/* Document Header (hidden in minimal primitive mode) */}
          {viewMode !== "primitive" && (
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-foreground/10 px-4">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <input
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                aria-label="Document title"
                className="min-w-0 flex-1 truncate bg-transparent text-sm font-semibold text-foreground outline-none"
              />
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => togglePanel("chat")}
                  aria-pressed={panel === "chat"}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                    panel === "chat"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <MessagesSquare className="size-3.5" />
                  <span className="hidden sm:inline">Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => togglePanel("comments")}
                  aria-pressed={panel === "comments"}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                    panel === "comments"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <MessageSquare className="size-3.5" />
                  <span className="hidden sm:inline">Comments</span>
                  {openCommentsCount > 0 && (
                    <span className="rounded-full bg-foreground/10 px-1.5 text-[10px]">
                      {openCommentsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => togglePanel("history")}
                  aria-pressed={panel === "history"}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                    panel === "history"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <History className="size-3.5" />
                  <span className="hidden sm:inline">History</span>
                </button>
              </div>
            </header>
          )}

          {/* Main Resizable Split Area */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {/* Left Main App / Document Editor */}
            <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-y-auto bg-background">
              {viewMode === "primitive" ? (
                <div className="flex h-full flex-col justify-between p-8">
                  <div>
                    <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      &lt;AssistantSidebar&gt;
                    </span>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                      Main Application Content
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                      The minimal <code className="font-mono text-foreground">AssistantSidebar</code>{" "}
                      primitive wraps any application surface on the left and docks a resizable AI
                      Thread panel on the right. Drag the vertical handle to adjust the split width.
                    </p>
                    <div className="mt-6 grid max-w-xl grid-cols-2 gap-3">
                      <div className="rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-xs text-muted-foreground">Active Users</p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums">14,820</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-xs text-muted-foreground">Resolution Rate</p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums">94.2%</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Right pane width: <span className="font-mono">{sideWidth}px</span> (drag
                    divider to resize)
                  </p>
                </div>
              ) : (
                <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-8 py-6">
                  <textarea
                    value={docBody}
                    onChange={(e) => setDocBody(e.target.value)}
                    aria-label="Document body"
                    className="min-h-[380px] flex-1 resize-none bg-transparent text-sm leading-7 text-foreground outline-none"
                  />
                  <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span>{docBody.split(/\s+/).filter(Boolean).length} words · Editable</span>
                    {!isNarrow && panel && (
                      <span className="font-mono text-[11px]">
                        Side panel: {sideWidth}px (draggable)
                      </span>
                    )}
                  </div>
                </div>
              )}
            </main>

            {/* Desktop Resizable Divider + Side Panel */}
            {panel && !isNarrow && (
              <>
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize the panel"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  className={cn(
                    "group relative flex w-2 shrink-0 cursor-col-resize items-center justify-center bg-transparent transition-colors hover:bg-foreground/10",
                    isDragging && "bg-foreground/15",
                  )}
                >
                  <div className="h-full w-px bg-foreground/10" />
                  <span className="absolute flex h-7 w-3.5 items-center justify-center rounded-sm border border-border bg-background text-muted-foreground opacity-0 shadow-2xs transition-opacity group-hover:opacity-100">
                    <GripVertical className="size-3" />
                  </span>
                </div>
                <div style={{ width: sideWidth }} className="h-full shrink-0 overflow-hidden">
                  {renderSidePanelContent()}
                </div>
              </>
            )}

            {/* Narrow Screen Overlay Drawer */}
            {panel && isNarrow && (
              <>
                <button
                  type="button"
                  aria-label="Dismiss panel"
                  onClick={() => setPanel(null)}
                  className="absolute inset-0 z-20 cursor-pointer bg-black/25"
                />
                <div className="absolute inset-y-0 end-0 z-30 w-[86%] max-w-sm border-s border-foreground/10 shadow-xl">
                  {renderSidePanelContent()}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
