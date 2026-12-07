// 来源：https://github.com/algolia/docsearch （packages/docsearch-react + packages/docsearch-css，commit b204080；演示 https://docsearch.algolia.com），MIT
// 移植改动：只还原界面。Algolia 搜索（@algolia/autocomplete-core、algoliasearch、@docsearch/core）换成本地写死的文档条目过滤（data.ts），
// Agent Studio / ai SDK 换成本地计时器：思考 → 搜索工具调用 → 流式回答（react-markdown 渲染）→ 来源、点赞点踩复制、建议追问；
// 弹窗不 portal 到 body，改成框内 absolute（docsearch.css 已改）；来源气泡和「更多」菜单（Base UI）改成非模态并 portal 进框里；Esc / ⌘K 只在焦点位于框内时生效；不在挂载时自动聚焦；
// 最近搜索 / 收藏 / 对话历史存在组件 state 里（原作存 localStorage）；没移植侧栏模式（Sidepanel）、分面筛选条（FacetBar）和搜索出错页。
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { DOC_HITS, MOCK_ANSWER, PROMPT_SUGGESTIONS, SUGGESTED_QUESTIONS, type DocHit } from "./data";
import {
  BackIcon,
  CloseIcon,
  ContentIcon,
  ConversationHistoryIcon,
  LoadingIcon,
  MessageIcon,
  MoreVerticalIcon,
  NewConversationIcon,
  NoResultsIcon,
  PinIcon,
  RecentIcon,
  SearchIcon,
  SelectIcon,
  SourceIcon,
  SparklesIcon,
  StopIcon,
} from "./icons";
import { AlgoliaLogo } from "./logo";
import "./docsearch.css";

/* ---------------- 类型 ---------------- */
type ToolPart = { type: "tool-searchIndex"; state: "input-available" | "output-available"; query: string };
type TextPart = { type: "text"; text: string; state: "streaming" | "done" };
type SuggestionsPart = { type: "data-suggestions"; suggestions: string[] };
type Part = ToolPart | TextPart | SuggestionsPart;
type Message = { id: string; role: "user" | "assistant"; parts: Part[]; stopped?: boolean };
type Status = "ready" | "submitted" | "streaming";
type Conversation = { objectID: string; query: string; messages: Message[]; date: number };
type AskAiState = "initial" | "new-conversation" | "conversation-history";

type Hit = DocHit & { __docsearch_parent?: string; _title?: string; _content?: string };

/** 一个可用上下键选中的条目 */
type NavItem =
  | { kind: "askai"; id: string; query: string }
  | { kind: "hit"; id: string; hit: Hit }
  | { kind: "conversation"; id: string; conversation: Conversation };

