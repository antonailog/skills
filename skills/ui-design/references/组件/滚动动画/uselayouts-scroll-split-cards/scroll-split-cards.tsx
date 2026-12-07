"use client";

import { useRef, type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";

export type SplitCard = {
  title: string;
  description: string;
  bgColor: string;
  textColor: string;
  kicker?: string;
};

export type ScrollSplitCardsProps = {
  items?: SplitCard[];
  imageSrc?: string;
  className?: string;
  /** Scrollport to track. Omit to follow the page. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Stage height matching the enclosing scroll viewport (px). */
  stageHeight?: number;
};

// Self-contained panoramic Golden Gate Bridge artwork (Fort Point · The Span · Marin Head)
// matching the three card-back palettes so offline/single-file builds never break.
const GOLDEN_GATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 720" preserveAspectRatio="none">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e9d7c2"/>
      <stop offset="48%" stop-color="#dfc3a6"/>
      <stop offset="72%" stop-color="#c99c80"/>
      <stop offset="100%" stop-color="#6b6360"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3c444a"/>
      <stop offset="50%" stop-color="#293035"/>
      <stop offset="100%" stop-color="#191d20"/>
    </linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f3e5d4" stop-opacity="0.72"/>
      <stop offset="45%" stop-color="#f3e5d4" stop-opacity="0.22"/>
      <stop offset="75%" stop-color="#f3e5d4" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#d8cec2" stop-opacity="0.68"/>
    </linearGradient>
    <linearGradient id="tower" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#d85237"/>
      <stop offset="55%" stop-color="#c4452d"/>
      <stop offset="100%" stop-color="#96301d"/>
    </linearGradient>
    <radialGradient id="sun" cx="28%" cy="32%" r="36%">
      <stop offset="0%" stop-color="#fff4e4" stop-opacity="0.9"/>
      <stop offset="45%" stop-color="#f2cfab" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#f2cfab" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1800" height="720" fill="url(#sky)"/>
  <rect width="1800" height="720" fill="url(#sun)"/>
  <!-- Distant Marin Headlands & Presidio ridges -->
  <path d="M0 440 Q180 390 380 432 T760 448 L760 520 L0 520 Z" fill="#5e5957" opacity="0.55"/>
  <path d="M1060 465 Q1280 330 1490 362 T1800 310 L1800 520 L1060 520 Z" fill="#3a3f42" opacity="0.88"/>
  <path d="M1180 495 Q1420 388 1640 412 T1800 385 L1800 520 L1180 520 Z" fill="#2c3033"/>
  <!-- Water -->
  <rect y="505" width="1800" height="215" fill="url(#water)"/>
  <!-- Water shimmer reflections -->
  <g opacity="0.22" fill="#e8c8a8">
    <rect x="350" y="535" width="180" height="3" rx="1.5"/>
    <rect x="410" y="562" width="120" height="2.5" rx="1.2"/>
    <rect x="820" y="548" width="240" height="2.5" rx="1.2"/>
    <rect x="1280" y="572" width="190" height="3" rx="1.5"/>
  </g>
  <g opacity="0.24" fill="#c4452d">
    <rect x="424" y="510" width="44" height="190"/>
    <rect x="1318" y="510" width="44" height="190"/>
  </g>
  <!-- Fort Point masonry silhouette on left -->
  <path d="M0 482 L245 482 L262 508 L0 508 Z" fill="#3b261d"/>
  <rect x="42" y="458" width="168" height="26" fill="#4f3326"/>
  <g fill="#261710" opacity="0.65">
    <rect x="58" y="465" width="14" height="12" rx="6"/>
    <rect x="86" y="465" width="14" height="12" rx="6"/>
    <rect x="114" y="465" width="14" height="12" rx="6"/>
    <rect x="142" y="465" width="14" height="12" rx="6"/>
    <rect x="170" y="465" width="14" height="12" rx="6"/>
  </g>
  <!-- Main suspension cables -->
  <path d="M0 370 Q220 432 446 112" fill="none" stroke="#b93f28" stroke-width="6.5"/>
  <path d="M446 112 Q893 438 1340 112" fill="none" stroke="#c4452d" stroke-width="7.5"/>
  <path d="M1340 112 Q1570 426 1800 356" fill="none" stroke="#b93f28" stroke-width="6.5"/>
  <path d="M0 384 Q220 444 468 128" fill="none" stroke="#8a2a19" stroke-width="4" opacity="0.8"/>
  <path d="M468 128 Q893 450 1318 128" fill="none" stroke="#8a2a19" stroke-width="4.5" opacity="0.85"/>
  <!-- Vertical suspender ropes across the span -->
  <g stroke="#c4452d" stroke-width="1.6" opacity="0.72">
    <line x1="120" y1="395" x2="120" y2="412"/>
    <line x1="200" y1="382" x2="200" y2="412"/>
    <line x1="280" y1="322" x2="280" y2="412"/>
    <line x1="360" y1="226" x2="360" y2="412"/>
    <line x1="530" y1="184" x2="530" y2="412"/>
    <line x1="600" y1="244" x2="600" y2="412"/>
    <line x1="670" y1="292" x2="670" y2="412"/>
    <line x1="740" y1="328" x2="740" y2="412"/>
    <line x1="810" y1="350" x2="810" y2="412"/>
    <line x1="893" y1="358" x2="893" y2="412"/>
    <line x1="976" y1="350" x2="976" y2="412"/>
    <line x1="1046" y1="328" x2="1046" y2="412"/>
    <line x1="1116" y1="292" x2="1116" y2="412"/>
    <line x1="1186" y1="244" x2="1186" y2="412"/>
    <line x1="1256" y1="184" x2="1256" y2="412"/>
    <line x1="1424" y1="226" x2="1424" y2="412"/>
    <line x1="1504" y1="316" x2="1504" y2="412"/>
    <line x1="1584" y1="376" x2="1584" y2="412"/>
    <line x1="1664" y1="392" x2="1664" y2="412"/>
  </g>
  <!-- Bridge road deck -->
  <rect x="0" y="408" width="1800" height="18" fill="#a83520"/>
  <rect x="0" y="408" width="1800" height="5" fill="#e2674c" opacity="0.85"/>
  <!-- South Tower (left panel) -->
  <g fill="url(#tower)">
    <rect x="424" y="96" width="16" height="418" rx="2"/>
    <rect x="458" y="96" width="16" height="418" rx="2"/>
    <rect x="420" y="132" width="58" height="14"/>
    <rect x="420" y="210" width="58" height="16"/>
    <rect x="420" y="294" width="58" height="18"/>
    <rect x="418" y="384" width="62" height="22"/>
    <rect x="416" y="486" width="66" height="28" fill="#5e5a56"/>
  </g>
  <!-- North Tower (right panel) -->
  <g fill="url(#tower)">
    <rect x="1312" y="96" width="16" height="418" rx="2"/>
    <rect x="1346" y="96" width="16" height="418" rx="2"/>
    <rect x="1308" y="132" width="58" height="14"/>
    <rect x="1308" y="210" width="58" height="16"/>
    <rect x="1308" y="294" width="58" height="18"/>
    <rect x="1306" y="384" width="62" height="22"/>
    <rect x="1304" y="486" width="66" height="28" fill="#464849"/>
  </g>
  <!-- Rolling coastal fog bands -->
  <path d="M0 325 Q320 275 640 335 T1280 315 T1800 340 L1800 475 Q1400 445 960 470 T0 455 Z" fill="url(#fog)"/>
  <path d="M0 445 Q440 412 880 452 T1800 432 L1800 520 L0 520 Z" fill="#efe2d2" opacity="0.22"/>
</svg>`;

export const DEFAULT_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GOLDEN_GATE_SVG)}`;

export const DEFAULT_CARDS: SplitCard[] = [
  {
    title: "Fort Point",
    kicker: "Presidio",
    description:
      "A Civil War battery under the south tower. The fog hits the brick before it hits the city.",
    bgColor: "#ead9c4",
    textColor: "#2a1810",
  },
  {
    title: "The Span",
    kicker: "1.7 miles",
    description:
      "International Orange, mixed to cut through fog. The deck hangs 220 feet over the strait.",
    bgColor: "#c4452d",
    textColor: "#fff4ec",
  },
  {
    title: "Marin Head",
    kicker: "North tower",
    description:
      "The walk from Battery Spencer. On a thick day the city is only a smear of lights.",
    bgColor: "#2c3033",
    textColor: "#e6e2da",
  },
];

export function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

export function remap(progress: number, from: number, to: number) {
  if (to === from) return progress >= to ? 1 : 0;
  return clamp01((progress - from) / (to - from));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Left/right panels peak at `peak` px, then close in a little for the flip. */
export function panelShiftX(progress: number, index: number, peak = 48) {
  const dir = index === 0 ? -1 : index === 2 ? 1 : 0;
  const out = remap(progress, 0, 0.4);
  const settle = remap(progress, 0.4, 0.8);
  return dir * lerp(0, peak, out) * (1 - settle * 0.5) || 0;
}

export function panelRotateY(progress: number) {
  return lerp(0, 180, remap(progress, 0.4, 0.8));
}

export function panelScale(progress: number) {
  return lerp(1, 0.92, remap(progress, 0, 0.4));
}

export function panelRadius(progress: number, index: number) {
  const inner = lerp(0, 16, remap(progress, 0, 0.2));
  if (index === 0) return `16px ${inner}px ${inner}px 16px`;
  if (index === 2) return `${inner}px 16px 16px ${inner}px`;
  return `${inner}px`;
}

function Panel({
  card,
  index,
  progress,
  imageSrc,
}: {
  card: SplitCard;
  index: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  imageSrc: string;
}) {
  const x = useTransform(progress, (p) => panelShiftX(p, index));
  const rotateY = useTransform(progress, panelRotateY);
  const radius = useTransform(progress, (p) => panelRadius(p, index));

  return (
    <motion.div
      className={`relative h-full min-w-0 flex-[1_1_0] [transform-style:preserve-3d] ${
        index > 0 ? "-ml-px" : ""
      }`}
      style={{ x, rotateY, zIndex: index }}
    >
      <motion.div
        className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
        style={{ borderRadius: radius }}
      >
        <div
          className="absolute inset-0 h-full w-[300%]"
          style={{
            left: `${-100 * index}%`,
            backgroundImage: `url("${imageSrc}")`,
            backgroundSize: "100% 100%",
            backgroundPosition: "center",
          }}
        />
      </motion.div>

      <motion.div
        className="absolute inset-0 flex flex-col justify-between overflow-hidden p-5 antialiased [backface-visibility:hidden] sm:p-6"
        style={{
          backgroundColor: card.bgColor,
          color: card.textColor,
          borderRadius: radius,
          transform: "rotateY(180deg)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)",
        }}
      >
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] tabular-nums opacity-55">
          <span>{String(index + 1).padStart(2, "0")}</span>
          {card.kicker ? <span className="truncate">{card.kicker}</span> : null}
        </div>
        <div>
          <div
            className="mb-4 h-px w-7 opacity-50"
            style={{ backgroundColor: "currentColor" }}
          />
          <h3 className="text-[22px] font-semibold leading-[1.12] tracking-tight text-balance sm:text-[26px]">
            {card.title}
          </h3>
          <p className="mt-2.5 text-[13px] leading-relaxed text-pretty opacity-80 sm:text-sm">
            {card.description}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ScrollSplitCards({
  items = DEFAULT_CARDS,
  imageSrc = DEFAULT_IMAGE,
  className = "",
  containerRef,
  stageHeight = 560,
}: ScrollSplitCardsProps) {
  const cards = items.slice(0, 3);
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    ...(containerRef ? { container: containerRef } : {}),
    offset: ["start start", "end end"],
  });
  const scale = useTransform(scrollYProgress, panelScale);
  const lift = useTransform(scrollYProgress, (p) => lerp(0, -40, remap(p, 0.85, 1)));

  return (
    <div
      ref={trackRef}
      style={{ height: stageHeight * 4 }}
      className={`relative w-full bg-neutral-950 ${className}`}
    >
      <div
        style={{ height: stageHeight }}
        className="sticky top-0 flex w-full items-center justify-center overflow-hidden [perspective:1400px]"
      >
        <motion.div
          className="flex h-[360px] w-full max-w-4xl px-14 [transform-style:preserve-3d]"
          style={{ scale, y: lift }}
        >
          {cards.map((card, index) => (
            <Panel
              key={card.title}
              card={card}
              index={index}
              progress={scrollYProgress}
              imageSrc={imageSrc}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export default ScrollSplitCards;
