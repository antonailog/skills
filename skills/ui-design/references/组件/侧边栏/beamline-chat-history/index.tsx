// 自建仿制：参考 https://beamline.io/components/conversation-history，不是原作代码
// 还原要点：深色高信息密度历史侧栏（History + New chat、全文搜索、All / Bookmarked 筛选胶囊、Today / Yesterday / This week / This month / Earlier 分组、模型名/消息数/相对时间/Draft 草稿行）+ 右侧对话区（从链接直达并高亮消息、每条消息 Copy link、回答中断后继续生成）。

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  Copy,
  Link2,
  MessageSquarePlus,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type TimeBucket = "Today" | "Yesterday" | "This week" | "This month" | "Earlier";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  heading?: string;
  content: string;
  listItems?: string[];
  interrupted?: boolean;
  continuation?: string;
}

interface Conversation {
  id: string;
  title: string;
  bucket: TimeBucket;
  model: string;
  messageCount: number;
  relativeTime: string;
  lastActive: string;
  bookmarked: boolean;
  draftText?: string;
  messages: ChatMessage[];
}

const BUCKET_ORDER: TimeBucket[] = [
  "Today",
  "Yesterday",
  "This week",
  "This month",
  "Earlier",
];

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "pricing-headline",
    title: "Pricing page headline",
    bucket: "Today",
    model: "Halcyon 5",
    messageCount: 6,
    relativeTime: "8 min. ago",
    lastActive: "8 min. ago",
    bookmarked: false,
    messages: [
      {
        id: "ph-1",
        role: "user",
        content: "Give me three sharper headlines for a usage-based API pricing page.",
      },
      {
        id: "ph-2",
        role: "assistant",
        heading: "Three pricing headline options",
        content: "Keep the hero focused on predictability rather than tiers:",
        listItems: [
          "Pay for every token you ship, nothing while you wait.",
          "Transparent usage pricing that scales down as you grow.",
          "Start free, stay predictable at ten million requests.",
        ],
      },
    ],
  },
  {
    id: "reading-funding",
    title: "Reading funding before holding overnight",
    bucket: "Today",
    model: "Halcyon 5 Deep",
    messageCount: 12,
    relativeTime: "25 min. ago",
    lastActive: "25 min. ago",
    bookmarked: true,
    messages: [
      {
        id: "rf-1",
        role: "user",
        content: "Make me a checklist for holding a perp over a weekend.",
      },
      {
        id: "rf-2",
        role: "assistant",
        heading: "Weekend perp checklist",
        content: "",
        listItems: [
          "Funding rate and its trend over the last 24 hours.",
          "Open interest: rising with price or against it.",
          "Liquidation price at least 15% away.",
          "Alerts on funding sign change and on 5% moves.",
          "A stop on the exchange, not in your head.",
          "Size you could hold through a gap without adding margin.",
        ],
      },
      {
        id: "rf-3",
        role: "user",
        content: "Add one for news risk.",
      },
      {
        id: "rf-4",
        role: "assistant",
        content:
          "7. Scheduled macro releases or token unlocks before Monday open — trim leverage if liquidity thins out.",
      },
    ],
  },
  {
    id: "refund-kite",
    title: "Refund reply for Kite Finance",
    bucket: "Today",
    model: "Halcyon 5",
    messageCount: 2,
    relativeTime: "42 min. ago",
    lastActive: "42 min. ago",
    bookmarked: false,
    draftText: "Can you also add the credit option as a link to billing settings?",
    messages: [
      {
        id: "rk-1",
        role: "user",
        content: "Draft a calm refund confirmation for Kite Finance after a duplicate seat charge.",
      },
      {
        id: "rk-2",
        role: "assistant",
        content:
          "Hi Kite Finance team — we refunded the duplicate seat charge ($148) back to your original card. It should settle within 3–5 business days, and your remaining seats stay uninterrupted.",
      },
    ],
  },
  {
    id: "stop-loss-thu",
    title: "Stop-loss thread for Thursday",
    bucket: "Yesterday",
    model: "Halcyon 5",
    messageCount: 4,
    relativeTime: "yesterday",
    lastActive: "yesterday",
    bookmarked: true,
    messages: [
      {
        id: "sl-1",
        role: "user",
        content: "Compare trailing stops vs. bracket orders for low-liquidity mid-caps.",
      },
      {
        id: "sl-2",
        role: "assistant",
        heading: "Execution tradeoffs",
        content:
          "Use limit-backed brackets when spreads widen past 40 bps; trailing market stops tend to sweep thin books during",
        interrupted: true,
        continuation:
          " overnight sessions. If you want automated protection without slippage spikes, pair a trigger alert with a staged limit ladder 0.8% below the trigger.",
      },
    ],
  },
  {
    id: "sso-cert",
    title: "SSO certificate rotation steps",
    bucket: "This week",
    model: "Halcyon 5",
    messageCount: 2,
    relativeTime: "2 days ago",
    lastActive: "2 days ago",
    bookmarked: false,
    messages: [
      {
        id: "sso-1",
        role: "user",
        content: "Outline zero-downtime SAML certificate rotation with Okta.",
      },
      {
        id: "sso-2",
        role: "assistant",
        heading: "Dual-cert rollover",
        content: "Upload the secondary X.509 certificate before flipping signing:",
        listItems: [
          "Add the new cert alongside the active one in your SP metadata.",
          "Switch Okta signing key during a low-traffic window.",
          "Verify assertion signature logs, then revoke the old cert after 24h.",
        ],
      },
    ],
  },
  {
    id: "risk-limits",
    title: "Risk limits walkthrough outline",
    bucket: "This week",
    model: "Halcyon 5 Deep",
    messageCount: 4,
    relativeTime: "3 days ago",
    lastActive: "3 days ago",
    bookmarked: false,
    messages: [
      {
        id: "rl-1",
        role: "user",
        content: "Structure a 10-minute onboarding deck on portfolio drawdown limits.",
      },
      {
        id: "rl-2",
        role: "assistant",
        content:
          "Start with daily loss caps, move into per-position notional limits, and close with how automated circuit breakers pause new entries.",
      },
    ],
  },
  {
    id: "sector-heatmap",
    title: "Sector heatmap colours",
    bucket: "This month",
    model: "Halcyon 5 Swift",
    messageCount: 2,
    relativeTime: "9 days ago",
    lastActive: "9 days ago",
    bookmarked: true,
    messages: [
      {
        id: "sh-1",
        role: "user",
        content: "Pick a deuteranopia-safe diverging palette for daily return tiles.",
      },
      {
        id: "sh-2",
        role: "assistant",
        content:
          "Pair deep slate-blue (#1d4ed8) for positive returns with warm amber-terracotta (#c2410c) for negative returns and neutral charcoal (#18181b) at zero.",
      },
    ],
  },
  {
    id: "q3-changelog",
    title: "Q3 changelog post",
    bucket: "This month",
    model: "Halcyon 5",
    messageCount: 2,
    relativeTime: "16 days ago",
    lastActive: "16 days ago",
    bookmarked: false,
    messages: [
      {
        id: "q3-1",
        role: "user",
        content: "Summarize Q3 shipping highlights in four tight bullets.",
      },
      {
        id: "q3-2",
        role: "assistant",
        content:
          "Focused on streaming latency (-38%), workspace audit logs, full-text conversation search, and deep links to individual answers.",
      },
    ],
  },
  {
    id: "webhook-backoff",
    title: "Webhook retry backoff policy",
    bucket: "Earlier",
    model: "Halcyon 5 Deep",
    messageCount: 8,
    relativeTime: "2 months ago",
    lastActive: "2 months ago",
    bookmarked: false,
    messages: [
      {
        id: "wb-1",
        role: "user",
        content: "What retry schedule balances fast recovery with noisy partner outages?",
      },
      {
        id: "wb-2",
        role: "assistant",
        content:
          "Exponential backoff with full jitter: 10s, 30s, 2m, 10m, 1h, then hourly up to 24h before moving payloads to a replayable dead-letter queue.",
      },
    ],
  },
];

