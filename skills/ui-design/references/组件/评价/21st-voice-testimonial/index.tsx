// 自建仿制：参考 https://21st.dev/@ayushmxxn/components/voice-testimonial，不是原作代码
// 还原特性：标题与浅灰副标题、纯黑 X 社交语音评价卡片网格（宽屏 4 列 / 卡片内自适应 2 列）、每卡内置可点击播放与拖拽/点击跳转进度的音频波形条、多卡互斥播放、底部渐变羽化遮罩与 Load More / Show Less 展开收起。

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  VOICE_TESTIMONIALS,
  VoicePreviewSynth,
  type VoiceTestimonialItem,
} from "./data";

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-4 shrink-0 fill-current", className)}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

type VoiceCardProps = {
  item: VoiceTestimonialItem;
  isPlaying: boolean;
  progress: number;
  pulseTick: number;
  onTogglePlay: (id: string) => void;
  onSeek: (id: string, ratio: number) => void;
};

function VoiceTestimonialCard({
  item,
  isPlaying,
  progress,
  pulseTick,
  onTogglePlay,
  onSeek,
}: VoiceCardProps) {
  const barCount = item.waveform.length;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#070709] p-4 text-white shadow-[0_8px_24px_rgb(0_0_0/0.16)] transition-colors hover:border-white/20">
      <div>
        {/* Card header: avatar + name/role + X logo */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={item.avatar}
              alt={item.name}
              width={40}
              height={40}
              draggable={false}
              className="size-10 shrink-0 rounded-full object-cover ring-1 ring-white/15"
            />
            <div className="min-w-0">
              <div className="truncate text-[13.5px] leading-tight font-medium text-white">
                {item.name}
              </div>
              <div className="mt-0.5 truncate text-[11.5px] leading-tight text-zinc-400">
                {item.role}
              </div>
            </div>
          </div>
          <span
            aria-label="Posted on X"
            className="mt-0.5 text-zinc-200/90"
          >
            <XBrandIcon className="size-3.5" />
          </span>
        </div>

        {/* Quote text */}
        <p className="mt-3.5 text-[12.5px] leading-[1.55] text-zinc-200/95">
          {item.quote}
        </p>
      </div>

      {/* White pill audio waveform bar */}
      <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#ededf0] px-2.5 py-2 text-zinc-900">
        <button
          type="button"
          onClick={() => onTogglePlay(item.id)}
          aria-label={
            isPlaying
              ? `Pause voice testimonial from ${item.name}`
              : `Play voice testimonial from ${item.name}`
          }
          aria-pressed={isPlaying}
          className={cn(
            "relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#111114] text-white transition-transform hover:scale-105 active:scale-95",
            isPlaying && "ring-2 ring-zinc-900/25 ring-offset-1 ring-offset-[#ededf0]",
          )}
        >
          {isPlaying ? (
            <Pause className="size-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 size-3.5 fill-current" />
          )}
        </button>

        {/* Interactive waveform */}
        <div
          role="slider"
          aria-label={`${item.name} audio progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          tabIndex={0}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(
              1,
              Math.max(0, (e.clientX - rect.left) / rect.width),
            );
            onSeek(item.id, ratio);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              onSeek(item.id, Math.min(1, progress + 0.1));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              onSeek(item.id, Math.max(0, progress - 0.1));
            }
          }}
          className="flex h-7 flex-1 cursor-pointer items-center justify-between gap-[2px] px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        >
          {item.waveform.map((baseHeight, idx) => {
            const barRatio = (idx + 0.5) / barCount;
            const isPlayed = progress > 0 && barRatio <= progress;
            const isNearHead =
              isPlaying && Math.abs(barRatio - progress) < 0.14;

            const dynamicFactor = isPlaying
              ? 0.72 +
                0.38 *
                  Math.abs(
                    Math.sin(pulseTick * 0.45 + idx * 0.65),
                  )
              : 1;
            const heightPct = Math.min(
              100,
              Math.max(18, Math.round(baseHeight * dynamicFactor * 100)),
            );

            return (
              <span
                key={idx}
                style={{ height: `${heightPct}%` }}
                className={cn(
                  "w-[2px] rounded-full transition-[height,background-color] duration-150",
                  isNearHead
                    ? "bg-[#09090b]"
                    : isPlayed
                      ? "bg-[#18181b]"
                      : progress > 0
                        ? "bg-zinc-400"
                        : "bg-[#27272a]",
                )}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default function VoiceTestimonialDemo() {
  const [expanded, setExpanded] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [pulseTick, setPulseTick] = useState(0);

  const synthRef = useRef<VoicePreviewSynth | null>(null);

  useEffect(() => {
    const synth = new VoicePreviewSynth();
    synthRef.current = synth;
    return () => synth.dispose();
  }, []);

  // Playback progress loop for currently playing card
  useEffect(() => {
    if (!playingId) {
      synthRef.current?.stop();
      return;
    }

    const activeItem = VOICE_TESTIMONIALS.find((t) => t.id === playingId);
    if (!activeItem) return;

    synthRef.current?.start(activeItem.baseFreq);

    const stepMs = 80;
    const timer = window.setInterval(() => {
      setPulseTick((t) => t + 1);
      setProgressMap((prev) => {
        const current = prev[playingId] ?? 0;
        const next = current + stepMs / (activeItem.duration * 1000);
        if (next >= 1) {
          setPlayingId(null);
          return { ...prev, [playingId]: 0 };
        }
        return { ...prev, [playingId]: next };
      });
    }, stepMs);

    return () => {
      window.clearInterval(timer);
      synthRef.current?.stop();
    };
  }, [playingId]);

  const handleTogglePlay = (id: string) => {
    if (playingId === id) {
      setPlayingId(null);
      return;
    }
    setProgressMap((prev) => ({
      ...prev,
      [id]: prev[id] && prev[id] < 0.98 ? prev[id] : 0,
    }));
    setPlayingId(id);
  };

  const handleSeek = (id: string, ratio: number) => {
    setProgressMap((prev) => ({ ...prev, [id]: ratio }));
    if (playingId !== id) {
      setPlayingId(id);
    }
  };

  const visibleItems = expanded
    ? VOICE_TESTIMONIALS
    : VOICE_TESTIMONIALS.slice(0, 8);

  return (
    <section
      aria-label="Voice testimonials"
      className="@container w-full rounded-2xl bg-background px-3 py-4 sm:px-4"
    >
      {/* Heading */}
      <div className="mx-auto mb-6 max-w-md text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground @min-[680px]:text-3xl">
          Read what people are saying
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground/75 @min-[680px]:text-[13px]">
          Dummy feedback from virtual customers
          <br />
          using our component library.
        </p>
      </div>

      {/* Cards grid with bottom fade mask when collapsed */}
      <div className="relative">
        <motion.div
          layout
          className={cn(
            "grid grid-cols-1 gap-3.5 @min-[460px]:grid-cols-2 @min-[880px]:grid-cols-4",
            !expanded && "max-h-[470px] overflow-hidden @min-[880px]:max-h-[430px]",
          )}
        >
          {visibleItems.map((item) => (
            <VoiceTestimonialCard
              key={item.id}
              item={item}
              isPlaying={playingId === item.id}
              progress={progressMap[item.id] ?? 0}
              pulseTick={pulseTick}
              onTogglePlay={handleTogglePlay}
              onSeek={handleSeek}
            />
          ))}
        </motion.div>

        {/* Bottom gradient fade overlay matching original */}
        {!expanded && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/85 to-transparent"
          />
        )}
      </div>

      {/* Load More / Show Less */}
      <div className="relative z-10 mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="cursor-pointer rounded-lg bg-zinc-200/85 px-5 py-2 text-[13px] font-medium text-zinc-800 shadow-2xs transition-colors hover:bg-zinc-300/85 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          {expanded ? "Show Less" : "Load More"}
        </button>
      </div>
    </section>
  );
}
