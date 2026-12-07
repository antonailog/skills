// 自建仿制：参考 https://hextaui.com/blocks/voice-mode，不是原作代码
// 说明：照原站 VoiceSession（Full screen）与 VoiceComposer（In chat）两种布局及 9 种视觉风格自建，
// 内置无麦克风自动样例多轮对话、实时流式字幕、历史字幕抽屉、点击光球打断 AI、静音与挂断重放。

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpIcon,
  AudioLinesIcon,
  ListIcon,
  MicIcon,
  MicOffIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  VOICE_STYLE_OPTIONS,
  VoiceVisual,
  type VoicePhase,
  type VoiceVisualStyle,
} from "./voice-visual";

type LayoutMode = "fullscreen" | "inchat";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const LAYOUT_TABS: readonly { key: LayoutMode; label: string }[] = [
  { key: "fullscreen", label: "Full screen 全屏会话" },
  { key: "inchat", label: "In chat 聊天气泡内嵌" },
];

const SAMPLE_CONVERSATION: readonly { user: string; assistant: string }[] = [
  {
    user: "Hey, can you help me plan a quiet Saturday?",
    assistant:
      "Of course. Start with slow pour-over coffee near a sunny window, take a late-morning walk without headphones, and save the afternoon for reading.",
  },
  {
    user: "That sounds great. Any simple dinner idea for the evening?",
    assistant:
      "Roasted cherry tomatoes with garlic, olive oil, and warm sourdough takes twenty minutes and fills the whole kitchen with a calm aroma.",
  },
];

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function HextauiVoiceModeDemo() {
  const [layout, setLayout] = useState<LayoutMode>("fullscreen");
  const [style, setStyle] = useState<VoiceVisualStyle>("sky");

  // 共享语音会话状态
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0.15);
  const [liveCaption, setLiveCaption] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // In-chat 文本输入
  const [draft, setDraft] = useState("");

  const turnIdxRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // 会话秒表
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  // 实时平滑模拟声波能量（驱动着色器运动）
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (!active) {
        setLevel(0.12 + 0.04 * Math.sin(t * 1.4));
      } else if (muted) {
        setLevel(0.02);
      } else if (phase === "speaking") {
        const w =
          0.48 +
          0.26 * Math.sin(t * 6.4) +
          0.18 * Math.sin(t * 11.2 + 0.9) +
          0.08 * Math.cos(t * 16.5);
        setLevel(Math.max(0.12, Math.min(1, w)));
      } else if (phase === "listening") {
        const w = 0.24 + 0.2 * Math.sin(t * 4.0) + 0.1 * Math.sin(t * 8.4 + 1.2);
        setLevel(Math.max(0.06, Math.min(0.75, w)));
      } else if (phase === "thinking") {
        setLevel(0.22 + 0.08 * Math.sin(t * 3.2));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, phase, muted]);

  // 推进一轮样例对话：Listening 流式吐字 -> Thinking -> Speaking 流式回复 -> 下一轮
  const runConversationTurn = useCallback(() => {
    clearAllTimers();
    const script =
      SAMPLE_CONVERSATION[turnIdxRef.current % SAMPLE_CONVERSATION.length]!;
    const userWords = script.user.split(" ");
    const assistantWords = script.assistant.split(" ");

    setPhase(mutedRef.current ? "muted" : "listening");
    setLiveCaption("");

    // 若 muted 则暂停推进
    if (mutedRef.current) return;

    // 1. 用户流式说话
    const userId = `u-${Date.now()}`;
    userWords.forEach((_, idx) => {
      schedule(() => {
        if (mutedRef.current) return;
        const partial = userWords.slice(0, idx + 1).join(" ");
        setLiveCaption(partial);
        setTurns((prev) => {
          const exists = prev.some((m) => m.id === userId);
          if (!exists) return [...prev, { id: userId, role: "user", text: partial }];
          return prev.map((m) => (m.id === userId ? { ...m, text: partial } : m));
        });
      }, 360 + idx * 210);
    });

    const afterUserMs = 360 + userWords.length * 210 + 480;

    // 2. 思考态（天空球涡旋）
    schedule(() => {
      if (mutedRef.current) return;
      setPhase("thinking");
    }, afterUserMs);

    const startReplyMs = afterUserMs + 1500;

    // 3. AI 流式回复
    const assistantId = `a-${Date.now() + 1}`;
    assistantWords.forEach((_, idx) => {
      schedule(() => {
        if (mutedRef.current) return;
        if (idx === 0) setPhase("speaking");
        const partial = assistantWords.slice(0, idx + 1).join(" ");
        setLiveCaption(partial);
        setTurns((prev) => {
          const exists = prev.some((m) => m.id === assistantId);
          if (!exists)
            return [...prev, { id: assistantId, role: "assistant", text: partial }];
          return prev.map((m) =>
            m.id === assistantId ? { ...m, text: partial } : m,
          );
        });
      }, startReplyMs + idx * 135);
    });

    const nextTurnMs = startReplyMs + assistantWords.length * 135 + 1700;
    schedule(() => {
      if (mutedRef.current) return;
      turnIdxRef.current += 1;
      runConversationTurn();
    }, nextTurnMs);
  }, [clearAllTimers, schedule]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const handleStartVoice = useCallback(() => {
    clearAllTimers();
    setActive(true);
    setMuted(false);
    mutedRef.current = false;
    setElapsed(0);
    setShowSettings(false);
    turnIdxRef.current = 0;
    setTurns([]);
    setLiveCaption("");
    runConversationTurn();
  }, [clearAllTimers, runConversationTurn]);

  const handleEndVoice = useCallback(() => {
    clearAllTimers();
    setActive(false);
    setPhase("idle");
    setMuted(false);
    mutedRef.current = false;
    setLiveCaption("");
    setShowTranscript(false);
  }, [clearAllTimers]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      if (next) {
        clearAllTimers();
        setPhase("muted");
      } else {
        turnIdxRef.current += 1;
        runConversationTurn();
      }
      return next;
    });
  }, [clearAllTimers, runConversationTurn]);

  const handleInterruptOrb = useCallback(() => {
    if (!active || muted) return;
    if (phase === "speaking" || phase === "thinking") {
      clearAllTimers();
      setTurns((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1]!;
        if (last.role !== "assistant") return prev;
        return [
          ...prev.slice(0, -1),
          { ...last, text: `${last.text} —` },
        ];
      });
      turnIdxRef.current += 1;
      runConversationTurn();
    }
  }, [active, muted, phase, clearAllTimers, runConversationTurn]);

  const handleSendText = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const uId = `tu-${Date.now()}`;
    const aId = `ta-${Date.now() + 1}`;
    setTurns((prev) => [
      ...prev,
      { id: uId, role: "user", text },
      {
        id: aId,
        role: "assistant",
        text: "Got it — tap the voice wave button anytime to switch seamlessly into live voice mode.",
      },
    ]);
  };

  const statusLabel =
    phase === "muted"
      ? "Muted"
      : phase === "thinking"
        ? "Thinking"
        : phase === "speaking"
          ? "Speaking · tap orb to interrupt"
          : "Listening";

  const statusShortLabel =
    phase === "muted"
      ? "Muted"
      : phase === "thinking"
        ? "Thinking"
        : phase === "speaking"
          ? "Speaking"
          : "Listening";

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col gap-3.5">
      {/* 顶部模式与着色器切换控制条 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="HextaUI 语音模式布局"
          items={LAYOUT_TABS}
          value={layout}
          onChange={(next) => {
            setLayout(next);
            setShowSettings(false);
          }}
        />
        <div className="flex items-center gap-1.5">
          <select
            aria-label="选择语音球着色器风格"
            value={style}
            onChange={(e) => setStyle(e.target.value as VoiceVisualStyle)}
            className="h-8 cursor-pointer rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground outline-none"
          >
            {VOICE_STYLE_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                Style: {opt.label}
              </option>
            ))}
          </select>
          {active && (
            <button
              type="button"
              onClick={handleStartVoice}
              title="重放样例对话"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcwIcon className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 主舞台：卡片内固定高度模拟原站 VoiceSession / VoiceComposer */}
      <div className="relative flex h-[500px] w-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white text-neutral-950 shadow-xs dark:bg-neutral-950 dark:text-neutral-50">
        {layout === "fullscreen" ? (
          <>
            {/* 全屏会话顶部极简工具按钮（通话中显示字幕抽屉 + 设置） */}
            {active && (
              <div className="absolute top-3.5 right-4 z-20 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowTranscript((v) => !v);
                    setShowSettings(false);
                  }}
                  aria-label="切换对话记录"
                  className={cn(
                    "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                    showTranscript
                      ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800",
                  )}
                >
                  <ListIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettings((v) => !v);
                    setShowTranscript(false);
                  }}
                  aria-label="视觉风格设置"
                  className={cn(
                    "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                    showSettings
                      ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800",
                  )}
                >
                  <SlidersHorizontalIcon className="size-4" />
                </button>
              </div>
            )}

            {/* 框内绝对定位设置浮层（不抢 Esc，非模态） */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-13 right-4 z-30 w-56 rounded-xl border border-border bg-white/95 p-3 shadow-lg backdrop-blur-md dark:bg-neutral-900/95"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">
                      Visual style
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSettings(false)}
                      className="cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {VOICE_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setStyle(opt.key)}
                        className={cn(
                          "cursor-pointer rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors",
                          style === opt.key
                            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                            : "bg-neutral-100 text-neutral-600 hover:text-neutral-950 dark:bg-neutral-800 dark:text-neutral-300",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 框内对话字幕记录抽屉 */}
            <AnimatePresence>
              {active && showTranscript && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-x-4 top-13 bottom-28 z-20 flex flex-col overflow-hidden rounded-xl border border-border/80 bg-white/95 shadow-md backdrop-blur-md dark:bg-neutral-900/95"
                >
                  <div className="flex items-center justify-between border-b border-border/60 px-3.5 py-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Transcript
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowTranscript(false)}
                      className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    >
                      Close
                    </button>
                  </div>
                  <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
                    {turns.length === 0 ? (
                      <p className="text-center text-muted-foreground">
                        Listening for voice input…
                      </p>
                    ) : (
                      turns.map((turn) => (
                        <div
                          key={turn.id}
                          className={cn(
                            "flex flex-col gap-0.5",
                            turn.role === "user" ? "items-end" : "items-start",
                          )}
                        >
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {turn.role === "user" ? "You" : "Assistant"}
                          </span>
                          <p
                            className={cn(
                              "max-w-[85%] rounded-2xl px-3 py-2 leading-relaxed",
                              turn.role === "user"
                                ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
                                : "text-neutral-700 dark:text-neutral-200",
                            )}
                          >
                            {turn.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!active ? (
              /* 启动引导态：对照 hextaui-voice-mode-1.png */
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="mb-7"
                >
                  <VoiceVisual
                    size={168}
                    style={style}
                    phase="idle"
                    level={level}
                  />
                </motion.div>

                <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50">
                  Talk it through
                </h3>
                <p className="mt-2 max-w-[300px] text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  Talk and watch it listen and reply. Without a microphone, it
                  plays a sample conversation.
                </p>

                <div className="mt-6 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleStartVoice}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-5 text-[13px] font-medium text-white shadow-xs transition-transform hover:bg-neutral-800 active:scale-[0.98] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <AudioLinesIcon className="size-4" />
                    <span>Start voice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSettings((v) => !v)}
                    aria-label="切换着色器风格"
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                  >
                    <SlidersHorizontalIcon className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* 全屏实时语音通话态：对照 hextaui-voice-mode-2.png */
              <div className="flex flex-1 flex-col items-center justify-between px-6 pt-12 pb-6">
                <div className="flex flex-1 flex-col items-center justify-center gap-7">
                  <motion.button
                    type="button"
                    onClick={handleInterruptOrb}
                    whileTap={{ scale: 0.96 }}
                    aria-label={
                      phase === "speaking" ? "点击光球打断 AI 回复" : "实时语音光球"
                    }
                    className={cn(
                      "rounded-full outline-none transition-transform",
                      phase === "speaking" || phase === "thinking"
                        ? "cursor-pointer"
                        : "cursor-default",
                    )}
                  >
                    <VoiceVisual
                      size={172}
                      style={style}
                      phase={phase}
                      level={level}
                    />
                  </motion.button>

                  {/* 居中实时流式字幕 */}
                  <div className="flex min-h-[56px] max-w-[380px] items-start justify-center text-center">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={liveCaption ? "has-text" : "empty"}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-300"
                      >
                        {muted
                          ? "Microphone muted — tap the mic to resume."
                          : liveCaption || "\u00A0"}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>

                {/* 底部状态文字 + 拇指可达的静音 / 计时 / 结束三列控制区 */}
                <div className="flex w-full flex-col items-center gap-3.5">
                  <span className="text-[13px] font-medium text-neutral-500 dark:text-neutral-400">
                    {statusLabel}
                  </span>

                  <div className="flex w-full max-w-[260px] items-center justify-between">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={muted ? "取消静音" : "静音"}
                      className={cn(
                        "inline-flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors",
                        muted
                          ? "bg-red-500/12 text-red-600 hover:bg-red-500/20 dark:text-red-400"
                          : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700",
                      )}
                    >
                      {muted ? (
                        <MicOffIcon className="size-5" />
                      ) : (
                        <MicIcon className="size-5" />
                      )}
                    </button>

                    <span className="font-mono text-[13px] tabular-nums text-neutral-500 dark:text-neutral-400">
                      {formatDuration(elapsed)}
                    </span>

                    <button
                      type="button"
                      onClick={handleEndVoice}
                      aria-label="结束语音通话"
                      className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-800 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                    >
                      <XIcon className="size-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* In chat（VoiceComposer）布局：对照 hextaui-inchat-idle.png 与 hextaui-inchat-active.png */
          <div className="flex flex-1 flex-col justify-between p-5">
            {turns.length === 0 && !active ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-2">
                <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50">
                  What should we talk about?
                </h3>

                {/* 空态居中圆角大输入框 + 语音启动键 */}
                <div className="flex w-full max-w-[440px] items-center gap-2 rounded-full border border-neutral-200 bg-white py-2 pr-2 pl-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendText();
                    }}
                    placeholder="Ask anything"
                    className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-neutral-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleStartVoice}
                    aria-label="开启语音模式"
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-800 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                  >
                    <AudioLinesIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSendText}
                    aria-label="发送消息"
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-900 hover:text-white dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-white dark:hover:text-neutral-950"
                  >
                    <ArrowUpIcon className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 对话消息流 */}
                <div className="flex-1 space-y-3 overflow-y-auto px-1 py-2">
                  {turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={cn(
                        "flex",
                        turn.role === "user" ? "justify-end" : "justify-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed",
                          turn.role === "user"
                            ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
                            : "text-neutral-700 dark:text-neutral-200",
                        )}
                      >
                        {turn.text}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 底部输入框 / 活跃语音条切换 */}
                <div className="pt-3">
                  {active ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex w-full items-center justify-between gap-3 rounded-full border border-neutral-200/80 bg-neutral-50 py-2 pr-2.5 pl-2.5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      <button
                        type="button"
                        onClick={handleInterruptOrb}
                        className="flex cursor-pointer items-center gap-2.5 text-left"
                      >
                        <VoiceVisual
                          size={34}
                          style={style}
                          phase={phase}
                          level={level}
                        />
                        <div className="flex flex-col leading-tight">
                          <span className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                            {statusShortLabel}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                            {formatDuration(elapsed)}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          aria-label={muted ? "取消静音" : "静音"}
                          className={cn(
                            "inline-flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors",
                            muted
                              ? "bg-red-500/15 text-red-600 dark:text-red-400"
                              : "text-neutral-700 hover:bg-neutral-200/70 dark:text-neutral-200 dark:hover:bg-neutral-800",
                          )}
                        >
                          {muted ? (
                            <MicOffIcon className="size-4" />
                          ) : (
                            <MicIcon className="size-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleEndVoice}
                          className="h-8 cursor-pointer rounded-full bg-neutral-950 px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                        >
                          End
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex w-full items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pr-1.5 pl-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSendText();
                        }}
                        placeholder="Ask anything"
                        className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-neutral-400 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleStartVoice}
                        aria-label="开启语音模式"
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-800 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100"
                      >
                        <AudioLinesIcon className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleSendText}
                        aria-label="发送消息"
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-900 hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        <ArrowUpIcon className="size-4" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
