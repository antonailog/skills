// 来源：https://github.com/BoardUI/boardui/tree/main/components/application/agent-chat （演示页 https://www.boardui.com/zh-hans/components/chat-starter） · 许可证：MIT
// 移植：去掉 @ai-sdk/react useChat、Next.js useRouter、useTemplateCopy 与 localStorage 写冲突，改用本地流式状态机复刻原 demo-answers / demo-transport 的思考→逐词流式→停止流程；
// 保留原作三栏圆角卡片几何（左侧 DashboardSidebar + 中间 rounded-3xl 对话表面与悬浮毛玻璃顶栏 + 右侧 260px AgentChatHistory 历史卡片）、52px 胶囊 ComposerLoader、AgentThinking wave 点波及账户用量菜单；
// 顶部提供视图切换（桌面三栏 / 窄屏抽屉 / API 引导态），将 fixed 抽屉收进 560px 迷你应用框内。

import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowUpLine,
  RiAttachment2,
  RiChat3Line,
  RiCheckLine,
  RiCloseLine,
  RiDashboardLine,
  RiDownloadLine,
  RiFileCopyLine,
  RiGlobalLine,
  RiInboxLine,
  RiInfinityLine,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiMore2Fill,
  RiMoreFill,
  RiSendPlaneLine,
  RiSettings3Line,
  RiSparklingLine,
  RiSpeedUpLine,
  RiStopFill,
  RiUploadLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
} from "@remixicon/react";
import { motion, useReducedMotion } from "motion/react";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./boardui-chat-starter.css";

/* ------------------------------------------------------------------ types */

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
}

interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  unread?: boolean;
  messages: ChatMessage[];
}

/* ------------------------------------------------------------ demo script */

const SUGGESTIONS = [
  "Explain what this starter does",
  "Write a product update in three sentences",
  "Give me five names for a scheduling app",
];

const DEMO_ANSWERS: { match: RegExp; reply: string }[] = [
  {
    match: /starter|what (is|does) this|about this app|boardui/i,
    reply:
      "This is the BoardUI chat starter: a streaming chat workspace with a dashboard sidebar, local chat history rail, and pill composer — all built from BoardUI's free MIT components installed as source you own.\n\nRight now I'm running in local demo mode with scripted answers. Connect any OpenAI, Anthropic, or Google provider key and the same screen streams from a real model.",
  },
  {
    match: /product update|announcement|release notes|changelog/i,
    reply:
      "Here's a product update in three sentences.\n\nThis release adds a dashboard with revenue and orders charts, an inbox, and sign-in screens, all sharing the same rounded-3xl surface geometry as the chat workspace. Every page installs as source, so nothing is locked behind a package. It deploys in a click and runs on your own model key.",
  },
  {
    match: /names?\b.*\b(app|product|scheduling|startup|company)|name ideas|suggest.*names/i,
    reply:
      "Five names for a scheduling app: Slotwise, Tidemark, Cadence, Dayline, and Meridian.\n\nSlotwise says what it does, Cadence and Meridian carry a rhythm, while Tidemark and Dayline feel like calendars without saying so.",
  },
  {
    match: /hello|hi\b|hey|good (morning|afternoon|evening)/i,
    reply:
      "Hello. I'm the BoardUI starter assistant, streaming from a local demo script. Try asking what this starter does, or click one of the recent threads in the right-hand history rail.",
  },
];

const FALLBACK_ANSWER =
  "I'm running in local demo mode, so this answer is streamed from a short script to demonstrate the thinking wave, line-by-line blur arrival, stop control, and history rail.\n\nTry asking what this starter does, or switch between recent threads on the right.";

function pickDemoAnswer(prompt: string): string {
  return DEMO_ANSWERS.find((a) => a.match.test(prompt))?.reply ?? FALLBACK_ANSWER;
}

