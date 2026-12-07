// 自建仿制：参考 https://bencho.dev/blocks/stories，不是原作代码
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface StorySlide {
  id: string;
  tag: string;
  lines: [string, string];
  durationSec?: number;
  art: () => React.ReactNode;
}

function MountainDay1Art() {
  return (
    <svg
      viewBox="0 0 360 540"
      className="h-full w-full object-cover"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bs-sky-1" x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#041816" />
          <stop offset="48%" stopColor="#0a2e2c" />
          <stop offset="100%" stopColor="#1f3b3b" />
        </linearGradient>
        <linearGradient id="bs-peak-1" x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#f4f8fb" />
          <stop offset="38%" stopColor="#dbe4ec" />
          <stop offset="72%" stopColor="#9aa7b3" />
          <stop offset="100%" stopColor="#5c6972" />
        </linearGradient>
        <linearGradient id="bs-ridge-shadow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#95adc0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#2e404e" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="bs-mist-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b9c3cc" stopOpacity="0" />
          <stop offset="55%" stopColor="#858c8f" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1e2420" stopOpacity="0.92" />
        </linearGradient>
        <radialGradient id="bs-glow-1" cx="28%" cy="28%" r="48%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id="bs-grain-1" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.09" />
          </feComponentTransfer>
        </filter>
        <filter id="bs-soft-1" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      <rect width="360" height="540" fill="url(#bs-sky-1)" />
      <rect width="360" height="540" fill="url(#bs-glow-1)" />

      {/* Main Himalayan Snow Peak */}
      <path
        d="M -20 198 L 32 146 L 62 108 L 78 104 L 110 132 L 146 154 L 194 218 L 245 256 L 315 292 L 380 330 L 380 540 L -20 540 Z"
        fill="url(#bs-peak-1)"
      />
      {/* Snow Ridge Facets & Crevasses */}
      <path
        d="M 66 108 L 54 166 L 24 238 L 78 214 L 106 278 L 138 228 L 188 308 L 208 242 L 146 154 L 108 132 Z"
        fill="url(#bs-ridge-shadow)"
      />
      <path
        d="M 68 112 L 92 178 L 122 252 M 112 148 L 154 242 M 170 202 L 222 296 M 44 162 L 66 248 M 228 248 L 278 338"
        stroke="#6b8194"
        strokeWidth="3.5"
        strokeOpacity="0.34"
        fill="none"
        strokeLinecap="round"
        filter="url(#bs-soft-1)"
      />
      {/* Warm alpenglow streaks */}
      <path
        d="M 14 214 L 46 272 M 66 196 L 86 276 M 248 272 L 288 340"
        stroke="#c99588"
        strokeWidth="6"
        strokeOpacity="0.22"
        fill="none"
        filter="url(#bs-soft-1)"
      />

      {/* Mountain Hut & Nepali Pennant Flag */}
      <g opacity="0.88" filter="url(#bs-soft-1)">
        <line x1="190" y1="334" x2="190" y2="394" stroke="#6c5e58" strokeWidth="2.4" />
        <path d="M 191 336 L 214 352 L 198 354 L 216 371 L 191 369 Z" fill="#b42934" />
        <circle cx="197" cy="349" r="2.2" fill="#f2e6e6" />
        <circle cx="197" cy="362" r="2.4" fill="#f2e6e6" />
        <path d="M 192 406 L 210 384 L 278 398 L 284 446 L 192 444 Z" fill="#3a4a39" />
        <path d="M 209 384 L 278 398 L 268 408 L 201 394 Z" fill="#293d30" />
        <rect x="234" y="410" width="24" height="16" rx="2" fill="#8b4236" opacity="0.65" />
      </g>

      {/* Atmospheric Cloud Mist & Ground Depth */}
      <rect width="360" height="540" fill="url(#bs-mist-1)" />
      <ellipse cx="145" cy="480" rx="230" ry="110" fill="#18211b" opacity="0.72" filter="url(#bs-soft-1)" />
      <rect width="360" height="540" filter="url(#bs-grain-1)" />
    </svg>
  );
}

