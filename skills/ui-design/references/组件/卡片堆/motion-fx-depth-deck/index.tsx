// 自建仿制：参考 https://motion.dev/examples/react-fx-depth-deck，不是原作代码
// 3D 景深渐进虚化拍立得灯具卡堆：5 张极简摄影灯具卡沿 3D 透视纵深错位排布，前景清晰锐利、后景随深度逐层施加高斯柔焦；支持拖拽切牌、点击前卡推进、点击任意深层卡直达焦点、以及底栏步进与索引直选。
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LampCard {
  id: string;
  num: string;
  title: string;
  kind: "balloon" | "megaphone" | "traffic-cone" | "watering-can" | "paper-shell";
}

const LAMP_CARDS: LampCard[] = [
  { id: "balloon", num: "01", title: "Balloon", kind: "balloon" },
  { id: "megaphone", num: "02", title: "Megaphone", kind: "megaphone" },
  { id: "traffic-cone", num: "03", title: "Traffic cone", kind: "traffic-cone" },
  { id: "watering-can", num: "04", title: "Watering can", kind: "watering-can" },
  { id: "paper-shell", num: "05", title: "Paper shell", kind: "paper-shell" },
];

function LampStudioArt({ kind }: { kind: LampCard["kind"] }) {
  const uid = `mfx-${kind}`;
  return (
    <svg
      viewBox="0 0 240 250"
      className="h-full w-full select-none"
      aria-hidden="true"
    >
      <defs>
        {/* Minimalist Scandinavian studio backdrop */}
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9ccd0" />
          <stop offset="100%" stopColor="#d8dade" />
        </linearGradient>
        <linearGradient id={`${uid}-table`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5e7ea" />
          <stop offset="100%" stopColor="#d8dbdf" />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="70%" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7e2" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fff7e2" stopOpacity="0" />
        </radialGradient>

        {/* Kind-specific materials */}
        <linearGradient id={`${uid}-pink`} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#f5bcc2" />
          <stop offset="48%" stopColor="#e89ba3" />
          <stop offset="100%" stopColor="#c9727c" />
        </linearGradient>
        <linearGradient id={`${uid}-cream`} x1="0.1" y1="0.1" x2="0.9" y2="0.9">
          <stop offset="0%" stopColor="#f5f1e6" />
          <stop offset="55%" stopColor="#e2dccb" />
          <stop offset="100%" stopColor="#c5beac" />
        </linearGradient>
        <linearGradient id={`${uid}-orange`} x1="0.1" y1="0.2" x2="0.9" y2="0.8">
          <stop offset="0%" stopColor="#fb6b21" />
          <stop offset="55%" stopColor="#e8520c" />
          <stop offset="100%" stopColor="#b83804" />
        </linearGradient>
        <linearGradient id={`${uid}-olive`} x1="0.15" y1="0.15" x2="0.9" y2="0.85">
          <stop offset="0%" stopColor="#5a6e54" />
          <stop offset="50%" stopColor="#3e4f3a" />
          <stop offset="100%" stopColor="#263324" />
        </linearGradient>
        <linearGradient id={`${uid}-shell`} x1="0.2" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#fbf4e2" />
          <stop offset="55%" stopColor="#eadbc0" />
          <stop offset="100%" stopColor="#ccb997" />
        </linearGradient>
      </defs>

      {/* Wall + tabletop horizon */}
      <rect width="240" height="178" fill={`url(#${uid}-wall)`} />
      <rect y="178" width="240" height="72" fill={`url(#${uid}-table)`} />
      <line x1="0" y1="178" x2="240" y2="178" stroke="#c3c6cb" strokeWidth="1" />

      {/* Ground shadow + delicate power cord */}
      <ellipse cx="120" cy="204" rx="44" ry="8" fill={`url(#${uid}-shadow)`} />
      <path
        d="M148 202 C 175 201, 200 206, 240 203"
        fill="none"
        stroke={kind === "balloon" ? "#b98a8f" : "#787a7d"}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.72"
      />

      {kind === "balloon" && (
        <g>
          {/* Base */}
          <ellipse cx="120" cy="202" rx="30" ry="6.5" fill="#d58c94" />
          <rect x="90" y="195" width="60" height="7" fill="#e6a4ab" />
          <ellipse cx="120" cy="195" rx="30" ry="6" fill="#f1bcc1" />
          {/* Stem */}
          <rect x="117.2" y="128" width="5.6" height="67" rx="2" fill="#dc929a" />
          {/* Balloon pleated shade */}
          <ellipse cx="120" cy="88" rx="46" ry="44" fill={`url(#${uid}-pink)`} />
          <path
            d="M120 44 C 102 64, 102 112, 120 132 M120 44 C 138 64, 138 112, 120 132 M120 44 C 86 64, 86 112, 120 132 M120 44 C 154 64, 154 112, 120 132"
            fill="none"
            stroke="#c66f7a"
            strokeWidth="1.1"
            opacity="0.4"
          />
          <ellipse cx="105" cy="72" rx="11" ry="18" fill="#ffffff" opacity="0.22" />
          {/* Knot */}
          <path d="M113 130 Q120 137 127 130 L124 137 L116 137 Z" fill="#cb757f" />
        </g>
      )}

      {kind === "megaphone" && (
        <g>
          {/* Base */}
          <ellipse cx="122" cy="202" rx="29" ry="6.2" fill="#bfb8a6" />
          <rect x="93" y="196" width="58" height="6" fill="#d7d0be" />
          <ellipse cx="122" cy="196" rx="29" ry="5.5" fill="#ece7da" />
          {/* Stem */}
          <rect x="119" y="88" width="6" height="108" rx="2.5" fill="#dcd6c5" />
          <circle cx="122" cy="84" r="5" fill="#c9c2b0" />
          {/* Angled megaphone cone */}
          <g transform="translate(106 86) rotate(-26)">
            <path
              d="M -38 -26 L 34 -14 L 34 14 L -38 26 Z"
              fill={`url(#${uid}-cream)`}
            />
            <ellipse
              cx="-38"
              cy="0"
              rx="11"
              ry="26"
              fill="#f8f5ec"
              stroke="#2d2b28"
              strokeWidth="2.2"
            />
            <circle cx="-30" cy="0" r="8" fill="#ffffff" opacity="0.9" />
            <ellipse cx="34" cy="0" rx="5" ry="14" fill="#d3cbb8" />
          </g>
        </g>
      )}

      {kind === "traffic-cone" && (
        <g>
          {/* Warm under-cone glow */}
          <ellipse cx="120" cy="144" rx="34" ry="10" fill={`url(#${uid}-glow)`} />
          {/* Base */}
          <ellipse cx="120" cy="202" rx="28" ry="6" fill="#c23c06" />
          <rect x="92" y="196" width="56" height="6" fill="#e5500b" />
          <ellipse cx="120" cy="196" rx="28" ry="5.5" fill="#fb6e25" />
          {/* Stem */}
          <rect x="116.5" y="138" width="7" height="58" rx="2" fill="#df4b08" />
          {/* Cone shade */}
          <path
            d="M111 45 Q120 42 129 45 L154 142 Q120 151 86 142 Z"
            fill={`url(#${uid}-orange)`}
          />
          {/* Two reflective silver stripes */}
          <path
            d="M106.5 64 Q120 68 133.5 64 L138.5 84 Q120 88.5 101.5 84 Z"
            fill="#d9dde2"
            opacity="0.92"
          />
          <path
            d="M97 101 Q120 106 143 101 L147.5 119 Q120 124.5 92.5 119 Z"
            fill="#d4d8de"
            opacity="0.92"
          />
          {/* Lip */}
          <ellipse cx="120" cy="143" rx="38" ry="6.5" fill="#f3621a" />
          <ellipse cx="120" cy="144" rx="32" ry="4.5" fill="#ffd9a8" opacity="0.7" />
        </g>
      )}

      {kind === "watering-can" && (
        <g>
          {/* Warm underside light */}
          <ellipse cx="122" cy="130" rx="28" ry="9" fill={`url(#${uid}-glow)`} />
          {/* Base */}
          <ellipse cx="122" cy="202" rx="28" ry="6" fill="#253223" />
          <rect x="94" y="196" width="56" height="6" fill="#3a4b36" />
          <ellipse cx="122" cy="196" rx="28" ry="5.5" fill="#4f644a" />
          {/* Stem */}
          <rect x="119" y="126" width="6" height="70" rx="2" fill="#3b4d37" />
          {/* Curved loop handle */}
          <path
            d="M116 66 C 148 36, 178 66, 152 114"
            fill="none"
            stroke="#364632"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Spout */}
          <path d="M98 104 L62 72 L67 66 L104 94 Z" fill="#465941" />
          <ellipse
            cx="63"
            cy="69"
            rx="5"
            ry="11"
            transform="rotate(38 63 69)"
            fill="#566c50"
          />
          {/* Watering can body shade */}
          <path
            d="M104 68 L142 68 L153 128 Q123 134 93 128 Z"
            fill={`url(#${uid}-olive)`}
          />
          <ellipse cx="123" cy="68" rx="19" ry="4.5" fill="#2d3b2a" />
          <ellipse cx="123" cy="128" rx="28" ry="4" fill="#ffe7bd" opacity="0.55" />
        </g>
      )}

      {kind === "paper-shell" && (
        <g>
          {/* Warm glow */}
          <ellipse cx="120" cy="138" rx="38" ry="12" fill={`url(#${uid}-glow)`} />
          {/* Base */}
          <ellipse cx="120" cy="202" rx="27" ry="5.8" fill="#c6bcab" />
          <rect x="93" y="196" width="54" height="6" fill="#dfd6c5" />
          <ellipse cx="120" cy="196" rx="27" ry="5.2" fill="#efe8da" />
          {/* Stem */}
          <rect x="117" y="132" width="6" height="64" rx="2" fill="#d9cfbd" />
          {/* Ribbed dome paper shell */}
          <path
            d="M66 128 C 66 72, 174 72, 174 128 Q 120 144 66 128 Z"
            fill={`url(#${uid}-shell)`}
          />
          {/* Pleat lines */}
          <path
            d="M120 86 L120 136 M120 86 Q98 108 92 133 M120 86 Q142 108 148 133 M120 86 Q80 105 76 130 M120 86 Q160 105 164 130"
            fill="none"
            stroke="#c2b090"
            strokeWidth="1.2"
            opacity="0.55"
          />
          <ellipse cx="120" cy="130" rx="46" ry="6" fill="#fff5df" opacity="0.65" />
        </g>
      )}
    </svg>
  );
}

