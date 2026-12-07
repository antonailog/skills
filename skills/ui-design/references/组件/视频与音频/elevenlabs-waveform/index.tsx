// 来源：https://raw.githubusercontent.com/elevenlabs/ui/main/apps/www/public/r/waveform.json（elevenlabs/ui，MIT）
// 移植说明：完整展示零依赖 Canvas 波形全家桶——AudioScrubber（联动离线音频拖拽寻道）、ScrollingWaveform、StaticWaveform（点击读数/边缘渐隐）与 MicrophoneWaveform（AI 呼吸处理态）。
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RefreshCw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  AudioScrubber,
  MicrophoneWaveform,
  ScrollingWaveform,
  StaticWaveform,
} from "./waveform";

function buildDemoWavAndPeaks(durationSec = 18, peakCount = 96) {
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

  const peaks = new Array<number>(peakCount).fill(0.15);
  const samplesPerPeak = Math.floor(numSamples / peakCount);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const phrase =
      0.35 +
      0.35 * Math.abs(Math.sin(t * 0.95)) +
      0.25 * Math.abs(Math.sin(t * 2.6 + 0.8)) +
      0.15 * Math.cos(t * 5.2);
    const tone =
      Math.sin(2 * Math.PI * 220 * t) * 0.5 +
      Math.sin(2 * Math.PI * 330 * t) * 0.3 +
      Math.sin(2 * Math.PI * 440 * t) * 0.2;
    const sample = Math.max(-1, Math.min(1, tone * phrase * 0.45));
    view.setInt16(offset, Math.round(sample * 32767), true);
    offset += 2;

    const bucket = Math.min(peakCount - 1, Math.floor(i / samplesPerPeak));
    const amp = Math.abs(sample) * 2.1;
    if (amp > peaks[bucket]) peaks[bucket] = Math.min(0.96, amp);
  }

  return {
    blob: new Blob([buffer], { type: "audio/wav" }),
    peaks,
    duration: durationSec,
  };
}

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const VARIANTS = [
  { key: "scrubber", label: "交互进度波形" },
  { key: "scrolling", label: "滚动波形" },
  { key: "static", label: "静态峰值" },
  { key: "processing", label: "AI 呼吸态" },
] as const;

type TabKey = (typeof VARIANTS)[number]["key"];

export default function ElevenLabsWaveformDemo() {
  const [tab, setTab] = useState<TabKey>("scrubber");

  // AudioScrubber state
  const demo = useMemo(() => buildDemoWavAndPeaks(18, 96), []);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(5.4);
  const [showHandle, setShowHandle] = useState(true);

  // ScrollingWaveform state
  const [scrollSpeed, setScrollSpeed] = useState(55);
  const [fadeEdges, setFadeEdges] = useState(true);

  // StaticWaveform state
  const [seed, setSeed] = useState(42);
  const [clickedBar, setClickedBar] = useState<{
    index: number;
    value: number;
  } | null>(null);

  // Processing state
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    const url = URL.createObjectURL(demo.blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [demo.blob]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (tab !== "scrubber" && !audio.paused) {
      audio.pause();
      setPlaying(false);
    }
  }, [tab]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        setCurrentTime(audio.currentTime);
        if (audio.ended) {
          setPlaying(false);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (Math.abs(audio.currentTime - currentTime) > 0.2) {
        audio.currentTime = currentTime;
      }
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const handleSeek = (nextTime: number) => {
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={tab}
        onChange={setTab}
        ariaLabel="波形模式"
      />

      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        className="hidden"
        onEnded={() => setPlaying(false)}
      />

      <div className="w-full rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        {tab === "scrubber" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="default"
                  className="rounded-full cursor-pointer"
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={togglePlay}
                >
                  {playing ? (
                    <Pause className="size-3.5" />
                  ) : (
                    <Play className="size-3.5 translate-x-px" />
                  )}
                </Button>
                <div>
                  <p className="text-sm font-medium">AudioScrubber</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {fmt(currentTime)} / {fmt(demo.duration)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                className="cursor-pointer"
                onClick={() => setShowHandle((v) => !v)}
              >
                {showHandle ? "隐藏圆点手柄" : "显示圆点手柄"}
              </Button>
            </div>

            <div className="rounded-lg border bg-muted/30 px-2 py-2">
              <AudioScrubber
                data={demo.peaks}
                currentTime={currentTime}
                duration={demo.duration}
                onSeek={handleSeek}
                showHandle={showHandle}
                barWidth={3}
                barGap={2}
                barRadius={2}
                height={88}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              点击或拖拽波形任意位置实时寻道，已播区域半透明着色区分
            </p>
          </div>
        )}

        {tab === "scrolling" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">ScrollingWaveform</p>
              <div className="flex items-center gap-1.5">
                {[
                  { label: "慢", speed: 28 },
                  { label: "中", speed: 55 },
                  { label: "快", speed: 95 },
                ].map((opt) => (
                  <Button
                    key={opt.label}
                    type="button"
                    size="xs"
                    variant={scrollSpeed === opt.speed ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setScrollSpeed(opt.speed)}
                  >
                    {opt.label}
                  </Button>
                ))}
                <Button
                  type="button"
                  size="xs"
                  variant={fadeEdges ? "secondary" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setFadeEdges((v) => !v)}
                >
                  边缘渐隐
                </Button>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 px-2 py-2">
              <ScrollingWaveform
                speed={scrollSpeed}
                barWidth={3}
                barGap={2}
                barRadius={2}
                fadeEdges={fadeEdges}
                fadeWidth={32}
                height={96}
              />
            </div>
          </div>
        )}

        {tab === "static" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">StaticWaveform</p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="xs"
                  variant={fadeEdges ? "secondary" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setFadeEdges((v) => !v)}
                >
                  边缘渐隐
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() => {
                    setSeed((s) => s + 17);
                    setClickedBar(null);
                  }}
                >
                  <RefreshCw className="size-3" />
                  换一组
                </Button>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 px-2 py-2">
              <StaticWaveform
                bars={64}
                seed={seed}
                barWidth={4}
                barGap={2}
                barRadius={2}
                fadeEdges={fadeEdges}
                height={96}
                onBarClick={(index, value) => setClickedBar({ index, value })}
              />
            </div>

            <p className="text-xs text-muted-foreground tabular-nums">
              {clickedBar
                ? `已点击第 ${clickedBar.index + 1} 根柱条 · 峰值 ${(clickedBar.value * 100).toFixed(0)}%`
                : "点击任意波形柱查看索引与振幅读数"}
            </p>
          </div>
        )}

        {tab === "processing" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-4 text-muted-foreground" />
                <p className="text-sm font-medium">MicrophoneWaveform · Processing</p>
              </div>
              <Button
                type="button"
                size="xs"
                variant={processing ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setProcessing((v) => !v)}
              >
                {processing ? "停止呼吸波" : "启动呼吸波"}
              </Button>
            </div>

            <div className="rounded-lg border bg-muted/30 px-2 py-2">
              <MicrophoneWaveform
                active={false}
                processing={processing}
                barWidth={4}
                barGap={2}
                barRadius={2}
                height={96}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              AI 语音处理中（processing）平滑居中呼吸波过渡效果，不依赖麦克风权限即可预览
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
