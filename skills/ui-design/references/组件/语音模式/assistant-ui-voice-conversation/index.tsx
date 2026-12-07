// 来源：https://www.assistant-ui.com/elements/voice-conversation （assistant-ui/assistant-ui，MIT）
// 移植改动：完整保留 VoiceConversation 通话卡片与配套 WebGL2 VoiceOrb（voice.tsx），通过本地状态机与 rAF 振幅曲线模拟连接、聆听、思考、说话多轮通话流程，支持点击说话光球打断、静音、挂断重连以及单独预览五态四色声波球。

import { useCallback, useEffect, useRef, useState } from "react";
import { PhoneIcon, RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  VoiceConversation,
  type VoiceMode,
  type VoiceTurn,
} from "./voice-conversation";
import {
  VoiceOrb,
  type VoiceOrbState,
  type VoiceOrbVariant,
} from "./voice";

const TOP_TABS = [
  { key: "conversation", label: "Voice Conversation 通话卡片" },
  { key: "orb", label: "Voice Orb 声波球" },
] as const;

type TopTabKey = (typeof TOP_TABS)[number]["key"];

const CALL_MODES: readonly { key: VoiceMode; label: string }[] = [
  { key: "connecting", label: "连接中" },
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "speaking", label: "说话" },
];

const ORB_STATES: readonly { key: VoiceOrbState; label: string }[] = [
  { key: "idle", label: "idle" },
  { key: "connecting", label: "connecting" },
  { key: "listening", label: "listening" },
  { key: "speaking", label: "speaking" },
  { key: "muted", label: "muted" },
];

const ORB_VARIANTS: readonly {
  key: VoiceOrbVariant;
  label: string;
  dot: string;
}[] = [
  { key: "default", label: "Default", dot: "bg-zinc-400" },
  { key: "blue", label: "Blue", dot: "bg-blue-500" },
  { key: "violet", label: "Violet", dot: "bg-violet-500" },
  { key: "emerald", label: "Emerald", dot: "bg-emerald-500" },
];

const SCRIPT_TURNS: readonly {
  user: string;
  assistant: string;
}[] = [
  {
    user: "Summarize the latency numbers from last night's voice benchmark.",
    assistant:
      "Median time-to-first-audio dropped to 310ms, down 18% after streaming turn detection.",
  },
  {
    user: "Great, flag the outliers in Tokyo and schedule a follow-up.",
    assistant:
      "Done. Two p99 spikes in Tokyo are flagged and added to tomorrow's sync.",
  },
];

