// 来源：https://react-photo-view.vercel.app/en-US/docs/getting-started | 许可证：Apache-2.0（MinJieLiu/react-photo-view）
// 移植说明：工程未安装 react-photo-view 包，依据源码 PhotoSlider.tsx / PhotoSlider.less / PhotoBox.less 还原缩略图坐标原点展开/回缩动效、44px 顶栏（含 toolbarRender 90°旋转与缩放插槽）、单击隐藏 HUD（clean 态）、滚轮/双击缩放、下拉渐隐关闭及加载中/加载失败占位态；弹层限定在卡片框内 absolute 渲染。

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Maximize2,
  Minimize2,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./styles.css";

interface PhotoItem {
  key: string;
  title: string;
  caption: string;
  src: string;
  status?: "ok" | "loading" | "broken";
}

function makeSvg(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const GALLERY_PHOTOS: PhotoItem[] = [
  {
    key: "kyoto",
    title: "京都岚山竹径",
    caption: "单击画面可切换纯净模式，向下拖拽可渐隐回缩关闭",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="bk1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#132a13"/>
            <stop offset="55%" stop-color="#31572c"/>
            <stop offset="100%" stop-color="#0f2010"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#bk1)"/>
        <g fill="#4f772d" opacity="0.85">
          <rect x="80" y="0" width="22" height="800"/><rect x="145" y="0" width="16" height="800"/>
          <rect x="235" y="0" width="26" height="800"/><rect x="330" y="0" width="18" height="800"/>
          <rect x="840" y="0" width="20" height="800"/><rect x="920" y="0" width="28" height="800"/>
          <rect x="1025" y="0" width="16" height="800"/><rect x="1090" y="0" width="24" height="800"/>
        </g>
        <g stroke="#90a955" stroke-width="3" opacity="0.65">
          <line x1="80" y1="180" x2="102" y2="180"/><line x1="235" y1="260" x2="261" y2="260"/>
          <line x1="920" y1="210" x2="948" y2="210"/><line x1="1090" y1="320" x2="1114" y2="320"/>
        </g>
        <polygon points="480,800 570,420 630,420 740,800" fill="#d8cbb8"/>
        <circle cx="600" cy="360" r="110" fill="#ecf39e" opacity="0.28"/>
      </svg>
    `),
  },
  {
    key: "harbor",
    title: "阿马尔菲海岸小镇",
    caption: "顶栏 toolbarRender 插槽提供 90° 旋转与倍率缩放按钮",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="amSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="65%" stop-color="#7dd3fc"/>
            <stop offset="100%" stop-color="#fef3c7"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="460" fill="url(#amSky)"/>
        <rect y="455" width="1200" height="345" fill="#0369a1"/>
        <path d="M0 470 L180 280 L480 240 L760 340 L940 470 Z" fill="#78716c"/>
        <g>
          <rect x="210" y="305" width="76" height="58" fill="#fef3c7"/><rect x="295" y="295" width="68" height="66" fill="#fed7aa"/>
          <rect x="372" y="320" width="84" height="54" fill="#fecaca"/><rect x="466" y="340" width="72" height="56" fill="#fef08a"/>
          <rect x="260" y="368" width="90" height="64" fill="#ffffff"/><rect x="362" y="382" width="78" height="52" fill="#fde68a"/>
          <rect x="548" y="365" width="82" height="60" fill="#fed7aa"/>
        </g>
        <path d="M840 610 Q910 590 980 610 L960 634 L860 634 Z" fill="#ffffff"/>
        <polygon points="910,605 910,515 955,590" fill="#f8fafc"/>
      </svg>
    `),
  },
  {
    key: "glacier",
    title: "巴塔哥尼亚蓝冰湖",
    caption: "支持滚轮、双击 2× 缩放与放大后自由拖拽平移",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="glSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="470" fill="url(#glSky)"/>
        <polygon points="0,470 220,170 430,470" fill="#cbd5e1"/>
        <polygon points="220,170 330,320 265,470 430,470" fill="#64748b"/>
        <polygon points="340,470 610,120 890,470" fill="#e2e8f0"/>
        <polygon points="610,120 755,305 680,470 890,470" fill="#475569"/>
        <polygon points="780,470 1010,205 1200,470" fill="#cbd5e1"/>
        <rect y="465" width="1200" height="335" fill="#0e7490"/>
        <polygon points="260,640 370,560 470,600 410,670" fill="#e0f2fe" opacity="0.9"/>
        <polygon points="690,680 810,610 920,665 820,715" fill="#bae6fd" opacity="0.85"/>
      </svg>
    `),
  },
  {
    key: "observatory",
    title: "阿塔卡马星空天文台",
    caption: "左右箭头与键盘方向键快速切换，边缘平滑过渡",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#030712"/>
            <stop offset="65%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#312e81"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#stSky)"/>
        <path d="M120 780 Q520 390 1080 30" stroke="#818cf8" stroke-width="110" stroke-opacity="0.16" fill="none"/>
        <g fill="#ffffff">
          <circle cx="180" cy="140" r="2.2"/><circle cx="340" cy="210" r="1.8"/><circle cx="510" cy="95" r="2.6"/>
          <circle cx="710" cy="180" r="2"/><circle cx="890" cy="120" r="2.4"/><circle cx="1040" cy="240" r="1.8"/>
          <circle cx="630" cy="310" r="1.6"/><circle cx="430" cy="360" r="2"/><circle cx="960" cy="340" r="2.2"/>
        </g>
        <path d="M0 620 L380 540 L760 580 L1200 500 L1200 800 L0 800 Z" fill="#0f172a"/>
        <path d="M510 585 A80 80 0 0 1 670 585 Z" fill="#e2e8f0"/>
        <rect x="502" y="585" width="176" height="45" fill="#94a3b8"/>
        <rect x="578" y="505" width="24" height="72" fill="#1e293b"/>
      </svg>
    `),
  },
];

