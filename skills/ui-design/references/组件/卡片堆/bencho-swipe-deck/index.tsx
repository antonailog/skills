// 自建仿制：参考 https://bencho.dev/blocks/swipe-deck，不是原作代码
// 高工艺惯性甩卡堆：大圆角满幅摄影卡带右侧阶梯扇开预览，支持指针拖拽倾斜与速度惯性甩出、后排实时跟手抬升补位、Web Audio 拟物翻牌音效，以及 Fan / Corner / Volume 实时调参。
import { useCallback, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import { RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeckCard {
  id: string;
  title: string;
  src: string;
  fallbackBg: string;
}

const u = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=80`;

const CARDS: DeckCard[] = [
  {
    id: "bird",
    title: "The bird",
    src: u("photo-1464822759023-fed622ff2c3b"),
    fallbackBg:
      "linear-gradient(155deg, #0b4a6e 0%, #163a24 55%, #4a633b 100%)",
  },
  {
    id: "meadow",
    title: "Alpine meadow",
    src: u("photo-1506905925346-21bda4d32df4"),
    fallbackBg:
      "linear-gradient(155deg, #1d5b42 0%, #2e6b3e 55%, #84a96c 100%)",
  },
  {
    id: "ridge",
    title: "Snow ridge",
    src: u("photo-1519681393784-d120267933ba"),
    fallbackBg:
      "linear-gradient(155deg, #0e2a47 0%, #1f4d78 52%, #a8c7e0 100%)",
  },
  {
    id: "trail",
    title: "Crimson trail",
    src: u("photo-1470071459604-3b5ec3a7fe05"),
    fallbackBg:
      "linear-gradient(155deg, #5d7396 0%, #2a4f2b 52%, #b82924 100%)",
  },
  {
    id: "horizon",
    title: "Still valley",
    src: u("photo-1501785888041-af3ef285b470"),
    fallbackBg:
      "linear-gradient(155deg, #3c6e8c 0%, #5e8a6b 55%, #d6c8a8 100%)",
  },
];

function useCardSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const playSwipe = useCallback((volumePct: number, direction: number) => {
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

      const vol = (volumePct / 100) * 0.16;
      const now = ctx.currentTime;
      const dur = 0.095;

      // Short filtered noise burst resembling crisp matte card slide
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.7;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(direction >= 0 ? 1150 : 920, now);
      filter.frequency.exponentialRampToValueAtTime(
        direction >= 0 ? 2200 : 1750,
        now + dur,
      );
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    } catch {
      // Ignore audio errors when browser blocks autoplay before gesture
    }
  }, []);

  return { playSwipe };
}

function CardPhoto({ card }: { card: DeckCard }) {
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
    <label className="relative flex h-8 flex-1 min-w-[132px] cursor-pointer items-center justify-between overflow-hidden rounded-lg bg-neutral-100 px-2.5 text-xs select-none dark:bg-neutral-800/90">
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

const SPRING_SNAP = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
  mass: 0.78,
};

const SPRING_STACK = {
  type: "spring" as const,
  stiffness: 340,
  damping: 26,
  mass: 0.82,
};

export default function BenchoSwipeDeckDemo() {
  const [order, setOrder] = useState<string[]>(() => CARDS.map((c) => c.id));
  const [history, setHistory] = useState<string[][]>([]);
  const [exiting, setExiting] = useState<{
    card: DeckCard;
    dir: number;
    yVel: number;
    key: number;
  } | null>(null);
  const exitIdRef = useRef(0);

  // Bencho right-panel parameters
  const [fan, setFan] = useState(50);
  const [corner, setCorner] = useState(20);
  const [volume, setVolume] = useState(100);

  const { playSwipe } = useCardSound();

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-16, 0, 16]);
  const dragPull = useTransform(dragX, [-150, 0, 150], [1, 0, 1]);
  const [pullProgress, setPullProgress] = useState(0);

  const cardById = (id: string) => CARDS.find((c) => c.id === id) ?? CARDS[0];
  const topCard = cardById(order[0]);

  const commitSwipe = useCallback(
    (direction: number, yVelocity = 0) => {
      const currentTop = cardById(order[0]);
      exitIdRef.current += 1;
      setExiting({
        card: currentTop,
        dir: direction,
        yVel: yVelocity,
        key: exitIdRef.current,
      });
      setHistory((prev) => [...prev.slice(-12), order]);
      setOrder((prev) => [...prev.slice(1), prev[0]]);
      dragX.set(0);
      dragY.set(0);
      setPullProgress(0);
      playSwipe(volume, direction);
    },
    [order, volume, playSwipe, dragX, dragY],
  );

  const handleUndo = () => {
    if (history.length === 0) return;
    const prevOrder = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setOrder(prevOrder);
    playSwipe(volume, -1);
  };

  const handleDrag = () => {
    const p = Math.min(1, Math.abs(dragX.get()) / 140);
    setPullProgress(p);
  };

  const handleDragEnd = (
    _e: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > 85 || Math.abs(velocity.x) > 420) {
      const dir =
        Math.abs(velocity.x) > 420
          ? velocity.x > 0
            ? 1
            : -1
          : offset.x >= 0
            ? 1
            : -1;
      commitSwipe(dir, Math.max(-120, Math.min(120, velocity.y * 0.12)));
    } else {
      setPullProgress(0);
    }
  };

  const fanFactor = fan / 50;

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Main Bencho Stage */}
      <div className="relative flex h-[340px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#f4f4f5] ring-1 ring-neutral-200/80 select-none dark:bg-[#141417] dark:ring-neutral-800">
        {/* Centered deck container shifted slightly left to visually balance the right fan */}
        <div
          className="relative h-[226px] w-[214px]"
          style={{
            transform: `translateX(${-Math.round(fanFactor * 16)}px)`,
            transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Fling-out ghost card */}
          <AnimatePresence>
            {exiting && (
              <motion.div
                key={exiting.key}
                initial={{ x: 0, y: 0, rotate: exiting.dir * 8, opacity: 1, scale: 1 }}
                animate={{
                  x: exiting.dir * 340,
                  y: exiting.yVel - 22,
                  rotate: exiting.dir * 26,
                  opacity: 0,
                  scale: 0.94,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={() =>
                  setExiting((cur) => (cur?.key === exiting.key ? null : cur))
                }
                style={{
                  borderRadius: `${corner}px`,
                  zIndex: 30,
                }}
                className="pointer-events-none absolute inset-0 overflow-hidden shadow-[0_20px_42px_rgba(0,0,0,0.2)]"
              >
                <CardPhoto card={exiting.card} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent px-4 pt-10 pb-3.5">
                  <span className="text-[14px] font-medium tracking-tight text-white">
                    {exiting.card.title}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Render back-to-front */}
          {[...order].reverse().map((id, revIdx) => {
            const slot = order.length - 1 - revIdx;
            const card = cardById(id);
            const isTop = slot === 0;

            // Underneath cards gently advance toward slot-1 as the top card is pulled
            const effectiveSlot = isTop
              ? 0
              : Math.max(0, slot - pullProgress * 0.85);

            const targetX = effectiveSlot * 14 * fanFactor;
            const targetY = effectiveSlot * 3.8 * fanFactor;
            const targetRotate = effectiveSlot * 3.8 * fanFactor;
            const targetScale = 1 - effectiveSlot * 0.032;

            return (
              <motion.div
                key={card.id}
                drag={isTop}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.85}
                dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
                onDrag={isTop ? handleDrag : undefined}
                onDragEnd={isTop ? handleDragEnd : undefined}
                whileTap={isTop ? { scale: 1.02 } : undefined}
                animate={
                  isTop
                    ? {
                        x: 0,
                        y: 0,
                        rotate: 0,
                        scale: 1,
                        borderRadius: corner,
                      }
                    : {
                        x: targetX,
                        y: targetY,
                        rotate: targetRotate,
                        scale: targetScale,
                        borderRadius: corner,
                      }
                }
                transition={isTop ? SPRING_SNAP : SPRING_STACK}
                style={{
                  zIndex: order.length - slot,
                  transformOrigin: "45% 88%",
                  ...(isTop
                    ? {
                        x: dragX,
                        y: dragY,
                        rotate: dragRotate,
                      }
                    : {}),
                }}
                className={cn(
                  "absolute inset-0 overflow-hidden will-change-transform",
                  isTop
                    ? "cursor-grab shadow-[0_18px_38px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.08)] active:cursor-grabbing"
                    : "pointer-events-none shadow-[0_10px_24px_rgba(0,0,0,0.14)]",
                )}
              >
                <CardPhoto card={card} />
                {/* Subtle shading on deeper cards for edge separation */}
                {!isTop && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black"
                    style={{ opacity: Math.min(0.28, effectiveSlot * 0.065) }}
                  />
                )}
                {/* Bottom-left title on top card (matches Bencho "The bird") */}
                <motion.div
                  animate={{ opacity: isTop ? 1 : 0 }}
                  transition={{ duration: 0.18 }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent px-4 pt-10 pb-3.5"
                >
                  <span className="text-[14px] font-medium tracking-tight text-white drop-shadow-2xs">
                    {card.title}
                  </span>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Quick throw & undo controls in bottom corner */}
        <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="撤销上一张"
            title="撤销上一张"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-xs ring-1 ring-black/6 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-800/90 dark:text-neutral-200 dark:ring-white/10"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => commitSwipe(-1)}
            aria-label="向左甩出"
            title="向左甩出"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-xs ring-1 ring-black/6 transition-colors hover:bg-white dark:bg-neutral-800/90 dark:text-neutral-200 dark:ring-white/10"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => commitSwipe(1)}
            aria-label="向右甩出"
            title="向右甩出"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-xs ring-1 ring-black/6 transition-colors hover:bg-white dark:bg-neutral-800/90 dark:text-neutral-200 dark:ring-white/10"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <motion.div
          style={{ opacity: useTransform(dragPull, [0, 1], [0.85, 0.25]) }}
          className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400"
        >
          {CARDS.findIndex((c) => c.id === topCard.id) + 1} / {CARDS.length} ·
          拖拽甩出切卡
        </motion.div>
      </div>

      {/* Bencho signature parameter controls: Fan / Corner / Volume */}
      <div className="flex flex-wrap items-center gap-2">
        <PillSlider
          label="Fan"
          value={fan}
          min={0}
          max={100}
          display={`${fan}`}
          onChange={setFan}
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
