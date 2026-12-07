// 来源：https://github.com/katspaugh/wavesurfer.js（BSD-3-Clause）
// 移植说明：工程 package.json 未安装 wavesurfer.js（源码目录亦仅含 6 个核心切片文件），此处按 WaveSurfer.js 渲染器与 Regions/Hover/Timeline 插件的交互规格，用 Web Audio 解码 + Canvas 2D + HTMLAudio 近似实现。
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

interface ChapterRegion {
  id: string;
  label: string;
  start: number;
  end: number;
  color: string;
  borderColor: string;
  dotColor: string;
}

const DURATION_SEC = 24;

const CHAPTERS: ChapterRegion[] = [
  {
    id: "intro",
    label: "01 Intro",
    start: 0.4,
    end: 5.6,
    color: "rgba(99, 102, 241, 0.16)",
    borderColor: "rgba(99, 102, 241, 0.55)",
    dotColor: "#6366f1",
  },
  {
    id: "decode",
    label: "02 波形解码",
    start: 6.4,
    end: 12.6,
    color: "rgba(14, 165, 233, 0.16)",
    borderColor: "rgba(14, 165, 233, 0.55)",
    dotColor: "#0ea5e9",
  },
  {
    id: "regions",
    label: "03 章节区间",
    start: 13.4,
    end: 18.8,
    color: "rgba(245, 158, 11, 0.17)",
    borderColor: "rgba(245, 158, 11, 0.58)",
    dotColor: "#f59e0b",
  },
  {
    id: "outro",
    label: "04 Q&A",
    start: 19.6,
    end: 23.4,
    color: "rgba(16, 185, 129, 0.16)",
    borderColor: "rgba(16, 185, 129, 0.55)",
    dotColor: "#10b981",
  },
];

const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

const WAVE_STYLES = [
  { key: "bars", label: "柱状波形" },
  { key: "line", label: "连续包络" },
] as const;

type WaveStyle = (typeof WAVE_STYLES)[number]["key"];

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 合成多段动态包络 PCM WAV，并提取真实峰值数组（供 Web Audio decodeAudioData 与即时首帧回退） */
function createPodcastAudio(durationSec: number) {
  const sampleRate = 16000;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  const peakBuckets = 240;
  const fallbackPeaks = new Float32Array(peakBuckets);
  const samplesPerBucket = Math.floor(numSamples / peakBuckets);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // 按章节塑造不同能量段落与语调停顿
    const section =
      t < 6 ? 0.72 : t < 13 ? 0.92 : t < 19.2 ? 0.85 : 0.65;
    const pauseGap =
      Math.abs(t - 6.0) < 0.28 ||
      Math.abs(t - 13.0) < 0.28 ||
      Math.abs(t - 19.2) < 0.25
        ? 0.14
        : 1;
    const speechMod =
      0.32 +
      0.38 * Math.abs(Math.sin(t * 2.3 + 0.4)) +
      0.22 * Math.abs(Math.sin(t * 5.7)) +
      0.16 * Math.abs(Math.cos(t * 1.15));

    const freq = t < 6 ? 196 : t < 13 ? 220 : t < 19.2 ? 246.9 : 174.6;
    const wave =
      Math.sin(2 * Math.PI * freq * t) * 0.55 +
      Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.3 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.15;

    const sample = Math.max(
      -1,
      Math.min(1, wave * section * pauseGap * speechMod * 0.6)
    );
    view.setInt16(offset, Math.round(sample * 32767), true);
    offset += 2;

    const b = Math.min(peakBuckets - 1, Math.floor(i / samplesPerBucket));
    const amp = Math.abs(sample) * 1.75;
    if (amp > fallbackPeaks[b]) fallbackPeaks[b] = Math.min(1, amp);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  return {
    blob,
    fallbackPeaks: Array.from(fallbackPeaks),
  };
}

