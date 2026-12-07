"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimation,
  useMotionValue,
  useTransform,
} from "motion/react";

interface PhotoCard {
  id: string;
  label: string;
  src: string;
}

const CARD_SPECS: { keyword: string; label: string; palette: [string, string, string]; motif: number }[] = [
  { keyword: "night", label: "Night", palette: ["#090d1f", "#1e293b", "#60a5fa"], motif: 0 },
  { keyword: "city", label: "City", palette: ["#18181b", "#3f3f46", "#fbbf24"], motif: 1 },
  { keyword: "sky", label: "Sky", palette: ["#0c4a6e", "#38bdf8", "#f0f9ff"], motif: 2 },
  { keyword: "sunset", label: "Sunset", palette: ["#4c0519", "#f97316", "#fde047"], motif: 3 },
  { keyword: "sunrise", label: "Sunrise", palette: ["#431407", "#fb7185", "#fef08a"], motif: 3 },
  { keyword: "winter", label: "Winter", palette: ["#1e293b", "#94a3b8", "#f8fafc"], motif: 4 },
  { keyword: "skyscraper", label: "Skyscraper", palette: ["#0f172a", "#334155", "#38bdf8"], motif: 1 },
  { keyword: "building", label: "Building", palette: ["#27272a", "#71717a", "#e4e4e7"], motif: 1 },
  { keyword: "cityscape", label: "Cityscape", palette: ["#1e1b4b", "#4f46e5", "#c4b5fd"], motif: 0 },
  { keyword: "architecture", label: "Architecture", palette: ["#292524", "#78716c", "#f5f5f4"], motif: 5 },
  { keyword: "street", label: "Street", palette: ["#18181b", "#52525b", "#f43f5e"], motif: 2 },
  { keyword: "lights", label: "Lights", palette: ["#172554", "#7c3aed", "#f472b6"], motif: 0 },
  { keyword: "downtown", label: "Downtown", palette: ["#111827", "#374151", "#34d399"], motif: 1 },
  { keyword: "bridge", label: "Bridge", palette: ["#064e3b", "#0d9488", "#99f6e4"], motif: 5 },
];