const NOW = Date.now();
const INITIAL_THREADS: ChatThread[] = [
  {
    id: "thread-starter",
    title: "Explain what this starter does",
    updatedAt: NOW - 1000 * 60 * 14,
    messages: [
      {
        id: "m-1",
        role: "user",
        text: "Explain what this starter does",
        at: NOW - 1000 * 60 * 15,
      },
      {
        id: "m-2",
        role: "assistant",
        text: "This is the BoardUI chat starter: a streaming chat workspace with a dashboard sidebar, local chat history rail, and 52px pill composer — all built from free components installed as source.\n\nNotice how the chat surface, history rail, and app sidebar share the same 24px card radius and 12px outer frame so the whole screen reads as one system.",
        at: NOW - 1000 * 60 * 14,
      },
    ],
  },
  {
    id: "thread-names",
    title: "Give me five names for a scheduling app",
    updatedAt: NOW - 1000 * 60 * 60 * 3,
    unread: true,
    messages: [
      {
        id: "m-3",
        role: "user",
        text: "Give me five names for a scheduling app",
        at: NOW - 1000 * 60 * 60 * 3 - 4000,
      },
      {
        id: "m-4",
        role: "assistant",
        text: "Five names for a scheduling app: Slotwise, Tidemark, Cadence, Dayline, and Meridian.\n\nSlotwise says what it does, Cadence and Meridian carry a rhythm, and Tidemark and Dayline feel like calendars without saying so.",
        at: NOW - 1000 * 60 * 60 * 3,
      },
    ],
  },
  {
    id: "thread-update",
    title: "Write a product update in three sentences",
    updatedAt: NOW - 1000 * 60 * 60 * 28,
    messages: [
      {
        id: "m-5",
        role: "user",
        text: "Write a product update in three sentences",
        at: NOW - 1000 * 60 * 60 * 28 - 5000,
      },
      {
        id: "m-6",
        role: "assistant",
        text: "This release adds a dashboard with revenue and orders charts, an inbox, and sign-in screens built from the same components as the chat.\n\nEvery page installs as source, so nothing is locked behind a package.",
        at: NOW - 1000 * 60 * 60 * 28,
      },
    ],
  },
];

/* --------------------------------------------------------- AgentThinking */

const DOTS_GRID = 3;
const DOTS_SEED = [0.55, 0.3, 0.15, 0.85, 0.55, 0.3, 1, 0.85, 0.55];

function dotOpacities(phase: number) {
  const m = DOTS_GRID - 1;
  return Array.from({ length: 9 }, (_, i) => {
    const col = i % DOTS_GRID;
    const row = Math.floor(i / DOTS_GRID);
    const s = ((col + row) / (2 * m)) * (DOTS_GRID / (DOTS_GRID + 1));
    const behind = (phase - s + 1) % 1;
    const lit = Math.max(0, 1 - behind / 0.3) ** 1.5;
    return 0.12 + 0.88 * lit;
  });
}