/* ---------------- 工具函数 ---------------- */
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function highlight(text: string, query: string) {
  const safe = escapeHtml(text);
  const q = query.trim();
  if (!q) return safe;
  const re = new RegExp(`(${escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
  return safe.replace(re, "<mark>$1</mark>");
}
const LEVELS = ["lvl0", "lvl1", "lvl2", "lvl3"] as const;
function breadcrumbs(item: DocHit) {
  const idx = item.type === "content" ? LEVELS.length : LEVELS.indexOf(item.type as (typeof LEVELS)[number]);
  return LEVELS.slice(0, idx)
    .map((l) => item.hierarchy[l])
    .filter(Boolean)
    .join(" > ");
}
function titleOf(item: DocHit) {
  return item.type === "content" ? (item.content ?? "") : (item.hierarchy[item.type as "lvl1"] ?? "");
}
function search(query: string): { lvl0: string; items: Hit[] }[] {
  const q = query.trim().toLowerCase();
  const matched = DOC_HITS.filter((h) =>
    [h.hierarchy.lvl0, h.hierarchy.lvl1, h.hierarchy.lvl2, h.hierarchy.lvl3, h.content].filter(Boolean).join(" ").toLowerCase().includes(q),
  );
  const groups = new Map<string, Hit[]>();
  for (const h of matched) {
    const list = groups.get(h.hierarchy.lvl0) ?? [];
    // 和 createDocSearchSources 一样：同一页（lvl1）下的子条目挂在它后面，画树线
    const parent = list.find((x) => x.type === "lvl1" && x.hierarchy.lvl1 === h.hierarchy.lvl1);
    list.push({
      ...h,
      __docsearch_parent: h.type !== "lvl1" && parent ? parent.objectID : undefined,
      _title: highlight(titleOf(h), query),
    });
    groups.set(h.hierarchy.lvl0, list);
  }
  return [...groups.entries()].map(([lvl0, items]) => ({ lvl0, items }));
}
function relativeDate(date: number) {
  const diff = Math.round((date - Date.now()) / 60000);
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(diff, "minute");
}
function messageText(m: Message | null | undefined) {
  if (!m) return "";
  return m.parts
    .filter((p): p is TextPart => p.type === "text")
    .map((p) => p.text)
    .join("");
}
function extractLinks(m: Message | null) {
  const text = messageText(m).replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  const seen = new Set<string>();
  const links: { url: string; title: string }[] = [];
  for (const match of text.matchAll(/\[([^\]]*)\]\(([^)]+)\)/g)) {
    if (seen.has(match[2])) continue;
    seen.add(match[2]);
    links.push({ title: match[1], url: match[2] });
  }
  return links;
}
let uid = 0;
const nextId = () => `m${++uid}-${Date.now().toString(36)}`;

/* ---------------- Demo ---------------- */
export default function Demo() {
  const [open, setOpen] = useState(true);
  const [userOpened, setUserOpened] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const openModal = () => {
    setUserOpened(true);
    setOpen(true);
  };
  const closeModal = () => {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  return (
    <div
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (open) closeModal();
          else openModal();
        }
      }}
      className="docsearch-command-ask-ai-root relative h-[520px] w-full overflow-hidden rounded-xl border bg-[var(--docsearch-modal-background)] outline-none"
    >
      {/* 文档站背景 + 原作的 DocSearchButton */}
      <div className="flex h-14 items-center justify-between border-b border-[var(--docsearch-subtle-color)] px-4">
        <span className="text-sm font-semibold text-[var(--docsearch-text-color)]">Docs</span>
        <button
          ref={triggerRef}
          type="button"
          className="DocSearch DocSearch-Button"
          aria-label="Search (Meta+k)"
          aria-keyshortcuts="Meta+k"
          onClick={openModal}
        >
          <span className="DocSearch-Button-Container">
            <SearchIcon />
            <span className="DocSearch-Button-Placeholder">Search</span>
          </span>
          <span className="DocSearch-Button-Keys">
            <kbd className="DocSearch-Button-Key">⌘</kbd>
            <kbd className="DocSearch-Button-Key">K</kbd>
          </span>
        </button>
      </div>
      <div className="flex gap-6 p-6">
        <div className="hidden w-36 shrink-0 space-y-2 sm:block">
          {[70, 90, 60, 80, 50].map((w, i) => (
            <div key={i} className="h-3 rounded bg-[var(--docsearch-subtle-color)] opacity-60" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-5 w-1/2 rounded bg-[var(--docsearch-subtle-color)]" />
          <div className="h-3 w-full rounded bg-[var(--docsearch-subtle-color)] opacity-60" />
          <div className="h-3 w-5/6 rounded bg-[var(--docsearch-subtle-color)] opacity-60" />
          <div className="h-24 rounded-lg bg-[var(--docsearch-subtle-color)] opacity-40" />
        </div>
      </div>

      {open && <DocSearchAskAiModal focusOnMount={userOpened} onClose={closeModal} onRun={setRan} />}

      {ran && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[500] flex justify-center">
          <span className="rounded-md bg-neutral-900/85 px-3 py-1.5 text-xs text-white dark:bg-white/90 dark:text-neutral-900">
            执行了 {ran}
          </span>
        </div>
      )}
    </div>
  );
}

/* ---------------- Modal ---------------- */
// 跨开关保留的「本地存储」：最近搜索、收藏、对话历史
const store = {
  recent: [DOC_HITS[4], DOC_HITS[0], DOC_HITS[12]] as DocHit[],
  favorites: [DOC_HITS[9]] as DocHit[],
  conversations: [] as Conversation[],
};

function DocSearchAskAiModal({
  focusOnMount,
  onClose,
  onRun,
}: {
  focusOnMount: boolean;
  onClose: () => void;
  onRun: (label: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const [portal, setPortal] = useState<HTMLElement | null>(null);

  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [recent, setRecent] = useState(store.recent);
  const [favorites, setFavorites] = useState(store.favorites);
  const [conversations, setConversations] = useState(store.conversations);
  useEffect(() => {
    store.recent = recent;
    store.favorites = favorites;
    store.conversations = conversations;
  }, [recent, favorites, conversations]);

  const [isAskAiActive, setAskAiActive] = useState(false);
  const [askAiState, setAskAiState] = useState<AskAiState>("initial");
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<Status>("ready");
  const isStreaming = status === "streaming" || status === "submitted";

  useEffect(() => setPortal(containerRef.current), []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);
  // 原作 AskAiSearchBox：不在作答时把焦点放回输入框
  const wasStreaming = useRef(false);
  useEffect(() => {
    if (wasStreaming.current && !isStreaming) inputRef.current?.focus({ preventScroll: true });
    wasStreaming.current = isStreaming;
  }, [isStreaming]);

  /* ---- 可导航条目 ---- */
  const groups = useMemo(() => (query.trim() ? search(query) : []), [query]);
  const navItems: NavItem[] = useMemo(() => {
    if (isAskAiActive) {
      if (askAiState === "conversation-history")
        return conversations.map((c) => ({ kind: "conversation" as const, id: `c-${c.objectID}`, conversation: c }));
      return [];
    }
    if (!query.trim()) {
      return [
        ...conversations.map((c) => ({ kind: "conversation" as const, id: `c-${c.objectID}`, conversation: c })),
        ...favorites.map((h) => ({ kind: "hit" as const, id: `f-${h.objectID}`, hit: h as Hit })),
        ...recent.map((h) => ({ kind: "hit" as const, id: `r-${h.objectID}`, hit: h as Hit })),
      ];
    }
    return [
      { kind: "askai" as const, id: "askai", query },
      ...groups.flatMap((g) => g.items.map((h) => ({ kind: "hit" as const, id: `h-${h.objectID}`, hit: h }))),
    ];
  }, [isAskAiActive, askAiState, conversations, favorites, recent, query, groups]);
  const active = navItems.find((x) => x.id === activeId) ?? navItems[0];

  useEffect(() => {
    if (!active) return;
    const el = dropdownRef.current?.querySelector<HTMLElement>(`[data-nav-id="${active.id}"]`);
    const box = dropdownRef.current;
    if (!el || !box) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top) box.scrollTop -= b.top - a.top;
    else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom;
  }, [active]);

  /* ---- 动作 ---- */
  const openHit = (hit: DocHit, meta = false) => {
    const next = favorites.some((f) => f.objectID === hit.objectID)
      ? recent
      : [hit, ...recent.filter((x) => x.objectID !== hit.objectID)].slice(0, 4);
    store.recent = next; // 弹窗随即卸载，effect 来不及同步，这里直接写
    setRecent(next);
    onRun(`打开 ${titleOf(hit)}`);
    if (!meta) onClose();
  };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  const updateAssistant = (id: string, fn: (m: Message) => Message) =>
    setMessages((ms) => ms.map((m) => (m.id === id ? fn(m) : m)));

  const sendMessage = (text: string, base: Message[]) => {
    clearTimers();
    const user: Message = { id: nextId(), role: "user", parts: [{ type: "text", text, state: "done" }] };
    const assistantId = nextId();
    const toolQuery = text.replace(/[?？]$/, "").toLowerCase();
    setMessages([...base, user]);
    setStatus("submitted");
    later(900, () => {
      setStatus("streaming");
      setMessages((ms) => [
        ...ms,
        { id: assistantId, role: "assistant", parts: [{ type: "tool-searchIndex", state: "input-available", query: toolQuery }] },
      ]);
    });
    later(2000, () => {
      updateAssistant(assistantId, (m) => ({
        ...m,
        parts: [{ type: "tool-searchIndex", state: "output-available", query: toolQuery }],
      }));
      let i = 0;
      const tick = () => {
        i = Math.min(MOCK_ANSWER.length, i + 6);
        const done = i >= MOCK_ANSWER.length;
        updateAssistant(assistantId, (m) => ({
          ...m,
          parts: [
            m.parts[0],
            { type: "text", text: MOCK_ANSWER.slice(0, i), state: done ? "done" : "streaming" },
            ...(done ? [{ type: "data-suggestions" as const, suggestions: PROMPT_SUGGESTIONS }] : []),
          ],
        }));
        if (done) setStatus("ready");
        else later(30, tick);
      };
      later(250, tick);
    });
  };

  // 原作：status 从 streaming 变成 ready（答完或被停止）时把这段对话存进历史
  const prevStatus = useRef(status);
  useEffect(() => {
    if (prevStatus.current !== "ready" && status === "ready" && messages.length > 0) {
      const first = messages[0];
      setConversations((cs) => [
        { objectID: first.id, query: messageText(first), messages, date: Date.now() },
        ...cs.filter((c) => c.objectID !== first.id),
      ]);
    }
    prevStatus.current = status;
  }, [status, messages]);

  const askAi = (text: string) => {
    if (!text.trim()) return;
    setAskAiActive(true);
    setAskAiState("initial");
    sendMessage(text, isAskAiActive && askAiState !== "new-conversation" ? messages : []);
    setQuery("");
    setActiveId(null);
    dropdownRef.current?.scrollTo({ top: 0 });
  };

  const stop = () => {
    clearTimers();
    setStatus("ready");
    setMessages((ms) => ms.map((m, i) => (i === ms.length - 1 ? { ...m, stopped: true } : m)));
  };

  const backToKeyword = () => {
    clearTimers();
    setStatus("ready");
    setMessages([]);
    setAskAiActive(false);
    setAskAiState("initial");
    setActiveId(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const restoreConversation = (c: Conversation) => {
    clearTimers();
    setStatus("ready");
    setMessages(c.messages);
    setAskAiActive(true);
    setAskAiState("initial");
    setQuery("");
  };

  const runItem = (item: NavItem | undefined, meta = false) => {
    if (!item) return;
    if (item.kind === "askai") askAi(item.query);
    else if (item.kind === "conversation") restoreConversation(item.conversation);
    else openHit(item.hit, meta);
  };

  /* ---- 键盘 ---- */
  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (isAskAiActive && askAiState !== "conversation-history") {
      if (["ArrowUp", "ArrowDown", "Enter"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "Enter" && !isStreaming && query.trim()) askAi(query);
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!navItems.length) return;
      const cur = Math.max(0, navItems.findIndex((x) => x.id === active?.id));
      const next = (cur + (e.key === "ArrowDown" ? 1 : -1) + navItems.length) % navItems.length;
      setActiveId(navItems[next].id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runItem(active, e.metaKey || e.ctrlKey);
    }
  };

  const onModalKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    if (isAskAiActive) backToKeyword();
    else onClose();
  };

  /* ---- 渲染辅助 ---- */
  const itemProps = (item: NavItem) => ({
    "data-nav-id": item.id,
    "aria-selected": active?.id === item.id,
    onMouseMove: () => active?.id !== item.id && setActiveId(item.id),
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      runItem(item, e.metaKey || e.ctrlKey);
    },
  });

  const hasRecentConversations = conversations.length > 0;
  const keepInputFocus = !isAskAiActive;
  const keepFocusProps = keepInputFocus
    ? {
        onMouseDown(event: React.MouseEvent<HTMLElement>) {
          if (event.button !== 0 || (event.target as HTMLElement).closest("input, select, textarea, [contenteditable]")) return;
          event.preventDefault();
        },
      }
    : {};
  const showDropdown = !(!isAskAiActive && !query.trim() && navItems.length === 0);

  let placeholder = "Search docs or ask AI a question";
  if (isAskAiActive) placeholder = "Ask another question...";
  if (askAiState === "new-conversation") placeholder = "Ask a question";
  let heading: string | null = null;
  if (isStreaming) heading = "Answering...";
  if (askAiState === "conversation-history") heading = "My conversation history";
  const renderMoreOptions = isAskAiActive && askAiState !== "conversation-history";

  return (
    <div
      ref={containerRef}
      className="DocSearch DocSearch-Container"
      role="button"
      tabIndex={0}
      aria-expanded="true"
      onKeyDown={onModalKeyDown}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="DocSearch-Modal" role="dialog" aria-label="DocSearch">
        <header className="DocSearch-SearchBar">
          <form className="DocSearch-Form" onSubmit={(e) => e.preventDefault()}>
            {isAskAiActive ? (
              <button
                type="button"
                className="DocSearch-Action DocSearch-AskAi-Return"
                title="Back to keyword search"
                aria-label="Back to keyword search"
                onClick={() => {
                  if (askAiState === "conversation-history") {
                    setAskAiState("initial");
                    return;
                  }
                  backToKeyword();
                }}
              >
                <BackIcon />
              </button>
            ) : (
              <label className="DocSearch-MagnifierLabel" htmlFor="docsearch-command-ask-ai-input">
                <SearchIcon />
                <span className="DocSearch-VisuallyHiddenForAccessibility">Search</span>
              </label>
            )}
            {heading && (
              <span className={`DocSearch-Modal-heading${isStreaming ? " DocSearch-shimmer" : ""}`}>{heading}</span>
            )}
            <input
              id="docsearch-command-ask-ai-input"
              className="DocSearch-Input"
              ref={inputRef}
              aria-autocomplete="both"
              aria-labelledby="docsearch-command-ask-ai-label"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              enterKeyHint={isAskAiActive ? "enter" : "search"}
              spellCheck={false}
              maxLength={512}
              type="search"
              value={query}
              placeholder={placeholder}
              hidden={Boolean(heading)}
              disabled={isStreaming}
              onChange={(e) => {
                setQuery(e.currentTarget.value);
                setActiveId(null);
              }}
              onKeyDown={onInputKeyDown}
            />
            <div className="DocSearch-Actions">
              {!isAskAiActive && (
                <>
                  <button
                    className="DocSearch-Clear"
                    type="button"
                    aria-label="Clear the query"
                    hidden={!query}
                    tabIndex={query ? 0 : -1}
                    aria-hidden={!query ? "true" : "false"}
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                  >
                    Clear
                  </button>
                  {query && <div className="DocSearch-Divider" />}
                </>
              )}
              {isStreaming && (
                <>
                  <button type="button" className="DocSearch-Action DocSearch-StopStreaming" aria-label="Stop" onClick={stop}>
                    <StopIcon />
                  </button>
                  <div className="DocSearch-Divider" />
                </>
              )}
              {renderMoreOptions && (
                <>
                  <MenuPrimitive.Root modal={false}>
                    <MenuPrimitive.Trigger className="DocSearch-Menu-Trigger DocSearch-Action">
                      <MoreVerticalIcon />
                    </MenuPrimitive.Trigger>
                    <MenuPrimitive.Portal container={portal}>
                      <MenuPrimitive.Positioner className="DocSearch-Menu-Positioner" align="start" side="bottom" sideOffset={4}>
                        <MenuPrimitive.Popup className="DocSearch-Menu-Popup">
                          <MenuPrimitive.Item
                            className="DocSearch-Menu-Item"
                            onClick={() => {
                              clearTimers();
                              setStatus("ready");
                              setMessages([]);
                              setAskAiState("new-conversation");
                            }}
                          >
                            <NewConversationIcon />
                            Start a new conversation
                          </MenuPrimitive.Item>
                          {hasRecentConversations && (
                            <MenuPrimitive.Item className="DocSearch-Menu-Item" onClick={() => setAskAiState("conversation-history")}>
                              <ConversationHistoryIcon />
                              Conversation history
                            </MenuPrimitive.Item>
                          )}
                        </MenuPrimitive.Popup>
                      </MenuPrimitive.Positioner>
                    </MenuPrimitive.Portal>
                  </MenuPrimitive.Root>
                  <div className="DocSearch-Divider" />
                </>
              )}
              <button type="button" title="Close" className="DocSearch-Action DocSearch-Close" aria-label="Close" onClick={onClose}>
                <CloseIcon />
              </button>
            </div>
          </form>
        </header>

        {showDropdown && (
          <div className="DocSearch-Dropdown" ref={dropdownRef} {...keepFocusProps}>
            {isAskAiActive && askAiState === "conversation-history" ? (
              <div className="DocSearch-Dropdown-Container DocSearch-Conversation-History">
                <ResultsSection title="">
                  {conversations.map((c) => {
                    const item = navItems.find((x) => x.id === `c-${c.objectID}`)!;
                    return (
                      <ResultRow
                        key={c.objectID}
                        navProps={itemProps(item)}
                        href="#"
                        icon={
                          <div className="DocSearch-Hit-icon">
                            <SparklesIcon />
                          </div>
                        }
                        title={escapeHtml(c.query)}
                        subText={relativeDate(c.date)}
                        action={
                          <div className="DocSearch-Hit-action">
                            <button
                              type="button"
                              className="DocSearch-Hit-action-button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setConversations((cs) => cs.filter((x) => x.objectID !== c.objectID));
                                if (conversations.length <= 1) setAskAiState("initial");
                              }}
                            >
                              <CloseIcon />
                            </button>
                          </div>
                        }
                      />
                    );
                  })}
                </ResultsSection>
              </div>
            ) : isAskAiActive && askAiState === "new-conversation" ? (
              <div className="DocSearch-NewConversationScreen">
                <h3 className="DocSearch-NewConversationScreen-Title">How can I help you today?</h3>
                <p className="DocSearch-NewConversationScreen-Description">
                  I search through your documentation to help you find setup guides, feature details and troubleshooting tips, fast.
                </p>
                <div className="DocSearch-NewConversationScreen-SuggestedQuestions">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q.objectID}
                      type="button"
                      className="DocSearch-NewConversationScreen-SuggestedQuestion"
                      onClick={() => {
                        setAskAiState("initial");
                        sendMessage(q.question, []);
                      }}
                    >
                      {q.question}
                    </button>
                  ))}
                </div>
              </div>
            ) : isAskAiActive ? (
              <AskAiScreen
                messages={messages}
                status={status}
                portal={dropdownRef.current}
                onRun={onRun}
                onSearchQueryClick={(q) => {
                  backToKeyword();
                  setQuery(q);
                }}
                onSelectPromptSuggestion={(p) => askAi(p)}
              />
            ) : !query.trim() ? (
              <div className="DocSearch-Dropdown-Container">
                {conversations.length > 0 && (
                  <ResultsSection title={<>Resume AI conversations</>} sparkles>
                    {conversations.map((c) => {
                      const item = navItems.find((x) => x.id === `c-${c.objectID}`)!;
                      return (
                        <ResultRow
                          key={c.objectID}
                          navProps={itemProps(item)}
                          href="#"
                          icon={
                            <div className="DocSearch-Hit-icon DocSearch-Hit-icon--start">
                              <MessageIcon />
                            </div>
                          }
                          title={escapeHtml(c.query)}
                          subText={relativeDate(c.date)}
                          action={
                            <div className="DocSearch-Hit-action">
                              <button
                                className="DocSearch-Hit-action-button"
                                title="Remove this conversation from history"
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setConversations((cs) => cs.filter((x) => x.objectID !== c.objectID));
                                }}
                              >
                                <CloseIcon />
                              </button>
                            </div>
                          }
                        />
                      );
                    })}
                  </ResultsSection>
                )}
                {favorites.length > 0 && (
                  <ResultsSection title="Pinned" sourceIcon={<PinIcon />}>
                    {favorites.map((h) => {
                      const item = navItems.find((x) => x.id === `f-${h.objectID}`)!;
                      return (
                        <ResultRow
                          key={h.objectID}
                          navProps={itemProps(item)}
                          href={h.url}
                          icon={
                            <div className="DocSearch-Hit-icon">
                              <SourceIcon type={h.type} />
                            </div>
                          }
                          title={escapeHtml(titleOf(h))}
                          subText={breadcrumbs(h)}
                          action={
                            <div className="DocSearch-Hit-action">
                              <button
                                className="DocSearch-Hit-action-button"
                                title="Remove this saved search"
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setFavorites((fs) => fs.filter((x) => x.objectID !== h.objectID));
                                }}
                              >
                                <CloseIcon />
                              </button>
                            </div>
                          }
                        />
                      );
                    })}
                  </ResultsSection>
                )}
                {recent.length > 0 && (
                  <ResultsSection title="Recently viewed docs" sourceIcon={<RecentIcon />}>
                    {recent.map((h) => {
                      const item = navItems.find((x) => x.id === `r-${h.objectID}`)!;
                      return (
                        <ResultRow
                          key={h.objectID}
                          navProps={itemProps(item)}
                          href={h.url}
                          icon={
                            <div className="DocSearch-Hit-icon">
                              <SourceIcon type={h.type} />
                            </div>
                          }
                          title={escapeHtml(titleOf(h))}
                          subText={breadcrumbs(h)}
                          action={
                            <>
                              <div className="DocSearch-Hit-action">
                                <button
                                  className="DocSearch-Hit-action-button DocSearch-Hit-action-button--pin"
                                  title="Pin this search"
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setFavorites((fs) => [h, ...fs]);
                                    setRecent((rs) => rs.filter((x) => x.objectID !== h.objectID));
                                  }}
                                >
                                  <PinIcon />
                                </button>
                              </div>
                              <div className="DocSearch-Hit-action">
                                <button
                                  className="DocSearch-Hit-action-button"
                                  title="Remove this search from history"
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setRecent((rs) => rs.filter((x) => x.objectID !== h.objectID));
                                  }}
                                >
                                  <CloseIcon />
                                </button>
                              </div>
                            </>
                          }
                        />
                      );
                    })}
                  </ResultsSection>
                )}
              </div>
            ) : (
              <>
                <div className="DocSearch-Dropdown-Container">
                  {/* Ask AI 动作永远排第一 */}
                  <section className="DocSearch-Hits">
                    <h2 className="DocSearch-Hit-source">Ask AI Assistant</h2>
                    <ul className="DocSearch-Hits-padded" role="listbox">
                      <li className="DocSearch-Hit" role="option" {...itemProps(navItems[0])}>
                        <div className="DocSearch-Hit--AskAI">
                          <div className="DocSearch-Hit-AskAIButton DocSearch-Hit-Container">
                            <div className=" DocSearch-Hit-AskAIButton-icon DocSearch-Hit-icon">
                              <SparklesIcon />
                            </div>
                            <div className="DocSearch-Hit-AskAIButton-title">
                              <span className="DocSearch-Hit-AskAIButton-title-query">{query}</span>
                            </div>
                          </div>
                        </div>
                      </li>
                    </ul>
                  </section>
                  {groups.map((g) => (
                    <ResultsSection key={g.lvl0} title={g.lvl0}>
                      {g.items.map((h, index) => {
                        const item = navItems.find((x) => x.id === `h-${h.objectID}`)!;
                        return (
                          <ResultRow
                            key={h.objectID}
                            child={Boolean(h.__docsearch_parent)}
                            navProps={itemProps(item)}
                            href={h.url}
                            icon={
                              <>
                                {h.__docsearch_parent && (
                                  <svg className="DocSearch-Hit-Tree" viewBox="0 0 24 54">
                                    <g stroke="currentColor" fill="none" fillRule="evenodd" strokeLinecap="round" strokeLinejoin="round">
                                      {h.__docsearch_parent !== g.items[index + 1]?.__docsearch_parent ? (
                                        <path d="M8 6v21M20 27H8.3" />
                                      ) : (
                                        <path d="M8 6v42M20 27H8.3" />
                                      )}
                                    </g>
                                  </svg>
                                )}
                                <div className="DocSearch-Hit-icon">
                                  <SourceIcon type={h.type} />
                                </div>
                              </>
                            }
                            title={h._title ?? ""}
                            subText={breadcrumbs(h)}
                            action={
                              <div className="DocSearch-Hit-action">
                                <SelectIcon />
                              </div>
                            }
                          />
                        );
                      })}
                    </ResultsSection>
                  ))}
                </div>
                {groups.length === 0 && (
                  <div className="DocSearch-NoResults DocSearch-NoResults--withAskAi">
                    <div className="DocSearch-Screen-Icon">
                      <NoResultsIcon />
                    </div>
                    <p className="DocSearch-Title">
                      No results found for "<strong>{query}</strong>"
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <footer className="DocSearch-Footer" {...keepFocusProps}>
          <ul className="DocSearch-Commands">
            <li>
              <kbd className="DocSearch-Commands-Key">
                <CommandIcon ariaLabel="Arrow down">
                  <path d="M12 5v14" />
                  <path d="m19 12-7 7-7-7" />
                </CommandIcon>
              </kbd>
              <kbd className="DocSearch-Commands-Key">
                <CommandIcon ariaLabel="Arrow up">
                  <path d="m5 12 7-7 7 7" />
                  <path d="M12 19V5" />
                </CommandIcon>
              </kbd>
              <span className="DocSearch-Label">Navigate</span>
            </li>
            <li>
              <kbd className="DocSearch-Commands-Key">
                <CommandIcon ariaLabel="Enter key">
                  <polyline points="9 10 4 15 9 20" />
                  <path d="M20 4v7a4 4 0 0 1-4 4H4" />
                </CommandIcon>
              </kbd>
              <span className="DocSearch-Label">{isAskAiActive ? "Submit question" : "Select"}</span>
            </li>
            <li>
              <kbd className="DocSearch-Commands-Key">
                <span className="DocSearch-Escape-Key">ESC</span>
              </kbd>
              <span className="DocSearch-Label" aria-label="Escape key">
                {isAskAiActive ? "Back to search" : "Close"}
              </span>
            </li>
          </ul>
          <div className="DocSearch-Footer-Actions">
            <div className="DocSearch-Logo">
              <AlgoliaLogo />
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- 列表 ---------------- */
function CommandIcon({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  return (
    <svg width="20" height="20" aria-label={ariaLabel} viewBox="0 0 24 24" role="img">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4">
        {children}
      </g>
    </svg>
  );
}

function ResultsSection({
  title,
  sourceIcon,
  sparkles,
  children,
}: {
  title: ReactNode;
  sourceIcon?: ReactNode;
  sparkles?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="DocSearch-Hits">
      <div className="DocSearch-Hit-source">
        {sparkles ? <SparklesIcon /> : (sourceIcon ?? null)}
        {title}
      </div>
      <ul className="DocSearch-Hits-padded" role="listbox">
        {children}
      </ul>
    </section>
  );
}

function ResultRow({
  navProps,
  href,
  icon,
  title,
  subText,
  action,
  child,
}: {
  navProps: Record<string, unknown>;
  href: string;
  icon: ReactNode;
  title: string;
  subText: string;
  action: ReactNode;
  child?: boolean;
}) {
  return (
    <li className={child ? "DocSearch-Hit DocSearch-Hit--Child" : "DocSearch-Hit"} role="option" {...navProps}>
      <a href={href} onClick={(e) => e.preventDefault()}>
        <div className="DocSearch-Hit-Container">
          {icon}
          <div className="DocSearch-Hit-content-wrapper">
            <span className="DocSearch-Hit-title" dangerouslySetInnerHTML={{ __html: title }} />
            <span className="DocSearch-Hit-path">{subText}</span>
          </div>
          {action}
        </div>
      </a>
    </li>
  );
}

/* ---------------- Ask AI ---------------- */
function AskAiScreen({
  messages,
  status,
  portal,
  onRun,
  onSearchQueryClick,
  onSelectPromptSuggestion,
}: {
  messages: Message[];
  status: Status;
  portal: HTMLElement | null;
  onRun: (label: string) => void;
  onSearchQueryClick: (q: string) => void;
  onSelectPromptSuggestion: (p: string) => void;
}) {
  const exchanges = useMemo(() => {
    const grouped: { id: string; userMessage: Message; assistantMessage: Message | null }[] = [];
    for (let i = 0; i < messages.length; i++) {
      if (messages[i].role === "user") {
        const assistantMessage = messages[i + 1]?.role === "assistant" ? messages[i + 1] : null;
        grouped.push({ id: messages[i].id, userMessage: messages[i], assistantMessage });
        if (assistantMessage) i++;
      }
    }
    return grouped;
  }, [messages]);

  return (
    <div className="DocSearch-AskAiScreen DocSearch-AskAiScreen-Container">
      <div role="alert" />
      <p className="DocSearch-AskAiScreen-Disclaimer">
        <SparklesIcon /> Answers are generated with AI which can make mistakes.
      </p>
      <div className="DocSearch-AskAiScreen-Body">
        <div className="DocSearch-AskAiScreen-ExchangesList">
          {exchanges
            .slice()
            .reverse()
            .map((ex, index) => (
              <ExchangeCard
                key={ex.id}
                userMessage={ex.userMessage}
                assistantMessage={ex.assistantMessage}
                isLastExchange={index === 0}
                status={status}
                portal={portal}
                onRun={onRun}
                onSearchQueryClick={onSearchQueryClick}
                onSelectPromptSuggestion={onSelectPromptSuggestion}
              />
            ))}
        </div>
      </div>
    </div>
  );
}

function ExchangeCard({
  userMessage,
  assistantMessage,
  isLastExchange,
  status,
  portal,
  onRun,
  onSearchQueryClick,
  onSelectPromptSuggestion,
}: {
  userMessage: Message;
  assistantMessage: Message | null;
  isLastExchange: boolean;
  status: Status;
  portal: HTMLElement | null;
  onRun: (label: string) => void;
  onSearchQueryClick: (q: string) => void;
  onSelectPromptSuggestion: (p: string) => void;
}) {
  const parts = assistantMessage?.parts ?? [];
  const wasStopped = userMessage.stopped || assistantMessage?.stopped;
  const showActions = !wasStopped && (!isLastExchange || (status === "ready" && Boolean(assistantMessage)));
  const isThinking = ["submitted", "streaming"].includes(status) && isLastExchange && parts.length === 0;
  const links = extractLinks(assistantMessage);
  const suggestions = isLastExchange
    ? (parts.find((p): p is SuggestionsPart => p.type === "data-suggestions")?.suggestions ?? [])
    : [];

  return (
    <div className="DocSearch-AskAiScreen-Response-Container">
      <div className="DocSearch-AskAiScreen-Response">
        <div className="DocSearch-AskAiScreen-Message DocSearch-AskAiScreen-Message--user">
          <p className="DocSearch-AskAiScreen-Query">{messageText(userMessage)}</p>
        </div>
        <div className="DocSearch-AskAiScreen-Message DocSearch-AskAiScreen-Message--assistant">
          <div className="DocSearch-AskAiScreen-MessageContent">
            {isThinking && (
              <div className="DocSearch-AskAiScreen-MessageContent-Thinking" role="status">
                <span className="DocSearch-shimmer">Thinking...</span>
                <span className="DocSearch-AskAi-Thinking-Skeleton DocSearch-shimmer" />
                <span className="DocSearch-AskAi-Thinking-Skeleton DocSearch-AskAi-Thinking-Skeleton--short DocSearch-shimmer" />
              </div>
            )}
            {parts.map((part, idx) => {
              if (part.type === "tool-searchIndex") {
                return part.state === "input-available" ? (
                  <div key={idx} className="DocSearch-AskAiScreen-MessageContent-Tool Tool--Call DocSearch-shimmer">
                    <LoadingIcon className="DocSearch-AskAiScreen-SmallerLoadingIcon" />
                    <span>Searching... {`"${part.query}" ...`}</span>
                  </div>
                ) : (
                  <div key={idx} className="DocSearch-AskAiScreen-MessageContent-Tool Tool--Result">
                    <SearchIcon />
                    <span>
                      Searched for{" "}
                      <span
                        role="button"
                        tabIndex={0}
                        className="DocSearch-AskAiScreen-MessageContent-Tool-Query"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSearchQueryClick(part.query);
                          }
                        }}
                        onClick={() => onSearchQueryClick(part.query)}
                      >
                        {" "}
                        &quot;{part.query}&quot;
                      </span>
                    </span>
                  </div>
                );
              }
              if (part.type === "text") {
                return <Markdown key={idx} content={part.text} isStreaming={part.state === "streaming"} onRun={onRun} />;
              }
              return null;
            })}
          </div>
          {wasStopped && <p className="DocSearch-AskAiScreen-MessageContent-Stopped">You stopped this response</p>}
        </div>
        <div className="DocSearch-AskAiScreen-Answer-Footer">
          <SourcesPanel links={links} portal={portal} onRun={onRun} />
          {showActions && messageText(assistantMessage) && (
            <FeedbackActions content={messageText(assistantMessage)} />
          )}
        </div>
        {suggestions.length > 0 && (
          <section className="DocSearch-PromptSuggestions">
            <h3 className="DocSearch-PromptSuggestions-Title">Suggested prompts</h3>
            <div className="DocSearch-PromptSuggestions-Content">
              {suggestions.map((s) => (
                <button key={s} type="button" className="DocSearch-PromptSuggestions-Action" onClick={() => onSelectPromptSuggestion(s)}>
                  {s}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const COPY_SVG = (
  <svg className="DocSearch-CodeSnippet-CopyIcon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);
const CHECK_SVG = (
  <svg className="DocSearch-CodeSnippet-CheckIcon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

function CodeSnippet({ code, children }: { code: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="DocSearch-CodeSnippet">
      <button
        type="button"
        className={`DocSearch-CodeSnippet-CopyButton${copied ? " DocSearch-CodeSnippet-CopyButton--copied" : ""}`}
        aria-label="copy code"
        onClick={() => {
          navigator.clipboard?.writeText(code).catch(() => {});
          setCopied(true);
        }}
      >
        {COPY_SVG}
        {CHECK_SVG}
        <span className="DocSearch-CodeSnippet-CopyButton-Label">{copied ? "Copied!" : "Copy"}</span>
      </button>
      <pre>{children}</pre>
    </div>
  );
}

/** 代替 MemoizedMarkdown（marked + 自定义 renderer）：react-markdown，代码块包成原作的 CodeSnippet 结构 */
function Markdown({ content, isStreaming, onRun }: { content: string; isStreaming: boolean; onRun: (label: string) => void }) {
  const components: Components = {
    pre: ({ children }) => {
      const child = Array.isArray(children) ? children[0] : children;
      const code = String((child as { props?: { children?: unknown } })?.props?.children ?? "").replace(/\n$/, "");
      return <CodeSnippet code={code}>{children}</CodeSnippet>;
    },
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.preventDefault();
          onRun(`打开 ${String(children)}`);
        }}
      >
        {children}
      </a>
    ),
  };
  return (
    <div className={`DocSearch-Markdown-Content ${isStreaming ? "DocSearch-Markdown-Content--streaming" : ""}`}>
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  );
}

function SourcesPanel({
  links,
  portal,
  onRun,
}: {
  links: { url: string; title: string }[];
  portal: HTMLElement | null;
  onRun: (label: string) => void;
}) {
  const [open, setOpen] = useState(false);
  if (links.length === 0) return null;
  const sourcesTitle = links.length > 1 ? "Sources" : "Source";
  return (
    <PopoverPrimitive.Root open={open} modal={false} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger className="DocSearch-Popover-Trigger DocSearch-AskAiScreen-Sources-Action">
        <span className="DocSearch-AskAiScreen-Sources-Action-icon">
          <ContentIcon />
        </span>
        <span className="DocSearch-AskAiScreen-Sources-Action-text">
          {links.length} {sourcesTitle}
        </span>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portal}>
        <PopoverPrimitive.Positioner
          className="DocSearch-Popover-Positioner"
          align="start"
          alignOffset={-16}
          side="bottom"
          sideOffset={10}
          collisionBoundary={portal ?? "clipping-ancestors"}
        >
          <PopoverPrimitive.Popup className="DocSearch-Popover-Popup">
            <PopoverPrimitive.Arrow className="DocSearch-Popover-Arrow" />
            <PopoverPrimitive.Close className="DocSearch-Popover-Close">
              <CloseIcon />
            </PopoverPrimitive.Close>
            <PopoverPrimitive.Title className="DocSearch-Popover-Title">{sourcesTitle}</PopoverPrimitive.Title>
            <ul className="DocSearch-AskAiScreen-Sources">
              {links.map((l) => (
                <li key={l.url} className="DocSearch-AskAiScreen-Sources-source">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      onRun(`打开 ${l.title}`);
                    }}
                  >
                    <ContentIcon />
                    <span className="DocSearch-AskAiScreen-Sources-source-title">{l.title || l.url}</span>
                  </a>
                </li>
              ))}
            </ul>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

const FEEDBACK_REASONS = [
  "Incorrect or incomplete",
  "Not what I asked for",
  "Slow or buggy",
  "Style or tone",
  "Safety or legal concern",
  "Other",
];

function FeedbackActions({ content }: { content: string }) {
  const [view, setView] = useState<"actions" | "note" | "thanks">("actions");
  const [saving, setSaving] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  // 原作调用 sendFeedback 接口，这里用 600ms 计时器模拟保存
  const save = (after: () => void) => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      after();
    }, 600);
  };

  return (
    <>
      <div className="DocSearch-AskAiScreen-Actions-Controls">
        {view === "thanks" ? (
          <p className="DocSearch-AskAiScreen-FeedbackText DocSearch-AskAiScreen-FeedbackText--visible">Thanks for your feedback!</p>
        ) : saving && view === "actions" ? (
          <LoadingIcon className="DocSearch-AskAiScreen-SmallerLoadingIcon" />
        ) : (
          <>
            <button
              type="button"
              className="DocSearch-AskAiScreen-ActionButton DocSearch-AskAiScreen-LikeButton"
              title="Like"
              onClick={() => save(() => setView("thanks"))}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 10v12" />
                <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
              </svg>
            </button>
            <button
              type="button"
              className="DocSearch-AskAiScreen-ActionButton DocSearch-AskAiScreen-DislikeButton"
              title="Dislike"
              onClick={() => setView("note")}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 14V2" />
                <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
              </svg>
            </button>
          </>
        )}
        <button
          type="button"
          className={`DocSearch-AskAiScreen-ActionButton DocSearch-AskAiScreen-CopyButton ${copied ? "DocSearch-AskAiScreen-CopyButton--copied" : ""}`}
          disabled={copied}
          title={copied ? "Copied!" : "Copy"}
          onClick={() => {
            navigator.clipboard?.writeText(content).catch(() => {});
            setCopied(true);
          }}
        >
          {copied ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </button>
      </div>
      {view === "note" && (
        <div className="DocSearch-Feedback-Panel" role="group" aria-label="What went wrong? (optional)">
          <div className="DocSearch-Feedback-Panel-Header">
            <p className="DocSearch-Feedback-Panel-Title">What went wrong? (optional)</p>
          </div>
          <div className="DocSearch-Feedback-Panel-Reasons">
            {FEEDBACK_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                className="DocSearch-Feedback-Panel-Reason"
                aria-pressed={tags.includes(r)}
                onClick={() => setTags((t) => (t.includes(r) ? t.filter((x) => x !== r) : [...t, r]))}
              >
                <span>{r}</span>
              </button>
            ))}
          </div>
          <textarea
            className="DocSearch-Feedback-Panel-Textarea"
            placeholder="Share some details..."
            value={notes}
            rows={3}
            maxLength={1000}
            onChange={(e) => setNotes(e.target.value.slice(0, 1000))}
          />
          <p className="DocSearch-Feedback-Panel-CharCount" aria-live="polite">
            {notes.length}/1000
          </p>
          <div className="DocSearch-Feedback-Panel-Actions">
            <button
              type="button"
              className="DocSearch-Feedback-Panel-Cancel"
              onClick={() => {
                setTags([]);
                setNotes("");
                setView("actions");
              }}
            >
              Cancel
            </button>
            <button type="button" className="DocSearch-Feedback-Panel-Submit" disabled={saving} onClick={() => save(() => setView("thanks"))}>
              {saving ? <LoadingIcon className="DocSearch-AskAiScreen-SmallerLoadingIcon" /> : "Submit"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
