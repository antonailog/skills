"use client";

/**
 * @author: @dorianbaffier
 * @description: Contact Sheet
 * @version: 1.0.0
 * @date: 2026-10-22
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 */

import { Check, ZoomIn } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

/** How much the loupe magnifies, and its size in px. */
const ZOOM = 3;
const LOUPE = 136;
const DRAW_EASE = [0.6, 0, 0.3, 1] as const;

export interface ContactFrame {
  /** A 3:2 image. */
  src: string;
  alt: string;
  /** Where this frame sits in the shot, 0 to 1. Frames from one scene differ a little. */
  x?: number;
  y?: number;
  /** 1 shows the whole image. */
  zoom?: number;
}

type Mark = "pick" | "reject";

export interface ContactSheetProps {
  frames?: ContactFrame[];
  /** Frames per strip. */
  perStrip?: number;
  /** Printed on the film edge before each frame number. */
  firstFrame?: number;
  title?: string;
  defaultMarks?: Record<number, Mark>;
  onExport?: (picked: number[]) => void;
  className?: string;
}

function makeScene(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const LAKE = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="cs-lake-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b3556"/>
      <stop offset="52%" stop-color="#5d8cb0"/>
      <stop offset="100%" stop-color="#f0cba4"/>
    </linearGradient>
    <linearGradient id="cs-lake-w" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#87adc8"/>
      <stop offset="45%" stop-color="#2c4e72"/>
      <stop offset="100%" stop-color="#11243a"/>
    </linearGradient>
  </defs>
  <rect width="900" height="350" fill="url(#cs-lake-sky)"/>
  <circle cx="660" cy="240" r="36" fill="#fff4d6" opacity="0.9"/>
  <path d="M0 350 L110 210 L235 285 L370 140 L520 260 L665 165 L790 250 L900 215 L900 350 Z" fill="#2e4d6e"/>
  <path d="M370 140 L405 182 L380 192 L362 174 L340 196 L325 180 Z" fill="#eef4fa" opacity="0.82"/>
  <path d="M665 165 L698 206 L675 214 L658 196 L638 214 Z" fill="#eef4fa" opacity="0.72"/>
  <path d="M0 350 L140 255 L295 315 L465 225 L620 305 L775 235 L900 285 L900 350 Z" fill="#183049"/>
  <rect y="348" width="900" height="252" fill="url(#cs-lake-w)"/>
  <g stroke="#f6dcc0" stroke-opacity="0.34" stroke-width="2">
    <line x1="610" y1="370" x2="710" y2="370"/>
    <line x1="590" y1="392" x2="728" y2="392"/>
    <line x1="622" y1="416" x2="698" y2="416"/>
    <line x1="600" y1="444" x2="716" y2="444"/>
    <line x1="635" y1="472" x2="684" y2="472"/>
  </g>
  <path d="M315 470 Q365 452 420 470 L404 488 L330 488 Z" fill="#3a2015"/>
  <line x1="368" y1="464" x2="368" y2="404" stroke="#3a2015" stroke-width="3.5"/>
  <path d="M368 410 L404 456 L368 456 Z" fill="#faf0e1" opacity="0.92"/>
  <path d="M0 548 L145 505 L265 552 L345 600 L0 600 Z" fill="#0d1e2d"/>
</svg>
`);

const FOG = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="cs-fog-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dbe4ee"/>
      <stop offset="55%" stop-color="#9fb1c4"/>
      <stop offset="100%" stop-color="#4d6073"/>
    </linearGradient>
  </defs>
  <rect width="900" height="600" fill="url(#cs-fog-bg)"/>
  <circle cx="240" cy="150" r="54" fill="#ffffff" opacity="0.5"/>
  <path d="M0 295 Q175 215 380 285 T900 248 L900 600 L0 600 Z" fill="#6f8498"/>
  <ellipse cx="450" cy="310" rx="520" ry="52" fill="#f1f5f9" opacity="0.45"/>
  <path d="M0 385 Q240 295 510 380 T900 345 L900 600 L0 600 Z" fill="#46596b"/>
  <g fill="#2b3a4a">
    <polygon points="560,350 572,300 584,350"/>
    <polygon points="588,358 602,296 616,358"/>
    <polygon points="622,354 634,312 646,354"/>
    <polygon points="650,352 666,288 682,352"/>
    <polygon points="690,348 702,305 714,348"/>
  </g>
  <ellipse cx="420" cy="435" rx="540" ry="44" fill="#e2e8f0" opacity="0.32"/>
  <path d="M0 475 Q220 400 480 480 T900 450 L900 600 L0 600 Z" fill="#1e293b"/>
</svg>
`);