function AgentThinkingWave({ label = "Thinking" }: { label?: string }) {
  const [opacities, setOpacities] = useState<number[]>(DOTS_SEED);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let phase = 0;
    const started = performance.now();
    const dotTimer = window.setInterval(() => {
      phase = (phase + 1 / 8) % 1;
      setOpacities(dotOpacities(phase));
    }, 80);
    const clockTimer = window.setInterval(() => {
      setElapsed((performance.now() - started) / 1000);
    }, 100);
    return () => {
      window.clearInterval(dotTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  return (
    <div role="status" className="flex items-center gap-2.5 px-1 text-(--bcs-text-secondary)">
      <span
        aria-hidden
        className="grid shrink-0"
        style={{ gridTemplateColumns: "repeat(3, 4px)", gap: 2 }}
      >
        {opacities.map((opacity, i) => (
          <span
            key={i}
            className="rounded-[1px] bg-current"
            style={{ width: 4, height: 4, opacity, transition: "opacity 220ms ease" }}
          />
        ))}
      </span>
      <span className="boardui-chat-starter-thinking-label text-[14px] font-medium leading-5">
        {label}
      </span>
      <span className="font-mono text-[12px] tabular-nums text-(--bcs-text-tertiary)">
        {elapsed.toFixed(1)}s
      </span>
    </div>
  );
}

/* ----------------------------------------------------------- AgentMessage */

const LINE_HIDDEN = { opacity: 0, filter: "blur(5px)", y: 4 };
const LINE_SHOWN = { opacity: 1, filter: "blur(0px)", y: 0 };
const LINE_TRANSITION = { duration: 0.42, ease: [0.22, 0.61, 0.36, 1] } as const;

const Line = memo(function Line({ text, animate }: { text: string; animate: boolean }) {
  return (
    <motion.p
      initial={animate ? LINE_HIDDEN : false}
      animate={LINE_SHOWN}
      transition={LINE_TRANSITION}
      className="break-words text-[14px] leading-6 text-(--bcs-text-primary)"
    >
      {text}
    </motion.p>
  );
});

function AgentMessage({
  role,
  text,
  streaming,
  at,
}: {
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
  at?: number;
}) {
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const lines = useMemo(
    () => text.split("\n").filter((line) => line.trim() !== ""),
    [text],
  );

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  if (!text) return null;

  if (role === "user") {
    return (
      <p
        className="ms-auto flex w-fit max-w-[75%] flex-col rounded-2xl bg-(--bcs-bg-primary) px-3.5 py-2.5 text-start text-[14px] leading-5 break-words whitespace-pre-wrap text-(--bcs-text-primary)"
        style={{ boxShadow: "var(--bcs-shadow-card)" }}
      >
        {text}
      </p>
    );
  }

  return (
    <div className="group/message flex flex-col gap-1.5 px-1">
      <div className="flex flex-col gap-3">
        {lines.map((line, index) => (
          <Line key={index} text={line} animate={!reduceMotion} />
        ))}
      </div>
      <div
        className={cn(
          "flex items-center gap-1 transition-opacity duration-150",
          streaming
            ? "pointer-events-none opacity-0"
            : "opacity-0 group-hover/message:opacity-100 focus-within:opacity-100",
        )}
      >
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(text).catch(() => {});
            setCopied(true);
          }}
          aria-label={copied ? "Copied" : "Copy message"}
          title={copied ? "Copied" : "Copy message"}
          className="flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-tertiary) transition-colors hover:bg-(--bcs-bg-primary) hover:text-(--bcs-icon-secondary)"
        >
          {copied ? <RiCheckLine className="size-4" /> : <RiFileCopyLine className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => setSpeaking((s) => !s)}
          aria-label={speaking ? "Stop reading aloud" : "Read aloud"}
          title={speaking ? "Stop reading aloud" : "Read aloud"}
          className="flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-tertiary) transition-colors hover:bg-(--bcs-bg-primary) hover:text-(--bcs-icon-secondary)"
        >
          {speaking ? (
            <RiVolumeMuteLine className="size-4 text-(--bcs-accent)" />
          ) : (
            <RiVolumeUpLine className="size-4" />
          )}
        </button>
        {at ? (
          <span className="ms-1 text-[12px] text-(--bcs-text-tertiary)">{formatAgo(at)}</span>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------- DashboardSidebar */

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: RiDashboardLine },
  { id: "inbox", label: "Inbox", icon: RiInboxLine, badge: "4" },
  { id: "chat", label: "AI Chat", icon: RiChat3Line },
  { id: "settings", label: "Settings", icon: RiSettings3Line },
];

function DashboardSidebar({
  selected,
  onSelect,
  mobile = false,
  onClose,
  className,
}: {
  selected: string;
  onSelect: (id: string) => void;
  mobile?: boolean;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <aside
      aria-label="App navigation"
      className={cn(
        "flex h-full w-[220px] shrink-0 flex-col gap-5 overflow-hidden rounded-3xl bg-(--bcs-bg-secondary) p-3",
        className,
      )}
    >
      <div className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-lg bg-(--bcs-btn-primary) text-[12px] font-bold text-(--bcs-bg-full)">
            B
          </span>
          <span className="text-[14px] font-semibold tracking-tight text-(--bcs-text-primary)">
            BoardUI
          </span>
          <span className="rounded-md bg-(--bcs-bg-primary) px-1.5 py-0.5 text-[10px] font-medium text-(--bcs-text-secondary)">
            Starter
          </span>
        </div>
        {mobile && onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-secondary) hover:bg-(--bcs-bg-secondary-hover)"
          >
            <RiCloseLine className="size-4" />
          </button>
        ) : null}
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        <p className="px-2 pb-1 text-[12px] font-medium text-(--bcs-text-tertiary)">Workspace</p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onClose?.();
              }}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-(--bcs-bg-primary) text-(--bcs-text-primary) shadow-2xs"
                  : "text-(--bcs-text-secondary) hover:bg-(--bcs-bg-secondary-hover) hover:text-(--bcs-text-primary)",
              )}
            >
              <Icon className="size-[17px] shrink-0" />
              <span className="flex-1 truncate text-start">{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-(--bcs-bg-tertiary) px-1.5 py-0.5 text-[10px] font-medium text-(--bcs-text-secondary)">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="rounded-2xl bg-(--bcs-bg-primary) p-3 text-[12px]" style={{ boxShadow: "var(--bcs-shadow-card)" }}>
        <p className="font-medium text-(--bcs-text-primary)">Open-source Starter</p>
        <p className="mt-0.5 leading-4 text-(--bcs-text-secondary)">
          MIT chat workspace with local history & streaming.
        </p>
      </div>
    </aside>
  );
}

/* ----------------------------------------------------------- AgentComposer */

