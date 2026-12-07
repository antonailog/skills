// 来源：https://photoswipe.com/ | 许可证：MIT（dimsemenov/PhotoSwipe）
// 移植说明：工程未安装 photoswipe 包，依据源码 photoswipe.css、ui.js、opener.js 与手势模块规范，基于 motion/react 弹簧物理还原缩略图裁剪变形展开/飞回、双击/点击/滚轮定点缩放、放大后边缘回弹拖拽、水平惯性切图与下拉实时淡出关闭；弹层限定在卡片框内 absolute 渲染。

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { cn } from "@/lib/utils";
import "./styles.css";

interface PswpSlide {
  id: string;
  title: string;
  aspectLabel: string;
  width: number;
  height: number;
  src: string;
}

function makeArt(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const SLIDES: PswpSlide[] = [
  {
    id: "dolomites",
    title: "多洛米蒂锯齿峰 · Dolomites",
    aspectLabel: "16:10 宽画幅",
    width: 1600,
    height: 1000,
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
        <defs>
          <linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="55%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#dSky)"/>
        <polygon points="80,760 320,250 510,540 690,180 860,520 1080,220 1290,480 1470,290 1600,660 1600,1000 0,1000" fill="#334155"/>
        <polygon points="320,250 420,410 355,450 285,375" fill="#f8fafc" opacity="0.72"/>
        <polygon points="690,180 790,375 710,410 640,315" fill="#f8fafc" opacity="0.8"/>
        <polygon points="1080,220 1185,395 1110,430 1035,340" fill="#f8fafc" opacity="0.75"/>
        <path d="M0 720 Q420 640 840 735 T1600 690 L1600 1000 L0 1000 Z" fill="#15803d"/>
        <path d="M0 820 Q500 740 1020 840 T1600 790 L1600 1000 L0 1000 Z" fill="#14532d"/>
        <rect x="740" y="750" width="64" height="44" fill="#78350f"/>
        <polygon points="732,752 772,722 812,752" fill="#451a03"/>
      </svg>
    `),
  },
  {
    id: "spiral-stair",
    title: "螺旋天窗中庭 · Spiral Atrium",
    aspectLabel: "3:4 竖构图",
    width: 1200,
    height: 1600,
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">
        <rect width="1200" height="1600" fill="#18181b"/>
        <circle cx="600" cy="800" r="560" fill="#27272a"/>
        <circle cx="600" cy="800" r="460" fill="#3f3f46"/>
        <circle cx="600" cy="800" r="365" fill="#52525b"/>
        <circle cx="600" cy="800" r="275" fill="#71717a"/>
        <circle cx="600" cy="800" r="195" fill="#a1a1aa"/>
        <circle cx="600" cy="800" r="125" fill="#e4e4e7"/>
        <circle cx="600" cy="800" r="68" fill="#fef3c7"/>
        <g stroke="#09090b" stroke-width="5" opacity="0.45">
          <line x1="600" y1="240" x2="600" y2="1360"/>
          <line x1="40" y1="800" x2="1160" y2="800"/>
          <line x1="204" y1="404" x2="996" y2="1196"/>
          <line x1="996" y1="404" x2="204" y2="1196"/>
        </g>
        <path d="M600 240 A560 560 0 0 1 1160 800 L1060 800 A460 460 0 0 0 600 340 Z" fill="#f59e0b" opacity="0.28"/>
      </svg>
    `),
  },
  {
    id: "ocean-cliffs",
    title: "十二门徒岩海浪 · Great Ocean",
    aspectLabel: "16:10 宽画幅",
    width: 1600,
    height: 1000,
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
        <defs>
          <linearGradient id="ocSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="55%" stop-color="#7c2d12"/>
            <stop offset="100%" stop-color="#fbbf24"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="580" fill="url(#ocSky)"/>
        <rect y="575" width="1600" height="425" fill="#0c4a6e"/>
        <polygon points="220,760 250,410 340,420 375,760" fill="#92400e"/>
        <polygon points="560,720 595,460 660,475 685,720" fill="#78350f"/>
        <polygon points="940,780 990,375 1130,395 1180,780" fill="#b45309"/>
        <path d="M0 840 Q320 790 640 845 T1280 830 T1600 850 L1600 1000 L0 1000 Z" fill="#e0f2fe" opacity="0.38"/>
        <path d="M0 910 Q420 870 840 915 T1600 900 L1600 1000 L0 1000 Z" fill="#ffffff" opacity="0.28"/>
      </svg>
    `),
  },
  {
    id: "sakura-temple",
    title: "古刹樱雨庭院 · Blossom Courtyard",
    aspectLabel: "3:4 竖构图",
    width: 1200,
    height: 1600,
    src: makeArt(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">
        <defs>
          <linearGradient id="skSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="55%" stop-color="#be185d"/>
            <stop offset="100%" stop-color="#fbcfe8"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="1600" fill="url(#skSky)"/>
        <circle cx="880" cy="360" r="110" fill="#fff1f2" opacity="0.88"/>
        <polygon points="320,1080 600,880 880,1080" fill="#1f2937"/>
        <rect x="410" y="1080" width="380" height="240" fill="#111827"/>
        <rect x="520" y="1140" width="160" height="140" fill="#fef08a" opacity="0.85"/>
        <rect y="1310" width="1200" height="290" fill="#0f172a"/>
        <g fill="#f9a8d4" opacity="0.9">
          <circle cx="210" cy="480" r="145"/><circle cx="380" cy="420" r="110"/>
          <circle cx="1020" cy="640" r="160"/><circle cx="860" cy="700" r="105"/>
        </g>
        <path d="M0 780 Q240 620 420 510" stroke="#3f2720" stroke-width="26" fill="none"/>
      </svg>
    `),
  },
];

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface MorphFrame {
  x: number;
  y: number;
  scale: number;
  clip: string;
}

