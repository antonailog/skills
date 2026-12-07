// 自建仿制：参考 https://bencho.dev/blocks/music-island，不是原作代码
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import "./bencho-music-island.css";

interface Track {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  initialTimeSec: number;
  eqColor: string;
  palette: {
    skyTop: string;
    skyBottom: string;
    peakMain: string;
    peakGlow: string;
    peakAccent: string;
    valley: string;
  };
}

const TRACKS: readonly Track[] = [
  {
    id: "soft-focus",
    title: "Soft Focus",
    artist: "Lumen Park",
    durationSec: 214, // 1:13 elapsed, -2:21 remaining
    initialTimeSec: 73,
    eqColor: "#fb4f7b",
    palette: {
      skyTop: "#4f86f7",
      skyBottom: "#56cfe1",
      peakMain: "#ff6b6b",
      peakGlow: "#ff9e7d",
      peakAccent: "#d9b8ff",
      valley: "#10b981",
    },
  },
  {
    id: "velvet-drift",
    title: "Velvet Drift",
    artist: "Solis & Maren",
    durationSec: 248,
    initialTimeSec: 46,
    eqColor: "#a78bfa",
    palette: {
      skyTop: "#1e1b4b",
      skyBottom: "#6366f1",
      peakMain: "#c084fc",
      peakGlow: "#f472b6",
      peakAccent: "#fde68a",
      valley: "#312e81",
    },
  },
  {
    id: "afterglow",
    title: "Afterglow",
    artist: "Kairo Field",
    durationSec: 196,
    initialTimeSec: 92,
    eqColor: "#fb923c",
    palette: {
      skyTop: "#0f766e",
      skyBottom: "#2dd4bf",
      peakMain: "#f97316",
      peakGlow: "#facc15",
      peakAccent: "#fed7aa",
      valley: "#115e59",
    },
  },
];

