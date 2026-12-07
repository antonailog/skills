// 来源：https://biggerpicture.henrygd.me/ | 许可证：MIT（henrygd/bigger-picture）
// 移植说明：工程未安装 bigger-picture 包，依据源码 bigger-picture.svelte、components/image.svelte 与 dist/bigger-picture.css 还原缩略图坐标 scale3d 入场过渡、点击/滚轮定点缩放、放大态拖拽平移（含释放惯性）、未放大态左右切图与上滑关闭，以及经典半透明贴边控件与缩放自动隐藏图注；同时提供模态灯箱与官方 inline 内联画廊双模式。

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./styles.css";

interface BpItem {
  id: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  src: string;
}

function makeGraphic(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const ITEMS: BpItem[] = [
  {
    id: "yosemite",
    alt: "Yosemite granite valley",
    caption: "优胜美地酋长岩 · 点击图片或滚动鼠标即可无级缩放与平移",
    width: 1600,
    height: 1067,
    src: makeGraphic(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="bp1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e3a8a"/>
            <stop offset="55%" stop-color="#60a5fa"/>
            <stop offset="100%" stop-color="#fef3c7"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#bp1)"/>
        <polygon points="0,1067 0,320 420,240 610,590 610,1067" fill="#475569"/>
        <polygon points="1040,1067 1040,480 1240,210 1600,290 1600,1067" fill="#334155"/>
        <polygon points="420,240 610,590 480,680 340,420" fill="#cbd5e1" opacity="0.5"/>
        <path d="M580 1067 Q760 790 830 620 L890 620 Q920 790 1070 1067 Z" fill="#0284c7" opacity="0.72"/>
        <path d="M0 840 Q320 770 590 870 L590 1067 L0 1067 Z" fill="#14532d"/>
        <path d="M1010 860 Q1300 780 1600 840 L1600 1067 L1010 1067 Z" fill="#166534"/>
      </svg>
    `),
  },
  {
    id: "minimal-arch",
    alt: "Warm terracotta desert arches",
    caption: "摩洛哥陶土拱廊 · 放大后底部图注自动淡出，聚焦画面细节",
    width: 1600,
    height: 1067,
    src: makeGraphic(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <rect width="1600" height="1067" fill="#d97757"/>
        <path d="M180 1067 L180 440 A240 240 0 0 1 660 440 L660 1067 Z" fill="#7c2d12"/>
        <path d="M260 1067 L260 470 A160 160 0 0 1 580 470 L580 1067 Z" fill="#fef3c7"/>
        <path d="M940 1067 L940 440 A240 240 0 0 1 1420 440 L1420 1067 Z" fill="#7c2d12"/>
        <path d="M1020 1067 L1020 470 A160 160 0 0 1 1340 470 L1340 1067 Z" fill="#fde68a"/>
        <rect y="940" width="1600" height="127" fill="#9a3412"/>
        <circle cx="800" cy="240" r="64" fill="#fffbeb" opacity="0.88"/>
      </svg>
    `),
  },
  {
    id: "winter-cabin",
    alt: "Nordic snowy pine cabin",
    caption: "北欧雪林木屋 · 未放大态可左右滑动切图或上滑关闭",
    width: 1600,
    height: 1067,
    src: makeGraphic(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="bp3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="65%" stop-color="#1e3a5f"/>
            <stop offset="100%" stop-color="#93c5fd"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="720" fill="url(#bp3)"/>
        <rect y="715" width="1600" height="352" fill="#e2e8f0"/>
        <polygon points="180,740 280,430 380,740" fill="#1e293b"/>
        <polygon points="340,760 430,490 520,760" fill="#0f172a"/>
        <polygon points="1160,750 1270,420 1380,750" fill="#1e293b"/>
        <rect x="650" y="610" width="290" height="155" fill="#7c2d12"/>
        <polygon points="620,615 795,485 970,615" fill="#f8fafc"/>
        <rect x="705" y="655" width="66" height="62" fill="#fef08a"/>
        <rect x="815" y="655" width="66" height="62" fill="#fde047"/>
      </svg>
    `),
  },
  {
    id: "emerald-bay",
    alt: "Emerald lagoon aerial view",
    caption: "翡翠海湾航拍 · 约 4KB 极轻量架构，兼顾模态与内联画廊",
    width: 1600,
    height: 1067,
    src: makeGraphic(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <rect width="1600" height="1067" fill="#0d9488"/>
        <path d="M0 0 L680 0 C540 280 710 560 460 1067 L0 1067 Z" fill="#fef3c7"/>
        <path d="M0 0 L520 0 C410 280 560 560 320 1067 L0 1067 Z" fill="#15803d"/>
        <path d="M680 0 C540 280 710 560 460 1067" fill="none" stroke="#ffffff" stroke-width="26" opacity="0.65"/>
        <path d="M740 0 C610 290 780 570 535 1067" fill="none" stroke="#ccfbf1" stroke-width="14" opacity="0.5"/>
        <ellipse cx="1140" cy="540" rx="54" ry="18" transform="rotate(-24 1140 540)" fill="#ffffff"/>
      </svg>
    `),
  },
];

const VARIANTS = [
  { key: "modal", label: "灯箱展开 (modal)" },
  { key: "inline", label: "内联画廊 (inline)" },
] as const;

type ModeKey = (typeof VARIANTS)[number]["key"];

export default function BiggerPictureLightboxDemo() {
  const [mode, setMode] = useState<ModeKey>("modal");
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [slideAnim, setSlideAnim] = useState<"none" | "left" | "right">("none");
  const [scaleInStyle, setScaleInStyle] = useState<{
    dx: number;
    dy: number;
    sx: number;
    sy: number;
    active: boolean;
  }>({ dx: 0, dy: 0, sx: 1, sy: 1, active: false });

  const boxRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    samples: { x: number; y: number }[];
  } | null>(null);

  const isVisible = mode === "inline" || open;
  const activeItem = ITEMS[position];
  const isZoomed = zoom > 1.02;

  const resetTransform = useCallback(() => {
    setZoom(1);
    setTranslate({ x: 0, y: 0 });
  }, []);

  const boundTranslate = useCallback(
    (nx: number, ny: number, nextZoom: number) => {
      const box = boxRef.current?.getBoundingClientRect();
      const maxX = box ? Math.max(0, (box.width * 0.85 * nextZoom - box.width) / 2 + 30) : 180;
      const maxY = box ? Math.max(0, (box.height * 0.8 * nextZoom - box.height) / 2 + 30) : 140;
      return {
        x: Math.max(-maxX, Math.min(maxX, nx)),
        y: Math.max(-maxY, Math.min(maxY, ny)),
      };
    },
    [],
  );

  const computeThumbTransform = useCallback((idx: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    const thumb = thumbRefs.current[idx]?.getBoundingClientRect();
    if (!box || !thumb) return null;
    const dx = thumb.left + thumb.width / 2 - (box.left + box.width / 2);
    const dy = thumb.top + thumb.height / 2 - (box.top + box.height / 2);
    const sx = Math.max(0.2, Math.min(0.65, thumb.width / Math.max(box.width * 0.84, 1)));
    const sy = Math.max(0.2, Math.min(0.65, thumb.height / Math.max(box.height * 0.78, 1)));
    return { dx, dy, sx, sy };
  }, []);

  const openAt = useCallback(
    (idx: number) => {
      setPosition(idx);
      resetTransform();
      const from = computeThumbTransform(idx);
      setOpen(true);
      if (from) {
        setScaleInStyle({ ...from, active: true });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setScaleInStyle({ dx: 0, dy: 0, sx: 1, sy: 1, active: false });
          });
        });
      }
    },
    [computeThumbTransform, resetTransform],
  );

  const closeModal = useCallback(() => {
    if (mode === "inline") return;
    const to = computeThumbTransform(position);
    resetTransform();
    if (to) {
      setScaleInStyle({ ...to, active: true });
      window.setTimeout(() => {
        setOpen(false);
        setScaleInStyle({ dx: 0, dy: 0, sx: 1, sy: 1, active: false });
      }, 260);
    } else {
      setOpen(false);
    }
  }, [computeThumbTransform, mode, position, resetTransform]);

  const step = useCallback(
    (dir: 1 | -1) => {
      setSlideAnim(dir > 0 ? "right" : "left");
      setPosition((p) => (p + dir + ITEMS.length) % ITEMS.length);
      resetTransform();
    },
    [resetTransform],
  );

  useEffect(() => {
    if (slideAnim === "none") return;
    const t = window.setTimeout(() => setSlideAnim("none"), 240);
    return () => window.clearTimeout(t);
  }, [slideAnim]);

  const changeZoom = useCallback(
    (delta: number, focal?: { cx: number; cy: number }) => {
      const next = Math.min(3.5, Math.max(1, Number((zoom + delta).toFixed(2))));
      setZoom(next);
      if (next <= 1.02) {
        setTranslate({ x: 0, y: 0 });
        return;
      }
      if (focal && boxRef.current) {
        const box = boxRef.current.getBoundingClientRect();
        const offsetX = focal.cx - (box.left + box.width / 2);
        const offsetY = focal.cy - (box.top + box.height / 2);
        const factor = next / zoom;
        setTranslate((prev) =>
          boundTranslate(
            prev.x + (-offsetX * factor + offsetX) * 0.55,
            prev.y + (-offsetY * factor + offsetY) * 0.55,
            next,
          ),
        );
      } else {
        setTranslate((prev) => boundTranslate(prev.x, prev.y, next));
      }
    },
    [boundTranslate, zoom],
  );

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (mode === "inline" && !isZoomed) return;
    e.preventDefault();
    changeZoom(e.deltaY / -320, { cx: e.clientX, cy: e.clientY });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: translate.x,
      originY: translate.y,
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY }],
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 5) d.moved = true;
    d.samples.push({ x: e.clientX, y: e.clientY });
    if (d.samples.length > 4) d.samples.shift();

    if (isZoomed) {
      setTranslate(boundTranslate(d.originX + dx, d.originY + dy, zoom));
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);

    if (!d.moved) {
      // Bigger Picture 经典单击放大/复原
      changeZoom(isZoomed ? -zoom + 1 : 1.5, { cx: e.clientX, cy: e.clientY });
      return;
    }

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (!isZoomed) {
      if (dy < -85 && mode === "modal") {
        closeModal();
        return;
      }
      if (Math.abs(dy) < 40) {
        if (dx > 45) step(-1);
        else if (dx < -45) step(1);
      }
      return;
    }

    // 放大态释放惯性
    if (d.samples.length >= 2) {
      const first = d.samples[0];
      const last = d.samples[d.samples.length - 1];
      setTranslate((prev) =>
        boundTranslate(prev.x + (last.x - first.x) * 2.2, prev.y + (last.y - first.y) * 2.2, zoom),
      );
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isVisible) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "Escape" && mode === "modal") {
      e.preventDefault();
      closeModal();
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            resetTransform();
            setOpen(false);
          }}
        />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {isVisible
            ? isZoomed
              ? `放大 ${Math.round(zoom * 100)}% · 拖拽平移，单击复原`
              : "单击图像缩放 · 左右滑切 · 上滑关闭"
            : "点击缩略图平滑缩放展开"}
        </span>
      </div>

      <div
        ref={boxRef}
        className="relative h-[440px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950"
      >
        {/* 模态模式底层缩略图网格 */}
        {mode === "modal" && (
          <div className="flex h-full flex-col justify-between p-4">
            <div className="grid flex-1 grid-cols-2 gap-3">
              {ITEMS.map((item, i) => (
                <button
                  key={item.id}
                  ref={(el) => {
                    thumbRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => openAt(i)}
                  className="group relative cursor-pointer overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900 text-left dark:border-neutral-800"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-white">
                    {item.caption.split(" · ")[0]}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-center text-[11px] text-neutral-400">
              Bigger Picture 缩略图原点 scale3d 展开 · 支持点击/滚轮放大、拖拽平移与图注显隐
            </p>
          </div>
        )}

        {/* Bigger Picture 灯箱 / 内联画廊视图 */}
        {isVisible && (
          <div
            role="dialog"
            aria-label="Bigger Picture"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={cn(
              "bigger-picture-lightbox-wrap",
              isZoomed && "bigger-picture-lightbox-zoomed",
            )}
          >
            <div
              className="bigger-picture-lightbox-backdrop"
              onClick={() => {
                if (mode === "modal") closeModal();
              }}
            />

            {/* 图像缩放与拖拽舞台 */}
            <div
              className={cn(
                "relative z-10 flex h-full w-full items-center justify-center p-10",
                isZoomed
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-zoom-in",
              )}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <img
                key={activeItem.id}
                src={activeItem.src}
                alt={activeItem.alt}
                draggable={false}
                className="max-h-full max-w-full rounded-[2px] object-contain shadow-2xl"
                style={{
                  transform: scaleInStyle.active
                    ? `translate3d(${scaleInStyle.dx}px, ${scaleInStyle.dy}px, 0) scale3d(${scaleInStyle.sx}, ${scaleInStyle.sy}, 1)`
                    : `translate3d(${translate.x + (slideAnim === "right" ? 18 : slideAnim === "left" ? -18 : 0)}px, ${translate.y}px, 0) scale(${zoom})`,
                  transition: isDragging
                    ? "none"
                    : "transform 380ms cubic-bezier(0.215, 0.61, 0.355, 1)",
                }}
              />
            </div>

            {/* 底部悬浮图注（放大时按原作自动淡出） */}
            <div className="bigger-picture-lightbox-cap">{activeItem.caption}</div>

            {/* 经典 Bigger Picture 贴边控件层 */}
            <div className="bigger-picture-lightbox-controls">
              <div className="bigger-picture-lightbox-count">
                {position + 1} / {ITEMS.length}
              </div>

              {mode === "modal" && (
                <button
                  type="button"
                  className="bigger-picture-lightbox-x"
                  title="关闭 (Esc)"
                  aria-label="关闭"
                  onClick={closeModal}
                >
                  <svg className="size-7" viewBox="0 0 32 32" fill="currentColor">
                    <path d="M24 10l-2-2-6 6-6-6-2 2 6 6-6 6 2 2 6-6 6 6 2-2-6-6z" />
                  </svg>
                </button>
              )}

              <button
                type="button"
                className="bigger-picture-lightbox-prev"
                title="上一张"
                aria-label="上一张"
                onClick={() => step(-1)}
              >
                <svg className="size-8 -scale-x-100" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z" />
                </svg>
              </button>

              <button
                type="button"
                className="bigger-picture-lightbox-next"
                title="下一张"
                aria-label="下一张"
                onClick={() => step(1)}
              >
                <svg className="size-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
