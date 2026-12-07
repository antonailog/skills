// 来源：https://kokonutui.com/docs/cards/lightbox-grid | 许可证：MIT（kokonut-labs/kokonutui）
// 移植说明：完整移植原作 lightbox-grid.tsx 的几何测量、clip-path 原地展开与下拉弹簧飞回原格位物理动效；将 next/image 替换为标准 <img>，将 createPortal(document.body) 与 fixed inset-0 改为卡片容器内 absolute inset-0，移除锁页 overflow 和自动抢焦点，外链 Unsplash 替换为离线高精内联 SVG 风景图。

import {
  animate,
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export interface LightboxImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

function makeScene(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const DEFAULT_IMAGES: LightboxImage[] = [
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="k1s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e3a5f"/>
            <stop offset="55%" stop-color="#6096ba"/>
            <stop offset="100%" stop-color="#f4d3b3"/>
          </linearGradient>
          <linearGradient id="k1w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7fa8c4"/>
            <stop offset="100%" stop-color="#16324f"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="620" fill="url(#k1s)"/>
        <path d="M0 620 L210 350 L440 500 L690 250 L960 460 L1220 290 L1460 440 L1600 380 L1600 620 Z" fill="#2b4c6f"/>
        <path d="M0 620 L180 450 L420 555 L740 390 L1060 540 L1380 410 L1600 500 L1600 620 Z" fill="#18304a"/>
        <rect y="618" width="1600" height="449" fill="url(#k1w)"/>
        <path d="M620 820 L740 785 L860 820 L842 848 L638 848 Z" fill="#4a2c1d"/>
        <line x1="740" y1="785" x2="740" y2="710" stroke="#4a2c1d" stroke-width="5"/>
      </svg>
    `),
    alt: "A lake below mountains",
    width: 1600,
    height: 1067,
    caption: "Lake shore, early morning",
  },
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">
        <defs>
          <linearGradient id="k2s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="50%" stop-color="#3b82f6"/>
            <stop offset="100%" stop-color="#e0f2fe"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="1600" fill="url(#k2s)"/>
        <polygon points="0,1240 280,580 540,940 780,460 1050,860 1200,720 1200,1600 0,1600" fill="#1e293b"/>
        <polygon points="780,460 885,620 810,660 730,570" fill="#f8fafc" opacity="0.88"/>
        <ellipse cx="260" cy="1180" rx="440" ry="150" fill="#ffffff" opacity="0.72"/>
        <ellipse cx="820" cy="1260" rx="520" ry="180" fill="#f8fafc" opacity="0.82"/>
        <ellipse cx="540" cy="1440" rx="680" ry="200" fill="#e2e8f0" opacity="0.9"/>
      </svg>
    `),
    alt: "Peaks above the clouds",
    width: 1200,
    height: 1600,
    caption: "Above the cloud line",
  },
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="k3s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#k3s)"/>
        <path d="M0 540 Q320 390 680 510 T1600 470 L1600 1067 L0 1067 Z" fill="#64748b"/>
        <rect y="540" width="1600" height="140" fill="#f1f5f9" opacity="0.35"/>
        <path d="M0 700 Q440 530 920 690 T1600 640 L1600 1067 L0 1067 Z" fill="#334155"/>
        <path d="M0 840 Q360 710 780 860 T1600 810 L1600 1067 L0 1067 Z" fill="#1e293b"/>
      </svg>
    `),
    alt: "Misty hills",
    width: 1600,
    height: 1067,
    caption: "Fog over the hills",
  },
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">
        <rect width="1200" height="1600" fill="#132a13"/>
        <polygon points="340,0 590,0 1040,1600 580,1600" fill="#fef08a" opacity="0.22"/>
        <polygon points="640,0 840,0 1200,1280 910,1600" fill="#fde047" opacity="0.14"/>
        <g fill="#0b1d0b">
          <rect x="80" y="0" width="68" height="1600"/>
          <rect x="260" y="0" width="52" height="1600" opacity="0.82"/>
          <rect x="520" y="0" width="44" height="1600" opacity="0.72"/>
          <rect x="820" y="0" width="62" height="1600" opacity="0.85"/>
          <rect x="1030" y="0" width="76" height="1600"/>
        </g>
        <ellipse cx="600" cy="1540" rx="680" ry="180" fill="#31572c" opacity="0.55"/>
      </svg>
    `),
    alt: "Light through a forest",
    width: 1200,
    height: 1600,
    caption: "Forest, late afternoon",
  },
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="k5s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#31102f"/>
            <stop offset="48%" stop-color="#b45309"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="680" fill="url(#k5s)"/>
        <circle cx="800" cy="540" r="95" fill="#fffbeb" opacity="0.92"/>
        <path d="M0 640 L380 470 L780 620 L1220 440 L1600 610 L1600 1067 L0 1067 Z" fill="#451a03"/>
        <path d="M0 780 L520 620 L820 770 L1140 600 L1600 760 L1600 1067 L0 1067 Z" fill="#270e02"/>
      </svg>
    `),
    alt: "Sun setting over a valley",
    width: 1600,
    height: 1067,
    caption: "Valley at sunset",
  },
  {
    src: makeScene(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">
        <rect width="1200" height="1600" fill="#0f292e"/>
        <polygon points="0,0 440,0 380,1600 0,1600" fill="#1c3b3d"/>
        <polygon points="780,0 1200,0 1200,1600 840,1600" fill="#173033"/>
        <rect x="495" y="140" width="210" height="1140" fill="#e0f2fe" opacity="0.88"/>
        <rect x="530" y="140" width="48" height="1140" fill="#ffffff" opacity="0.7"/>
        <rect x="615" y="140" width="36" height="1140" fill="#bae6fd" opacity="0.65"/>
        <ellipse cx="600" cy="1320" rx="340" ry="110" fill="#f0f9ff" opacity="0.65"/>
        <rect y="1310" width="1200" height="290" fill="#0d4a57" opacity="0.8"/>
      </svg>
    `),
    alt: "A waterfall",
    width: 1200,
    height: 1600,
    caption: "Waterfall after rain",
  },
];

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const OPEN = { type: "spring", duration: 0.5, bounce: 0.12 } as const;
const CLOSE = { type: "spring", duration: 0.42, bounce: 0.08 } as const;
const SETTLE = { type: "spring", duration: 0.35, bounce: 0.2 } as const;