function AgentComposer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  busy,
  model,
  provider,
  messageCount,
}: {
  value: string;
  onValueChange: (v: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  busy: boolean;
  model: string;
  provider: string;
  messageCount: number;
}) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="boardui-chat-starter-composer-loader" data-active={busy ? "true" : "false"}>
        <form
          onSubmit={handleFormSubmit}
          className={cn(
            "boardui-chat-starter-composer-inner flex h-[52px] w-full items-center gap-2.5 px-2",
            !busy && "shadow-xs",
          )}
        >
          <button
            type="button"
            aria-label="Add attachment"
            title="Attachment slot"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--bcs-composer-add) text-(--bcs-icon-primary) transition-colors hover:bg-(--bcs-composer-add-hover)"
          >
            <RiAttachment2 className="size-5" />
          </button>

          <input
            type="text"
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything"
            autoComplete="off"
            aria-label="Message"
            className="h-5 min-w-0 flex-1 bg-transparent text-[14px] text-(--bcs-text-primary) caret-(--bcs-text-primary) outline-none placeholder:text-(--bcs-text-tertiary)"
          />

          <span
            className="hidden h-8 shrink-0 items-center gap-1 rounded-xl px-2 text-[13px] font-medium text-(--bcs-text-secondary) sm:flex"
            title={`Answering with ${model}`}
          >
            <RiSparklingLine className="size-4 shrink-0 text-(--bcs-icon-secondary)" />
            <span className="max-w-[13ch] truncate">{model}</span>
          </span>

          <div className="flex shrink-0 items-center ps-1">
            {busy ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating"
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-(--bcs-bg-secondary) text-(--bcs-icon-secondary) transition-colors hover:bg-(--bcs-bg-secondary-hover)"
              >
                <RiStopFill className="size-5" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send message"
                disabled={value.trim().length === 0}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-(--bcs-btn-primary) text-(--bcs-bg-full) transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RiArrowUpLine className="size-5" />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="flex h-[22px] w-full items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-(--bcs-text-secondary)">
          <RiInfinityLine className="size-3.5 text-(--bcs-icon-secondary)" />
          {provider}
        </span>
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-(--bcs-text-secondary)">
          <RiSparklingLine className="size-3.5 text-(--bcs-icon-secondary)" />
          {messageCount === 0 ? "New chat" : `${messageCount} messages`}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- AgentChatHistory */

function AgentChatHistory({
  threads,
  activeId,
  onSelect,
  onNewChat,
  onRename,
  onToggleUnread,
  onDelete,
  onExport,
  disabled,
  className,
}: {
  threads: ChatThread[];
  activeId: string;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onRename: (id: string, title: string) => void;
  onToggleUnread: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: () => void;
  disabled: boolean;
  className?: string;
}) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [usageOpen, setUsageOpen] = useState(false);
  const [exported, setExported] = useState(false);

  const triggerExport = () => {
    onExport();
    setExported(true);
    window.setTimeout(() => setExported(false), 1500);
  };

  const chatPercent = Math.min(100, Math.round((threads.length / 30) * 100));

  return (
    <aside
      aria-label="Chat history"
      className={cn(
        "flex h-full w-[250px] shrink-0 flex-col gap-4 overflow-hidden rounded-3xl bg-(--bcs-bg-secondary) p-3",
        className,
      )}
    >
      <button
        type="button"
        onClick={onNewChat}
        disabled={disabled}
        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-[14px] font-medium text-(--bcs-text-primary) transition-colors hover:bg-(--bcs-bg-secondary-hover) disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RiAddLine className="size-5 shrink-0 text-(--bcs-icon-secondary)" />
        New chat
      </button>

      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto [scrollbar-width:none]">
        <p className="px-2 pb-1 text-[12px] font-medium text-(--bcs-text-tertiary)">Recent</p>
        {threads.length === 0 ? (
          <p className="px-2 text-[13px] text-(--bcs-text-tertiary)">
            Chats you start show up here.
          </p>
        ) : (
          threads.map((thread) => (
            <ThreadRow
              key={thread.id}
              thread={thread}
              active={thread.id === activeId}
              disabled={disabled}
              onSelect={onSelect}
              onRename={onRename}
              onToggleUnread={onToggleUnread}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      {/* Rail Footer */}
      <div className="relative mt-auto flex items-center gap-1 border-t border-(--bcs-separator) pt-3 pe-1">
        <button
          type="button"
          onClick={() => {
            setAccountOpen((o) => !o);
            if (accountOpen) setUsageOpen(false);
          }}
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1 text-start transition-colors hover:bg-(--bcs-bg-secondary-hover)",
            accountOpen && "bg-(--bcs-bg-secondary-hover)",
          )}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--bcs-bg-tertiary) text-[12px] font-semibold text-(--bcs-text-primary)">
            M
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-(--bcs-text-primary)">
            Mertcan Esmergul
          </span>
        </button>

        <button
          type="button"
          onClick={triggerExport}
          disabled={threads.length === 0}
          aria-label={`Export ${threads.length} chats`}
          title={exported ? "Exported JSON" : `Export ${threads.length} chats`}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--bcs-btn-primary) text-(--bcs-bg-full) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {exported ? (
            <RiCheckLine className="size-3.5" />
          ) : (
            <RiDownloadLine className="size-3.5" />
          )}
        </button>

        {accountOpen && (
          <div
            className="absolute bottom-12 left-0 z-30 flex w-[226px] flex-col gap-1 rounded-2xl border border-(--bcs-separator) bg-(--bcs-bg-primary) p-2 shadow-lg"
            role="menu"
          >
            <button
              type="button"
              onClick={() => setUsageOpen((o) => !o)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-start text-[13px] font-medium text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
            >
              <RiSpeedUpLine className="size-4 text-(--bcs-icon-secondary)" />
              <span className="flex-1">Usage left</span>
              <RiArrowDownSLine
                className={cn(
                  "size-4 text-(--bcs-icon-secondary) transition-transform",
                  usageOpen && "rotate-180",
                )}
              />
            </button>
            {usageOpen && (
              <div className="flex flex-col gap-1 px-2 pb-1 text-[12px]">
                <div className="flex items-center justify-between text-(--bcs-text-secondary)">
                  <span>Chats</span>
                  <span className="tabular-nums">
                    {threads.length} of 30 ({chatPercent}%)
                  </span>
                </div>
                <div className="flex items-center justify-between text-(--bcs-text-secondary)">
                  <span>Storage</span>
                  <span className="tabular-nums">4 KB (1%)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountOpen(false)}
                  className="mt-0.5 flex items-center justify-between rounded-lg py-1 text-(--bcs-text-primary) hover:underline"
                >
                  <span>Upgrade to Max</span>
                  <RiGlobalLine className="size-3.5 text-(--bcs-icon-tertiary)" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
            >
              <RiSendPlaneLine className="size-4 text-(--bcs-icon-secondary)" />
              Invite a friend
            </button>
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
            >
              <RiSettings3Line className="size-4 text-(--bcs-icon-secondary)" />
              Settings
            </button>
            <div className="my-1 h-px bg-(--bcs-separator)" />
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
            >
              <RiLogoutBoxRLine className="size-4 text-(--bcs-icon-secondary)" />
              Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function ThreadRow({
  thread,
  active,
  disabled,
  onSelect,
  onRename,
  onToggleUnread,
  onDelete,
}: {
  thread: ChatThread;
  active: boolean;
  disabled: boolean;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onToggleUnread: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(thread.title);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== thread.title) onRename(thread.id, next);
    setRenaming(false);
  };

  if (renaming) {
    return (
      <div className="rounded-xl bg-(--bcs-bg-secondary-hover) px-2 py-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(thread.title);
              setRenaming(false);
            }
          }}
          className="w-full bg-transparent text-[13px] text-(--bcs-text-primary) outline-none"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group/row relative flex items-center rounded-xl transition-colors",
        active || menuOpen
          ? "bg-(--bcs-bg-secondary-hover)"
          : "hover:bg-(--bcs-bg-secondary-hover)",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(thread.id)}
        disabled={disabled}
        aria-current={active ? "true" : undefined}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1.5 ps-2 text-start disabled:cursor-not-allowed disabled:opacity-50"
      >
        {thread.unread ? (
          <span aria-label="Unread" className="size-1.5 shrink-0 rounded-full bg-(--bcs-accent)" />
        ) : null}
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[13px]",
            thread.unread || active
              ? "font-medium text-(--bcs-text-primary)"
              : "text-(--bcs-text-secondary)",
          )}
        >
          {thread.title}
        </span>
      </button>

      <span className="relative flex size-7 shrink-0 items-center justify-center pe-1">
        <span
          className={cn(
            "text-[11px] text-(--bcs-text-tertiary) transition-opacity",
            menuOpen ? "opacity-0" : "opacity-100 group-hover/row:opacity-0",
          )}
        >
          {relativeTime(thread.updatedAt)}
        </span>
        <button
          type="button"
          aria-label={`More actions for ${thread.title}`}
          onClick={() => setMenuOpen((o) => !o)}
          className={cn(
            "absolute inset-0 m-auto flex size-6 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-secondary) transition-opacity hover:bg-(--bcs-bg-tertiary) hover:text-(--bcs-icon-primary)",
            menuOpen ? "opacity-100" : "opacity-0 group-hover/row:opacity-100",
          )}
        >
          <RiMore2Fill className="size-4" />
        </button>
      </span>

      {menuOpen && (
        <div className="absolute top-8 right-1 z-30 flex w-[160px] flex-col rounded-xl border border-(--bcs-separator) bg-(--bcs-bg-primary) p-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setDraft(thread.title);
              setRenaming(true);
            }}
            className="cursor-pointer rounded-lg px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onToggleUnread(thread.id);
            }}
            className="cursor-pointer rounded-lg px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
          >
            {thread.unread ? "Mark as read" : "Mark as unread"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onDelete(thread.id);
            }}
            className="cursor-pointer rounded-lg px-2 py-1.5 text-start text-[13px] text-(--bcs-text-error) hover:bg-(--bcs-bg-secondary)"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- helpers */