const SCENARIOS = [
  { key: "link", label: "从链接直达高亮" },
  { key: "interrupted", label: "回答中断后继续" },
  { key: "draft", label: "草稿行编辑" },
] as const;

type ScenarioKey = (typeof SCENARIOS)[number]["key"];

function getSearchSnippet(conv: Conversation, query: string): string | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  for (const m of conv.messages) {
    const full = [m.heading, m.content, ...(m.listItems ?? [])]
      .filter(Boolean)
      .join(" ");
    const idx = full.toLowerCase().indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 18);
      const end = Math.min(full.length, idx + q.length + 34);
      return (start > 0 ? "…" : "") + full.slice(start, end) + (end < full.length ? "…" : "");
    }
  }
  if (conv.draftText && conv.draftText.toLowerCase().includes(q)) {
    return conv.draftText;
  }
  return null;
}

export default function BeamlineChatHistoryDemo() {
  const [scenario, setScenario] = useState<ScenarioKey>("link");
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string>("reading-funding");
  const [filter, setFilter] = useState<"all" | "bookmarked">("all");
  const [query, setQuery] = useState("");
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>("rf-2");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState("");
  const [showAdjust, setShowAdjust] = useState(false);
  const [resumingId, setResumingId] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);

  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeConv =
    conversations.find((c) => c.id === activeId) ?? conversations[0];

  // 切换场景预设
  const applyScenario = (next: ScenarioKey) => {
    setScenario(next);
    setFilter("all");
    setQuery("");
    if (next === "link") {
      setActiveId("reading-funding");
      setHighlightedMsgId("rf-2");
      setPulseKey((k) => k + 1);
      setComposerText("");
    } else if (next === "interrupted") {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === "stop-loss-thu"
            ? {
                ...c,
                messages: INITIAL_CONVERSATIONS.find((x) => x.id === "stop-loss-thu")!
                  .messages,
              }
            : c,
        ),
      );
      setActiveId("stop-loss-thu");
      setHighlightedMsgId(null);
      setComposerText("");
    } else {
      setActiveId("refund-kite");
      setHighlightedMsgId(null);
      const draftConv = conversations.find((c) => c.id === "refund-kite");
      setComposerText(draftConv?.draftText ?? "");
    }
  };

  // 滚动到高亮消息（仅在用户主动触发跳转/重放时滚动，避免初始首屏把首条提问滚出视口）
  useEffect(() => {
    if (!highlightedMsgId || pulseKey === 0) return;
    const node = msgRefs.current[highlightedMsgId];
    if (node) {
      node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlightedMsgId, activeId, pulseKey]);

  const totalCount = conversations.length;
  const bookmarkedCount = useMemo(
    () => conversations.filter((c) => c.bookmarked).length,
    [conversations],
  );

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filter === "bookmarked" && !c.bookmarked) return false;
      if (!q) return true;
      if (c.title.toLowerCase().includes(q)) return true;
      if (c.model.toLowerCase().includes(q)) return true;
      if (c.draftText?.toLowerCase().includes(q)) return true;
      return c.messages.some((m) =>
        [m.heading, m.content, ...(m.listItems ?? [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [conversations, filter, query]);

  const grouped = useMemo(() => {
    return BUCKET_ORDER.map((bucket) => ({
      bucket,
      items: filteredConversations.filter((c) => c.bucket === bucket),
    })).filter((g) => g.items.length > 0);
  }, [filteredConversations]);

  const selectConversation = (conv: Conversation) => {
    setActiveId(conv.id);
    setComposerText(conv.draftText ?? "");
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const matched = conv.messages.find((m) =>
        [m.heading, m.content, ...(m.listItems ?? [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
      setHighlightedMsgId(matched?.id ?? null);
      if (matched) setPulseKey((k) => k + 1);
    } else {
      setHighlightedMsgId(null);
    }
  };

  const toggleBookmark = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, bookmarked: !c.bookmarked } : c)),
    );
  };

  const handleCopyLink = (targetId: string, msgId?: string) => {
    setCopiedId(targetId);
    if (msgId) {
      setHighlightedMsgId(msgId);
      setPulseKey((k) => k + 1);
    }
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === targetId ? null : cur));
    }, 1500);
  };

  const handleNewChat = () => {
    const id = `new-chat-${Date.now()}`;
    const nextConv: Conversation = {
      id,
      title: "Untitled conversation",
      bucket: "Today",
      model: "Halcyon 5",
      messageCount: 0,
      relativeTime: "just now",
      lastActive: "just now",
      bookmarked: false,
      draftText: "",
      messages: [],
    };
    setConversations((prev) => [nextConv, ...prev]);
    setFilter("all");
    setActiveId(id);
    setHighlightedMsgId(null);
    setComposerText("");
  };

  const handleComposerChange = (value: string) => {
    setComposerText(value);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, draftText: value.trim() ? value : undefined }
          : c,
      ),
    );
  };

  const handleSend = () => {
    const text = composerText.trim();
    if (!text) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      content:
        "Got it — added to this thread. You can copy a direct link under any reply or bookmark this conversation for quick filtering.",
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              title: c.title === "Untitled conversation" ? text.slice(0, 34) : c.title,
              draftText: undefined,
              messageCount: c.messageCount + 2,
              relativeTime: "just now",
              lastActive: "just now",
              messages: [...c.messages, userMsg, replyMsg],
            }
          : c,
      ),
    );
    setComposerText("");
    setHighlightedMsgId(replyMsg.id);
  };

  const handleContinueInterrupted = (convId: string, msgId: string) => {
    setResumingId(msgId);
    window.setTimeout(() => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === msgId
                    ? {
                        ...m,
                        content: m.content + (m.continuation ?? ""),
                        interrupted: false,
                      }
                    : m,
                ),
              }
            : c,
        ),
      );
      setResumingId(null);
      setHighlightedMsgId(msgId);
      setPulseKey((k) => k + 1);
    }, 650);
  };

  const bannerCopy =
    scenario === "link"
      ? {
          title: "Opened from a link",
          desc: "A link to one message in a long conversation: it loads, lands on the checklist answer and lights it. Copy link sits under every message.",
        }
      : scenario === "interrupted"
        ? {
            title: "Interrupted response",
            desc: "A streamed answer stopped mid-sentence. Resume directly from the cut-off point without re-prompting.",
          }
        : {
            title: "Draft preserved",
            desc: "Unsent text stays anchored to its thread row with a Draft badge and live snippet preview.",
          };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={SCENARIOS} value={scenario} onChange={applyScenario} />
        <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
          支持搜索全部消息正文、切换书签筛选、点击单条消息 Copy link 定位高亮
        </span>
      </div>

      {/* 迷你应用框：复刻 Beamline 暗黑高密度界面 */}
      <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-neutral-800 bg-[#0a0a0b] text-neutral-100 shadow-sm">
        {/* 顶部场景说明条 */}
        <div className="relative flex h-10 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0d0d0f] px-4 text-[12px]">
          <div className="flex min-w-0 items-center gap-2.5 truncate">
            <span className="shrink-0 font-semibold text-neutral-100">
              {bannerCopy.title}
            </span>
            <span className="truncate text-neutral-400">{bannerCopy.desc}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAdjust((v) => !v)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12px] transition",
                showAdjust
                  ? "bg-white/12 text-white"
                  : "text-neutral-300 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Adjust</span>
            </button>
            <button
              type="button"
              onClick={() => applyScenario(scenario)}
              title="重放当前状态"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-300 transition hover:bg-white/[0.07] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 框内浮层 Adjust 面板（非 Radix Dialog） */}
          {showAdjust && (
            <div className="absolute top-11 right-3 z-30 w-64 rounded-xl border border-white/12 bg-[#141417] p-3 text-[12px] shadow-2xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-neutral-200">Quick actions</span>
                <button
                  type="button"
                  onClick={() => setShowAdjust(false)}
                  className="cursor-pointer rounded p-0.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    applyScenario("link");
                    setShowAdjust(false);
                  }}
                  className="cursor-pointer rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-left text-neutral-200 transition hover:bg-white/[0.1]"
                >
                  Jump to linked checklist answer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("checklist");
                    setShowAdjust(false);
                  }}
                  className="cursor-pointer rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-left text-neutral-200 transition hover:bg-white/[0.1]"
                >
                  Search messages for “checklist”
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilter((f) => (f === "all" ? "bookmarked" : "all"));
                    setShowAdjust(false);
                  }}
                  className="cursor-pointer rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-left text-neutral-200 transition hover:bg-white/[0.1]"
                >
                  Toggle Bookmarked filter
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 主体双栏：左侧 History 侧栏 + 右侧对话区 */}
        <div className="flex min-h-0 flex-1">
          {/* 左侧 History 侧栏 */}
          <aside className="flex w-[312px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0b0b0c]">
            {/* 头部 History + New chat */}
            <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white">
                History
              </h2>
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] font-medium text-neutral-300 transition hover:bg-white/[0.07] hover:text-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>New chat</span>
              </button>
            </div>

            {/* 全文搜索框 */}
            <div className="px-3.5 pb-2.5">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-neutral-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search every message"
                  aria-label="Search every message"
                  className="h-9 w-full rounded-lg border border-white/[0.1] bg-white/[0.03] pr-7 pl-8 text-[13px] text-neutral-100 placeholder:text-neutral-500 focus:border-white/25 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 cursor-pointer rounded p-0.5 text-neutral-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* 筛选胶囊：All 9 / Bookmarked 3 */}
            <div className="flex items-center gap-2 px-3.5 pb-3">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition",
                  filter === "all"
                    ? "bg-white text-neutral-950"
                    : "border border-white/[0.1] bg-white/[0.05] text-neutral-300 hover:bg-white/[0.09]",
                )}
              >
                {filter === "all" && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                <span>All</span>
                <span
                  className={cn(
                    "text-[12px]",
                    filter === "all" ? "text-neutral-600" : "text-neutral-400",
                  )}
                >
                  {totalCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilter("bookmarked")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition",
                  filter === "bookmarked"
                    ? "bg-white text-neutral-950"
                    : "border border-white/[0.1] bg-white/[0.05] text-neutral-300 hover:bg-white/[0.09]",
                )}
              >
                {filter === "bookmarked" && (
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                )}
                <span>Bookmarked</span>
                <span
                  className={cn(
                    "text-[12px]",
                    filter === "bookmarked" ? "text-neutral-600" : "text-neutral-400",
                  )}
                >
                  {bookmarkedCount}
                </span>
              </button>
            </div>

            {/* 按日期分组的对话列表 */}
            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
              {grouped.length === 0 ? (
                <div className="px-3 py-10 text-center text-[12.5px] text-neutral-500">
                  No conversations match “{query}”
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.bucket} className="mb-3">
                    <div className="px-2.5 pt-1 pb-1.5 text-[11.5px] font-medium text-neutral-500">
                      {group.bucket}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      {group.items.map((conv) => {
                        const isActive = conv.id === activeConv.id;
                        const snippet = getSearchSnippet(conv, query);
                        return (
                          <button
                            key={conv.id}
                            type="button"
                            onClick={() => selectConversation(conv)}
                            className={cn(
                              "group relative flex w-full cursor-pointer flex-col gap-1 rounded-lg px-2.5 py-2 text-left transition",
                              isActive
                                ? "bg-white/[0.12] text-white"
                                : "text-neutral-200 hover:bg-white/[0.05]",
                            )}
                          >
                            {/* 选中行左侧白色竖条 */}
                            {isActive && (
                              <span className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-full bg-white" />
                            )}

                            {/* 标题 + 书签标记 */}
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "truncate text-[13.5px] leading-snug",
                                  isActive
                                    ? "font-medium text-white"
                                    : "font-normal text-neutral-200",
                                )}
                              >
                                {conv.title}
                              </span>
                              {conv.bookmarked && (
                                <Bookmark className="h-3 w-3 shrink-0 fill-neutral-200 text-neutral-200" />
                              )}
                            </div>

                            {/* 第二行：搜索命中摘要 / 草稿预览 / 模型 + 消息数 + 相对时间 */}
                            {snippet ? (
                              <div className="truncate text-[11.5px] text-amber-300/90">
                                Match: {snippet}
                              </div>
                            ) : conv.draftText ? (
                              <div className="truncate text-[11.5px] text-neutral-400">
                                <span className="font-medium text-neutral-200">Draft</span>
                                <span className="mx-1 text-neutral-600">·</span>
                                <span>{conv.draftText}</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2 text-[11.5px] text-neutral-500">
                                <span className="truncate">
                                  {conv.model}
                                  <span className="ml-2">{conv.messageCount} messages</span>
                                </span>
                                <span className="shrink-0 text-neutral-500">
                                  {conv.relativeTime}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* 右侧对话内容区 */}
          <main className="flex min-w-0 flex-1 flex-col bg-[#080809]">
            {/* 对话顶栏 */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] px-5">
              <div className="min-w-0">
                <h3 className="truncate text-[14px] font-semibold text-neutral-100">
                  {activeConv.title}
                </h3>
                <div className="text-[11.5px] text-neutral-500">
                  {activeConv.model} · last active {activeConv.lastActive}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeConv.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium transition",
                    activeConv.bookmarked
                      ? "bg-white/[0.08] text-white hover:bg-white/[0.12]"
                      : "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-100",
                  )}
                >
                  <Bookmark
                    className={cn(
                      "h-3.5 w-3.5",
                      activeConv.bookmarked && "fill-current",
                    )}
                  />
                  <span>{activeConv.bookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyLink(`thread-${activeConv.id}`)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-neutral-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {copiedId === `thread-${activeConv.id}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>
            </header>

            {/* 消息滚动区 */}
            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-6 py-4">
              {activeConv.messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-neutral-500">
                  <Sparkles className="h-5 w-5 text-neutral-600" />
                  <p className="text-[13px]">Start a new conversation below.</p>
                </div>
              ) : (
                activeConv.messages.map((msg) => {
                  const isHighlighted = highlightedMsgId === msg.id;
                  if (msg.role === "user") {
                    return (
                      <div
                        key={msg.id}
                        ref={(el) => {
                          msgRefs.current[msg.id] = el;
                        }}
                        className="group flex flex-col items-end gap-1.5"
                      >
                        <div
                          className={cn(
                            "max-w-[72%] rounded-2xl border px-4 py-3 text-[13.5px] leading-relaxed text-neutral-100 transition-all duration-300",
                            isHighlighted
                              ? "border-amber-400/50 bg-amber-500/[0.1] shadow-[0_0_0_1px_rgba(251,191,36,0.2)]"
                              : "border-white/[0.08] bg-white/[0.06]",
                          )}
                        >
                          {msg.content}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(`msg-${msg.id}`, msg.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-neutral-500 opacity-0 transition group-hover:opacity-100 hover:text-neutral-200"
                        >
                          <Link2 className="h-3 w-3" />
                          <span>
                            {copiedId === `msg-${msg.id}` ? "Link copied" : "Copy link"}
                          </span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${msg.id}-${isHighlighted ? pulseKey : 0}`}
                      ref={(el) => {
                        msgRefs.current[msg.id] = el;
                      }}
                      className={cn(
                        "group relative rounded-xl px-4 py-3.5 transition-all duration-500",
                        isHighlighted
                          ? "bg-white/[0.06] ring-1 ring-amber-300/40 shadow-[inset_3px_0_0_0_rgba(251,191,36,0.9)]"
                          : "bg-transparent hover:bg-white/[0.02]",
                      )}
                    >
                      {isHighlighted && (
                        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                          <Link2 className="h-3 w-3" />
                          <span>Linked message</span>
                        </div>
                      )}

                      {msg.heading && (
                        <h4 className="mb-2.5 text-[14.5px] font-semibold text-white">
                          {msg.heading}
                        </h4>
                      )}

                      {msg.content && (
                        <p className="text-[13.5px] leading-relaxed text-neutral-200">
                          {msg.content}
                          {msg.interrupted && (
                            <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-amber-400 align-middle" />
                          )}
                        </p>
                      )}

                      {msg.listItems && msg.listItems.length > 0 && (
                        <ol className="mt-2 space-y-2.5 text-[13.5px] leading-relaxed text-neutral-200">
                          {msg.listItems.map((item, idx) => (
                            <li key={idx} className="flex gap-2.5">
                              <span className="w-4 shrink-0 text-neutral-500">
                                {idx + 1}.
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ol>
                      )}

                      {msg.interrupted && (
                        <div className="mt-3 flex items-center gap-3 rounded-lg border border-amber-400/25 bg-amber-500/[0.08] px-3 py-2 text-[12px]">
                          <span className="text-amber-200/90">
                            Response stopped before finishing.
                          </span>
                          <button
                            type="button"
                            disabled={resumingId === msg.id}
                            onClick={() => handleContinueInterrupted(activeConv.id, msg.id)}
                            className="ml-auto cursor-pointer rounded-md bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
                          >
                            {resumingId === msg.id ? "Continuing…" : "Continue"}
                          </button>
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(`msg-${msg.id}`, msg.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] text-neutral-500 transition hover:text-neutral-200"
                        >
                          {copiedId === `msg-${msg.id}` ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-400">Link copied</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="h-3 w-3" />
                              <span>Copy link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* 底部输入框 */}
            <div className="shrink-0 border-t border-white/[0.08] bg-[#0a0a0b] p-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={composerText}
                    onChange={(e) => handleComposerChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSend();
                    }}
                    placeholder="Continue this conversation"
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0f0f12] px-3.5 text-[13px] text-neutral-100 placeholder:text-neutral-500 focus:border-white/25 focus:outline-none"
                  />
                  {activeConv.draftText && (
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded bg-white/10 px-1.5 py-0.5 text-[10.5px] font-medium text-neutral-300">
                      Draft
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!composerText.trim()}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.2] text-white transition hover:bg-white/[0.3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