function SunriseRidgeDay2Art() {
  return (
    <svg
      viewBox="0 0 360 540"
      className="h-full w-full object-cover"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bs-sky-2" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#191c34" />
          <stop offset="42%" stopColor="#5e3a4b" />
          <stop offset="72%" stopColor="#d47a57" />
          <stop offset="100%" stopColor="#f0bd85" />
        </linearGradient>
        <radialGradient id="bs-sun-2" cx="68%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#fff3d1" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#f8ae68" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f8ae68" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bs-mtn-2a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f3744" />
          <stop offset="100%" stopColor="#1b1823" />
        </linearGradient>
        <linearGradient id="bs-mtn-2b" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#d98c68" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#261d24" />
        </linearGradient>
        <filter id="bs-grain-2" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.08" />
          </feComponentTransfer>
        </filter>
      </defs>

      <rect width="360" height="540" fill="url(#bs-sky-2)" />
      <rect width="360" height="540" fill="url(#bs-sun-2)" />

      {/* Distant backlit ridges */}
      <path d="M -10 295 L 72 224 L 148 260 L 238 192 L 325 256 L 375 232 L 375 540 L -10 540 Z" fill="url(#bs-mtn-2b)" />
      {/* Sunlit crest highlight */}
      <path d="M 238 192 L 266 244 L 325 256 L 375 232 L 375 268 L 285 280 L 238 192 Z" fill="#ffd9a8" opacity="0.28" />
      {/* Foreground ridge silhouette */}
      <path d="M -15 352 L 88 286 L 176 348 L 282 310 L 375 362 L 375 540 L -15 540 Z" fill="url(#bs-mtn-2a)" />
      {/* Mist ribbon */}
      <ellipse cx="180" cy="346" rx="220" ry="38" fill="#f7c89c" opacity="0.18" />
      <rect width="360" height="540" filter="url(#bs-grain-2)" />
    </svg>
  );
}

function CloudSeaDay3Art() {
  return (
    <svg
      viewBox="0 0 360 540"
      className="h-full w-full object-cover"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bs-sky-3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e1b2c" />
          <stop offset="45%" stopColor="#264766" />
          <stop offset="80%" stopColor="#779ab5" />
          <stop offset="100%" stopColor="#cddae4" />
        </linearGradient>
        <linearGradient id="bs-cloud-3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef5fa" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#8ba5bc" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#1b2a38" stopOpacity="0.95" />
        </linearGradient>
        <filter id="bs-blur-3" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="bs-grain-3" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.08" />
          </feComponentTransfer>
        </filter>
      </defs>

      <rect width="360" height="540" fill="url(#bs-sky-3)" />
      {/* Distant summit islands piercing clouds */}
      <path d="M 45 256 L 118 164 L 178 232 L 245 148 L 320 248 L 320 340 L 45 340 Z" fill="#1e344b" opacity="0.85" />
      <path d="M 118 164 L 146 218 L 112 228 Z M 245 148 L 284 226 L 238 220 Z" fill="#d9e7f3" opacity="0.52" />

      {/* Layered cloud sea */}
      <g filter="url(#bs-blur-3)">
        <ellipse cx="75" cy="300" rx="145" ry="52" fill="#edf4fa" opacity="0.72" />
        <ellipse cx="265" cy="290" rx="155" ry="56" fill="#dce9f3" opacity="0.76" />
        <ellipse cx="170" cy="340" rx="200" ry="64" fill="#c7d8e6" opacity="0.8" />
      </g>
      <rect y="310" width="360" height="230" fill="url(#bs-cloud-3)" />
      {/* Foreground dark rock outcrop */}
      <path d="M -20 420 L 95 372 L 190 432 L 380 398 L 380 540 L -20 540 Z" fill="#131e28" opacity="0.9" />
      <rect width="360" height="540" filter="url(#bs-grain-3)" />
    </svg>
  );
}

const STORIES: StorySlide[] = [
  {
    id: "day-1",
    tag: "Day 1",
    lines: ["Up to 4,130 m,", "where the air thins."],
    art: MountainDay1Art,
  },
  {
    id: "day-2",
    tag: "Day 2",
    lines: ["First light breaks", "across the ridge."],
    art: SunriseRidgeDay2Art,
  },
  {
    id: "day-3",
    tag: "Day 3",
    lines: ["Above the cloud sea,", "silence settles in."],
    art: CloudSeaDay3Art,
  },
];

const DURATIONS = [2, 3, 5] as const;