const MARGIN = 32;
const CAPTION_ROOM = 44;
const OPEN_RADIUS = 10;
const DISMISS_DISTANCE = 90;
const DISMISS_SPEED = 0.5;
const SWIPE_SPEED = 0.42;
const AXIS_LOCK = 6;

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Frame {
  x: number;
  y: number;
  scale: number;
  clip: string;
}

function fitRect(image: LightboxImage, vw: number, vh: number): Rect {
  const maxW = Math.max(120, vw - MARGIN * 2);
  const maxH = Math.max(120, vh - MARGIN * 2 - CAPTION_ROOM);
  const scale = Math.min(maxW / image.width, maxH / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    left: (vw - width) / 2,
    top: (vh - CAPTION_ROOM - height) / 2,
    width,
    height,
  };
}

const openClip = () => `inset(0px 0px 0px 0px round ${OPEN_RADIUS}px)`;

function thumbFrame(
  open: Rect,
  thumb: DOMRect,
  container: DOMRect,
  image: LightboxImage,
  radius: number,
): Frame {
  const relLeft = thumb.left - container.left;
  const relTop = thumb.top - container.top;
  const imageRatio = image.width / image.height;
  const thumbRatio = thumb.width / thumb.height;
  const coverWidth = imageRatio > thumbRatio ? thumb.height * imageRatio : thumb.width;
  const scale = coverWidth / open.width;
  const insetX = Math.max(0, (open.width - thumb.width / scale) / 2);
  const insetY = Math.max(0, (open.height - thumb.height / scale) / 2);
  return {
    x: relLeft + thumb.width / 2 - (open.left + open.width / 2),
    y: relTop + thumb.height / 2 - (open.top + open.height / 2),
    scale,
    clip: `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px round ${radius / scale}px)`,
  };
}

function IconButton({
  label,
  onClick,
  className,
  children,
  buttonRef,
  unavailable,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
  buttonRef?: Ref<HTMLButtonElement>;
  unavailable?: boolean;
}) {
  return (
    <button
      aria-disabled={unavailable || undefined}
      aria-label={label}
      className={cn(
        "flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-[background-color,opacity] duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white/70 aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-white/10",
        className,
      )}
      onClick={onClick}
      ref={buttonRef}
      type="button"
    >
      {children}
    </button>
  );
}

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-4", flip && "rotate-180")}
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        d="m6 3.5 4.5 4.5L6 12.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

interface ViewerProps {
  images: LightboxImage[];
  index: number;
  rect: Rect;
  containerHeight: number;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  clip: MotionValue<string>;
  alpha: MotionValue<number>;
  fade: MotionValue<number>;
  settled: boolean;
  onClose: (velocity?: { x: number; y: number }) => void;
  onStep: (direction: 1 | -1) => void;
}