const PORTRAIT = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <radialGradient id="cs-port-bg" cx="48%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#d8c3ae"/>
      <stop offset="55%" stop-color="#8b6f5b"/>
      <stop offset="100%" stop-color="#2c211c"/>
    </radialGradient>
    <linearGradient id="cs-skin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f2ceb4"/>
      <stop offset="100%" stop-color="#c99574"/>
    </linearGradient>
  </defs>
  <rect width="900" height="600" fill="url(#cs-port-bg)"/>
  <circle cx="450" cy="250" r="175" fill="#1f1714" opacity="0.22"/>
  <path d="M240 600 C255 465 340 420 450 420 C560 420 645 465 660 600 Z" fill="#23272e"/>
  <path d="M385 425 L450 485 L515 425" fill="#d9c6b0" opacity="0.25"/>
  <rect x="414" y="340" width="72" height="92" rx="30" fill="#c99574"/>
  <ellipse cx="450" cy="240" rx="112" ry="136" fill="#201613"/>
  <ellipse cx="450" cy="252" rx="92" ry="114" fill="url(#cs-skin)"/>
  <path d="M352 232 C356 146 410 112 462 118 C522 124 552 168 548 242 C522 192 486 168 435 170 C392 172 368 196 352 232 Z" fill="#201613"/>
  <g stroke="#2a1d18" stroke-linecap="round" fill="none">
    <path d="M394 226 Q412 218 428 225" stroke-width="4.5"/>
    <path d="M472 225 Q488 218 506 226" stroke-width="4.5"/>
    <ellipse cx="412" cy="246" rx="11" ry="6.5" fill="#241916" stroke="none"/>
    <ellipse cx="488" cy="246" rx="11" ry="6.5" fill="#241916" stroke="none"/>
    <circle cx="415" cy="244" r="2.2" fill="#ffffff" stroke="none"/>
    <circle cx="491" cy="244" r="2.2" fill="#ffffff" stroke="none"/>
    <path d="M448 250 L444 282 L456 286" stroke="#9e6d51" stroke-width="3"/>
    <path d="M424 314 Q450 328 476 314" stroke="#9b4c42" stroke-width="4.5"/>
  </g>
</svg>
`);

const RIDGE = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="cs-ridge-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#191632"/>
      <stop offset="48%" stop-color="#7c3a52"/>
      <stop offset="82%" stop-color="#e3824f"/>
      <stop offset="100%" stop-color="#fad28f"/>
    </linearGradient>
  </defs>
  <rect width="900" height="600" fill="url(#cs-ridge-sky)"/>
  <circle cx="725" cy="225" r="42" fill="#fff5d6" opacity="0.88"/>
  <path d="M0 410 L145 270 L280 345 L455 190 L615 310 L765 175 L900 275 L900 600 L0 600 Z" fill="#47223c"/>
  <path d="M455 190 L495 232 L462 240 L446 218 L415 245 Z" fill="#f9c28c" opacity="0.45"/>
  <path d="M765 175 L804 222 L774 228 L754 205 L726 232 Z" fill="#fde0a8" opacity="0.58"/>
  <path d="M0 470 L185 350 L365 440 L555 315 L735 420 L900 340 L900 600 L0 600 Z" fill="#261328"/>
  <path d="M0 540 L260 445 L515 535 L745 450 L900 520 L900 600 L0 600 Z" fill="#120916"/>
</svg>
`);