function relativeTime(at: number) {
  const seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (seconds < 60) return "now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

function formatAgo(at: number) {
  const seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/* ------------------------------------------------------------------ Demo */

const VIEW_MODES = [
  { key: "desktop", label: "桌面三栏（空态开场）" },
  { key: "active", label: "对话流进行中" },
  { key: "mobile", label: "窄屏抽屉" },
  { key: "setup", label: "未配置 API 引导态" },
] as const;
type ViewMode = (typeof VIEW_MODES)[number]["key"];

export default function Demo() {
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeId, setActiveId] = useState<string>("new-session");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "thinking" | "streaming">("ready");
  const [navOpen, setNavOpen] = useState(false);
  const [selectedNav, setSelectedNav] = useState("chat");
  const [scrolledUnder, setScrolledUnder] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [shared, setShared] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const busy = status !== "ready";

  const stopGeneration = useCallback(() => {
    clearTimers();
    setStatus("ready");
  }, [clearTimers]);

  const switchView = (next: ViewMode) => {
    stopGeneration();
    setViewMode(next);
    setNavOpen(false);
    setHeaderMenuOpen(false);
    if (next === "desktop") {
      setActiveId(`new-${Date.now()}`);
      setMessages([]);
    } else if (next === "active") {
      const first = threads[0] ?? INITIAL_THREADS[0];
      setActiveId(first.id);
      setMessages(first.messages);
    } else if (next === "mobile") {
      const first = threads[0] ?? INITIAL_THREADS[0];
      setActiveId(first.id);
      setMessages(first.messages);
      setNavOpen(true);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, status]);

  const activeThreadTitle = useMemo(() => {
    const found = threads.find((t) => t.id === activeId);
    if (found) return found.title;
    const firstUser = messages.find((m) => m.role === "user")?.text;
    if (!firstUser) return "New chat";
    return firstUser.length > 42 ? `${firstUser.slice(0, 42)}...` : firstUser;
  }, [threads, activeId, messages]);

  const submit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      clearTimers();

      const now = Date.now();
      const userMsg: ChatMessage = { id: `u-${now}`, role: "user", text, at: now };
      const assistantId = `a-${now + 1}`;
      const nextMessages = [...messages, userMsg];
      const threadId = activeId.startsWith("new-") ? `t-${now}` : activeId;
      const derivedTitle =
        threads.find((t) => t.id === threadId)?.title ??
        (text.length > 42 ? `${text.slice(0, 42)}...` : text);

      setActiveId(threadId);
      setMessages(nextMessages);
      setInput("");
      setStatus("thinking");

      const reply = pickDemoAnswer(text);
      const words = reply.split(/(?<=\s)/);

      const thinkTimer = window.setTimeout(() => {
        setStatus("streaming");
        let built = "";
        words.forEach((word, idx) => {
          const t = window.setTimeout(() => {
            built += word;
            const currentBuilt = built;
            const updated: ChatMessage[] = [
              ...nextMessages,
              { id: assistantId, role: "assistant", text: currentBuilt, at: Date.now() },
            ];
            setMessages(updated);

            if (idx === words.length - 1) {
              setStatus("ready");
              setThreads((prev) => {
                const rest = prev.filter((item) => item.id !== threadId);
                return [
                  { id: threadId, title: derivedTitle, updatedAt: Date.now(), messages: updated },
                  ...rest,
                ];
              });
            }
          }, idx * 24);
          timersRef.current.push(t);
        });
      }, 850);

      timersRef.current.push(thinkTimer);
    },
    [activeId, busy, clearTimers, messages, threads],
  );

  const startNewChat = () => {
    if (busy) return;
    setActiveId(`new-${Date.now()}`);
    setMessages([]);
    setInput("");
    if (viewMode === "setup") setViewMode("desktop");
  };

  const selectThread = (id: string) => {
    if (busy) return;
    const found = threads.find((t) => t.id === id);
    if (!found) return;
    setActiveId(found.id);
    setMessages(found.messages);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
    if (viewMode === "setup") setViewMode("desktop");
  };

  const renameThread = (id: string, title: string) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
  };

  const toggleUnread = (id: string) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: !t.unread } : t)));
  };

  const deleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (id === activeId) {
      setActiveId(`new-${Date.now()}`);
      setMessages([]);
    }
  };

  const shareTranscript = () => {
    const plain = messages
      .map((m) => `${m.role === "user" ? "You" : "Assistant"}: ${m.text}`)
      .join("\n\n");
    navigator.clipboard?.writeText(plain).catch(() => {});
    setShared(true);
    window.setTimeout(() => setShared(false), 1500);
  };

  const isNarrow = viewMode === "mobile";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VIEW_MODES} value={viewMode} onChange={switchView} />
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          className={cn(
            "boardui-chat-starter-root relative mx-auto flex h-full gap-3 overflow-hidden bg-(--bcs-bg-full) p-3 transition-[max-width] duration-300",
            isNarrow ? "max-w-[420px] border-x border-(--bcs-separator)" : "w-full",
          )}
        >
          {/* Left Dashboard Sidebar */}
          {!isNarrow && (
            <DashboardSidebar
              selected={selectedNav}
              onSelect={setSelectedNav}
              className="hidden md:flex"
            />
          )}

          {/* Mobile Overlay Drawer */}
          {isNarrow && navOpen && (
            <div className="absolute inset-0 z-40 flex">
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setNavOpen(false)}
                className="absolute inset-0 cursor-pointer bg-black/40"
              />
              <div className="relative z-10 flex h-full p-3">
                <DashboardSidebar
                  mobile
                  selected={selectedNav}
                  onSelect={setSelectedNav}
                  onClose={() => setNavOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Center Chat Surface + Right History Rail */}
          <div className="relative flex min-h-0 min-w-0 flex-1 gap-3 overflow-hidden">
            <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-(--bcs-bg-secondary)">
              {/* Overlaid Header */}
              <header
                className={cn(
                  "absolute inset-x-0 top-0 z-10 flex h-12 items-center gap-2 border-b px-4 transition-colors",
                  scrolledUnder
                    ? "border-(--bcs-separator) bg-white/60 backdrop-blur-md dark:bg-black/40"
                    : "border-transparent",
                )}
              >
                {isNarrow && (
                  <button
                    type="button"
                    aria-label="Open navigation"
                    onClick={() => setNavOpen((o) => !o)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-secondary) hover:bg-(--bcs-bg-primary-hover) hover:text-(--bcs-icon-primary)"
                  >
                    {navOpen ? <RiCloseLine className="size-[18px]" /> : <RiMenuLine className="size-[18px]" />}
                  </button>
                )}

                <span className="min-w-0 shrink truncate text-[15px] font-medium text-(--bcs-text-primary)">
                  {activeThreadTitle}
                </span>

                <div className="relative ms-auto flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={shareTranscript}
                    disabled={messages.length === 0}
                    aria-label={shared ? "Transcript copied" : "Share chat"}
                    title={shared ? "Transcript copied" : "Share chat"}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-secondary) transition-colors hover:bg-(--bcs-bg-primary-hover) hover:text-(--bcs-icon-primary) disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {shared ? (
                      <RiCheckLine className="size-[18px]" />
                    ) : (
                      <RiUploadLine className="size-[18px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={messages.length === 0}
                    onClick={() => setHeaderMenuOpen((o) => !o)}
                    aria-label="More actions for this chat"
                    className={cn(
                      "inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-(--bcs-icon-secondary) transition-colors hover:bg-(--bcs-bg-primary-hover) hover:text-(--bcs-icon-primary) disabled:cursor-not-allowed disabled:opacity-40",
                      headerMenuOpen && "bg-(--bcs-bg-primary-hover) text-(--bcs-icon-primary)",
                    )}
                  >
                    <RiMoreFill className="size-[18px]" />
                  </button>

                  {headerMenuOpen && (
                    <div className="absolute top-9 right-0 z-30 flex w-[170px] flex-col rounded-xl border border-(--bcs-separator) bg-(--bcs-bg-primary) p-1.5 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setHeaderMenuOpen(false);
                          toggleUnread(activeId);
                        }}
                        className="cursor-pointer rounded-lg px-2 py-1.5 text-start text-[13px] text-(--bcs-text-primary) hover:bg-(--bcs-bg-secondary)"
                      >
                        Mark as unread
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHeaderMenuOpen(false);
                          deleteThread(activeId);
                        }}
                        className="cursor-pointer rounded-lg px-2 py-1.5 text-start text-[13px] text-(--bcs-text-error) hover:bg-(--bcs-bg-secondary)"
                      >
                        Delete chat
                      </button>
                    </div>
                  )}
                </div>
              </header>

              {viewMode === "setup" ? (
                <div className="flex min-h-0 flex-1 items-center justify-center p-6">
                  <div
                    className="flex max-w-md flex-col gap-3 rounded-2xl bg-(--bcs-bg-primary) p-6"
                    style={{ boxShadow: "var(--bcs-shadow-card)" }}
                  >
                    <h2 className="text-[16px] font-semibold text-(--bcs-text-primary)">
                      Add an API key to start
                    </h2>
                    <p className="text-[13px] leading-5 text-(--bcs-text-secondary)">
                      The chat is wired up and ready. It needs a model provider key before it can
                      answer.
                    </p>
                    <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-[13px] text-(--bcs-text-secondary)">
                      <li>Open your project settings, then Environment Variables.</li>
                      <li>
                        Add <code className="font-mono text-(--bcs-text-primary)">AI_API_KEY</code>{" "}
                        with a key from OpenAI, Anthropic, or Google.
                      </li>
                      <li>Redeploy.</li>
                    </ol>
                    <button
                      type="button"
                      onClick={() => switchView("desktop")}
                      className="mt-1 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-xl bg-(--bcs-btn-primary) px-4 text-[13px] font-medium text-(--bcs-bg-full) transition-opacity hover:opacity-90"
                    >
                      Skip, show me the demo
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    ref={scrollRef}
                    onScroll={(e) => setScrolledUnder(e.currentTarget.scrollTop > 4)}
                    className="min-h-0 flex-1 overflow-y-auto scroll-smooth"
                  >
                    <div
                      className={cn(
                        "mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-[64px] pb-6",
                        messages.length === 0 && "min-h-full justify-center",
                      )}
                    >
                      {messages.length === 0 ? (
                        <div className="flex flex-col items-center gap-4 text-center">
                          <div className="flex flex-col gap-1">
                            <h2 className="text-[22px] font-medium tracking-tight text-(--bcs-text-primary)">
                              What can I help with?
                            </h2>
                            <p className="text-[14px] text-(--bcs-text-secondary)">
                              Demo mode: answers stream from a local script. History stays in this
                              session.
                            </p>
                          </div>
                          <div className="flex flex-wrap justify-center gap-2">
                            {SUGGESTIONS.map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => submit(s)}
                                className="cursor-pointer rounded-full bg-(--bcs-bg-primary) px-3.5 py-2 text-[13px] text-(--bcs-text-secondary) transition-colors hover:bg-(--bcs-bg-primary-hover) hover:text-(--bcs-text-primary)"
                                style={{ boxShadow: "var(--bcs-shadow-card)" }}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        messages.map((msg, i) => (
                          <AgentMessage
                            key={msg.id}
                            role={msg.role}
                            text={msg.text}
                            streaming={status === "streaming" && i === messages.length - 1}
                            at={msg.at}
                          />
                        ))
                      )}

                      {status === "thinking" && <AgentThinkingWave label="Thinking" />}
                    </div>
                  </div>

                  <div className="shrink-0 px-3 pb-3">
                    <div className="mx-auto w-full max-w-2xl">
                      <AgentComposer
                        value={input}
                        onValueChange={setInput}
                        onSubmit={() => submit(input)}
                        onStop={stopGeneration}
                        busy={busy}
                        model="gpt-5-nano"
                        provider="Demo mode"
                        messageCount={messages.length}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right Chat History Rail */}
            {!isNarrow && viewMode !== "setup" && (
              <AgentChatHistory
                threads={threads}
                activeId={activeId}
                onSelect={selectThread}
                onNewChat={startNewChat}
                onRename={renameThread}
                onToggleUnread={toggleUnread}
                onDelete={deleteThread}
                onExport={() => {}}
                disabled={busy}
                className="hidden lg:flex"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