function Viewer({
  images,
  index,
  rect,
  containerHeight,
  x,
  y,
  scale,
  clip,
  alpha,
  fade,
  settled,
  onClose,
  onStep,
}: ViewerProps) {
  const drag = useRef<{
    id: number;
    startX: number;
    startY: number;
    axis: "x" | "y" | null;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);
  const backdrop = useTransform(fade, (v) => v * 0.92);
  const image = images[index];
  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!settled || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
      samples: [{ x: event.clientX, y: event.clientY, t: event.timeStamp }],
    };
  };

  const followVertical = (dx: number, dy: number) => {
    const pull = Math.min(Math.abs(dy) / Math.max(containerHeight, 260), 1);
    x.set(dx);
    y.set(dy);
    scale.set(1 - pull * 0.45);
    fade.set(1 - Math.min(Math.abs(dy) / 260, 1) * 0.85);
  };

  const followHorizontal = (dx: number) => {
    const blocked = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext);
    x.set(blocked ? dx * 0.25 : dx);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.startX;
    const dy = event.clientY - d.startY;
    if (!d.axis) {
      if (Math.hypot(dx, dy) < AXIS_LOCK) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    d.samples.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    if (d.samples.length > 5) d.samples.shift();
    if (d.axis === "y") {
      followVertical(dx, dy);
    } else {
      followHorizontal(dx);
    }
  };

  const releaseVertical = (dy: number, velocity: { x: number; y: number }) => {
    if (Math.abs(dy) > DISMISS_DISTANCE || Math.abs(velocity.y) > DISMISS_SPEED) {
      onClose(velocity);
      return;
    }
    animate(x, 0, SETTLE);
    animate(y, 0, SETTLE);
    animate(scale, 1, SETTLE);
    animate(fade, 1, { duration: 0.2, ease: EASE });
  };

  const releaseHorizontal = (dx: number, vx: number) => {
    const far = Math.abs(dx) > rect.width * 0.22 || Math.abs(vx) > SWIPE_SPEED;
    if (far && dx < 0 && hasNext) {
      onStep(1);
    } else if (far && dx > 0 && hasPrev) {
      onStep(-1);
    } else {
      animate(x, 0, SETTLE);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1] ?? first;
    const dt = Math.max(1, last.t - first.t);
    const velocity = { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt };
    if (d.axis === "y") {
      releaseVertical(event.clientY - d.startY, velocity);
    } else if (d.axis === "x") {
      releaseHorizontal(event.clientX - d.startX, velocity.x);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowRight" && hasNext) {
      event.preventDefault();
      onStep(1);
    } else if (event.key === "ArrowLeft" && hasPrev) {
      event.preventDefault();
      onStep(-1);
    }
  };

  return (
    <div
      aria-label={image.caption ?? image.alt}
      className="absolute inset-0 z-30 outline-none"
      onKeyDown={handleKeyDown}
      role="dialog"
      tabIndex={0}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-zinc-950"
        onClick={() => onClose()}
        style={{ opacity: backdrop }}
      />

      <motion.div
        className="absolute cursor-grab touch-none select-none overflow-hidden active:cursor-grabbing"
        onLostPointerCapture={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          x,
          y,
          scale,
          clipPath: clip,
          opacity: alpha,
          willChange: "transform, clip-path",
        }}
      >
        <img
          alt={image.alt}
          className="pointer-events-none h-full w-full object-cover"
          draggable={false}
          src={image.src}
        />
      </motion.div>

      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: fade }}>
        <div className="pointer-events-auto absolute top-3 right-3 flex items-center gap-2.5">
          <span className="text-xs text-white/65 tabular-nums">
            {index + 1} / {images.length}
          </span>
          <IconButton label="Close" onClick={() => onClose()}>
            <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 16 16">
              <path
                d="m4 4 8 8M12 4l-8 8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.6"
              />
            </svg>
          </IconButton>
        </div>

        <IconButton
          className="pointer-events-auto absolute top-1/2 left-3 -translate-y-1/2"
          label="Previous photo"
          onClick={() => hasPrev && onStep(-1)}
          unavailable={!hasPrev}
        >
          <Chevron flip />
        </IconButton>
        <IconButton
          className="pointer-events-auto absolute top-1/2 right-3 -translate-y-1/2"
          label="Next photo"
          onClick={() => hasNext && onStep(1)}
          unavailable={!hasNext}
        >
          <Chevron />
        </IconButton>

        {image.caption ? (
          <p
            className="absolute inset-x-4 text-center text-xs text-white/80"
            style={{ top: rect.top + rect.height + 14 }}
          >
            {image.caption}
          </p>
        ) : null}
      </motion.div>
    </div>
  );
}