function formatElapsed(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function formatRemaining(elapsed: number, total: number): string {
  const rem = Math.max(0, Math.ceil(total - elapsed));
  const m = Math.floor(rem / 60);
  const r = rem % 60;
  return `-${m}:${String(r).padStart(2, "0")}`;
}

/** 轻量 SVG 封面图：复刻原站热成像感渐变山峦专辑图，零外链依赖 */
function AlbumCover({
  track,
  className,
}: {
  track: Track;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const { palette } = track;
  return (
    <svg
      viewBox="0 0 80 80"
      className={cn("block shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="42%" cy="56%" r="54%">
          <stop offset="0%" stopColor={palette.peakGlow} />
          <stop offset="48%" stopColor={palette.peakMain} />
          <stop offset="85%" stopColor={palette.peakAccent} />
          <stop offset="100%" stopColor={palette.skyBottom} stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id={`ridge-${uid}`} x1="0.2" y1="0.1" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="35%" stopColor={palette.peakGlow} />
          <stop offset="75%" stopColor={palette.peakMain} />
          <stop offset="100%" stopColor={palette.valley} />
        </linearGradient>
        <filter id={`blur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      <rect width="80" height="80" fill={`url(#sky-${uid})`} />
      <circle
        cx="38"
        cy="46"
        r="34"
        fill={`url(#glow-${uid})`}
        filter={`url(#blur-${uid})`}
      />
      <path
        d="M-6 78 L16 32 Q28 14 40 28 L52 18 Q62 12 72 34 L86 78 Z"
        fill={`url(#ridge-${uid})`}
        opacity="0.92"
      />
      <path
        d="M-4 82 C10 56, 22 44, 34 52 C46 60, 58 46, 84 62 L84 82 Z"
        fill={palette.valley}
        opacity="0.72"
      />
      <path
        d="M12 66 C26 42, 42 36, 56 48 C66 56, 74 52, 82 48"
        fill="none"
        stroke={palette.peakAccent}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.65"
        filter={`url(#blur-${uid})`}
      />
    </svg>
  );
}

/** 右侧 4 根粉红音律条 */
function EqualizerBars({
  playing,
  color,
  compact = false,
}: {
  playing: boolean;
  color: string;
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex items-center justify-center",
        compact ? "h-4 gap-[2.5px]" : "h-5 gap-[3px]",
      )}
    >
      {[0, 1, 2, 3].map((idx) => (
        <span
          key={idx}
          style={{
            backgroundColor: color,
            animationDelay: `${idx * 130}ms`,
          }}
          className={cn(
            "rounded-full transition-[height,opacity] duration-200",
            compact ? "w-[2.5px]" : "w-[3.5px]",
            playing
              ? `bencho-music-island-eq-bar bencho-music-island-eq-bar-${idx}`
              : compact
                ? "h-[4px] opacity-60"
                : "h-[5px] opacity-55",
          )}
        />
      ))}
    </div>
  );
}

const ISLAND_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 25,
  mass: 0.9,
};

export default function BenchoMusicIslandDemo() {
  const [expanded, setExpanded] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState<number>(
    TRACKS[0].initialTimeSec,
  );
  const [isScrubbing, setIsScrubbing] = useState(false);

  const track = TRACKS[trackIndex];
  const barRef = useRef<HTMLDivElement>(null);

  // 播放计时器
  useEffect(() => {
    if (!isPlaying || isScrubbing) return;
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= track.durationSec) {
          setTrackIndex((i) => (i + 1) % TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, isScrubbing, track.durationSec]);

  const switchTrack = useCallback((dir: -1 | 1) => {
    setTrackIndex((prev) => {
      const nextIdx = (prev + dir + TRACKS.length) % TRACKS.length;
      setCurrentTime(TRACKS[nextIdx].initialTimeSec);
      return nextIdx;
    });
    setIsPlaying(true);
  }, []);

  const updateScrub = useCallback(
    (clientX: number) => {
      const rect = barRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      setCurrentTime(Math.round(ratio * track.durationSec));
    },
    [track.durationSec],
  );

  const onScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    updateScrub(e.clientX);
  };

  const onScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    updateScrub(e.clientX);
  };

  const onScrubUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
  };

  const progressPct = Math.max(
    0,
    Math.min(100, (currentTime / track.durationSec) * 100),
  );

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-6 select-none">
      {/* 灵动岛容器 */}
      <div className="flex min-h-[196px] w-full items-center justify-center">
        <motion.div
          layout
          transition={ISLAND_SPRING}
          onClick={!expanded ? () => setExpanded(true) : undefined}
          style={{
            borderRadius: expanded ? 40 : 999,
          }}
          className={cn(
            "relative overflow-hidden bg-black text-white",
            "shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] ring-1 ring-white/[0.08]",
            expanded
              ? "w-full max-w-[332px] px-6 pt-5 pb-5"
              : "w-[208px] cursor-pointer px-3 py-2.5",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {expanded ? (
              <motion.div
                key="expanded"
                initial={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col"
              >
                {/* 顶部：封面 + 歌名/歌手 + 粉红音律条（点击封面/歌名可收起为药丸态） */}
                <div className="flex items-center gap-3.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setExpanded(false)}
                    title="收起为紧凑灵动岛"
                    aria-label="收起灵动岛"
                    className="group relative cursor-pointer overflow-hidden rounded-[13px] ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <AlbumCover track={track} className="size-[52px]" />
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none"
                  >
                    <div className="truncate text-[16.5px] font-semibold leading-snug tracking-[-0.015em] text-white">
                      {track.title}
                    </div>
                    <div className="mt-0.5 truncate text-[13.5px] leading-snug text-neutral-400">
                      {track.artist}
                    </div>
                  </button>

                  <div className="pr-1">
                    <EqualizerBars playing={isPlaying} color={track.eqColor} />
                  </div>
                </div>

                {/* 中部：已播时间 + 进度拖拽条 + 剩余时间 */}
                <div className="mt-4 flex items-center gap-2.5">
                  <span className="min-w-[30px] text-[12px] font-medium text-neutral-500 tabular-nums">
                    {formatElapsed(currentTime)}
                  </span>

                  <div
                    ref={barRef}
                    role="slider"
                    aria-label="Playback progress"
                    aria-valuemin={0}
                    aria-valuemax={track.durationSec}
                    aria-valuenow={currentTime}
                    tabIndex={0}
                    onPointerDown={onScrubDown}
                    onPointerMove={onScrubMove}
                    onPointerUp={onScrubUp}
                    onPointerCancel={onScrubUp}
                    className="group relative flex h-5 flex-1 cursor-pointer items-center touch-none"
                  >
                    <div
                      className={cn(
                        "w-full overflow-hidden rounded-full bg-white/20 transition-[height] duration-150",
                        isScrubbing ? "h-[8px]" : "h-[6px] group-hover:h-[7.5px]",
                      )}
                    >
                      <div
                        style={{ width: `${progressPct}%` }}
                        className="h-full rounded-full bg-white transition-[width] duration-100"
                      />
                    </div>
                  </div>

                  <span className="min-w-[34px] text-right text-[12px] font-medium text-neutral-500 tabular-nums">
                    {formatRemaining(currentTime, track.durationSec)}
                  </span>
                </div>

                {/* 底部：上一首 / 播放暂停 / 下一首 */}
                <div className="mt-3.5 flex items-center justify-center gap-11">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.84 }}
                    aria-label="Previous track"
                    onClick={() => switchTrack(-1)}
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/95 transition-colors hover:text-white"
                  >
                    <svg viewBox="0 0 20 20" className="size-[19px] fill-current" aria-hidden>
                      <path d="M14.35 4.25c.78-.46 1.75.1 1.75 1v9.5c0 .9-.97 1.46-1.75 1L6.2 11c-.76-.45-.76-1.55 0-2l8.15-4.75Z" />
                    </svg>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.86 }}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-white transition-colors hover:text-white/90"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isPlaying ? (
                        <motion.svg
                          key="pause"
                          initial={{ scale: 0.72, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.72, opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          viewBox="0 0 24 24"
                          className="size-[25px] fill-current"
                          aria-hidden
                        >
                          <rect x="5.5" y="4" width="4.6" height="16" rx="1.6" />
                          <rect x="13.9" y="4" width="4.6" height="16" rx="1.6" />
                        </motion.svg>
                      ) : (
                        <motion.svg
                          key="play"
                          initial={{ scale: 0.72, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.72, opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          viewBox="0 0 24 24"
                          className="size-[25px] translate-x-[1.5px] fill-current"
                          aria-hidden
                        >
                          <path d="M6.4 4.3c0-1.15 1.24-1.87 2.24-1.28l11.2 6.6c.97.57.97 1.99 0 2.56l-11.2 6.6c-1 .59-2.24-.13-2.24-1.28V4.3Z" />
                        </motion.svg>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.84 }}
                    aria-label="Next track"
                    onClick={() => switchTrack(1)}
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/95 transition-colors hover:text-white"
                  >
                    <svg viewBox="0 0 20 20" className="size-[19px] fill-current" aria-hidden>
                      <path d="M5.65 4.25c-.78-.46-1.75.1-1.75 1v9.5c0 .9.97 1.46 1.75 1L13.8 11c.76-.45.76-1.55 0-2L5.65 4.25Z" />
                    </svg>
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="compact"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <AlbumCover
                    track={track}
                    className="size-6 rounded-[7px] ring-1 ring-white/10"
                  />
                  <span className="truncate text-[13px] font-medium text-white/90">
                    {track.title}
                  </span>
                </div>
                <EqualizerBars
                  playing={isPlaying}
                  color={track.eqColor}
                  compact
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* 底部轻量切换胶囊：方便直接体验紧凑药丸态与展开态的弹簧形变 */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="inline-flex h-7 cursor-pointer items-center rounded-full border border-neutral-300/90 bg-white/90 px-3 text-xs font-medium text-neutral-600 shadow-2xs transition-colors hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900/90 dark:text-neutral-400 dark:hover:border-neutral-500 dark:hover:text-neutral-100"
      >
        {expanded ? "收起为紧凑灵动岛" : "展开灵动岛播放器"}
      </button>
    </div>
  );
}
