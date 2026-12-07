// 自建仿制：参考 https://bencho.dev/blocks/card-fan，不是原作代码
// 弧形五卡扇形手牌：大圆角满幅摄影卡按抛物线弧度展开，悬停时单卡弹性抬升并柔和推开邻卡、按压回弹、点击可抽卡置顶聚焦，附 Web Audio 轻柔翻牌音效与 Fill / Spread / Corner / Volume 实时调参。
import { useCallback, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface FanCard {
  id: string;
  title: string;
  src: string;
  fallbackBg: string;
}

const u = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=560&q=80`;

const FAN_CARDS: FanCard[] = [
  {
    id: "peak-bird",
    title: "Alpine Flight",
    src: u("photo-1464822759023-fed622ff2c3b"),
    fallbackBg:
      "linear-gradient(155deg, #0b4a6e 0%, #1c4b2c 55%, #b5c4b1 100%)",
  },
  {
    id: "meadow-herd",
    title: "Green Slope",
    src: u("photo-1470071459604-3b5ec3a7fe05"),
    fallbackBg:
      "linear-gradient(155deg, #275e38 0%, #487d3c 54%, #a8b878 100%)",
  },
  {
    id: "glacier-wall",
    title: "White Summit",
    src: u("photo-1519681393784-d120267933ba"),
    fallbackBg:
      "linear-gradient(155deg, #092638 0%, #3a5d75 45%, #e6edf2 100%)",
  },
  {
    id: "emerald-portrait",
    title: "Quiet Gaze",
    src: u("photo-1534528741775-53994a69daeb"),
    fallbackBg:
      "linear-gradient(155deg, #102418 0%, #2b4a2e 50%, #c8b69e 100%)",
  },
  {
    id: "crimson-field",
    title: "Red Blossoms",
    src: u("photo-1506905925346-21bda4d32df4"),
    fallbackBg:
      "linear-gradient(155deg, #5d73a3 0%, #1f4720 55%, #c72822 100%)",
  },
];

function useFanTickSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const playTick = useCallback((volumePct: number, cardIdx: number) => {
    if (volumePct <= 0 || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const vol = (volumePct / 100) * 0.11;
      const now = ctx.currentTime;
      const dur = 0.045;

      const osc = ctx.createOscillator();
      osc.type = "triangle";
      // Subtle rising pitch across left-to-right cards
      const baseFreq = 340 + cardIdx * 52;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch {
      // Ignore if audio context is locked
    }
  }, []);

  return { playTick };
}

function FanCardImage({ card }: { card: FanCard }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ background: card.fallbackBg }}
    >
      {!failed && (
        <img
          src={card.src}
          alt={card.title}
          draggable={false}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover select-none"
        />
      )}
    </div>
  );
}

function PillSlider({
  label,
  value,
  min,
  max,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  display: string;
  onChange: (next: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-8 flex-1 min-w-[116px] cursor-pointer items-center justify-between overflow-hidden rounded-lg bg-neutral-100 px-2.5 text-xs select-none dark:bg-neutral-800/90">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-neutral-200/90 transition-[width] duration-75 dark:bg-neutral-700/80"
        style={{ width: `${pct}%` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 bottom-1.5 w-[2px] rounded-full bg-neutral-400/80 dark:bg-neutral-400"
        style={{ left: `calc(${pct}% - 2px)` }}
      />
      <span className="relative z-10 font-medium text-neutral-600 dark:text-neutral-300">
        {label}
      </span>
      <span className="relative z-10 font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
        {display}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
      />
    </label>
  );
}

const SPRING_FAN = {
  type: "spring" as const,
  stiffness: 350,
  damping: 25,
  mass: 0.78,
};

export default function BenchoCardFanDemo() {
  const [fill, setFill] = useState<"light" | "dark">("light");
  const [spread, setSpread] = useState(50);
  const [corner, setCorner] = useState(20);
  const [volume, setVolume] = useState(100);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const { playTick } = useFanTickSound();

  const spreadFactor = spread / 50;
  const centerIndex = (FAN_CARDS.length - 1) / 2; // 2

  const handleHoverStart = (idx: number) => {
    setHoveredIdx(idx);
    playTick(volume, idx);
  };

  const handleSelect = (idx: number) => {
    setSelectedIdx((cur) => (cur === idx ? null : idx));
    playTick(volume, idx);
  };

  const isDarkStage = fill === "dark";

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Main Bencho Stage */}
      <div
        onClick={() => selectedIdx !== null && setSelectedIdx(null)}
        className={cn(
          "relative flex h-[320px] w-full items-center justify-center overflow-hidden rounded-xl ring-1 transition-colors duration-300 select-none",
          isDarkStage
            ? "bg-[#141416] ring-neutral-800"
            : "bg-[#f4f4f5] ring-neutral-200/80",
        )}
      >
        <div className="relative flex h-[220px] w-full items-center justify-center">
          {FAN_CARDS.map((card, i) => {
            const offset = i - centerIndex; // -2, -1, 0, 1, 2
            const isHovered = hoveredIdx === i;
            const isPressed = pressedIdx === i;
            const isSelected = selectedIdx === i;

            // Base arc coordinates matching Bencho Card Fan
            let x = offset * 48 * spreadFactor;
            let y = offset * offset * 7.2 * spreadFactor + 6;
            let rotate = offset * 8.6 * spreadFactor;
            let scale = 1;
            let zIndex = i + 1;

            if (selectedIdx !== null) {
              if (isSelected) {
                x = 0;
                y = -14;
                rotate = 0;
                scale = 1.14;
                zIndex = 30;
              } else {
                const dir = i < selectedIdx ? -1 : 1;
                x += dir * 32;
                y += 14;
                rotate += dir * 4;
                scale = 0.94;
              }
            } else if (hoveredIdx !== null) {
              if (isHovered) {
                y -= isPressed ? 18 : 28;
                rotate = rotate * 0.42;
                scale = isPressed ? 1.03 : 1.08;
                zIndex = 20;
              } else {
                const dist = i - hoveredIdx;
                const sign = dist > 0 ? 1 : -1;
                const push = (26 / Math.abs(dist)) * Math.max(0.55, spreadFactor);
                x += sign * push;
                rotate += sign * (3.2 / Math.abs(dist));
              }
            }

            return (
              <motion.button
                key={card.id}
                type="button"
                aria-label={card.title}
                onMouseEnter={() => handleHoverStart(i)}
                onMouseLeave={() => {
                  setHoveredIdx((cur) => (cur === i ? null : cur));
                  setPressedIdx((cur) => (cur === i ? null : cur));
                }}
                onPointerDown={() => setPressedIdx(i)}
                onPointerUp={() => setPressedIdx(null)}
                onPointerCancel={() => setPressedIdx(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(i);
                }}
                animate={{
                  x,
                  y,
                  rotate,
                  scale,
                  borderRadius: corner,
                }}
                transition={SPRING_FAN}
                style={{
                  zIndex,
                  transformOrigin: "50% 100%",
                }}
                className={cn(
                  "absolute h-[182px] w-[134px] cursor-pointer overflow-hidden will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                  isDarkStage
                    ? "shadow-[0_14px_34px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.4)] ring-1 ring-white/10"
                    : "shadow-[0_14px_32px_rgba(0,0,0,0.16),0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/6",
                )}
              >
                <FanCardImage card={card} />
                <motion.div
                  animate={{ opacity: isSelected || isHovered ? 1 : 0 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-3 pt-8 pb-2.5 text-left"
                >
                  <span className="text-[12px] font-medium tracking-tight text-white">
                    {card.title}
                  </span>
                </motion.div>
              </motion.button>
            );
          })}
        </div>

        {/* Subtle status hint */}
        <div
          className={cn(
            "pointer-events-none absolute bottom-2.5 text-[11px] font-medium transition-colors",
            isDarkStage ? "text-neutral-500" : "text-neutral-400",
          )}
        >
          {selectedIdx !== null
            ? `${FAN_CARDS[selectedIdx].title} · 再次点击收回手牌`
            : "悬停抬升推开邻卡 · 点击抽卡聚焦"}
        </div>
      </div>

      {/* Bencho signature parameter controls: Fill / Spread / Corner / Volume */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-8 items-center justify-between gap-2 rounded-lg bg-neutral-100 px-2.5 text-xs dark:bg-neutral-800/90">
          <span className="font-medium text-neutral-600 dark:text-neutral-300">
            Fill
          </span>
          <div className="inline-flex rounded-md bg-neutral-200/80 p-0.5 dark:bg-neutral-900/70">
            {(["light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFill(mode)}
                className={cn(
                  "cursor-pointer rounded-[4px] px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
                  fill === mode
                    ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-700 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <PillSlider
          label="Spread"
          value={spread}
          min={0}
          max={100}
          display={`${spread}`}
          onChange={setSpread}
        />
        <PillSlider
          label="Corner"
          value={corner}
          min={0}
          max={36}
          display={`${corner}px`}
          onChange={setCorner}
        />
        <PillSlider
          label="Volume"
          value={volume}
          min={0}
          max={100}
          display={`${volume}%`}
          onChange={setVolume}
        />
      </div>
    </div>
  );
}