const PINES = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="cs-pine-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1f3b2c"/>
      <stop offset="60%" stop-color="#11241a"/>
      <stop offset="100%" stop-color="#08120c"/>
    </linearGradient>
  </defs>
  <rect width="900" height="600" fill="url(#cs-pine-bg)"/>
  <polygon points="180,0 320,0 590,600 345,600" fill="#fef08a" opacity="0.18"/>
  <polygon points="360,0 480,0 780,600 610,600" fill="#fde047" opacity="0.12"/>
  <g fill="#0a160f">
    <rect x="64" y="0" width="44" height="600"/>
    <rect x="172" y="0" width="30" height="600" opacity="0.88"/>
    <rect x="292" y="0" width="52" height="600"/>
    <rect x="448" y="0" width="28" height="600" opacity="0.8"/>
    <rect x="572" y="0" width="46" height="600"/>
    <rect x="720" y="0" width="38" height="600" opacity="0.9"/>
    <rect x="822" y="0" width="50" height="600"/>
  </g>
  <g fill="#1c3827" opacity="0.85">
    <polygon points="120,260 185,120 250,260"/>
    <polygon points="400,290 462,155 524,290"/>
    <polygon points="670,270 740,130 810,270"/>
  </g>
  <ellipse cx="450" cy="580" rx="520" ry="70" fill="#264732" opacity="0.72"/>
</svg>
`);

const VALLEY = makeScene(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="cs-val-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#35577d"/>
      <stop offset="55%" stop-color="#8db3cf"/>
      <stop offset="100%" stop-color="#f3dfc2"/>
    </linearGradient>
    <linearGradient id="cs-val-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#607b47"/>
      <stop offset="100%" stop-color="#293d20"/>
    </linearGradient>
  </defs>
  <rect width="900" height="310" fill="url(#cs-val-sky)"/>
  <path d="M0 300 Q220 185 450 265 T900 220 L900 600 L0 600 Z" fill="#4f6b49"/>
  <path d="M0 350 Q280 265 560 345 T900 305 L900 600 L0 600 Z" fill="url(#cs-val-hill)"/>
  <path d="M445 318 C475 365 360 400 415 455 C468 505 605 520 570 600 L455 600 C482 525 352 508 332 452 C314 398 425 365 426 318 Z" fill="#3b3e42"/>
  <path d="M436 322 C456 365 344 400 378 455 C415 510 532 526 512 600" fill="none" stroke="#facc15" stroke-width="3.5" stroke-dasharray="14 12"/>
  <g fill="#1c2b17">
    <circle cx="215" cy="405" r="24"/>
    <circle cx="242" cy="415" r="18"/>
    <circle cx="715" cy="395" r="26"/>
    <circle cx="748" cy="408" r="20"/>
  </g>
</svg>
`);

const DEMO_FRAMES: ContactFrame[] = [
  { src: LAKE, alt: "Lake under mountains, wide", zoom: 1 },
  {
    src: LAKE,
    alt: "Lake under mountains, closer",
    zoom: 1.25,
    x: 0.4,
    y: 0.6,
  },
  { src: FOG, alt: "Hills in fog", zoom: 1 },
  { src: FOG, alt: "Hills in fog, tighter", zoom: 1.3, x: 0.7, y: 0.5 },
  { src: PORTRAIT, alt: "Portrait, head and shoulders", zoom: 1, y: 0.3 },
  { src: PORTRAIT, alt: "Portrait, eyes closed in", zoom: 1.5, x: 0.5, y: 0.3 },
  { src: RIDGE, alt: "Ridge line at dusk", zoom: 1 },
  { src: RIDGE, alt: "Ridge line, the far peaks", zoom: 1.35, x: 0.85, y: 0.4 },
  { src: PINES, alt: "Pine forest, looking up", zoom: 1 },
  {
    src: PINES,
    alt: "Pine forest, light through trunks",
    zoom: 1.3,
    x: 0.3,
    y: 0.7,
  },
  { src: VALLEY, alt: "Valley road", zoom: 1 },
  { src: VALLEY, alt: "Valley road, the bend", zoom: 1.4, x: 0.6, y: 0.75 },
];

