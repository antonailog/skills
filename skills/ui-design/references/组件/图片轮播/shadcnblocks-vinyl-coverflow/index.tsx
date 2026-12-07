// 自建仿制：参考 https://www.shadcnblocks.com/block/coverflow7，不是原作代码
import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { cn } from "@/lib/utils";
import "./vinyl.css";

interface VinylAlbum {
  id: string;
  title: string;
  artist: string;
  year: number;
  labelTint: string;
  art: () => React.ReactNode;
}

function HeadphonesSunsetArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-0" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cf3d4e" />
          <stop offset="48%" stopColor="#431540" />
          <stop offset="100%" stopColor="#140c29" />
        </linearGradient>
        <radialGradient id="vc-sun-0" cx="25%" cy="68%" r="48%">
          <stop offset="0%" stopColor="#ff9a2e" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ff9a2e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-0)" />
      <rect width="240" height="240" fill="url(#vc-sun-0)" />
      {/* Silhouette with glowing headphones */}
      <path d="M 96 240 C 100 185 118 164 138 158 C 166 146 178 122 174 88 C 170 50 144 36 116 40 C 86 44 68 72 74 106 C 78 130 92 150 90 178 L 76 240 Z" fill="#120c1f" />
      <path d="M 98 106 C 98 62 126 36 154 46" stroke="#ff7c3a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="144" cy="112" rx="22" ry="28" fill="#1f1433" stroke="#ff6b3d" strokeWidth="3.5" />
    </svg>
  );
}

function BlackPantherArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b5b7ba" />
          <stop offset="55%" stopColor="#727579" />
          <stop offset="100%" stopColor="#35373a" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-1)" />
      {/* Motion blur streaks */}
      <g opacity="0.22" stroke="#ffffff" strokeWidth="3">
        <line x1="0" y1="158" x2="240" y2="138" />
        <line x1="0" y1="176" x2="240" y2="156" />
        <line x1="0" y1="196" x2="240" y2="178" />
      </g>
      {/* Panther head silhouette */}
      <path
        d="M 240 94 C 210 92 184 88 160 80 L 146 66 C 142 74 140 82 142 90 C 122 98 104 114 96 130 C 90 142 98 154 116 156 C 136 158 152 154 164 166 C 176 178 184 202 186 240 L 240 240 Z"
        fill="#141517"
      />
      <ellipse cx="136" cy="116" rx="4.5" ry="2.6" fill="#d8dbde" transform="rotate(-10 136 116)" />
    </svg>
  );
}

function VintageCoupeArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#262729" />
          <stop offset="50%" stopColor="#121315" />
          <stop offset="100%" stopColor="#050506" />
        </linearGradient>
        <radialGradient id="vc-flare-2" cx="62%" cy="34%" r="36%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-2)" />
      {/* Glossy classic car roof and fender */}
      <path d="M 10 164 C 46 112 96 84 164 82 L 240 86 L 240 240 L 10 240 Z" fill="#1b1c1f" />
      <path d="M 38 148 C 72 104 116 88 170 88 L 166 132 L 42 152 Z" fill="#cfd3d8" opacity="0.45" />
      <path d="M 14 170 C 66 146 138 140 236 156" stroke="#eceff2" strokeWidth="4" fill="none" opacity="0.72" />
      <circle cx="96" cy="198" r="34" fill="#090a0c" stroke="#c8ccd0" strokeWidth="5" />
      <circle cx="96" cy="198" r="14" fill="#d7dbdf" opacity="0.6" />
      <rect width="240" height="240" fill="url(#vc-flare-2)" />
    </svg>
  );
}

function BackSeatNoirArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-3" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#35373b" />
          <stop offset="48%" stopColor="#17181b" />
          <stop offset="100%" stopColor="#060608" />
        </linearGradient>
        <radialGradient id="vc-flash-3" cx="84%" cy="20%" r="48%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="28%" stopColor="#d9dde0" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vc-beam-3" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="vc-grain-3" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.09" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-3)" />
      {/* Noir diagonal venetian / windshield light bands */}
      <polygon points="0,12 185,0 130,148 0,132" fill="url(#vc-beam-3)" />
      <polygon points="150,0 240,0 240,95 110,160" fill="#ffffff" opacity="0.1" />
      {/* Back-seat chrome & leather horizon */}
      <path d="M 0 134 Q 120 118 240 138 L 240 240 L 0 240 Z" fill="#0d0e10" />
      <path d="M 0 134 Q 120 118 240 138" stroke="#c8ccd2" strokeWidth="1.5" fill="none" opacity="0.45" />
      {/* High-contrast noir profile silhouette (side-lit chiaroscuro, no cartoon features) */}
      <path
        d="M 46 240 C 56 184 82 158 122 156 C 160 156 188 182 198 240 Z"
        fill="#08090b"
      />
      <path d="M 108 156 L 136 156 L 148 206 L 114 186 Z" fill="#eceef1" opacity="0.92" />
      <path d="M 119 162 L 132 164 L 141 214 L 126 210 Z" fill="#141518" />
      {/* Sculpted silhouette head with sharp rim light */}
      <path
        d="M 118 62 C 142 62 158 80 156 106 C 155 126 144 144 128 148 C 110 152 94 136 94 112 C 94 82 100 62 118 62 Z"
        fill="#141518"
      />
      <path
        d="M 124 63 C 145 66 158 83 156 106 C 154 125 144 141 130 146 C 140 132 142 114 140 94 C 138 78 132 69 124 63 Z"
        fill="#f0f2f5"
        opacity="0.88"
      />
      {/* Paparazzi flash flare & lens streak */}
      <rect width="240" height="240" fill="url(#vc-flash-3)" />
      <line x1="164" y1="48" x2="236" y2="48" stroke="#ffffff" strokeWidth="1.5" opacity="0.55" />
      <line x1="202" y1="14" x2="202" y2="82" stroke="#ffffff" strokeWidth="1.2" opacity="0.4" />
      <rect width="240" height="240" filter="url(#vc-grain-3)" />
    </svg>
  );
}

function RibbonPortraitArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8d9db" />
          <stop offset="100%" stopColor="#b0b2b6" />
        </linearGradient>
        <filter id="vc-blur-4">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-4)" />
      {/* Minimal editorial portrait */}
      <g filter="url(#vc-blur-4)">
        <path d="M 52 240 C 64 196 90 184 120 184 C 150 184 176 196 188 240 Z" fill="#4f5155" />
        <rect x="104" y="156" width="32" height="36" fill="#6f7176" />
        <ellipse cx="120" cy="116" rx="38" ry="50" fill="#828489" />
        <path d="M 78 104 C 78 60 98 44 120 44 C 142 44 162 60 162 104 L 154 114 C 148 86 136 80 120 80 C 104 80 92 86 86 114 Z" fill="#18191b" />
      </g>
      {/* Crisp white motion ribbon across eyes */}
      <path d="M 78 112 C 110 100 176 102 240 108 L 240 124 C 174 118 110 116 78 124 Z" fill="#fafbfc" />
      <path d="M 78 118 C 112 126 168 124 196 116" stroke="#ffffff" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.92" />
    </svg>
  );
}

function WhiteTigerArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-5" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#46484b" />
          <stop offset="55%" stopColor="#1b1c1f" />
          <stop offset="100%" stopColor="#0a0a0c" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-5)" />
      {/* Blurred white tiger profile */}
      <path
        d="M 10 240 L 10 104 C 24 80 46 66 76 68 C 118 72 152 106 178 150 L 216 240 Z"
        fill="#d5d8dc"
        opacity="0.82"
      />
      <g stroke="#222428" strokeWidth="7" strokeLinecap="round" opacity="0.58">
        <path d="M 38 92 Q 70 104 94 128" fill="none" />
        <path d="M 28 122 Q 72 132 108 164" fill="none" />
        <path d="M 24 156 Q 76 166 122 204" fill="none" />
        <path d="M 48 192 Q 86 202 118 232" fill="none" />
      </g>
      <g stroke="#ffffff" strokeWidth="2.5" opacity="0.22">
        <line x1="70" y1="112" x2="228" y2="132" />
        <line x1="82" y1="138" x2="232" y2="162" />
        <line x1="74" y1="168" x2="224" y2="196" />
      </g>
    </svg>
  );
}

function MidnightPortraitArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="vc-art-6" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26282c" />
          <stop offset="55%" stopColor="#0f1012" />
          <stop offset="100%" stopColor="#050506" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" fill="url(#vc-art-6)" />
      <circle cx="118" cy="112" r="72" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" />
      <circle cx="118" cy="112" r="46" fill="#d8dbe0" opacity="0.88" />
      <path d="M 20 240 C 36 174 70 152 118 152 C 166 152 200 174 216 240 Z" fill="#090a0c" />
      <path d="M 118 66 A 46 46 0 0 0 118 158 Z" fill="#101114" opacity="0.85" />
    </svg>
  );
}

const ALBUMS: VinylAlbum[] = [
  {
    id: "after-hours",
    title: "After Hours",
    artist: "Nora Vance",
    year: 1974,
    labelTint: "#c8484f",
    art: HeadphonesSunsetArt,
  },
  {
    id: "velvet-prowl",
    title: "Velvet Prowl",
    artist: "Miles Corben",
    year: 1971,
    labelTint: "#7c8085",
    art: BlackPantherArt,
  },
  {
    id: "silver-fender",
    title: "Silver Fender",
    artist: "The Late Shift",
    year: 1969,
    labelTint: "#3a3d42",
    art: VintageCoupeArt,
  },
  {
    id: "back-seat",
    title: "Back Seat",
    artist: "Carl Avery",
    year: 1968,
    labelTint: "#2e3034",
    art: BackSeatNoirArt,
  },
  {
    id: "white-ribbon",
    title: "White Ribbon",
    artist: "Claire Moreau",
    year: 1973,
    labelTint: "#b8babd",
    art: RibbonPortraitArt,
  },
  {
    id: "ghost-stripe",
    title: "Ghost Stripe",
    artist: "Taro Sato",
    year: 1976,
    labelTint: "#5a5d62",
    art: WhiteTigerArt,
  },
  {
    id: "monochrome-study",
    title: "Nocturne IV",
    artist: "Julian Reed",
    year: 1970,
    labelTint: "#202226",
    art: MidnightPortraitArt,
  },
];