const STATUS_PHOTOS: PhotoItem[] = [
  ...GALLERY_PHOTOS.slice(0, 2),
  {
    key: "loading-demo",
    title: "高分辨率原图加载中（loadingElement）",
    caption: "演示 PhotoProvider 的加载占位状态",
    src: "",
    status: "loading",
  },
  {
    key: "broken-demo",
    title: "破损链接占位（brokenElement）",
    caption: "演示图片加载失败时的优雅回退卡片",
    src: "",
    status: "broken",
  },
];

const VARIANTS = [
  { key: "open", label: "完整工具栏" },
  { key: "grid", label: "缩略图原地弹出" },
  { key: "states", label: "加载 / 错误态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function ReactPhotoViewDemo() {
  const [variant, setVariant] = useState<VariantKey>("open");
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [clean, setClean] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // 原点缩放动画偏移
  const [morphStyle, setMorphStyle] = useState<{
    x: number;
    y: number;
    s: number;
    active: boolean;
  }>({ x: 0, y: 0, s: 1, active: false });

  // 下拉关闭与拖拽状态
  const [pullY, setPullY] = useState(0);
  const [swipeX, setSwipeX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    axis: "x" | "y" | null;
    moved: boolean;
  } | null>(null);

  const photos = variant === "states" ? STATUS_PHOTOS : GALLERY_PHOTOS;
  const current = photos[index] ?? photos[0];

  const resetTransforms = useCallback(() => {
    setScale(1);
    setRotate(0);
    setPan({ x: 0, y: 0 });
    setPullY(0);
    setSwipeX(0);
    setClean(false);
  }, []);

  const computeOriginOffset = useCallback((targetIndex: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    const thumb = thumbRefs.current[targetIndex]?.getBoundingClientRect();
    if (!box || !thumb) return null;
    const dx = thumb.left + thumb.width / 2 - (box.left + box.width / 2);
    const dy = thumb.top + thumb.height / 2 - (box.top + box.height / 2);
    const s = Math.max(0.2, Math.min(0.6, thumb.width / Math.max(box.width * 0.78, 1)));
    return { x: dx, y: dy, s };
  }, []);

  const openAt = useCallback(
    (targetIndex: number) => {
      setIndex(targetIndex);
      resetTransforms();
      const origin = computeOriginOffset(targetIndex);
      setVisible(true);
      if (origin) {
        setMorphStyle({ x: origin.x, y: origin.y, s: origin.s, active: true });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setMorphStyle({ x: 0, y: 0, s: 1, active: false });
          });
        });
      }
    },
    [computeOriginOffset, resetTransforms],
  );

  const closeViewer = useCallback(() => {
    const origin = computeOriginOffset(index);
    if (origin) {
      setMorphStyle({ x: origin.x, y: origin.y, s: origin.s, active: true });
      window.setTimeout(() => {
        setVisible(false);
        setMorphStyle({ x: 0, y: 0, s: 1, active: false });
        resetTransforms();
      }, 220);
    } else {
      setVisible(false);
      resetTransforms();
    }
  }, [computeOriginOffset, index, resetTransforms]);

  const changeIndex = useCallback(
    (next: number) => {
      const wrapped = (next + photos.length) % photos.length;
      setIndex(wrapped);
      setScale(1);
      setRotate(0);
      setPan({ x: 0, y: 0 });
      setSwipeX(0);
    },
    [photos.length],
  );

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    resetTransforms();
    if (next === "grid") {
      setIndex(0);
      setVisible(false);
    } else if (next === "states") {
      setIndex(2);
      setVisible(true);
    } else {
      setIndex(0);
      setVisible(true);
    }
  };

  useEffect(() => {
    if (index >= photos.length) setIndex(0);
  }, [index, photos.length]);

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setScale((s) => {
      const next = Math.min(4, Math.max(1, Number((s + delta).toFixed(2))));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleDoubleClick = () => {
    if (current.status && current.status !== "ok") return;
    if (scale > 1) {
      setScale(1);
      setPan({ x: 0, y: 0 });
    } else {
      setScale(2);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      axis: null,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 5) d.moved = true;
    if (scale > 1) {
      const limit = 220 * (scale - 1);
      setPan({
        x: Math.max(-limit, Math.min(limit, d.originX + dx)),
        y: Math.max(-limit, Math.min(limit, d.originY + dy)),
      });
      return;
    }
    if (!d.axis && Math.hypot(dx, dy) > 6) {
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (d.axis === "y") {
      setPullY(dy);
    } else if (d.axis === "x") {
      setSwipeX(dx);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);

    if (!d.moved) {
      setClean((c) => !c);
      return;
    }

    if (scale <= 1) {
      if (d.axis === "y") {
        if (Math.abs(pullY) > 85) {
          closeViewer();
        } else {
          setPullY(0);
        }
      } else if (d.axis === "x") {
        if (swipeX < -65) {
          changeIndex(index + 1);
        } else if (swipeX > 65) {
          changeIndex(index - 1);
        } else {
          setSwipeX(0);
        }
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!visible) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      changeIndex(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      changeIndex(index + 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeViewer();
    }
  };

  const backdropOpacity = morphStyle.active
    ? 0.05
    : Math.max(0.15, 1 - Math.abs(pullY) / 300);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {visible ? "单击画面切换纯净态 · 下拉可渐隐关闭" : "点击缩略图从原坐标弹出"}
        </span>
      </div>

      <div
        ref={boxRef}
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 transition-[height] duration-300 dark:border-neutral-800 dark:bg-neutral-900",
          expanded ? "h-[520px]" : "h-[440px]",
        )}
      >
        {/* 底层缩略图网格 */}
        <div className="flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                PhotoProvider 缩略图画廊
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                点击任意卡片，图片从该槽位坐标平滑弹出至预览层
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAt(index)}
              className="cursor-pointer rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              打开预览
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {photos.map((item, i) => (
              <button
                key={item.key}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                type="button"
                onClick={() => openAt(i)}
                className="group relative h-36 cursor-pointer overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900 text-left dark:border-neutral-700"
              >
                {item.status === "loading" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 bg-neutral-900 text-xs text-neutral-300">
                    <div className="react-photo-view-spinner" />
                    <span>加载态示例</span>
                  </div>
                ) : item.status === "broken" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-neutral-900 text-xs text-neutral-400">
                    <ImageOff className="size-6 text-rose-400" />
                    <span>错误占位示例</span>
                  </div>
                ) : (
                  <img
                    src={item.src}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2.5 py-1.5 text-xs font-medium text-white">
                  {item.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* PhotoSlider 预览层 */}
        {visible && (
          <div
            role="dialog"
            aria-label="React Photo View"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={cn(
              "react-photo-view-portal",
              clean && "react-photo-view-clean",
            )}
          >
            <div
              className="react-photo-view-backdrop"
              style={{
                opacity: backdropOpacity,
                transition: dragging ? "none" : "opacity 260ms cubic-bezier(0.25, 0.8, 0.25, 1)",
              }}
            />

            {/* 44px 顶栏（含 toolbarRender 插槽） */}
            <div
              className="react-photo-view-banner"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="react-photo-view-counter">
                {index + 1} / {photos.length}
              </div>
              <div className="react-photo-view-banner-right">
                <button
                  type="button"
                  className="react-photo-view-tool-btn"
                  aria-label="放大"
                  title="放大"
                  onClick={() => setScale((s) => Math.min(4, Number((s + 0.5).toFixed(2))))}
                >
                  <ZoomIn className="size-4" />
                </button>
                <button
                  type="button"
                  className="react-photo-view-tool-btn"
                  aria-label="缩小"
                  title="缩小"
                  onClick={() =>
                    setScale((s) => {
                      const next = Math.max(1, Number((s - 0.5).toFixed(2)));
                      if (next <= 1) setPan({ x: 0, y: 0 });
                      return next;
                    })
                  }
                >
                  <ZoomOut className="size-4" />
                </button>
                <button
                  type="button"
                  className="react-photo-view-tool-btn"
                  aria-label="顺时针旋转 90°"
                  title="旋转 90°"
                  onClick={() => setRotate((r) => r + 90)}
                >
                  <RotateCw className="size-4" />
                </button>
                <button
                  type="button"
                  className="react-photo-view-tool-btn"
                  aria-label={expanded ? "退出全高" : "展开全高"}
                  title={expanded ? "退出全高" : "展开全高"}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                </button>
                <button
                  type="button"
                  className="react-photo-view-tool-btn"
                  aria-label="关闭预览"
                  title="关闭 (Esc)"
                  onClick={closeViewer}
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* 图片交互舞台 */}
            <div
              className="relative z-10 flex h-full w-full items-center justify-center px-12 py-14"
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                cursor: scale > 1 ? (dragging ? "grabbing" : "grab") : "default",
              }}
            >
              <div
                className="flex h-full w-full items-center justify-center"
                style={{
                  transform: morphStyle.active
                    ? `translate3d(${morphStyle.x}px, ${morphStyle.y}px, 0) scale(${morphStyle.s})`
                    : `translate3d(${pan.x + swipeX}px, ${pan.y + pullY}px, 0) scale(${scale}) rotate(${rotate}deg)`,
                  transition: dragging
                    ? "none"
                    : "transform 300ms cubic-bezier(0.25, 0.8, 0.25, 1)",
                }}
              >
                {current.status === "loading" ? (
                  <div className="flex flex-col items-center gap-3 rounded-xl bg-white/5 px-8 py-7 text-white backdrop-blur-sm">
                    <div className="react-photo-view-spinner" />
                    <span className="text-xs text-white/75">正在加载高清原图...</span>
                  </div>
                ) : current.status === "broken" ? (
                  <div className="flex flex-col items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-8 py-7 text-white">
                    <ImageOff className="size-9 text-rose-400" />
                    <span className="text-sm font-medium">图片加载失败</span>
                    <span className="text-xs text-white/60">
                      自定义 brokenElement 错误占位视图
                    </span>
                  </div>
                ) : (
                  <img
                    src={current.src}
                    alt={current.title}
                    draggable={false}
                    className="max-h-full max-w-full rounded-sm object-contain shadow-2xl"
                  />
                )}
              </div>
            </div>

            {/* 左右暗底方块箭头 */}
            <button
              type="button"
              className="react-photo-view-arrow react-photo-view-arrow-left"
              aria-label="上一张"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => changeIndex(index - 1)}
            >
              <span className="react-photo-view-arrow-box">
                <ChevronLeft className="size-6" />
              </span>
            </button>
            <button
              type="button"
              className="react-photo-view-arrow react-photo-view-arrow-right"
              aria-label="下一张"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => changeIndex(index + 1)}
            >
              <span className="react-photo-view-arrow-box">
                <ChevronRight className="size-6" />
              </span>
            </button>

            {/* 底部 overlayRender 信息条 */}
            <div className="react-photo-view-overlay flex items-center justify-between gap-2">
              <span className="truncate font-medium">{current.title}</span>
              <span className="shrink-0 text-[11px] text-white/70 tabular-nums">
                {Math.round(scale * 100)}% · {((rotate % 360) + 360) % 360}° · {current.caption}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
