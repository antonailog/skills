// 来源：https://raw.githubusercontent.com/elevenlabs/ui/main/apps/www/public/r/live-waveform.json（elevenlabs/ui，MIT）
// 移植说明：完整保留原作 Web Audio AnalyserNode + Canvas 高分屏渲染核心与 scrolling/static/processing/idle 状态；新增基于 Web Audio 合成流的「模拟语音」模式以便无麦克风环境体验实时频谱，并保留真实麦克风接入与拒绝权限错误回调。
import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Mic, Radio, Square } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { LiveWaveform } from "./live-waveform";
import {
  createSimulatedVoiceStream,
  type SimulatedVoiceHandle,
} from "./sim-voice-stream";

const MODES = [
  { key: "scrolling", label: "滚动声波 Scrolling" },
  { key: "static", label: "对称频谱 Static" },
] as const;

type WaveMode = (typeof MODES)[number]["key"];
type WavePhase = "idle" | "simulated" | "mic" | "processing";

export default function ElevenLabsLiveWaveformDemo() {
  const [mode, setMode] = useState<WaveMode>("scrolling");
  const [phase, setPhase] = useState<WavePhase>("processing");
  const [simStream, setSimStream] = useState<MediaStream | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const simHandleRef = useRef<SimulatedVoiceHandle | null>(null);

  const stopSim = useCallback(() => {
    if (simHandleRef.current) {
      simHandleRef.current.dispose();
      simHandleRef.current = null;
    }
    setSimStream(null);
  }, []);

  useEffect(() => {
    return () => {
      stopSim();
    };
  }, [stopSim]);

  const handleStartSimulated = () => {
    setErrorMsg(null);
    stopSim();
    const handle = createSimulatedVoiceStream();
    simHandleRef.current = handle;
    setSimStream(handle.stream);
    setPhase("simulated");
  };

  const handleStartMic = () => {
    setErrorMsg(null);
    stopSim();
    setPhase("mic");
  };

  const handleProcessing = () => {
    setErrorMsg(null);
    stopSim();
    setPhase("processing");
  };

  const handleStop = () => {
    setErrorMsg(null);
    stopSim();
    setPhase("idle");
  };

  const handleError = useCallback((err: Error) => {
    setErrorMsg(err.message || "无法访问麦克风，已返回待机态");
    setPhase("idle");
  }, []);

  const isActive = phase === "simulated" || phase === "mic";
  const isProcessing = phase === "processing";

  const statusText =
    phase === "simulated"
      ? "实时采集 · 模拟语音流 (AnalyserNode)"
      : phase === "mic"
        ? "实时采集 · 麦克风"
        : phase === "processing"
          ? "处理中 · 平滑呼吸波浪"
          : "待机 · 静止基线";

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={setMode}
        ariaLabel="波形模式"
      />

      <div className="w-full rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span
              className={`inline-block size-2 rounded-full ${
                isActive
                  ? "bg-emerald-500 animate-pulse"
                  : isProcessing
                    ? "bg-amber-500 animate-pulse"
                    : "bg-muted-foreground/40"
              }`}
            />
            <span>{statusText}</span>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground uppercase">
            {mode}
          </span>
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/40 px-3 py-4">
          <LiveWaveform
            active={isActive}
            processing={isProcessing}
            stream={phase === "simulated" ? simStream : undefined}
            mode={mode}
            height={76}
            barWidth={3}
            barGap={2}
            barRadius={1.5}
            sensitivity={1.05}
            fadeEdges
            fadeWidth={28}
            onError={handleError}
            className="text-foreground"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={phase === "simulated" ? "default" : "outline"}
            onClick={handleStartSimulated}
            className="cursor-pointer gap-1.5"
          >
            <Radio className="size-3.5" />
            模拟语音
          </Button>
          <Button
            type="button"
            size="sm"
            variant={phase === "mic" ? "default" : "outline"}
            onClick={handleStartMic}
            className="cursor-pointer gap-1.5"
          >
            <Mic className="size-3.5" />
            真实麦克风
          </Button>
          <Button
            type="button"
            size="sm"
            variant={phase === "processing" ? "default" : "outline"}
            onClick={handleProcessing}
            className="cursor-pointer gap-1.5"
          >
            <Activity className="size-3.5" />
            处理中
          </Button>
          <Button
            type="button"
            size="sm"
            variant={phase === "idle" ? "secondary" : "ghost"}
            onClick={handleStop}
            className="cursor-pointer gap-1.5"
          >
            <Square className="size-3" />
            待机
          </Button>
        </div>

        {errorMsg ? (
          <p
            role="alert"
            className="mt-3 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-center text-xs text-destructive"
          >
            麦克风错误回调：{errorMsg}
          </p>
        ) : null}
      </div>
    </div>
  );
}