export default function ShadcnblocksVinylCoverflowDemo() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const dragStartRef = useRef<{ x: number; moved: boolean } | null>(null);

  const selectIndex = useCallback((next: number) => {
    setActiveIndex(((next % ALBUMS.length) + ALBUMS.length) % ALBUMS.length);
  }, []);

  const handlePrev = useCallback(() => {
    selectIndex(activeIndex - 1);
  }, [activeIndex, selectIndex]);

  const handleNext = useCallback(() => {
    selectIndex(activeIndex + 1);
  }, [activeIndex, selectIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = { x: e.clientX, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 48) {
      dragStartRef.current.moved = true;
      dragStartRef.current.x = e.clientX;
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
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

  const current = ALBUMS[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="黑胶唱片 3D Coverflow"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-neutral-200/90 bg-white px-4 py-6 shadow-xs outline-none sm:px-6 sm:py-7",
        "focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus-visible:ring-white",
      )}
    >
      {/* Editorial Header */}
      <div className="mb-5 px-2 sm:mb-6 sm:px-4">
        <h3 className="text-[22px] leading-tight font-bold tracking-[-0.03em] text-neutral-950 sm:text-[26px] dark:text-neutral-50">
          Vinyl Record Cover Flow
        </h3>
        <p className="mt-1.5 max-w-[295px] text-[12px] leading-[1.55] text-neutral-500 dark:text-neutral-400">
          Pull a record from the sleeve. Our staff picks for the week, pressed on heavyweight vinyl.
        </p>
      </div>

      {/* 3D Coverflow Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto flex h-[220px] w-full cursor-grab items-center justify-center select-none active:cursor-grabbing sm:h-[246px]"
        style={{ perspective: "1050px" }}
      >
        {ALBUMS.map((album, idx) => {
          const offset = idx - activeIndex;
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;
          const visible = absOffset <= 3;

          // Asymmetric spacing: right side clears space for the protruding spinning vinyl record
          let x = 0;
          if (isActive) {
            x = -34;
          } else if (offset < 0) {
            x = -126 + (offset + 1) * 76;
          } else {
            x = 148 + (offset - 1) * 76;
          }

          const rotateY = isActive ? 0 : offset < 0 ? 22 + Math.min(absOffset - 1, 2) * 5 : -(22 + Math.min(absOffset - 1, 2) * 5);
          const scale = isActive ? 1 : Math.max(0.72, 0.85 - (absOffset - 1) * 0.06);
          const zIndex = isActive ? 30 : 20 - absOffset;
          const ArtComponent = album.art;

          return (
            <motion.div
              key={album.id}
              initial={false}
              animate={{
                x,
                scale,
                rotateY,
                opacity: visible ? 1 : 0,
              }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
                mass: 0.9,
              }}
              style={{
                zIndex,
                transformStyle: "preserve-3d",
                pointerEvents: visible ? "auto" : "none",
              }}
              className="absolute flex items-center justify-center"
            >
              {/* Protruding Spinning Vinyl Record (slides out behind active sleeve) */}
              <motion.div
                initial={false}
                animate={{
                  x: isActive ? (isPlaying ? 84 : 62) : 0,
                  scale: isActive ? 0.94 : 0.78,
                  opacity: isActive ? 1 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 25,
                }}
                aria-hidden="true"
                className="pointer-events-none absolute size-[176px] sm:size-[194px]"
                style={{ zIndex: 0 }}
              >
                <div
                  data-playing={isActive && isPlaying ? "true" : "false"}
                  className="shadcnblocks-vinyl-coverflow-disc relative flex size-full items-center justify-center rounded-full shadow-[0_14px_30px_rgba(0,0,0,0.34)]"
                  style={{
                    background:
                      "repeating-radial-gradient(circle at center, #0e0e10 0px, #0e0e10 2px, #1c1d20 2.5px, #0b0b0d 4px)",
                  }}
                >
                  {/* Specular vinyl light sheen */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.14) 24deg, transparent 58deg, transparent 180deg, rgba(255,255,255,0.12) 208deg, transparent 244deg)",
                    }}
                  />
                  {/* Outer lip */}
                  <div className="absolute inset-[2px] rounded-full ring-1 ring-white/10" />
                  {/* Inner run-out groove ring */}
                  <div className="absolute size-[44%] rounded-full border border-white/8 bg-[#0c0c0e]/70" />
                  {/* Center miniature album cover round label */}
                  <div
                    className="relative size-[36%] overflow-hidden rounded-full ring-2 ring-black/60"
                    style={{ backgroundColor: album.labelTint }}
                  >
                    <ArtComponent />
                    <div className="absolute inset-0 m-auto size-2.5 rounded-full bg-neutral-950 ring-1 ring-white/40" />
                  </div>
                </div>
              </motion.div>

              {/* Album Sleeve Card */}
              <button
                type="button"
                onClick={() => {
                  if (isActive) {
                    setIsPlaying((p) => !p);
                  } else {
                    selectIndex(idx);
                  }
                }}
                aria-label={
                  isActive
                    ? `${album.title}（点击${isPlaying ? "暂停" : "播放"}黑胶）`
                    : `切换到 ${album.title}`
                }
                className={cn(
                  "relative z-10 size-[176px] cursor-pointer overflow-hidden rounded-[4px] bg-neutral-900 transition-shadow sm:size-[194px]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white",
                  isActive
                    ? "shadow-[0_18px_36px_-10px_rgba(0,0,0,0.42)] ring-1 ring-black/15"
                    : "shadow-[0_10px_24px_-8px_rgba(0,0,0,0.28)] brightness-[0.94] hover:brightness-100",
                )}
              >
                <ArtComponent />
                {/* Subtle vinyl sleeve crease highlight along right opening edge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-gradient-to-l from-black/28 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 ring-1 ring-white/10 ring-inset"
                />
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Track Metadata & Playback Controls */}
      <div className="mt-4 flex flex-col items-center text-center">
        <div className="h-[40px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
            >
              <p className="text-[15px] leading-snug font-semibold tracking-[-0.01em] text-neutral-950 dark:text-neutral-50">
                {current.title}
              </p>
              <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
                {current.artist} · {current.year}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-3 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="上一张唱片"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <SkipBack className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "暂停播放" : "开始播放"}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 dark:bg-white dark:text-neutral-950"
          >
            {isPlaying ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4 translate-x-[1px] fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="下一张唱片"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <SkipForward className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