const PSWP_OPEN = { duration: 0.34, ease: [0.4, 0, 0.22, 1] as [number, number, number, number] };
const PSWP_SPRING = { type: "spring", stiffness: 320, damping: 32 } as const;

function fitInBox(slide: PswpSlide, bw: number, bh: number): BoxRect {
  const padX = 28;
  const padTop = 58;
  const padBottom = 34;
  const maxW = Math.max(120, bw - padX * 2);
  const maxH = Math.max(120, bh - padTop - padBottom);
  const ratio = Math.min(maxW / slide.width, maxH / slide.height);
  const width = slide.width * ratio;
  const height = slide.height * ratio;
  return {
    left: (bw - width) / 2,
    top: padTop + (maxH - height) / 2,
    width,
    height,
  };
}

function calcCropFrame(
  openRect: BoxRect,
  thumbRect: DOMRect,
  boxRect: DOMRect,
  slide: PswpSlide,
): MorphFrame {
  const relLeft = thumbRect.left - boxRect.left;
  const relTop = thumbRect.top - boxRect.top;
  const imgRatio = slide.width / slide.height;
  const thumbRatio = thumbRect.width / thumbRect.height;
  const coverW = imgRatio > thumbRatio ? thumbRect.height * imgRatio : thumbRect.width;
  const s = coverW / openRect.width;
  const insetX = Math.max(0, (openRect.width - thumbRect.width / s) / 2);
  const insetY = Math.max(0, (openRect.height - thumbRect.height / s) / 2);
  return {
    x: relLeft + thumbRect.width / 2 - (openRect.left + openRect.width / 2),
    y: relTop + thumbRect.height / 2 - (openRect.top + openRect.height / 2),
    scale: s,
    clip: `inset(${insetY.toFixed(1)}px ${insetX.toFixed(1)}px ${insetY.toFixed(1)}px ${insetX.toFixed(1)}px round ${(8 / s).toFixed(1)}px)`,
  };
}

const OPEN_CLIP = "inset(0px 0px 0px 0px round 2px)";