const SPRING_DECK = {
  type: "spring" as const,
  stiffness: 290,
  damping: 28,
  mass: 0.9,
};

export default function MotionFxDepthDeckDemo() {
  const [activeIndex, setActiveIndex] = useState(2); // Start on "03 Traffic cone" like reference screenshot
  const [hoveredDepth, setHoveredDepth] = useState<number | null>(null);
  const [exitingCard, setExitingCard] = useState<{
    card: LampCard;
    dir: number;
    key: number;
  } | null>(null);
  const exitSeq = useRef(0);
  const justDraggedRef = useRef(false);

  const dragX = useMotionValue(0);
  const dragTiltY = useTransform(dragX, [-180, 0, 180], [-12, 0, 12]);
  const dragBlur = useTransform(
    dragX,
    [-160, -24, 0, 24, 160],
    ["blur(4px)", "blur(0px)", "blur(0px)", "blur(0px)", "blur(4px)"],
  );

  const total = LAMP_CARDS.length;

  const advance = (step: 1 | -1) => {
    const outgoing = LAMP_CARDS[activeIndex];
    exitSeq.current += 1;
    setExitingCard({ card: outgoing, dir: step, key: exitSeq.current });
    dragX.set(0);
    setActiveIndex((prev) => (prev + step + total) % total);
  };

  const focusIndex = (targetIdx: number) => {
    if (justDraggedRef.current) {
      justDraggedRef.current = false;
      return;
    }
    if (targetIdx === activeIndex) {
      advance(1);
      return;
    }
    const outgoing = LAMP_CARDS[activeIndex];
    exitSeq.current += 1;
    setExitingCard({ card: outgoing, dir: 1, key: exitSeq.current });
    dragX.set(0);
    setActiveIndex(targetIdx);
  };

  const handleDragEnd = (
    _e: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > 8) {
      justDraggedRef.current = true;
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 120);
    }
    if (offset.x < -55 || velocity.x < -380) {
      advance(1);
    } else if (offset.x > 55 || velocity.x > 380) {
      advance(-1);
    }
  };

  // Ordered slots: depth 0 is front card, depth 1..4 recede to the right
  const ordered = Array.from({ length: total }, (_, depth) => {
    const idx = (activeIndex + depth) % total;
    return { card: LAMP_CARDS[idx], idx, depth };
  });

  const activeCard = LAMP_CARDS[activeIndex];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* 3D Depth Stage */}
      <div
        className="relative flex h-[356px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#f3f5fa] ring-1 ring-neutral-200/80 select-none dark:bg-[#12141a] dark:ring-neutral-800"
        style={{ perspective: "1100px" }}
      >
        {/* Subtle studio radial ambient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_45%_45%,rgba(255,255,255,0.7),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_45%_45%,rgba(255,255,255,0.04),transparent_70%)]"
        />

        {/* Outgoing optical rack-focus ghost */}
        <AnimatePresence>
          {exitingCard && (
            <motion.div
              key={exitingCard.key}
              initial={{
                x: -102,
                y: 0,
                scale: 1,
                rotateY: -16,
                opacity: 0.9,
                filter: "blur(0px)",
              }}
              animate={{
                x: exitingCard.dir > 0 ? -185 : -40,
                y: 4,
                scale: exitingCard.dir > 0 ? 1.07 : 0.92,
                rotateY: exitingCard.dir > 0 ? -24 : -10,
                opacity: 0,
                filter: "blur(8px)",
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={() =>
                setExitingCard((cur) =>
                  cur?.key === exitingCard.key ? null : cur,
                )
              }
              style={{
                zIndex: 20,
                transformStyle: "preserve-3d",
              }}
              className="pointer-events-none absolute w-[198px] bg-white p-[7px] pb-0 shadow-[0_20px_48px_rgba(15,23,42,0.14)]"
            >
              <div className="aspect-[1/1.04] w-full overflow-hidden bg-[#d5d8dc]">
                <LampStudioArt kind={exitingCard.card.kind} />
              </div>
              <div className="flex h-[34px] items-center gap-2 px-1.5 text-[12px]">
                <span className="font-mono text-[11px] text-neutral-400">
                  {exitingCard.card.num}
                </span>
                <span className="font-medium tracking-tight text-neutral-800">
                  {exitingCard.card.title}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active 3D Depth Stack */}
        {ordered.map(({ card, idx, depth }) => {
          const isFront = depth === 0;
          const isHoveredBack = !isFront && hoveredDepth === depth;

          // Progressive depth transforms (matches Motion+ FX Depth Deck geometry)
          const targetX = -102 + depth * 64 + (isHoveredBack ? 4 : 0);
          const targetY = depth * 1.5 - (isHoveredBack ? 6 : 0);
          const targetScale = 1 - depth * 0.088 + (isHoveredBack ? 0.015 : 0);
          const blurPx = isFront
            ? 0
            : Math.max(0.6, depth * 1.65 - (isHoveredBack ? 0.65 : 0));
          const targetOpacity = 1 - depth * 0.09;

          return (
            <motion.div
              key={card.id}
              onMouseEnter={() => !isFront && setHoveredDepth(depth)}
              onMouseLeave={() =>
                setHoveredDepth((cur) => (cur === depth ? null : cur))
              }
              onClick={() => focusIndex(idx)}
              initial={false}
              animate={{
                x: targetX,
                y: targetY,
                scale: targetScale,
                rotateY: -16,
                opacity: targetOpacity,
                filter: `blur(${blurPx}px)`,
              }}
              transition={SPRING_DECK}
              style={{
                zIndex: total - depth,
                transformStyle: "preserve-3d",
              }}
              className="absolute w-[198px] will-change-transform"
            >
              <motion.div
                drag={isFront ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.42}
                onDragEnd={isFront ? handleDragEnd : undefined}
                style={
                  isFront
                    ? {
                        x: dragX,
                        rotateY: dragTiltY,
                        filter: dragBlur,
                        transformStyle: "preserve-3d",
                      }
                    : undefined
                }
                className={cn(
                  "w-full bg-white p-[7px] pb-0",
                  isFront
                    ? "cursor-grab shadow-[0_22px_50px_rgba(15,23,42,0.14),0_4px_12px_rgba(15,23,42,0.06)] active:cursor-grabbing"
                    : "cursor-pointer shadow-[0_14px_32px_rgba(15,23,42,0.1)]",
                )}
              >
                <div className="aspect-[1/1.04] w-full overflow-hidden bg-[#d5d8dc]">
                  <LampStudioArt kind={card.kind} />
                </div>
                <div className="flex h-[34px] items-center gap-2 px-1.5 text-[12px]">
                  <span className="font-mono text-[11px] text-neutral-400">
                    {card.num}
                  </span>
                  <span className="truncate font-medium tracking-tight text-neutral-800">
                    {card.title}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}

        {/* Subtle interactive hint */}
        <div className="pointer-events-none absolute right-3 bottom-2.5 text-[11px] text-neutral-400/90 dark:text-neutral-500">
          拖拽 / 点击景深卡切换焦点
        </div>
      </div>

      {/* Compact navigation & rack-focus selector bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => advance(-1)}
          aria-label="Previous card"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <ChevronLeft className="size-4" />
        </button>

        <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white/90 p-1 dark:border-neutral-700 dark:bg-neutral-900/90">
          {LAMP_CARDS.map((card, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => focusIndex(i)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                  active
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                )}
              >
                {card.num}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => advance(1)}
          aria-label="Next card"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <ChevronRight className="size-4" />
        </button>

        <span className="ml-1 min-w-[92px] text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {activeCard.num} · {activeCard.title}
        </span>
      </div>
    </div>
  );
}