export default function AssistantUiVoiceConversationDemo() {
  const [tab, setTab] = useState<TopTabKey>("conversation");

  // VoiceConversation demo state
  const [mode, setMode] = useState<VoiceMode>("speaking");
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [amplitude, setAmplitude] = useState(0.55);
  const [autoCycle, setAutoCycle] = useState(true);
  const [turnIndex, setTurnIndex] = useState(0);
  const [transcript, setTranscript] = useState<VoiceTurn[]>([
    {
      id: "init-u",
      role: "user",
      text: SCRIPT_TURNS[0]!.user,
    },
    {
      id: "init-a",
      role: "assistant",
      text: SCRIPT_TURNS[0]!.assistant,
    },
  ]);
  const [statusNote, setStatusNote] = useState<string>(
    "说话态时可直接点击蓝色光球打断 AI"
  );
  const stepTimerRef = useRef<number | null>(null);

  // VoiceOrb standalone demo state
  const [orbState, setOrbState] = useState<VoiceOrbState>("speaking");
  const [orbVariant, setOrbVariant] = useState<VoiceOrbVariant>("blue");
  const [orbVolume, setOrbVolume] = useState(0.5);

  const clearStepTimer = useCallback(() => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  // Amplitude animation for both conversation card and standalone orb
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (!ended) {
        if (mode === "speaking") {
          const wave =
            0.42 +
            0.34 * Math.sin(t * 6.4) +
            0.18 * Math.sin(t * 11.3 + 0.7) +
            0.08 * Math.cos(t * 17.1);
          setAmplitude(Math.max(0.08, Math.min(1, wave)));
        } else if (mode === "listening" && !muted) {
          const wave =
            0.22 + 0.24 * Math.sin(t * 3.8) + 0.12 * Math.sin(t * 8.5 + 1.1);
          setAmplitude(Math.max(0.04, Math.min(0.85, wave)));
        } else {
          setAmplitude(0);
        }
      }

      if (tab === "orb") {
        if (orbState === "speaking") {
          setOrbVolume(
            Math.max(
              0.1,
              Math.min(
                1,
                0.5 + 0.35 * Math.sin(t * 5.8) + 0.15 * Math.cos(t * 12.2)
              )
            )
          );
        } else if (orbState === "listening") {
          setOrbVolume(
            Math.max(0.05, Math.min(0.7, 0.25 + 0.2 * Math.sin(t * 3.2)))
          );
        } else {
          setOrbVolume(0);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, muted, ended, tab, orbState]);

  // Automatic conversation flow progression
  useEffect(() => {
    clearStepTimer();
    if (tab !== "conversation" || ended || !autoCycle) return;

    const currentScript = SCRIPT_TURNS[turnIndex % SCRIPT_TURNS.length]!;

    if (mode === "connecting") {
      stepTimerRef.current = window.setTimeout(() => {
        setMode("listening");
      }, 1400);
    } else if (mode === "listening") {
      if (muted) return;
      stepTimerRef.current = window.setTimeout(() => {
        setTranscript((prev) => [
          ...prev.slice(-2),
          {
            id: `u-${Date.now()}`,
            role: "user",
            text: currentScript.user,
          },
        ]);
        setMode("thinking");
      }, 2400);
    } else if (mode === "thinking") {
      stepTimerRef.current = window.setTimeout(() => {
        setTranscript((prev) => [
          ...prev.slice(-2),
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: currentScript.assistant,
          },
        ]);
        setMode("speaking");
        setStatusNote("说话态时可直接点击蓝色光球打断 AI");
      }, 1600);
    } else if (mode === "speaking") {
      stepTimerRef.current = window.setTimeout(() => {
        setTurnIndex((i) => i + 1);
        setMode("listening");
      }, 4200);
    }

    return clearStepTimer;
  }, [tab, ended, autoCycle, mode, muted, turnIndex, clearStepTimer]);

  const handleInterrupt = useCallback(() => {
    clearStepTimer();
    setMode("listening");
    setMuted(false);
    setStatusNote("已打断 AI 播报，切回 Listening");
    setTranscript((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1]!;
      if (last.role !== "assistant") return prev;
      return [
        ...prev.slice(0, -1),
        {
          ...last,
          text: last.text.endsWith("—") ? last.text : `${last.text.slice(0, 46)}… —`,
        },
      ];
    });
  }, [clearStepTimer]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setStatusNote(next ? "麦克风已静音（Mic off）" : "麦克风已恢复收音");
      return next;
    });
  }, []);

  const handleEnd = useCallback(() => {
    clearStepTimer();
    setEnded(true);
    setStatusNote("通话已挂断");
  }, [clearStepTimer]);

  const handleRestart = useCallback(() => {
    clearStepTimer();
    setEnded(false);
    setMuted(false);
    setAutoCycle(true);
    setTurnIndex(0);
    setTranscript([]);
    setMode("connecting");
    setStatusNote("重新发起语音连接…");
  }, [clearStepTimer]);

  const handleSelectMode = (nextMode: VoiceMode) => {
    clearStepTimer();
    setEnded(false);
    setAutoCycle(false);
    setMode(nextMode);
    if (nextMode === "speaking" && transcript.length === 0) {
      setTranscript([
        { id: "m-u", role: "user", text: SCRIPT_TURNS[0]!.user },
        { id: "m-a", role: "assistant", text: SCRIPT_TURNS[0]!.assistant },
      ]);
    }
    setStatusNote(
      nextMode === "speaking"
        ? "已切至 Speaking（点击光球可打断）"
        : `已手动切至 ${nextMode}`
    );
  };

  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={TOP_TABS}
          value={tab}
          onChange={setTab}
          ariaLabel="视图切换"
        />
        {tab === "conversation" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRestart}
            className="h-8 gap-1.5 text-xs"
          >
            <RotateCcwIcon className="size-3.5" />
            重放全流程
          </Button>
        )}
      </div>

      {tab === "conversation" ? (
        <div className="flex w-full flex-col items-center gap-3.5">
          {ended ? (
            <div className="flex w-full max-w-xs flex-col items-center gap-4 rounded-[28px] border border-border/60 bg-background px-5 py-8 text-center dark:bg-popover">
              <div className="flex size-16 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                <PhoneIcon className="size-5" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">Call ended</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Session disconnected cleanly
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={handleRestart}
                className="rounded-full px-5"
              >
                Reconnect
              </Button>
            </div>
          ) : (
            <VoiceConversation
              mode={mode}
              amplitude={amplitude}
              transcript={transcript}
              muted={muted}
              onToggleMute={handleToggleMute}
              onInterrupt={handleInterrupt}
              onEnd={handleEnd}
            />
          )}

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {CALL_MODES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectMode(item.key)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  !ended && mode === item.key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {statusNote}
          </p>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="relative flex h-[230px] w-full max-w-[440px] flex-col items-center justify-center gap-2 rounded-2xl border border-border/70 bg-background/90 shadow-xs">
            <VoiceOrb
              state={orbState}
              variant={orbVariant}
              volume={orbVolume}
              className="size-40"
            />
            <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {orbState} · {orbVariant}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {ORB_STATES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setOrbState(s.key)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  orbState === s.key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {ORB_VARIANTS.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setOrbVariant(v.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                  orbVariant === v.key
                    ? "border-foreground/60 bg-accent text-foreground font-medium"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <span className={cn("size-2.5 rounded-full", v.dot)} />
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
