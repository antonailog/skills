// 来源：https://elements.ai-sdk.dev/components/transcription （vercel/ai-elements，Apache-2.0）
// 移植改动：移除 ai 包类型依赖与 @radix-ui/react-use-controllable-state，改用本地轻量类型与受控状态 Hook；用 requestAnimationFrame 模拟语音时间轴，完整演示 active / past / future 三态着色、点击分片 onSeek 跳转、进度条寻道与只读模式。

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Transcription,
  TranscriptionSegment,
  type TranscriptionSegmentItem,
} from "./transcription";

const EN_SEGMENTS: TranscriptionSegmentItem[] = [
  { text: "Welcome", startSecond: 0.0, endSecond: 0.55 },
  { text: "to", startSecond: 0.55, endSecond: 0.78 },
  { text: "Vercel", startSecond: 0.78, endSecond: 1.25 },
  { text: "AI", startSecond: 1.25, endSecond: 1.58 },
  { text: "Elements.", startSecond: 1.58, endSecond: 2.3 },
  { text: "This", startSecond: 2.3, endSecond: 2.62 },
  { text: "composable", startSecond: 2.62, endSecond: 3.35 },
  { text: "transcription", startSecond: 3.35, endSecond: 4.18 },
  { text: "primitive", startSecond: 4.18, endSecond: 4.82 },
  { text: "syncs", startSecond: 4.82, endSecond: 5.28 },
  { text: "each", startSecond: 5.28, endSecond: 5.62 },
  { text: "spoken", startSecond: 5.62, endSecond: 6.12 },
  { text: "segment", startSecond: 6.12, endSecond: 6.72 },
  { text: "with", startSecond: 6.72, endSecond: 7.05 },
  { text: "real-time", startSecond: 7.05, endSecond: 7.72 },
  { text: "audio.", startSecond: 7.72, endSecond: 8.35 },
  { text: "Click", startSecond: 8.35, endSecond: 8.78 },
  { text: "any", startSecond: 8.78, endSecond: 9.08 },
  { text: "word", startSecond: 9.08, endSecond: 9.52 },
  { text: "to", startSecond: 9.52, endSecond: 9.76 },
  { text: "seek", startSecond: 9.76, endSecond: 10.22 },
  { text: "directly", startSecond: 10.22, endSecond: 10.85 },
  { text: "to", startSecond: 10.85, endSecond: 11.12 },
  { text: "that", startSecond: 11.12, endSecond: 11.48 },
  { text: "timestamp.", startSecond: 11.48, endSecond: 12.4 },
];

const ZH_SEGMENTS: TranscriptionSegmentItem[] = [
  { text: "你好，", startSecond: 0.0, endSecond: 0.7 },
  { text: "这是一段", startSecond: 0.7, endSecond: 1.45 },
  { text: "实时语音转写", startSecond: 1.45, endSecond: 2.55 },
  { text: "分段字幕流。", startSecond: 2.55, endSecond: 3.55 },
  { text: "当前正在朗读的词", startSecond: 3.55, endSecond: 4.95 },
  { text: "以主色高亮，", startSecond: 4.95, endSecond: 5.95 },
  { text: "已读历史", startSecond: 5.95, endSecond: 6.75 },
  { text: "保持柔和灰度，", startSecond: 6.75, endSecond: 7.85 },
  { text: "待读部分", startSecond: 7.85, endSecond: 8.65 },
  { text: "进一步弱化。", startSecond: 8.65, endSecond: 9.7 },
  { text: "点击任意分段", startSecond: 9.7, endSecond: 10.75 },
  { text: "即可立刻寻道跳转。", startSecond: 10.75, endSecond: 12.2 },
];

const VARIANTS = [
  { key: "en", label: "默认寻道（EN）" },
  { key: "zh", label: "中文分段（ZH）" },
  { key: "readonly", label: "只读无寻道" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function formatTime(sec: number) {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped % 1) * 10);
  return `${mins}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function VercelAiTranscriptionDemo() {
  const [variant, setVariant] = useState<VariantKey>("en");
  const [currentTime, setCurrentTime] = useState(2.8);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lastSeeked, setLastSeeked] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const segments = useMemo(
    () => (variant === "zh" ? ZH_SEGMENTS : EN_SEGMENTS),
    [variant]
  );

  const duration = useMemo(
    () => segments[segments.length - 1]?.endSecond ?? 12,
    [segments]
  );

  useEffect(() => {
    if (!isPlaying) return;
    lastTickRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        return next >= duration ? 0 : next;
      });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, duration]);

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    setCurrentTime(next === "zh" ? 3.8 : 2.8);
    setLastSeeked(null);
    setIsPlaying(true);
  };

  const handleSeek = useCallback((time: number) => {
    setCurrentTime(time);
    setLastSeeked(`${formatTime(time)}`);
  }, []);

  const handleReplay = () => {
    setCurrentTime(0);
    setLastSeeked(null);
    setIsPlaying(true);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isReadonly = variant === "readonly";

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
          ariaLabel="转写模式"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReplay}
          className="h-8 gap-1.5 text-xs"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </Button>
      </div>

      <div className="w-full rounded-xl border border-border bg-background p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" />
              <span className="text-primary font-medium">active</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-muted-foreground" />
              <span>past</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-muted-foreground/40" />
              <span className="text-muted-foreground/60">future</span>
            </span>
          </div>
          <span className="font-mono tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <Transcription
          segments={segments}
          currentTime={currentTime}
          onSeek={isReadonly ? undefined : handleSeek}
          className="min-h-[96px] text-base leading-relaxed"
        >
          {(segment, index) => (
            <TranscriptionSegment
              key={`${segment.startSecond}-${index}`}
              segment={segment}
              index={index}
              className="data-[active=true]:font-medium"
            />
          )}
        </Transcription>

        <div className="mt-4 flex items-center gap-3 border-t border-border/70 pt-3.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause transcription" : "Play transcription"}
          >
            {isPlaying ? (
              <PauseIcon className="size-3.5" />
            ) : (
              <PlayIcon className="size-3.5" />
            )}
          </Button>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Transcription timeline"
            aria-valuemin={0}
            aria-valuemax={Number(duration.toFixed(1))}
            aria-valuenow={Number(currentTime.toFixed(1))}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.min(
                1,
                Math.max(0, (e.clientX - rect.left) / rect.width)
              );
              handleSeek(ratio * duration);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                handleSeek(Math.min(duration, currentTime + 0.5));
              } else if (e.key === "ArrowLeft") {
                handleSeek(Math.max(0, currentTime - 0.5));
              }
            }}
            className="group relative flex h-6 flex-1 cursor-pointer items-center"
          >
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div
              className={cn(
                "pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-xs transition-transform group-hover:scale-115"
              )}
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            {isReadonly
              ? "未传 onSeek：分片为只读 cursor-default，仍可通过下方时间轴跳转"
              : "点击任意词段可触发 onSeek 跳转时间点"}
          </span>
          {lastSeeked && (
            <span className="font-mono text-foreground/80">
              seek → {lastSeeked}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