export default function BenchoStoriesCarouselDemo() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHolding, setIsHolding] = useState(false);
  const [durationSec, setDurationSec] = useState<(typeof DURATIONS)[number]>(3);

  const progressRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const pointerDownTimeRef = useRef<number>(0);
  const didHoldRef = useRef(false);

  const active = !isPlaying || isHolding;

  const goTo = useCallback((nextIdx: number, dir: 1 | -1) => {
    setDirection(dir);
    setIndex((nextIdx + STORIES.length) % STORIES.length);
    progressRef.current = 0;
    setProgress(0);
    lastFrameRef.current = null;
  }, []);

  const handleNext = useCallback(() => {
    goTo(index + 1, 1);
  }, [goTo, index]);

  const handlePrev = useCallback(() => {
    if (progressRef.current > 0.25) {
      progressRef.current = 0;
      setProgress(0);
      lastFrameRef.current = null;
      return;
    }
    goTo(index - 1, -1);
  }, [goTo, index]);

  const handleReplay = useCallback(() => {
    goTo(0, 1);
    setIsPlaying(true);
  }, [goTo]);

  useEffect(() => {
    if (active) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const durationMs = durationSec * 1000;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(now - lastFrameRef.current, 100);
      lastFrameRef.current = now;
      progressRef.current += dt / durationMs;

      if (progressRef.current >= 1) {
        progressRef.current = 0;
        setProgress(0);
        setDirection(1);
        setIndex((prev) => (prev + 1) % STORIES.length);
        lastFrameRef.current = now;
      } else {
        setProgress(progressRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, durationSec, index]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    pointerDownTimeRef.current = performance.now();
    didHoldRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true;
      setIsHolding(true);
    }, 150);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    const elapsed = performance.now() - pointerDownTimeRef.current;
    const wasHold = didHoldRef.current || elapsed >= 220;
    setIsHolding(false);
    didHoldRef.current = false;

    if (!wasHold) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.35) {
        handlePrev();
      } else {
        handleNext();
      }
    }
  };

  const handlePointerCancel = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
    didHoldRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === " ") {
      e.preventDefault();
      setIsPlaying((p) => !p);
    }
  };

  const currentStory = STORIES[index];
  const ArtComponent = currentStory.art;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* Main Stories Card */}
      <motion.div
        role="region"
        aria-roledescription="carousel"
        aria-label="Stories 轮播"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        animate={{ scale: isHolding ? 0.985 : 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className={cn(
          "relative aspect-[2/3] w-full max-w-[292px] cursor-pointer overflow-hidden rounded-[26px] bg-neutral-950 select-none",
          "shadow-[0_22px_50px_-14px_rgba(0,0,0,0.36)] ring-1 ring-black/10 outline-none",
          "focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:ring-white/10 dark:focus-visible:ring-white",
        )}
      >
        {/* Full-bleed Slide Artwork */}
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={currentStory.id}
            custom={direction}
            initial={{ opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <ArtComponent />
          </motion.div>
        </AnimatePresence>

        {/* Top subtle vignette for segment visibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />

        {/* Top Segmented Progress Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center gap-1.5 px-4 pt-4">
          {STORIES.map((slide, i) => {
            const fill = i < index ? 1 : i === index ? progress : 0;
            return (
              <div
                key={slide.id}
                className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/30"
              >
                <div
                  className="h-full w-full origin-left rounded-full bg-white"
                  style={{ transform: `scaleX(${fill})` }}
                />
              </div>
            );
          })}
        </div>

        {/* Holding / Paused subtle indicator */}
        <AnimatePresence>
          {(isHolding || !isPlaying) && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none absolute top-7 right-4 z-20 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-md"
            >
              <Pause className="size-2.5 fill-current" />
              {isHolding ? "按住暂停" : "已暂停"}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Progressive Blur Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44%] backdrop-blur-[14px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 42%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 42%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[50%] bg-gradient-to-t from-black/72 via-black/26 to-transparent"
        />

        {/* Bottom Tag Pill & Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentStory.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-start gap-2.5"
            >
              <span className="inline-flex items-center rounded-full bg-white/22 px-3 py-1 text-[12px] leading-none font-medium text-white/95 ring-1 ring-white/20 ring-inset backdrop-blur-md">
                {currentStory.tag}
              </span>
              <p className="text-[20px] leading-[1.22] font-medium tracking-[-0.02em] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.25)]">
                {currentStory.lines[0]}
                <br />
                {currentStory.lines[1]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Inner specular hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[26px] ring-1 ring-white/14 ring-inset"
        />
      </motion.div>

      {/* Subtle Controls Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? "暂停播放" : "开始播放"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 fill-current" />}
          {isPlaying ? "暂停" : "播放"}
        </button>

        <button
          type="button"
          onClick={handleReplay}
          aria-label="重放"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>

        <div
          role="group"
          aria-label="单帧时长"
          className="inline-flex items-center rounded-full border border-neutral-300 bg-white p-0.5 shadow-xs dark:border-neutral-700 dark:bg-neutral-900"
        >
          {DURATIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setDurationSec(sec)}
              className={cn(
                "cursor-pointer rounded-full px-2 py-1 text-[11px] font-medium transition-colors",
                durationSec === sec
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
              )}
            >
              {sec}.0s
            </button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
        点按左 / 右区域切页 · 长按卡片暂停
      </p>
    </div>
  );
}