export default function KokonutLightboxGridDemo() {
  const images = DEFAULT_IMAGES;
  const [active, setActive] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [containerHeight, setContainerHeight] = useState(460);
  const [settled, setSettled] = useState(false);
  const [closing, setClosing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimer = useRef(0);
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const clip = useMotionValue(openClip());
  const alpha = useMotionValue(1);
  const fade = useMotionValue(0);

  const frameFor = useCallback(
    (index: number, openRect: Rect): Frame | null => {
      const thumb = thumbs.current[index];
      const container = containerRef.current;
      if (!thumb || !container) return null;
      const box = thumb.getBoundingClientRect();
      const cbox = container.getBoundingClientRect();
      const radius = Number.parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0;
      return thumbFrame(openRect, box, cbox, images[index], radius);
    },
    [images],
  );

  const open = useCallback(
    (index: number) => {
      const container = containerRef.current;
      if (!container) return;
      const cbox = container.getBoundingClientRect();
      setContainerHeight(cbox.height);
      const target = fitRect(images[index], cbox.width, cbox.height);
      const from = frameFor(index, target);
      setActive(index);
      setRect(target);
      setClosing(false);
      setSettled(false);
      alpha.set(1);

      if (!from || reduceMotion) {
        x.set(0);
        y.set(0);
        scale.set(1);
        clip.set(openClip());
        fade.set(0);
        alpha.set(0);
        animate(alpha, 1, { duration: 0.18 });
        animate(fade, 1, { duration: 0.18 }).then(() => setSettled(true));
        return;
      }

      x.set(from.x);
      y.set(from.y);
      scale.set(from.scale);
      clip.set(from.clip);
      fade.set(0);
      animate(x, 0, OPEN);
      animate(y, 0, OPEN);
      animate(scale, 1, OPEN);
      animate(clip, openClip(), OPEN);
      animate(fade, 1, { duration: 0.3, ease: EASE }).then(() => setSettled(true));
    },
    [alpha, clip, fade, frameFor, images, reduceMotion, scale, x, y],
  );

  const close = useCallback(
    (velocity?: { x: number; y: number }) => {
      if (active === null || !rect || closing) return;
      setClosing(true);
      const index = active;
      const to = frameFor(index, rect);
      const finish = () => {
        setActive(null);
        setRect(null);
        setClosing(false);
      };
      if (!to || reduceMotion) {
        animate(alpha, 0, { duration: 0.16 });
        animate(fade, 0, { duration: 0.16 }).then(finish);
        return;
      }
      const vx = (velocity?.x ?? 0) * 1000;
      const vy = (velocity?.y ?? 0) * 1000;
      animate(x, to.x, { ...CLOSE, velocity: vx });
      animate(y, to.y, { ...CLOSE, velocity: vy });
      animate(scale, to.scale, CLOSE);
      animate(clip, to.clip, CLOSE);
      animate(fade, 0, { duration: 0.28, ease: EASE });
      closeTimer.current = window.setTimeout(finish, 420);
    },
    [active, alpha, clip, closing, fade, frameFor, rect, reduceMotion, scale, x, y],
  );

  const step = useCallback(
    (direction: 1 | -1) => {
      if (active === null || closing || !containerRef.current) return;
      const next = active + direction;
      if (next < 0 || next >= images.length) return;
      const cbox = containerRef.current.getBoundingClientRect();
      setActive(next);
      setRect(fitRect(images[next], cbox.width, cbox.height));
      y.set(0);
      scale.set(1);
      clip.set(openClip());
      fade.set(1);
      if (reduceMotion) {
        x.set(0);
        alpha.set(1);
        return;
      }
      x.set(direction * 72);
      alpha.set(0);
      animate(x, 0, { duration: 0.32, ease: EASE });
      animate(alpha, 1, { duration: 0.22, ease: EASE });
    },
    [active, alpha, clip, closing, fade, images, reduceMotion, scale, x, y],
  );

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
        <span>点击照片槽位原地放大展开，按住下拉松手飞回原格位</span>
        <span>{active !== null ? "支持左右滑切 / 下拉关闭" : "6 格照片墙"}</span>
      </div>

      <div
        ref={containerRef}
        className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950"
      >
        <div className="w-full max-w-md">
          <ul className="grid grid-cols-3 gap-2">
            {images.map((image, index) => (
              <li
                className={cn(index === 0 && "col-span-2 row-span-2")}
                key={image.alt}
              >
                <button
                  aria-label={`Open ${image.alt}`}
                  className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-zinc-100 outline-offset-2 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:bg-zinc-800 dark:focus-visible:outline-white"
                  onClick={() => open(index)}
                  ref={(node) => {
                    thumbs.current[index] = node;
                  }}
                  style={{ opacity: active === index ? 0 : 1 }}
                  type="button"
                >
                  <img
                    alt={image.alt}
                    className="h-full w-full object-cover transition-[filter] duration-200 hover:brightness-95"
                    draggable={false}
                    src={image.src}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {active !== null && rect ? (
          <Viewer
            alpha={alpha}
            clip={clip}
            containerHeight={containerHeight}
            fade={fade}
            images={images}
            index={active}
            onClose={close}
            onStep={step}
            rect={rect}
            scale={scale}
            settled={settled && !closing}
            x={x}
            y={y}
          />
        ) : null}
      </div>
    </div>
  );
}
