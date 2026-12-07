// 自建仿制：参考 https://www.boardui.com/zh-hans/components/multi-agent-chat，不是原作代码
// 实现：共享 Canvas 折纸动画头像（纸纹噪点 + 双层折叠 + 独立眼球扫视与眨眼 + 16 种情绪 + 思考态）；
// 多智能体群聊支持选人聚簇、发出首条消息后等待头像沿错开二次贝塞尔弧线飞入顶部群聊徽章、首答头像飞入回复区进入思考态并依次接力流式回复；
// 减弱动效（prefers-reduced-motion）时自动跳过飞行动画与眼睛摆动；含选人聚簇与动画头像工坊三个视图。
import * as React from "react";
import {
  ArrowUp,
  ChevronDown,
  Mic,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Share,
  ShieldCheck,
  Users,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { AgentPicker } from "./agent-picker";
import { AvatarCluster, MiniBadgeCluster } from "./avatar-cluster";
import { AvatarStudio } from "./avatar-studio";
import { PaperAvatar } from "./paper-avatar";
import {
  DEFAULT_AGENTS,
  DEFAULT_SELECTED_IDS,
  type AgentConfig,
} from "./types";
import "./boardui-multi-agent-message.css";

const VARIANTS = [
  { key: "chat", label: "多智能体群聊" },
  { key: "picker", label: "选人聚簇" },
  { key: "studio", label: "动画头像工坊" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

const QUICK_PROMPTS = [
  "What should we prioritize for our product launch?",
  "How do we keep onboarding under 60 seconds?",
];

interface ChatMessage {
  id: string;
  role: "user" | "agent";
  agentId?: string;
  text: string;
  status: "thinking" | "streaming" | "done";
}

interface FlyingAvatar {
  id: string;
  agent: AgentConfig;
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  fromSize: number;
  toSize: number;
  delay: number;
  duration: number;
  target: "badge" | "responder";
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function evalQuadBezier(p0: number, p1: number, p2: number, t: number) {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

function splitWords(text: string): string[] {
  return text.match(/\s*\S+/g) ?? [text];
}

export default function Demo() {
  const [tab, setTab] = React.useState<VariantKey>("chat");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(DEFAULT_SELECTED_IDS);
  const [chatResetNonce, setChatResetNonce] = React.useState(0);
  const [autoDemoTrigger, setAutoDemoTrigger] = React.useState(0);

  const selectedAgents = React.useMemo(
    () =>
      selectedIds
        .map((id) => DEFAULT_AGENTS.find((a) => a.id === id))
        .filter((a): a is AgentConfig => Boolean(a)),
    [selectedIds],
  );

  const toggleAgent = React.useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      // Keep cluster crisp up to 4 agents
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }, []);

  const handleStartFromPicker = React.useCallback(() => {
    if (selectedIds.length === 0) return;
    setChatResetNonce((n) => n + 1);
    setTab("chat");
  }, [selectedIds.length]);

  const handleReplay = React.useCallback(() => {
    setTab("chat");
    setChatResetNonce((n) => n + 1);
    setAutoDemoTrigger((t) => t + 1);
  }, []);

  return (
    <div className="flex w-full flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VARIANTS} value={tab} onChange={setTab} />
        <Button
          variant="outline"
          size="sm"
          className="ml-auto h-8 gap-1.5 text-xs"
          onClick={handleReplay}
        >
          <RotateCcw className="size-3.5" />
          演示弧线飞入
        </Button>
      </div>

      {tab === "chat" && (
        <MultiAgentChatPanel
          key={chatResetNonce}
          agents={selectedAgents.length > 0 ? selectedAgents : DEFAULT_AGENTS.slice(0, 3)}
          allAgents={DEFAULT_AGENTS}
          selectedIds={selectedIds}
          onToggleAgent={toggleAgent}
          onConfirmAgents={() => setChatResetNonce((n) => n + 1)}
          autoRunPrompt={autoDemoTrigger > 0 ? QUICK_PROMPTS[0] : undefined}
        />
      )}

      {tab === "picker" && (
        <div className="mx-auto w-full max-w-[520px]">
          <AgentPicker
            agents={DEFAULT_AGENTS}
            selectedIds={selectedIds}
            onToggle={toggleAgent}
            onStart={handleStartFromPicker}
          />
        </div>
      )}

      {tab === "studio" && <AvatarStudio />}
    </div>
  );
}

/* ---------------- Multi-Agent Chat Panel ---------------- */

function MultiAgentChatPanel({
  agents,
  allAgents,
  selectedIds,
  onToggleAgent,
  onConfirmAgents,
  autoRunPrompt,
}: {
  agents: AgentConfig[];
  allAgents: AgentConfig[];
  selectedIds: string[];
  onToggleAgent: (id: string) => void;
  onConfirmAgents: () => void;
  autoRunPrompt?: string;
}) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [draft, setDraft] = React.useState("");
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [modelName, setModelName] = React.useState<"Fable 5" | "Fable 5 Mini">("Fable 5");
  const [bypassAll, setBypassAll] = React.useState(true);

  // Arc-flight animation state
  const [flying, setFlying] = React.useState<FlyingAvatar[]>([]);
  const [flightProgress, setFlightProgress] = React.useState<Record<string, { x: number; y: number; size: number; opacity: number }>>({});
  const [badgeArrivedIds, setBadgeArrivedIds] = React.useState<Set<string>>(() => new Set(agents.map((a) => a.id)));
  const [badgePulseKey, setBadgePulseKey] = React.useState(0);
  const [responderLanded, setResponderLanded] = React.useState(true);
  const [hiddenClusterIds, setHiddenClusterIds] = React.useState<Set<string>>(() => new Set());

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const badgeRef = React.useRef<HTMLButtonElement | null>(null);
  const clusterRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const timersRef = React.useRef<number[]>([]);
  const flightRafRef = React.useRef<number | null>(null);
  const turnCountRef = React.useRef(0);

  const clearScheduled = React.useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
    if (flightRafRef.current !== null) {
      window.cancelAnimationFrame(flightRafRef.current);
      flightRafRef.current = null;
    }
  }, []);

  React.useEffect(() => () => clearScheduled(), [clearScheduled]);

  const scrollToBottom = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, []);

  const groupTitle = React.useMemo(
    () => agents.map((a) => a.shortName).join(" + "),
    [agents],
  );

  const agentNamesList = React.useMemo(
    () => agents.map((a) => a.name).join(", "),
    [agents],
  );

  const runAgentSequence = React.useCallback(
    (isFirstTurn: boolean, delayBeforeFirstStream: number) => {
      const firstAgent = agents[0];
      if (!firstAgent) return;

      const replyIdx = turnCountRef.current;
      const runOne = (idx: number, initialDelay: number) => {
        const agent = agents[idx];
        if (!agent) return;
        const msgId = `agent-${replyIdx}-${agent.id}-${Date.now()}-${idx}`;
        const fullText = replyIdx === 1 ? agent.sampleReply : agent.followUpReply;

        const addThinking = () => {
          setMessages((prev) => [
            ...prev,
            { id: msgId, role: "agent", agentId: agent.id, text: "", status: "thinking" },
          ]);
          window.requestAnimationFrame(scrollToBottom);

          const thinkDuration = idx === 0 && isFirstTurn ? 1500 : 1050;
          const tStream = window.setTimeout(() => {
            const words = splitWords(fullText);
            let w = 0;
            setMessages((prev) =>
              prev.map((m) => (m.id === msgId ? { ...m, status: "streaming" } : m)),
            );
            const interval = window.setInterval(() => {
              w += 1;
              const done = w >= words.length;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === msgId
                    ? { ...m, text: words.slice(0, w).join(""), status: done ? "done" : "streaming" }
                    : m,
                ),
              );
              if (w % 4 === 0 || done) scrollToBottom();
              if (done) {
                window.clearInterval(interval);
                if (idx + 1 < agents.length) {
                  const tNext = window.setTimeout(() => runOne(idx + 1, 0), 320);
                  timersRef.current.push(tNext);
                }
              }
            }, 34);
            timersRef.current.push(interval);
          }, thinkDuration);
          timersRef.current.push(tStream);
        };

        if (initialDelay > 0) {
          const t = window.setTimeout(addThinking, initialDelay);
          timersRef.current.push(t);
        } else {
          addThinking();
        }
      };

      runOne(0, delayBeforeFirstStream);
    },
    [agents, scrollToBottom],
  );

  const handleSend = React.useCallback(
    (overrideText?: string) => {
      const content = (overrideText ?? draft).trim();
      if (!content) return;
      if (!overrideText) setDraft("");

      const isFirstTurn = messages.length === 0;
      turnCountRef.current += 1;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: content,
        status: "done",
      };

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (isFirstTurn && !reduced && containerRef.current && badgeRef.current) {
        const box = containerRef.current.getBoundingClientRect();
        const badgeBox = badgeRef.current.getBoundingClientRect();
        const badgeTargetX = badgeBox.left - box.left + 14;
        const badgeTargetY = badgeBox.top - box.top + badgeBox.height / 2;
        const responderTargetX = 34;
        const responderTargetY = 148;

        const flights: FlyingAvatar[] = agents.map((agent, i) => {
          const el = clusterRefs.current[agent.id];
          const r = el?.getBoundingClientRect();
          const fromX = r ? r.left - box.left + r.width / 2 : box.width / 2 + (i - 1) * 24;
          const fromY = r ? r.top - box.top + r.height / 2 : box.height * 0.4;
          const isResponder = i === 0;
          const toX = isResponder ? responderTargetX : badgeTargetX + (i - 1) * 5;
          const toY = isResponder ? responderTargetY : badgeTargetY;

          // Distinct staggered quadratic bezier arcs kept safely inside the card bounds
          const arcSwing = isResponder ? -56 : i % 2 === 1 ? 82 : -54;
          const ctrlX = Math.min(box.width - 36, Math.max(36, (fromX + toX) / 2 + arcSwing));
          const ctrlY = isResponder
            ? Math.max(54, Math.min(fromY, toY) - 24)
            : Math.max(34, (fromY + toY) * 0.42 - (i - 1) * 14);

          return {
            id: agent.id,
            agent,
            fromX,
            fromY,
            ctrlX,
            ctrlY,
            toX,
            toY,
            fromSize: 60,
            toSize: isResponder ? 30 : 15,
            delay: isResponder ? 40 : 85 + (i - 1) * 95,
            duration: isResponder ? 560 : 640,
            target: isResponder ? "responder" : "badge",
          };
        });

        setHiddenClusterIds(new Set(agents.map((a) => a.id)));
        setBadgeArrivedIds(new Set());
        setResponderLanded(false);
        setFlying(flights);
        setMessages([userMsg]);

        const startAt = performance.now();
        const arrivedLocal = new Set<string>();
        let responderDone = false;

        const step = (now: number) => {
          const nextMap: Record<string, { x: number; y: number; size: number; opacity: number }> = {};
          let anyActive = false;

          for (const f of flights) {
            const elapsed = now - startAt - f.delay;
            if (elapsed < 0) {
              anyActive = true;
              nextMap[f.id] = { x: f.fromX, y: f.fromY, size: f.fromSize, opacity: 1 };
              continue;
            }
            const raw = Math.min(1, elapsed / f.duration);
            const t = easeOutCubic(raw);
            const x = evalQuadBezier(f.fromX, f.ctrlX, f.toX, t);
            const y = evalQuadBezier(f.fromY, f.ctrlY, f.toY, t);
            const size = f.fromSize + (f.toSize - f.fromSize) * t;
            const opacity = raw > 0.92 ? 1 - (raw - 0.92) / 0.08 : 1;

            if (raw < 1) {
              anyActive = true;
              nextMap[f.id] = { x, y, size, opacity };
            } else {
              if (f.target === "badge" && !arrivedLocal.has(f.id)) {
                arrivedLocal.add(f.id);
                setBadgeArrivedIds(new Set(arrivedLocal));
                setBadgePulseKey((k) => k + 1);
              }
              if (f.target === "responder" && !responderDone) {
                responderDone = true;
                arrivedLocal.add(f.id);
                setBadgeArrivedIds(new Set(arrivedLocal));
                setResponderLanded(true);
              }
            }
          }

          setFlightProgress(nextMap);
          if (anyActive) {
            flightRafRef.current = window.requestAnimationFrame(step);
          } else {
            flightRafRef.current = null;
            setFlying([]);
            setFlightProgress({});
            setBadgeArrivedIds(new Set(agents.map((a) => a.id)));
            setResponderLanded(true);
          }
        };

        flightRafRef.current = window.requestAnimationFrame(step);
        // Spawn first agent's thinking row right as its avatar lands
        runAgentSequence(true, 460);
      } else {
        setMessages((prev) => [...prev, userMsg]);
        setBadgeArrivedIds(new Set(agents.map((a) => a.id)));
        setResponderLanded(true);
        runAgentSequence(isFirstTurn, 80);
      }
    },
    [agents, draft, messages.length, runAgentSequence],
  );

  // Trigger automated replay when user clicks "演示弧线飞入"
  React.useEffect(() => {
    if (!autoRunPrompt) return;
    const t = window.setTimeout(() => {
      handleSend(autoRunPrompt);
    }, 360);
    timersRef.current.push(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRunPrompt]);

  const handleClearChat = () => {
    clearScheduled();
    setMessages([]);
    setFlying([]);
    setFlightProgress({});
    setHiddenClusterIds(new Set());
    setBadgeArrivedIds(new Set(agents.map((a) => a.id)));
    setResponderLanded(true);
    turnCountRef.current = 0;
  };

  return (
    <div
      ref={containerRef}
      className="relative flex h-[540px] w-full flex-col overflow-hidden rounded-[22px] border border-neutral-200/90 bg-[#f6f6f7] text-neutral-900 shadow-xs dark:border-neutral-800 dark:bg-[#141417] dark:text-neutral-100"
    >
      {/* Top conversation header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-3.5 pb-2">
        <button
          ref={badgeRef}
          key={badgePulseKey}
          type="button"
          onClick={() => setPickerOpen(true)}
          title="编辑群聊智能体"
          className={cn(
            "inline-flex max-w-[75%] cursor-pointer items-center gap-2 rounded-full border border-neutral-200/80 bg-white/95 py-1.5 pr-3.5 pl-2.5 text-[12.5px] font-medium text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-neutral-300 hover:bg-white dark:border-neutral-700/80 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-600",
            badgePulseKey > 0 && "boardui-multi-agent-message-badge-pulse",
          )}
        >
          <MiniBadgeCluster agents={agents} arrivedIds={badgeArrivedIds} />
          <span className="truncate">{groupTitle}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            aria-label="Choose agents"
            title="选择参与的智能体"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/5 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Users className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleClearChat}
            aria-label="Reset conversation"
            title="清空重置"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/5 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Share className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            aria-label="More options"
            title="更多"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-black/5 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>
      </header>

      {/* Main stage: empty cluster state OR message thread */}
      <div
        ref={scrollRef}
        className="relative flex flex-1 flex-col overflow-y-auto px-5 pt-2 pb-4"
      >
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center">
            <AvatarCluster
              agents={agents}
              avatarSize={60}
              itemRefs={clusterRefs}
              hiddenIds={hiddenClusterIds}
            />
            <h4 className="mt-3 text-[18px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              A few minds. One conversation.
            </h4>
            <p className="mt-1.5 max-w-[360px] text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              {agentNamesList} are here. Send a message to get everyone&apos;s perspective.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="cursor-pointer rounded-full border border-neutral-200/90 bg-white px-3.5 py-1.5 text-[12.5px] text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-px hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 pb-2">
            <div className="flex justify-center">
              <span className="rounded-full bg-neutral-200/80 px-3 py-0.5 text-[11.5px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                Today
              </span>
            </div>

            {messages.map((msg, i) => {
              if (msg.role === "user") {
                return (
                  <div
                    key={msg.id}
                    className="boardui-multi-agent-message-msg-enter flex justify-end"
                  >
                    <div className="max-w-[82%] rounded-[18px] bg-white px-4 py-2.5 text-[13.5px] leading-relaxed text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-neutral-800 dark:text-neutral-100">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const agent =
                allAgents.find((a) => a.id === msg.agentId) ?? agents[0];
              const isFirstAgentRow = i === 1;
              const hideAvatarUntilLanding = isFirstAgentRow && !responderLanded;

              return (
                <div
                  key={msg.id}
                  className="boardui-multi-agent-message-msg-enter flex items-start gap-2.5"
                >
                  <div
                    className={cn(
                      "mt-0.5 shrink-0 transition-opacity duration-150",
                      hideAvatarUntilLanding ? "opacity-0" : "opacity-100",
                    )}
                  >
                    <PaperAvatar
                      shape={agent.shape}
                      paletteId={agent.paletteId}
                      mood={agent.mood}
                      size={30}
                      thinking={msg.status === "thinking"}
                      seed={agent.id.length + i}
                    />
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    {msg.status === "thinking" ? (
                      <div className="flex items-center gap-2 pt-1">
                        <span className="boardui-multi-agent-message-thinking-text text-[13.5px] font-medium">
                          Thinking...
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                            {agent.name}
                          </span>
                        </div>
                        <p className="text-[13.5px] leading-relaxed text-neutral-800 dark:text-neutral-200">
                          {msg.text}
                          {msg.status === "streaming" && (
                            <span className="ml-0.5 inline-block h-3.5 w-1 translate-y-0.5 rounded-full bg-neutral-400/70 align-baseline dark:bg-neutral-500" />
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Arc-flight overlay avatars (strictly contained inside the card) */}
      {flying.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {flying.map((f, idx) => {
            const pos = flightProgress[f.id];
            if (!pos) return null;
            return (
              <div
                key={f.id}
                style={{
                  position: "absolute",
                  left: pos.x,
                  top: pos.y,
                  transform: "translate(-50%, -50%)",
                  opacity: pos.opacity,
                }}
              >
                <PaperAvatar
                  shape={f.agent.shape}
                  paletteId={f.agent.paletteId}
                  mood={f.agent.mood}
                  size={Math.max(14, Math.round(pos.size))}
                  thinking={f.target === "responder"}
                  animate={false}
                  seed={idx + 31}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom composer matching BoardUI screenshot 2 & live preview */}
      <div className="relative z-10 shrink-0 px-3.5 pb-3.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="rounded-[20px] border border-neutral-200/80 bg-white px-3.5 pt-2.5 pb-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-900"
        >
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Hi, what do you need today?"
            className="w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                aria-label="Add or edit agents"
                title="调整智能体"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                <Plus className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setBypassAll((b) => !b)}
                aria-pressed={bypassAll}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[12.5px] font-medium transition-colors",
                  bypassAll
                    ? "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    : "text-neutral-400 hover:bg-neutral-100 dark:text-neutral-500 dark:hover:bg-neutral-800",
                )}
              >
                <ShieldCheck className="size-3.5" />
                <span>Bypass all</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setModelName((m) => (m === "Fable 5" ? "Fable 5 Mini" : "Fable 5"))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <span>{modelName}</span>
                <ChevronDown className="size-3.5 opacity-65" />
              </button>
              <button
                type="button"
                aria-label="Voice input"
                onClick={() => setDraft(QUICK_PROMPTS[0])}
                title="填入示例问题"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <Mic className="size-3.5" />
              </button>
              <button
                type="submit"
                aria-label="Send message"
                disabled={!draft.trim()}
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full transition-all",
                  draft.trim()
                    ? "bg-[#1769ff] text-white hover:bg-[#125ce6]"
                    : "bg-neutral-200/80 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500",
                )}
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* In-card overlay agent picker (absolute inside panel, never Radix Dialog) */}
      {pickerOpen && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-[460px]"
            onClick={(e) => e.stopPropagation()}
          >
            <AgentPicker
              agents={allAgents}
              selectedIds={selectedIds}
              onToggle={onToggleAgent}
              onStart={() => {
                setPickerOpen(false);
                onConfirmAgents();
              }}
              onClose={() => setPickerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