export default function WaveSurferPlayerDemo() {
  const audioData = useMemo(() => createPodcastAudio(DURATION_SEC), []);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [peaks, setPeaks] = useState<number[]>(audioData.fallbackPeaks);
  const [decodedLabel, setDecodedLabel] = useState("Web Audio 解码中");
  const [waveStyle, setWaveStyle] = useState<WaveStyle>("bars");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(7.2);
  const [duration, setDuration] = useState(DURATION_SEC);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [zoom, setZoom] = useState<number>(1);
  const [activeRegionId, setActiveRegionId] = useState<string | null>("decode");
  const [loopRegion, setLoopRegion] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    time: number;
    flipLeft: boolean;
  } | null>(null);
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
  );

  // 监听全局暗黑主题切换
  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  // 使用 Web Audio API 真实解码音频波形峰值
  useEffect(() => {
    let cancelled = false;
    const decode = async () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) {
          setDecodedLabel("PCM 峰值就绪");
          return;
        }
        const ctx = new AudioCtx();
        const arrayBuf = await audioData.blob.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        if (cancelled) {
          ctx.close().catch(() => {});
          return;
        }
        const raw = decoded.getChannelData(0);
        const count = 240;
        const blockSize = Math.floor(raw.length / count);
        const nextPeaks: number[] = [];
        let maxPeak = 0.01;
        for (let i = 0; i < count; i++) {
          let peak = 0;
          const start = i * blockSize;
          for (let j = 0; j < blockSize; j += 4) {
            const v = Math.abs(raw[start + j] ?? 0);
            if (v > peak) peak = v;
          }
          if (peak > maxPeak) maxPeak = peak;
          nextPeaks.push(peak);
        }
        setPeaks(nextPeaks.map((p) => Math.max(0.06, p / maxPeak)));
        setDuration(decoded.duration || DURATION_SEC);
        setDecodedLabel("Web Audio 已解码");
        ctx.close().catch(() => {});
      } catch {
        if (!cancelled) setDecodedLabel("PCM 峰值就绪");
      }
    };
    decode();
    return () => {
      cancelled = true;
    };
  }, [audioData.blob]);

  useEffect(() => {
    const url = URL.createObjectURL(audioData.blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioData.blob]);

  // 播放进度同步与区域循环
  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        let t = audio.currentTime;
        const activeRegion = CHAPTERS.find((c) => c.id === activeRegionId);
        if (loopRegion && activeRegion && t >= activeRegion.end) {
          audio.currentTime = activeRegion.start;
          t = activeRegion.start;
        }
        setCurrentTime(t);

        const match = CHAPTERS.find((c) => t >= c.start && t <= c.end);
        if (match && match.id !== activeRegionId && !loopRegion) {
          setActiveRegionId(match.id);
        }

        if (audio.ended) {
          setIsPlaying(false);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, loopRegion, activeRegionId]);

  const seekToTime = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(duration, seconds));
      setCurrentTime(clamped);
      if (audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
      const match = CHAPTERS.find(
        (c) => clamped >= c.start && clamped <= c.end
      );
      setActiveRegionId(match ? match.id : null);
    },
    [duration]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (Math.abs(audio.currentTime - currentTime) > 0.15) {
        audio.currentTime = currentTime;
      }
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTime, playbackRate]);

  const jumpToChapter = (chapter: ChapterRegion) => {
    setActiveRegionId(chapter.id);
    setCurrentTime(chapter.start);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = chapter.start;
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    if (scrollRef.current && zoom > 1) {
      const ratio = chapter.start / duration;
      const target =
        ratio * scrollRef.current.scrollWidth -
        scrollRef.current.clientWidth * 0.25;
      scrollRef.current.scrollTo({
        left: Math.max(0, target),
        behavior: "smooth",
      });
    }
  };

  // 绘制 WaveSurfer 风格双色 Canvas 波形
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const draw = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = window.devicePixelRatio || 1;
      const w = rect.width;
      const h = rect.height;
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const progressRatio = duration > 0 ? currentTime / duration : 0;
      const progressX = progressRatio * w;
      const waveColor = isDark ? "#52525b" : "#cbd5e1";
      const progressColor = isDark ? "#818cf8" : "#4f46e5";
      const midY = h / 2;

      if (waveStyle === "bars") {
        const barWidth = 3;
        const barGap = 2;
        const step = barWidth + barGap;
        const count = Math.max(1, Math.floor(w / step));

        for (let i = 0; i < count; i++) {
          const idx = Math.min(
            peaks.length - 1,
            Math.floor((i / count) * peaks.length)
          );
          const v = peaks[idx] ?? 0.1;
          const barH = Math.max(4, v * h * 0.82);
          const x = i * step;
          const y = midY - barH / 2;

          ctx.fillStyle = x + barWidth / 2 <= progressX ? progressColor : waveColor;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barH, 1.5);
          ctx.fill();
        }
      } else {
        // 连续镜像包络（WaveSurfer 默认线状填充风格）
        const drawMirrorPath = () => {
          ctx.beginPath();
          ctx.moveTo(0, midY);
          for (let i = 0; i < peaks.length; i++) {
            const x = (i / (peaks.length - 1)) * w;
            const y = midY - (peaks[i] ?? 0.1) * h * 0.44;
            ctx.lineTo(x, y);
          }
          for (let i = peaks.length - 1; i >= 0; i--) {
            const x = (i / (peaks.length - 1)) * w;
            const y = midY + (peaks[i] ?? 0.1) * h * 0.44;
            ctx.lineTo(x, y);
          }
          ctx.closePath();
        };

        ctx.save();
        drawMirrorPath();
        ctx.fillStyle = waveColor;
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, progressX, h);
        ctx.clip();
        drawMirrorPath();
        ctx.fillStyle = progressColor;
        ctx.fill();
        ctx.restore();
      }
    };

    const ro = new ResizeObserver(draw);
    ro.observe(wrapper);
    draw();
    return () => ro.disconnect();
  }, [peaks, currentTime, duration, waveStyle, zoom, isDark]);

  // 点击 / 拖拽寻道
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = wrapperRef.current;
    if (!target) return;
    target.setPointerCapture(e.pointerId);

    const updateFromClientX = (clientX: number) => {
      const rect = target.getBoundingClientRect();
      const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      seekToTime(rel * duration);
    };

    updateFromClientX(e.clientX);

    const onMove = (me: PointerEvent) => updateFromClientX(me.clientX);
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
  };

  // Hover 插件游标
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = wrapperRef.current;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const rel = rect.width > 0 ? x / rect.width : 0;
    setHoverInfo({
      x,
      time: rel * duration,
      flipLeft: x > rect.width - 52,
    });
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Timeline 刻度生成
  const tickInterval = zoom >= 2 ? 2 : 4;
  const ticks: number[] = [];
  for (let t = 0; t <= duration; t += tickInterval) {
    ticks.push(t);
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={WAVE_STYLES}
          value={waveStyle}
          onChange={setWaveStyle}
          ariaLabel="波形样式"
        />
        <span className="rounded-full border bg-muted/60 px-2.5 py-0.5 text-[11px] text-muted-foreground">
          {decodedLabel}
        </span>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        muted={muted}
        className="hidden"
        onEnded={() => setIsPlaying(false)}
      />

      <div className="w-full overflow-hidden rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        {/* 波形 + Regions + Hover + Timeline 滚动视口 */}
        <div
          ref={scrollRef}
          className="overflow-x-auto rounded-lg border bg-muted/25 p-2"
        >
          <div
            style={{ width: `${zoom * 100}%`, minWidth: "100%" }}
            className="select-none"
          >
            {/* 波形主体 + Regions + Hover 游标 */}
            <div
              ref={wrapperRef}
              role="slider"
              tabIndex={0}
              aria-label="WaveSurfer audio timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoverInfo(null)}
              className="relative h-24 w-full cursor-pointer touch-none"
            >
              {/* Regions 章节高亮层 */}
              {CHAPTERS.map((region) => {
                const leftPct = (region.start / duration) * 100;
                const widthPct = ((region.end - region.start) / duration) * 100;
                const active = activeRegionId === region.id;
                return (
                  <div
                    key={region.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      jumpToChapter(region);
                    }}
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      backgroundColor: region.color,
                      borderLeft: `2px solid ${region.borderColor}`,
                    }}
                    className={cn(
                      "absolute inset-y-0 z-10 rounded-r-xs transition-opacity",
                      active ? "opacity-100" : "opacity-75 hover:opacity-100"
                    )}
                    title={`${region.label} (${formatTime(region.start)}–${formatTime(region.end)})`}
                  >
                    <span
                      style={{ color: region.dotColor }}
                      className="relative z-30 m-1 inline-block max-w-[calc(100%-8px)] truncate rounded bg-card/85 px-1.5 py-0.5 text-[10px] font-semibold leading-none backdrop-blur-[2px]"
                    >
                      {region.label}
                    </span>
                  </div>
                );
              })}

              {/* 真实解码 Canvas 波形 */}
              <canvas
                ref={canvasRef}
                className="pointer-events-none absolute inset-0 z-20 block size-full"
              />

              {/* 播放进度游标 */}
              <div
                style={{ left: `${progressPercent}%` }}
                className="pointer-events-none absolute inset-y-0 z-30 w-0.5 -translate-x-1/2 bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.5)]"
              />

              {/* Hover 插件垂直游标与时间戳气泡 */}
              {hoverInfo && (
                <div
                  style={{ transform: `translateX(${hoverInfo.x}px)` }}
                  className="pointer-events-none absolute inset-y-0 left-0 z-40 border-l border-foreground/60"
                >
                  <span
                    className={cn(
                      "mt-1 inline-block rounded bg-foreground px-1.5 py-0.5 font-mono text-[10px] leading-none text-background shadow-xs",
                      hoverInfo.flipLeft ? "-translate-x-full -ml-0.5" : "ml-1"
                    )}
                  >
                    {formatTime(hoverInfo.time)}
                  </span>
                </div>
              )}
            </div>

            {/* Timeline 插件时间刻度尺 */}
            <div className="relative mt-1 h-5 w-full border-t border-border/70">
              {ticks.map((sec) => {
                const leftPct = (sec / duration) * 100;
                const isLast = sec >= duration;
                return (
                  <div
                    key={sec}
                    style={{ left: `${leftPct}%` }}
                    className={cn(
                      "absolute top-0 flex flex-col text-[10px] text-muted-foreground tabular-nums",
                      isLast && "-translate-x-full items-end"
                    )}
                  >
                    <span className="h-1.5 w-px bg-border" />
                    <span className="mt-0.5 leading-none">
                      {formatTime(sec)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 章节快捷跳转条 */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {CHAPTERS.map((ch) => {
            const active = activeRegionId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(ch)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                  active
                    ? "border-foreground/30 bg-secondary font-medium text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: ch.dotColor }}
                />
                <span>{ch.label}</span>
                <span className="font-mono text-[10px] opacity-70">
                  {formatTime(ch.start)}
                </span>
              </button>
            );
          })}
        </div>

        {/* 底部控制条：播放、时间、倍速、循环当前章节、缩放、静音 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon-sm"
              variant="default"
              className="rounded-full cursor-pointer"
              aria-label={isPlaying ? "Pause" : "Play"}
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="size-3.5" />
              ) : (
                <Play className="size-3.5 translate-x-px" />
              )}
            </Button>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="xs"
              variant={loopRegion ? "default" : "outline"}
              className="cursor-pointer"
              title="在当前章节内循环播放"
              onClick={() => setLoopRegion((v) => !v)}
            >
              <Repeat className="size-3" />
              单章循环
            </Button>

            <Button
              type="button"
              size="xs"
              variant="outline"
              className="min-w-[44px] cursor-pointer font-mono"
              aria-label="切换倍速"
              onClick={() => {
                const next =
                  SPEEDS[(SPEEDS.indexOf(playbackRate as (typeof SPEEDS)[number]) + 1) % SPEEDS.length];
                setPlaybackRate(next);
                if (audioRef.current) audioRef.current.playbackRate = next;
              }}
            >
              {playbackRate}x
            </Button>

            <Button
              type="button"
              size="icon-xs"
              variant="outline"
              className="cursor-pointer"
              aria-label="缩小时间轴"
              disabled={zoom <= 1}
              onClick={() => setZoom((z) => Math.max(1, z - 1))}
            >
              <ZoomOut className="size-3" />
            </Button>
            <span className="w-6 text-center font-mono text-[11px] text-muted-foreground">
              {zoom}x
            </span>
            <Button
              type="button"
              size="icon-xs"
              variant="outline"
              className="cursor-pointer"
              aria-label="放大时间轴"
              disabled={zoom >= 3}
              onClick={() => setZoom((z) => Math.min(3, z + 1))}
            >
              <ZoomIn className="size-3" />
            </Button>

            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              className="cursor-pointer"
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? (
                <VolumeX className="size-3.5" />
              ) : (
                <Volume2 className="size-3.5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