/** A small seeded random, so every frame keeps its own wobble. */
const seeded = (seed: number) => {
  let s = seed * 9301 + 49_297;
  return () => {
    s = (s * 9301 + 49_297) % 233_280;
    return s / 233_280;
  };
};

/**
 * A china-marker loop: a lopsided ellipse that runs past where it started,
 * drawn in a 100 x 100 box stretched over the frame.
 */
function loopPath(seed: number) {
  const rand = seeded(seed + 1);
  const start = -2.2 + rand() * 0.6;
  const sweep = Math.PI * 2 + 0.35 + rand() * 0.3;
  const tilt = (rand() - 0.5) * 0.12;
  const steps = 56;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = start + sweep * t;
    // The hand drifts outward as it goes round, so the ends don't meet.
    const grow = 1 + t * 0.06;
    const wobble = 1 + Math.sin(a * 3 + seed) * 0.015;
    const rx = 52 * grow * wobble;
    const ry = 55 * grow * wobble;
    const x = 50 + Math.cos(a) * rx - Math.sin(a) * ry * tilt;
    const y = 50 + Math.sin(a) * ry + Math.cos(a) * rx * tilt;
    points.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return points.join(" ");
}

function MarkStroke({
  mark,
  index,
  reduceMotion,
}: {
  mark: Mark;
  index: number;
  reduceMotion: boolean;
}) {
  const draw = (delay: number) => ({
    initial: { pathLength: 0, opacity: 1 },
    animate: { pathLength: 1, opacity: 1 },
    transition: reduceMotion
      ? { duration: 0 }
      : {
          pathLength: { duration: 0.32, ease: DRAW_EASE, delay },
          opacity: { duration: 0 },
        },
  });
  const paths =
    mark === "pick"
      ? [loopPath(index)]
      : ["M14 16 Q 48 46 86 84", "M84 14 Q 54 50 16 86"];
  return (
    <motion.svg
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 z-10 h-[calc(100%+12px)] w-[calc(100%+12px)] overflow-visible text-red-600 dark:text-red-500"
      exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.15 } }}
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      {paths.map((d, i) => (
        <motion.path
          d={d}
          fill="none"
          key={d}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
          {...draw(i * 0.2)}
        />
      ))}
    </motion.svg>
  );
}

/** Image layer for a frame: the shot, framed and zoomed. */
const frameStyle = (frame: ContactFrame): CSSProperties => ({
  backgroundImage: `url("${frame.src}")`,
  backgroundSize: `${(frame.zoom ?? 1) * 100}%`,
  backgroundPosition: `${(frame.x ?? 0.5) * 100}% ${(frame.y ?? 0.5) * 100}%`,
});

interface Lens {
  frame: ContactFrame;
  /** Loupe center, in the sheet's px. */
  left: number;
  top: number;
  /** Background for the loupe. */
  size: string;
  position: string;
}

/** What the loupe shows over `frame`, for a pointer at (px, py) in it. */
function lensFor(
  frame: ContactFrame,
  rect: DOMRect,
  px: number,
  py: number
): Pick<Lens, "size" | "position"> {
  const zoom = frame.zoom ?? 1;
  const w = rect.width * zoom;
  const h = rect.height * zoom;
  const ix = px - (rect.width - w) * (frame.x ?? 0.5);
  const iy = py - (rect.height - h) * (frame.y ?? 0.5);
  return {
    size: `${w * ZOOM}px ${h * ZOOM}px`,
    position: `${LOUPE / 2 - ix * ZOOM}px ${LOUPE / 2 - iy * ZOOM}px`,
  };
}