function makePhotoSvg(spec: (typeof CARD_SPECS)[number], index: number): string {
  const [c0, c1, c2] = spec.palette;
  let body = "";
  if (spec.motif === 0) {
    body = `
      <circle cx="215" cy="86" r="28" fill="${c2}" opacity="0.85"/>
      <rect x="26" y="168" width="44" height="132" fill="${c0}" opacity="0.9"/>
      <rect x="82" y="132" width="54" height="168" fill="${c0}" opacity="0.82"/>
      <rect x="148" y="152" width="46" height="148" fill="${c0}" opacity="0.92"/>
      <rect x="206" y="114" width="66" height="186" fill="${c0}" opacity="0.85"/>
      <g fill="${c2}" opacity="0.65">
        <rect x="94" y="150" width="8" height="8"/><rect x="114" y="150" width="8" height="8"/>
        <rect x="94" y="176" width="8" height="8"/><rect x="114" y="176" width="8" height="8"/>
        <rect x="220" y="134" width="10" height="8"/><rect x="242" y="134" width="10" height="8"/>
        <rect x="220" y="160" width="10" height="8"/><rect x="242" y="160" width="10" height="8"/>
      </g>
    `;
  } else if (spec.motif === 1) {
    body = `
      <polygon points="40,300 40,86 156,52 156,300" fill="${c0}" opacity="0.88"/>
      <polygon points="156,52 250,96 250,300 156,300" fill="${c1}" opacity="0.72"/>
      <line x1="68" y1="114" x2="132" y2="96" stroke="${c2}" stroke-width="4" opacity="0.75"/>
      <line x1="68" y1="146" x2="132" y2="128" stroke="${c2}" stroke-width="4" opacity="0.55"/>
      <line x1="68" y1="178" x2="132" y2="160" stroke="${c2}" stroke-width="4" opacity="0.4"/>
    `;
  } else if (spec.motif === 2) {
    body = `
      <ellipse cx="115" cy="110" rx="76" ry="26" fill="${c2}" opacity="0.35"/>
      <ellipse cx="195" cy="144" rx="84" ry="28" fill="#fff" opacity="0.25"/>
      <path d="M0 225 Q100 190 190 220 T300 210 L300 300 L0 300 Z" fill="${c0}" opacity="0.78"/>
    `;
  } else if (spec.motif === 3) {
    body = `
      <circle cx="150" cy="156" r="56" fill="${c2}" opacity="0.92"/>
      <rect x="0" y="198" width="300" height="102" fill="${c0}" opacity="0.78"/>
      <rect x="92" y="214" width="116" height="7" rx="3.5" fill="${c2}" opacity="0.65"/>
      <rect x="112" y="232" width="76" height="6" rx="3" fill="${c2}" opacity="0.45"/>
    `;
  } else if (spec.motif === 4) {
    body = `
      <polygon points="0,300 105,112 204,300" fill="${c2}" opacity="0.82"/>
      <polygon points="105,112 204,300 142,300" fill="${c0}" opacity="0.5"/>
      <polygon points="120,300 218,136 300,300" fill="${c1}" opacity="0.85"/>
    `;
  } else {
    body = `
      <path d="M24 230 Q150 95 276 230" fill="none" stroke="${c2}" stroke-width="10" opacity="0.85"/>
      <line x1="64" y1="186" x2="64" y2="275" stroke="${c2}" stroke-width="5" opacity="0.6"/>
      <line x1="150" y1="162" x2="150" y2="275" stroke="${c2}" stroke-width="5" opacity="0.6"/>
      <line x1="236" y1="186" x2="236" y2="275" stroke="${c2}" stroke-width="5" opacity="0.6"/>
      <rect x="0" y="228" width="300" height="72" fill="${c0}" opacity="0.82"/>
    `;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="g${index}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c0}"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="300" height="300" fill="url(#g${index})"/>${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const duration = 0.15;
const transition = {
  duration,
  ease: [0.32, 0.72, 0, 1] as const,
};
const transitionOverlay = { duration: 0.45, ease: [0.32, 0.72, 0, 1] as const };

const Carousel = memo(
  ({
    handleClick,
    controls,
    cards,
    isCarouselActive,
  }: {
    handleClick: (card: PhotoCard, index: number) => void;
    controls: ReturnType<typeof useAnimation>;
    cards: PhotoCard[];
    isCarouselActive: boolean;
  }) => {
    const stageRef = useRef<HTMLDivElement>(null);
    const [stageWidth, setStageWidth] = useState(560);
    const didDragRef = useRef(false);

    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;
      const ro = new ResizeObserver(([entry]) => {
        if (entry?.contentRect.width) {
          setStageWidth(entry.contentRect.width);
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const cylinderWidth = stageWidth < 680 ? 1120 : 1680;
    const faceCount = cards.length;
    const faceWidth = cylinderWidth / faceCount;
    const radius = cylinderWidth / (2 * Math.PI);
    const rotation = useMotionValue(0);
    const transform = useTransform(
      rotation,
      (value) => `rotate3d(0, 1, 0, ${value}deg)`
    );

    return (
      <div
        ref={stageRef}
        className="flex h-full items-center justify-center bg-transparent"
        style={{
          perspective: "1000px",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <motion.div
          drag={isCarouselActive ? "x" : false}
          className="relative flex h-full origin-center cursor-grab justify-center active:cursor-grabbing"
          style={{
            transform,
            rotateY: rotation,
            width: cylinderWidth,
            transformStyle: "preserve-3d",
          }}
          onDragStart={() => {
            didDragRef.current = true;
          }}
          onDrag={(_, info) =>
            isCarouselActive &&
            rotation.set(rotation.get() + info.offset.x * 0.05)
          }
          onDragEnd={(_, info) => {
            if (isCarouselActive) {
              controls.start({
                rotateY: rotation.get() + info.velocity.x * 0.05,
                transition: {
                  type: "spring" as const,
                  stiffness: 100,
                  damping: 30,
                  mass: 0.1,
                },
              });
            }
            window.setTimeout(() => {
              didDragRef.current = false;
            }, 60);
          }}
          animate={controls}
        >
          {cards.map((card, i) => (
            <motion.div
              key={`key-${card.id}-${i}`}
              className="absolute flex h-full origin-center items-center justify-center rounded-xl p-1.5"
              style={{
                width: `${faceWidth}px`,
                transform: `rotateY(${
                  i * (360 / faceCount)
                }deg) translateZ(${radius}px)`,
              }}
              onClick={() => {
                if (didDragRef.current) return;
                handleClick(card, i);
              }}
            >
              <motion.img
                src={card.src}
                alt={card.label}
                layoutId={`cult-3d-img-${card.id}`}
                className="pointer-events-none aspect-square w-full rounded-xl border border-white/15 object-cover shadow-md"
                initial={{ filter: "blur(4px)" }}
                layout="position"
                animate={{ filter: "blur(0px)" }}
                transition={transition}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }
);

function ThreeDPhotoCarousel() {
  const [activeCard, setActiveCard] = useState<PhotoCard | null>(null);
  const [isCarouselActive, setIsCarouselActive] = useState(true);
  const controls = useAnimation();
  const cards = useMemo<PhotoCard[]>(
    () =>
      CARD_SPECS.map((spec, index) => ({
        id: spec.keyword,
        label: spec.label,
        src: makePhotoSvg(spec, index),
      })),
    []
  );

  const handleClick = (card: PhotoCard) => {
    setActiveCard(card);
    setIsCarouselActive(false);
    controls.stop();
  };

  const handleClose = () => {
    setActiveCard(null);
    setIsCarouselActive(true);
  };

  return (
    <motion.div layout className="relative overflow-hidden rounded-xl border border-border/70 bg-neutral-950/95">
      <AnimatePresence mode="sync">
        {activeCard && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            layoutId={`cult-3d-container-${activeCard.id}`}
            layout="position"
            onClick={handleClose}
            className="absolute inset-0 z-30 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl bg-black/80 p-6 backdrop-blur-xs"
            style={{ willChange: "opacity" }}
            transition={transitionOverlay}
          >
            <motion.img
              layoutId={`cult-3d-img-${activeCard.id}`}
              src={activeCard.src}
              alt={activeCard.label}
              className="max-h-[280px] max-w-[280px] rounded-xl border border-white/20 shadow-2xl"
              initial={{ scale: 0.65 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.08,
                duration: 0.42,
                ease: [0.25, 0.1, 0.25, 1] as const,
              }}
              style={{
                willChange: "transform",
              }}
            />
            <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-white/85">
              <span className="font-medium">{activeCard.label}</span>
              <span className="opacity-60">· 点击任意处返回圆环</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative h-[380px] w-full overflow-hidden">
        <Carousel
          handleClick={handleClick}
          controls={controls}
          cards={cards}
          isCarouselActive={isCarouselActive}
        />
      </div>
    </motion.div>
  );
}

export default ThreeDPhotoCarousel;
