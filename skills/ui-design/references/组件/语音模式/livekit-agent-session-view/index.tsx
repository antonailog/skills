// 来源：https://docs.livekit.io/ui/blocks/agent-session-view-01 （livekit/components-js，Apache-2.0；react-shader-toy MIT）
// 移植改动：去掉 @livekit/components-react 与 livekit-client 的 Room 上下文耦合，将 useAgent / useSessionMessages / useTrackToggle / useChat 替换为本地模拟状态与实时音频能量生成，保留 5 种可视化切换（aura/bar/radial/wave/grid）、TileLayout 弹簧缩放、可滚动 Markdown 字幕、设备下拉切换、摄像头/投屏预览块、文字抽屉与挂断重连。

import { useCallback, useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { AgentSessionView_01 } from "./agent-session-block";
import type {
  DemoAgentState,
  TranscriptMessage,
  VisualizerType,
} from "./types";
import "./livekit-agent-session-view.css";

const VISUALIZER_TABS = [
  { key: "aura", label: "Aura" },
  { key: "bar", label: "Bar" },
  { key: "radial", label: "Radial" },
  { key: "wave", label: "Wave" },
  { key: "grid", label: "Grid" },
] as const;

const STATE_OPTIONS: readonly { key: DemoAgentState; label: string }[] = [
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "speaking", label: "说话" },
  { key: "connecting", label: "连接中" },
];

const INITIAL_MESSAGES: TranscriptMessage[] = [
  {
    id: "lk-1",
    timestamp: Date.now() - 36_000,
    isUser: true,
    message: "Can you walk me through our WebRTC voice agent latency?",
  },
  {
    id: "lk-2",
    timestamp: Date.now() - 28_000,
    isUser: false,
    message:
      "Sure! End-to-end voice turn latency is averaging **340 ms** right now — STT takes 110 ms, LLM first token 145 ms, and TTS streaming starts in 85 ms.",
  },
];

const SIMULATED_REPLIES = [
  "Got it! I've switched the audio pipeline telemetry to real-time mode so you can inspect jitter alongside voice turn latency.",
  "Done — I'll keep responses concise while we test the multimodal session controls.",
  "Sounds good. Feel free to toggle camera, screen share, or switch between the five visualizer styles above.",
];

export default function LivekitAgentSessionViewDemo() {
  const [visualizerType, setVisualizerType] = useState<VisualizerType>("aura");
  const [agentState, setAgentState] = useState<DemoAgentState>("speaking");
  const [isConnected, setIsConnected] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [screenShareEnabled, setScreenShareEnabled] = useState(false);
  const [messages, setMessages] = useState<TranscriptMessage[]>(INITIAL_MESSAGES);
  const [volume, setVolume] = useState(0.45);
  const [volumeBands, setVolumeBands] = useState<number[]>(() =>
    new Array(24).fill(0.22)
  );

  const replyTimerRef = useRef<number | null>(null);
  const replyCountRef = useRef(0);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Simulated audio energy + multi-band spectrum
  useEffect(() => {
    if (!isConnected) {
      setVolume(0);
      setVolumeBands(new Array(24).fill(0.08));
      return;
    }

    let rafId = 0;
    let lastUpdate = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (now - lastUpdate >= 33) {
        lastUpdate = now;
        const t = (now - start) / 1000;

        if (agentState === "speaking") {
          const syllable = Math.max(0, Math.sin(t * 5.6) * 0.5 + 0.5);
          const phrasing = 0.55 + 0.45 * Math.sin(t * 1.4 + 0.5);
          const v = Math.min(1, Math.max(0.12, syllable * phrasing));
          setVolume(v);
          setVolumeBands(
            Array.from({ length: 24 }, (_, i) => {
              const offset = i * 0.42;
              const wave = 0.42 + 0.36 * Math.sin(t * 5.2 + offset) + 0.18 * Math.cos(t * 9.1 - offset * 0.7);
              return Math.min(1, Math.max(0.1, wave * phrasing));
            })
          );
        } else if (agentState === "listening") {
          const v = micEnabled
            ? 0.18 + 0.16 * Math.sin(t * 3.1) + 0.08 * Math.cos(t * 7.4)
            : 0;
          setVolume(Math.max(0, v));
          setVolumeBands(new Array(24).fill(Math.max(0.1, v)));
        } else {
          setVolume(0.08);
          setVolumeBands(new Array(24).fill(0.12));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [agentState, isConnected, micEnabled]);

  const handleToggleCamera = useCallback(() => {
    setCameraEnabled((prev) => {
      const next = !prev;
      if (next) setScreenShareEnabled(false);
      return next;
    });
  }, []);

  const handleToggleScreenShare = useCallback(() => {
    setScreenShareEnabled((prev) => {
      const next = !prev;
      if (next) setCameraEnabled(false);
      return next;
    });
  }, []);

  const handleSendMessage = useCallback((text: string) => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        timestamp: Date.now(),
        isUser: true,
        message: text,
      },
    ]);
    setAgentState("thinking");

    const reply =
      SIMULATED_REPLIES[replyCountRef.current % SIMULATED_REPLIES.length]!;
    replyCountRef.current += 1;

    replyTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          timestamp: Date.now(),
          isUser: false,
          message: reply,
        },
      ]);
      setAgentState("speaking");
    }, 1100);
  }, []);

  const handleDisconnect = useCallback(() => {
    setIsConnected(false);
    setAgentState("disconnected");
    setCameraEnabled(false);
    setScreenShareEnabled(false);
  }, []);

  const handleReconnect = useCallback(() => {
    setIsConnected(true);
    setAgentState("listening");
    setMicEnabled(true);
  }, []);

  return (
    <div className="flex w-full max-w-[600px] flex-col items-center gap-3.5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VISUALIZER_TABS}
          value={visualizerType}
          onChange={setVisualizerType}
          ariaLabel="可视化形态"
        />

        <div className="flex flex-wrap items-center gap-1">
          {STATE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                if (!isConnected) setIsConnected(true);
                setAgentState(opt.key);
              }}
              className={cn(
                "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                isConnected && agentState === opt.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
        <AgentSessionView_01
          visualizerType={visualizerType}
          agentState={agentState}
          volume={volume}
          volumeBands={volumeBands}
          messages={messages}
          isConnected={isConnected}
          isChatOpen={isChatOpen}
          micEnabled={micEnabled}
          cameraEnabled={cameraEnabled}
          screenShareEnabled={screenShareEnabled}
          onToggleMic={() => setMicEnabled((m) => !m)}
          onToggleCamera={handleToggleCamera}
          onToggleScreenShare={handleToggleScreenShare}
          onIsChatOpenChange={setIsChatOpen}
          onSendMessage={handleSendMessage}
          onDisconnect={handleDisconnect}
          onReconnect={handleReconnect}
        />
      </div>
    </div>
  );
}