const nextMark = (mark: Mark | undefined): Mark | undefined => {
  if (!mark) {
    return "pick";
  }
  return mark === "pick" ? "reject" : undefined;
};

function Frame({
  frame,
  index,
  number,
  mark,
  loupe,
  reduceMotion,
  onMark,
  onLens,
  onLeave,
}: {
  frame: ContactFrame;
  index: number;
  number: number;
  mark: Mark | undefined;
  loupe: boolean;
  reduceMotion: boolean;
  onMark: (index: number, mark: Mark | undefined) => void;
  onLens: (event: PointerEvent<HTMLButtonElement>, frame: ContactFrame) => void;
  onLeave: () => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, Mark | undefined> = {
      p: mark === "pick" ? undefined : "pick",
      x: mark === "reject" ? undefined : "reject",
      Backspace: undefined,
    };
    if (event.key in keys) {
      event.preventDefault();
      onMark(index, keys[event.key]);
    }
  };
  let state = "";
  if (mark) {
    state = mark === "pick" ? ", picked" : ", struck";
  }
  return (
    <div className="relative">
      <button
        aria-label={`Frame ${number}: ${frame.alt}${state}`}
        className={cn(
          "relative block aspect-[3/2] w-full overflow-hidden bg-zinc-800 outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
          loupe && "cursor-none"
        )}
        onClick={() => {
          // Lift the loupe so you see the mark go down.
          onLeave();
          onMark(index, nextMark(mark));
        }}
        onKeyDown={onKeyDown}
        onPointerLeave={onLeave}
        onPointerMove={(event) => onLens(event, frame)}
        type="button"
      >
        <span
          className={cn(
            "absolute inset-0 bg-no-repeat transition-opacity duration-200",
            mark === "reject" && "opacity-35"
          )}
          style={frameStyle(frame)}
        />
      </button>
      <AnimatePresence initial={false}>
        {mark && (
          <MarkStroke
            index={index}
            key={mark}
            mark={mark}
            reduceMotion={reduceMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** A row of sprocket holes along the film edge. */
function Sprockets() {
  return (
    <div
      aria-hidden="true"
      className="mx-1 h-[5px]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(to right, var(--paper) 0 7px, transparent 7px 14px)",
      }}
    />
  );
}

/**
 * A photographer's contact sheet, for picking from a shoot. Click a frame to
 * circle it in china marker, again to strike it out, and hover to look
 * through a loupe at the detail before you decide.
 */
export default function ContactSheet({
  frames = DEMO_FRAMES,
  perStrip = 4,
  firstFrame = 12,
  title = "Roll 14 · Lisbon",
  defaultMarks = { 1: "pick", 5: "reject", 8: "pick" },
  onExport,
  className,
}: ContactSheetProps) {
  const [marks, setMarks] = useState<Record<number, Mark>>(defaultMarks);
  const [lens, setLens] = useState<Lens | null>(null);
  const [loupe, setLoupe] = useState(true);
  const [exported, setExported] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  const strips: number[][] = [];
  for (let i = 0; i < frames.length; i += perStrip) {
    strips.push(frames.slice(i, i + perStrip).map((_, k) => i + k));
  }
  const picked = Object.keys(marks)
    .map(Number)
    .filter((i) => marks[i] === "pick")
    .sort((a, b) => a - b);
  const struck = Object.values(marks).filter((m) => m === "reject").length;

  const mark = (index: number, next: Mark | undefined) => {
    setExported(false);
    setMarks((current) => {
      const copy = { ...current };
      if (next) {
        copy[index] = next;
      } else {
        Reflect.deleteProperty(copy, index);
      }
      return copy;
    });
  };

  const onLens = (
    event: PointerEvent<HTMLButtonElement>,
    frame: ContactFrame
  ) => {
    const sheet = sheetRef.current?.getBoundingClientRect();
    if (!(loupe && sheet) || event.pointerType !== "mouse") {
      setLens(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    setLens({
      frame,
      left: event.clientX - sheet.left,
      top: event.clientY - sheet.top,
      ...lensFor(frame, rect, px, py),
    });
  };

  return (
    <div
      className={cn(
        "relative w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-4 [--paper:#ffffff] sm:p-6 dark:border-zinc-800 dark:bg-zinc-900 dark:[--paper:#18181b]",
        className
      )}
      ref={sheetRef}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="leading-tight">
          <p className="font-medium text-sm text-zinc-900 dark:text-zinc-100">
            {title}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Click to circle a frame, again to strike it.
          </p>
        </div>
        <button
          aria-pressed={loupe}
          className={cn(
            "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 font-medium text-xs outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-zinc-400",
            loupe
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          )}
          onClick={() => setLoupe((on) => !on)}
          type="button"
        >
          <ZoomIn aria-hidden className="size-3.5" />
          Loupe
        </button>
      </div>

      <div className="mt-4 space-y-3 sm:space-y-4">
        {strips.map((strip, s) => (
          <div className="rounded-[3px] bg-zinc-950 py-1" key={strip[0]}>
            <Sprockets />
            <div
              className="mt-1 grid gap-1 px-1"
              style={{ gridTemplateColumns: `repeat(${perStrip}, 1fr)` }}
            >
              {strip.map((i) => (
                <Frame
                  frame={frames[i]}
                  index={i}
                  key={i}
                  loupe={loupe}
                  mark={marks[i]}
                  number={firstFrame + i}
                  onLeave={() => setLens(null)}
                  onLens={onLens}
                  onMark={mark}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="mt-0.5 grid px-1 font-mono text-[8px] text-orange-300/70 leading-3 sm:text-[9px]"
              style={{ gridTemplateColumns: `repeat(${perStrip}, 1fr)` }}
            >
              {strip.map((i) => (
                <span className="flex justify-between px-1" key={i}>
                  <span>{firstFrame + i}</span>
                  <span>▸{firstFrame + i}A</span>
                </span>
              ))}
            </div>
            <Sprockets />
            <span className="sr-only">Strip {s + 1}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          {picked.length} picked · {struck} struck
        </p>
        <div className="flex items-center gap-1.5">
          <button
            className="h-8 cursor-pointer rounded-full px-3 font-medium text-xs text-zinc-600 outline-none transition-colors duration-150 hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-default disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
            disabled={Object.keys(marks).length === 0}
            onClick={() => {
              setMarks({});
              setExported(false);
            }}
            type="button"
          >
            Clear
          </button>
          <button
            className={cn(
              "flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 font-medium text-xs tabular-nums outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-40 dark:focus-visible:ring-offset-zinc-900",
              exported
                ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-emerald-950"
                : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            )}
            disabled={picked.length === 0}
            onClick={() => {
              onExport?.(picked);
              setExported(true);
            }}
            type="button"
          >
            {exported && (
              <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
            )}
            {exported ? "Sent to edit" : `Export ${picked.length}`}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {lens && (
          <motion.div
            animate={{ opacity: 1 }}
            aria-hidden="true"
            className="pointer-events-none absolute z-20 rounded-full bg-zinc-900 bg-no-repeat shadow-[0_8px_24px_rgb(0_0_0/0.35),0_0_0_1px_rgb(255_255_255/0.5),0_0_0_4px_rgb(24_24_27/0.9)]"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            style={{
              width: LOUPE,
              height: LOUPE,
              left: lens.left - LOUPE / 2,
              top: lens.top - LOUPE / 2,
              backgroundImage: `url("${lens.frame.src}")`,
              backgroundSize: lens.size,
              backgroundPosition: lens.position,
            }}
            transition={{ duration: reduceMotion ? 0 : 0.12 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