export default function PhotoSwipeLightboxDemo() {
  const [active, setActive] = useState<number | null>(null);
  const [openRect, setOpenRect] = useState<BoxRect | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [closing, setClosing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimer = useRef<number | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const clip = useMotionValue(OPEN_CLIP);
  const bgOpacity = useMotionValue(0);
  const uiOpacity = useMotionValue(0);
  const backdropBg = useTransform(bgOpacity, (v) => v);

  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    axis: "x" | "y" | null;
    moved: boolean;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);

  const current = active !== null ? SLIDES[active] : null;

  const openSlide = useCallback(
    (idx: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const box = stage.getBoundingClientRect();
      const target = fitInBox(SLIDES[idx], box.width, box.height);
      const thumb = thumbRefs.current[idx]?.getBoundingClientRect();

      if (closeTimer.current) {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }

      setActive(idx);
      setOpenRect(target);
      setZoomed(false);
      setZoomLevel(1);
      setClosing(false);

      if (thumb) {
        const from = calcCropFrame(target, thumb, box, SLIDES[idx]);
        x.set(from.x);
        y.set(from.y);
        scale.set(from.scale);
        clip.set(from.clip);
        bgOpacity.set(0);
        uiOpacity.set(0);

        animate(x, 0, PSWP_OPEN);
        animate(y, 0, PSWP_OPEN);
        animate(scale, 1, PSWP_OPEN);
        animate(clip, OPEN_CLIP, PSWP_OPEN);
        animate(bgOpacity, 1, PSWP_OPEN);
        animate(uiOpacity, 1, { duration: 0.25, delay: 0.08 });
      } else {
        x.set(0);
        y.set(0);
        scale.set(1);
        clip.set(OPEN_CLIP);
        bgOpacity.set(1);
        uiOpacity.set(1);
      }
    },
    [bgOpacity, clip, scale, uiOpacity, x, y],
  );

  const closeViewer = useCallback(
    (velocity?: { x: number; y: number }) => {
      if (active === null || !openRect || closing) return;
      setClosing(true);
      const stage = stageRef.current;
      const box = stage?.getBoundingClientRect();
      const thumb = thumbRefs.current[active]?.getBoundingClientRect();

      animate(uiOpacity, 0, { duration: 0.16 });
      animate(bgOpacity, 0, { duration: 0.28, ease: [0.4, 0, 0.22, 1] });

      if (box && thumb) {
        const to = calcCropFrame(openRect, thumb, box, SLIDES[active]);
        const vx = (velocity?.x ?? 0) * 800;
        const vy = (velocity?.y ?? 0) * 800;
        animate(x, to.x, { ...PSWP_SPRING, velocity: vx });
        animate(y, to.y, { ...PSWP_SPRING, velocity: vy });
        animate(scale, to.scale, PSWP_OPEN);
        animate(clip, to.clip, PSWP_OPEN);
        closeTimer.current = window.setTimeout(() => {
          setActive(null);
          setOpenRect(null);
          setZoomed(false);
          setZoomLevel(1);
          setClosing(false);
        }, 340);
      } else {
        setActive(null);
        setOpenRect(null);
        setZoomed(false);
        setZoomLevel(1);
        setClosing(false);
      }
    },
    [active, bgOpacity, clip, closing, openRect, scale, uiOpacity, x, y],
  );

  const applyZoom = useCallback(
    (nextZoom: number, focalClient?: { cx: number; cy: number }) => {
      const clamped = Math.min(3.2, Math.max(1, Number(nextZoom.toFixed(2))));
      setZoomLevel(clamped);
      setZoomed(clamped > 1.02);

      if (clamped <= 1.02) {
        animate(scale, 1, PSWP_OPEN);
        animate(x, 0, PSWP_OPEN);
        animate(y, 0, PSWP_OPEN);
        return;
      }

      if (focalClient && stageRef.current && openRect) {
        const box = stageRef.current.getBoundingClientRect();
        const centerX = box.left + openRect.left + openRect.width / 2;
        const centerY = box.top + openRect.top + openRect.height / 2;
        const dx = focalClient.cx - centerX;
        const dy = focalClient.cy - centerY;
        const maxPanX = Math.max(0, (openRect.width * clamped - box.width) / 2 + 40);
        const maxPanY = Math.max(0, (openRect.height * clamped - box.height) / 2 + 40);
        const targetX = Math.max(-maxPanX, Math.min(maxPanX, -dx * (clamped - 1) * 0.65));
        const targetY = Math.max(-maxPanY, Math.min(maxPanY, -dy * (clamped - 1) * 0.65));
        animate(x, targetX, PSWP_OPEN);
        animate(y, targetY, PSWP_OPEN);
      }
      animate(scale, clamped, PSWP_OPEN);
    },
    [openRect, scale, x, y],
  );

  const stepSlide = useCallback(
    (dir: 1 | -1) => {
      if (active === null || closing || !stageRef.current) return;
      const next = (active + dir + SLIDES.length) % SLIDES.length;
      const box = stageRef.current.getBoundingClientRect();
      setActive(next);
      setOpenRect(fitInBox(SLIDES[next], box.width, box.height));
      setZoomed(false);
      setZoomLevel(1);
      y.set(0);
      scale.set(1);
      clip.set(OPEN_CLIP);
      bgOpacity.set(1);
      uiOpacity.set(1);
      x.set(dir * 90);
      animate(x, 0, PSWP_SPRING);
    },
    [active, bgOpacity, clip, closing, scale, uiOpacity, x, y],
  );

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (active === null || closing) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.3 : -0.3;
    applyZoom(zoomLevel + delta, { cx: e.clientX, cy: e.clientY });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (closing || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: x.get(),
      originY: y.get(),
      axis: null,
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !stageRef.current || !openRect) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 5) d.moved = true;

    d.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (d.samples.length > 5) d.samples.shift();

    if (zoomed) {
      const box = stageRef.current.getBoundingClientRect();
      const maxX = Math.max(40, (openRect.width * zoomLevel - box.width) / 2 + 40);
      const maxY = Math.max(40, (openRect.height * zoomLevel - box.height) / 2 + 40);
      const rawX = d.originX + dx;
      const rawY = d.originY + dy;
      // PhotoSwipe 边缘橡皮筋阻尼
      const boundX =
        rawX > maxX
          ? maxX + (rawX - maxX) * 0.25
          : rawX < -maxX
            ? -maxX + (rawX + maxX) * 0.25
            : rawX;
      const boundY =
        rawY > maxY
          ? maxY + (rawY - maxY) * 0.25
          : rawY < -maxY
            ? -maxY + (rawY + maxY) * 0.25
            : rawY;
      x.set(boundX);
      y.set(boundY);
      return;
    }

    if (!d.axis && Math.hypot(dx, dy) > 6) {
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (d.axis === "x") {
      x.set(dx);
    } else if (d.axis === "y") {
      y.set(dy);
      x.set(dx * 0.35);
      const ratio = Math.min(1, Math.abs(dy) / 260);
      bgOpacity.set(Math.max(0.1, 1 - ratio * 0.85));
      uiOpacity.set(Math.max(0, 1 - ratio * 1.4));
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !stageRef.current || !openRect) return;
    dragRef.current = null;

    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1] ?? first;
    const dt = Math.max(1, last.t - first.t);
    const vx = (last.x - first.x) / dt;
    const vy = (last.y - first.y) / dt;

    if (!d.moved) {
      // PhotoSwipe click-to-zoom 交互
      applyZoom(zoomed ? 1 : 2.2, { cx: e.clientX, cy: e.clientY });
      return;
    }

    if (zoomed) {
      const box = stageRef.current.getBoundingClientRect();
      const maxX = Math.max(40, (openRect.width * zoomLevel - box.width) / 2 + 40);
      const maxY = Math.max(40, (openRect.height * zoomLevel - box.height) / 2 + 40);
      const targetX = Math.max(-maxX, Math.min(maxX, x.get() + vx * 110));
      const targetY = Math.max(-maxY, Math.min(maxY, y.get() + vy * 110));
      animate(x, targetX, PSWP_SPRING);
      animate(y, targetY, PSWP_SPRING);
      return;
    }

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (d.axis === "x") {
      if (dx < -60 || vx < -0.45) {
        stepSlide(1);
      } else if (dx > 60 || vx > 0.45) {
        stepSlide(-1);
      } else {
        animate(x, 0, PSWP_SPRING);
      }
    } else if (d.axis === "y") {
      if (Math.abs(dy) > 85 || Math.abs(vy) > 0.5) {
        closeViewer({ x: vx, y: vy });
      } else {
        animate(x, 0, PSWP_SPRING);
        animate(y, 0, PSWP_SPRING);
        animate(bgOpacity, 1, { duration: 0.22 });
        animate(uiOpacity, 1, { duration: 0.22 });
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (active === null) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeViewer();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepSlide(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepSlide(-1);
    }
  };

  return (
    <div className="photoswipe-lightbox-root flex w-full flex-col gap-2.5">
      <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
        <span>点击裁剪缩略图触发 PhotoSwipe v5 变形展开</span>
        <span className="tabular-nums">
          {active !== null
            ? zoomed
              ? `已放大 ${Math.round(zoomLevel * 100)}% · 拖拽平移`
              : "点击放大 · 左右滑切 · 下拉弹性关闭"
            : "含宽画幅与竖构图裁剪示例"}
        </span>
      </div>

      <div
        ref={stageRef}
        className="relative h-[450px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950"
      >
        {/* PhotoSwipe 裁剪缩略图网格 */}
        <div className="flex h-full flex-col justify-between p-4">
          <div className="grid flex-1 grid-cols-2 gap-3">
            {SLIDES.map((item, i) => (
              <button
                key={item.id}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                type="button"
                onClick={() => openSlide(i)}
                className="group relative cursor-pointer overflow-hidden rounded-lg bg-neutral-900 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                style={{ opacity: active === i ? 0 : 1 }}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 py-2 text-white">
                  <span className="truncate text-xs font-medium">{item.title}</span>
                  <span className="shrink-0 rounded bg-white/15 px-1.5 py-0.5 text-[10px] backdrop-blur-xs">
                    {item.aspectLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-center text-[11px] text-neutral-400 dark:text-neutral-500">
            缩略图按方形网格裁剪，点开后按原画幅裁剪框实时展开；下拉关闭时精准飞回原槽位
          </p>
        </div>

        {/* PhotoSwipe v5 灯箱层 */}
        {active !== null && openRect && current && (
          <div
            role="dialog"
            aria-label="PhotoSwipe Lightbox"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="photoswipe-lightbox-overlay"
          >
            <motion.div
              className="photoswipe-lightbox-bg"
              style={{ opacity: backdropBg }}
              onClick={() => closeViewer()}
            />

            {/* 裁剪变形图像层 */}
            <motion.div
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={cn(
                "absolute overflow-hidden",
                zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
              )}
              style={{
                left: openRect.left,
                top: openRect.top,
                width: openRect.width,
                height: openRect.height,
                x,
                y,
                scale,
                clipPath: clip,
                willChange: "transform, clip-path",
              }}
            >
              <img
                src={current.src}
                alt={current.title}
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
              />
            </motion.div>

            {/* PhotoSwipe 顶栏 UI */}
            <motion.div className="photoswipe-lightbox-topbar" style={{ opacity: uiOpacity }}>
              <div className="photoswipe-lightbox-counter">
                {active + 1} / {SLIDES.length}
              </div>

              {/* 经典 PhotoSwipe 放大镜按钮（放大后竖线隐藏变为减号） */}
              <button
                type="button"
                className="photoswipe-lightbox-btn"
                aria-label={zoomed ? "缩小至适应屏幕" : "放大查看"}
                title={zoomed ? "缩小" : "放大"}
                onClick={() => applyZoom(zoomed ? 1 : 2.2)}
              >
                <svg className="photoswipe-lightbox-icn size-7" viewBox="0 0 32 32" fill="currentColor">
                  <path d="M17.426 19.926a6 6 0 1 1 1.5-1.5L23 22.5 21.5 24l-4.074-4.074zM14 19a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />
                  <path d="M11 13.5h6v1h-6z" />
                  {!zoomed && <path d="M13.5 11h1v6h-1z" />}
                </svg>
              </button>

              {/* 经典 PhotoSwipe 关闭按钮 */}
              <button
                type="button"
                className="photoswipe-lightbox-btn mr-1"
                aria-label="关闭灯箱"
                title="关闭 (Esc)"
                onClick={() => closeViewer()}
              >
                <svg className="photoswipe-lightbox-icn size-7" viewBox="0 0 32 32" fill="currentColor">
                  <path d="M24 10l-2-2-6 6-6-6-2 2 6 6-6 6 2 2 6-6 6 6 2-2-6-6z" />
                </svg>
              </button>
            </motion.div>

            {/* PhotoSwipe 左右箭头 */}
            <motion.button
              type="button"
              style={{ opacity: uiOpacity }}
              className="photoswipe-lightbox-arrow photoswipe-lightbox-arrow-prev"
              aria-label="上一张"
              onClick={() => stepSlide(-1)}
            >
              <svg className="photoswipe-lightbox-icn size-11" viewBox="0 0 60 60" fill="currentColor">
                <path d="M29 43l-3 3-16-16 16-16 3 3-13 13 13 13z" />
              </svg>
            </motion.button>
            <motion.button
              type="button"
              style={{ opacity: uiOpacity }}
              className="photoswipe-lightbox-arrow photoswipe-lightbox-arrow-next"
              aria-label="下一张"
              onClick={() => stepSlide(1)}
            >
              <svg
                className="photoswipe-lightbox-icn size-11 -scale-x-100"
                viewBox="0 0 60 60"
                fill="currentColor"
              >
                <path d="M29 43l-3 3-16-16 16-16 3 3-13 13 13 13z" />
              </svg>
            </motion.button>

            {/* 底部图片名称提示 */}
            <motion.div
              style={{ opacity: uiOpacity }}
              className="pointer-events-none absolute inset-x-4 bottom-3 text-center text-xs text-white/80 drop-shadow"
            >
              {current.title}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
