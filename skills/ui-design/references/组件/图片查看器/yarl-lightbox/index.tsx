// 来源：https://yet-another-react-lightbox.com/examples/basic | 许可证：MIT（igordanchenko/yet-another-react-lightbox）
// 移植说明：工程未安装 yet-another-react-lightbox 包，依据源码 src/Lightbox.tsx、styles.scss 及 Zoom/Rotate/Thumbnails/Fullscreen/Download/Captions/Counter 插件结构，使用 React + 原始样式与图标高保真还原；fixed 改为卡片框内 absolute 渲染，键盘监听限定在容器聚焦范围内，使用内联高精矢量风景图避免离线断图。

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

interface YarlSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  width: number;
  height: number;
  filename: string;
}

function makeSceneSvg(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const SLIDES: YarlSlide[] = [
  {
    id: "fjord",
    title: "挪威峡湾晨雾 · Aurlandsfjord",
    description: "清晨 06:20 拍摄于西挪威峡湾观景台，水面静如镜面，支持滚轮或双指缩放查验远山纹理。",
    alt: "Norwegian fjord sunrise reflection",
    width: 1600,
    height: 1067,
    filename: "aurlandsfjord-sunrise.svg",
    src: makeSceneSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#14233c"/>
            <stop offset="45%" stop-color="#3a5e86"/>
            <stop offset="78%" stop-color="#e39d7b"/>
            <stop offset="100%" stop-color="#f7d3a6"/>
          </linearGradient>
          <linearGradient id="water1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#cfa28f"/>
            <stop offset="35%" stop-color="#38587a"/>
            <stop offset="100%" stop-color="#101d30"/>
          </linearGradient>
          <radialGradient id="sun1" cx="50%" cy="62%" r="28%">
            <stop offset="0%" stop-color="#fff8e0" stop-opacity="0.95"/>
            <stop offset="45%" stop-color="#f7b47c" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#f7b47c" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1600" height="650" fill="url(#sky1)"/>
        <rect width="1600" height="650" fill="url(#sun1)"/>
        <circle cx="800" cy="560" r="68" fill="#fff3d1" opacity="0.9"/>
        <path d="M0 640 L180 420 L340 485 L540 310 L710 470 L890 390 L1080 265 L1280 410 L1440 330 L1600 450 L1600 650 L0 650 Z" fill="#2c4464" opacity="0.72"/>
        <path d="M0 650 L150 470 L390 550 L620 430 L760 580 L980 460 L1220 350 L1420 510 L1600 430 L1600 650 Z" fill="#182a42"/>
        <path d="M1080 265 L1125 320 L1095 328 L1075 305 L1048 332 L1035 315 Z" fill="#e9eff7" opacity="0.7"/>
        <path d="M540 310 L580 358 L552 366 L535 342 L505 362 Z" fill="#e9eff7" opacity="0.65"/>
        <rect y="645" width="1600" height="422" fill="url(#water1)"/>
        <path d="M0 645 L150 810 L390 740 L620 845 L760 715 L980 825 L1220 915 L1420 770 L1600 845 L1600 645 Z" fill="#132236" opacity="0.45"/>
        <g stroke="#ffe4bd" stroke-opacity="0.32" stroke-width="2">
          <line x1="720" y1="670" x2="880" y2="670"/>
          <line x1="690" y1="692" x2="910" y2="692"/>
          <line x1="740" y1="716" x2="860" y2="716"/>
          <line x1="710" y1="744" x2="890" y2="744"/>
          <line x1="755" y1="774" x2="845" y2="774"/>
        </g>
        <path d="M180 790 Q240 775 310 790 L292 812 L198 812 Z" fill="#0d1726"/>
        <line x1="245" y1="790" x2="245" y2="725" stroke="#0d1726" stroke-width="3"/>
        <path d="M245 730 L282 778 L245 778 Z" fill="#f7e8d4" opacity="0.9"/>
      </svg>
    `),
  },
  {
    id: "pavilion",
    title: "清水混凝土美术馆 · Concrete Pavilion",
    description: "几何光影切割下的极简建筑立面，旋转 90° 可审视构图对称性与结构线条。",
    alt: "Minimalist concrete architectural facade",
    width: 1600,
    height: 1067,
    filename: "concrete-pavilion.svg",
    src: makeSceneSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="sky2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="55%" stop-color="#1e3a5f"/>
            <stop offset="100%" stop-color="#60a5fa"/>
          </linearGradient>
          <linearGradient id="wall2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e5e7eb"/>
            <stop offset="100%" stop-color="#9ca3af"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#sky2)"/>
        <polygon points="160,1067 160,240 780,120 780,1067" fill="url(#wall2)"/>
        <polygon points="780,120 1320,270 1320,1067 780,1067" fill="#6b7280"/>
        <polygon points="240,1067 240,340 700,255 700,1067" fill="#1f2937"/>
        <g stroke="#93c5fd" stroke-opacity="0.25" stroke-width="2">
          <line x1="240" y1="450" x2="700" y2="375"/>
          <line x1="240" y1="570" x2="700" y2="505"/>
          <line x1="240" y1="690" x2="700" y2="635"/>
          <line x1="240" y1="810" x2="700" y2="765"/>
          <line x1="390" y1="312" x2="390" y2="1067"/>
          <line x1="545" y1="284" x2="545" y2="1067"/>
        </g>
        <polygon points="840,360 1240,455 1240,680 840,610" fill="#fef3c7" opacity="0.9"/>
        <polygon points="840,360 1050,410 1050,645 840,610" fill="#f59e0b" opacity="0.35"/>
        <rect x="0" y="940" width="1600" height="127" fill="#111827"/>
        <circle cx="1390" cy="180" r="54" fill="#fde68a" opacity="0.88"/>
      </svg>
    `),
  },
  {
    id: "dunes",
    title: "纳米布金色沙丘 · Namib Dunes",
    description: "日落前 30 分钟侧逆光勾勒的沙脊明暗交界线，放大可见沙丘脊线与风纹层次。",
    alt: "Golden desert dunes at sunset",
    width: 1600,
    height: 1067,
    filename: "namib-dunes.svg",
    src: makeSceneSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3b1d36"/>
            <stop offset="48%" stop-color="#9c3f49"/>
            <stop offset="100%" stop-color="#f2a65a"/>
          </linearGradient>
          <linearGradient id="sandL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <linearGradient id="sandD" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7c2d12"/>
            <stop offset="100%" stop-color="#431407"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="620" fill="url(#sky3)"/>
        <circle cx="1180" cy="340" r="88" fill="#fef08a" opacity="0.85"/>
        <path d="M0 610 Q380 430 760 560 T1600 500 L1600 1067 L0 1067 Z" fill="#d97706"/>
        <path d="M0 720 Q460 510 920 690 T1600 620 L1600 1067 L0 1067 Z" fill="url(#sandL)"/>
        <path d="M760 560 Q850 690 920 1067 L1600 1067 L1600 620 Q1240 660 920 690 Z" fill="url(#sandD)" opacity="0.85"/>
        <path d="M0 860 Q360 720 790 880 T1600 810 L1600 1067 L0 1067 Z" fill="#9a3412"/>
        <path d="M0 860 Q280 910 580 1067 L0 1067 Z" fill="#451a03" opacity="0.78"/>
      </svg>
    `),
  },
  {
    id: "aurora",
    title: "冰岛黑沙滩极光 · Reynisfjara Aurora",
    description: "KP-6 级翠绿极光舞动在北大西洋玄武岩柱上方，黑色灯箱背景令暗部细节充分呈现。",
    alt: "Northern lights over black sand beach",
    width: 1200,
    height: 1500,
    filename: "iceland-aurora.svg",
    src: makeSceneSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500">
        <defs>
          <linearGradient id="night4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#020617"/>
            <stop offset="65%" stop-color="#0a1f2c"/>
            <stop offset="100%" stop-color="#0f2937"/>
          </linearGradient>
          <linearGradient id="aur4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0"/>
            <stop offset="45%" stop-color="#2dd4bf" stop-opacity="0.72"/>
            <stop offset="78%" stop-color="#4ade80" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="1500" fill="url(#night4)"/>
        <g fill="#ffffff" opacity="0.75">
          <circle cx="140" cy="140" r="2.2"/><circle cx="310" cy="95" r="1.8"/><circle cx="540" cy="180" r="2.5"/>
          <circle cx="810" cy="110" r="2"/><circle cx="1020" cy="190" r="2.6"/><circle cx="230" cy="270" r="1.6"/>
          <circle cx="940" cy="290" r="2"/><circle cx="670" cy="80" r="1.7"/><circle cx="430" cy="240" r="2.1"/>
        </g>
        <path d="M-40 620 C220 260 520 560 760 280 C940 90 1080 280 1240 200 L1240 640 C980 710 780 480 540 740 C300 940 120 740 -40 820 Z" fill="url(#aur4)"/>
        <path d="M0 1050 L240 890 L460 990 L740 830 L980 960 L1200 870 L1200 1500 L0 1500 Z" fill="#0b1320"/>
        <polygon points="820,1150 865,910 905,1150" fill="#111827"/>
        <polygon points="895,1160 935,960 970,1160" fill="#0f172a"/>
        <rect y="1140" width="1200" height="360" fill="#060c14"/>
        <ellipse cx="600" cy="1260" rx="460" ry="48" fill="#2dd4bf" opacity="0.16"/>
      </svg>
    `),
  },
  {
    id: "forest",
    title: "杉木雾林步道 · Redwood Mist",
    description: "午后丁达尔光线穿透红杉林冠层，可通过下载按钮保存当前视图原图。",
    alt: "Sunbeams through misty redwood forest",
    width: 1600,
    height: 1067,
    filename: "redwood-mist.svg",
    src: makeSceneSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="for5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d261c"/>
            <stop offset="50%" stop-color="#1e4d3a"/>
            <stop offset="100%" stop-color="#0a1c15"/>
          </linearGradient>
          <linearGradient id="beam5" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#fef9c3" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#for5)"/>
        <polygon points="220,0 440,0 980,1067 520,1067" fill="url(#beam5)"/>
        <polygon points="620,0 820,0 1380,1067 980,1067" fill="url(#beam5)" opacity="0.7"/>
        <g fill="#081711">
          <rect x="90" y="0" width="64" height="1067"/>
          <rect x="290" y="0" width="44" height="1067" opacity="0.82"/>
          <rect x="520" y="0" width="52" height="1067" opacity="0.75"/>
          <rect x="820" y="0" width="38" height="1067" opacity="0.65"/>
          <rect x="1080" y="0" width="70" height="1067" opacity="0.88"/>
          <rect x="1360" y="0" width="84" height="1067"/>
        </g>
        <path d="M580 1067 Q760 840 830 760 L875 760 Q855 860 990 1067 Z" fill="#3a2f27"/>
        <ellipse cx="800" cy="760" rx="680" ry="70" fill="#d1fae5" opacity="0.14"/>
      </svg>
    `),
  },
];

const VARIANTS = [
  { key: "bottom", label: "底部缩略条" },
  { key: "end", label: "右侧缩略条" },
  { key: "gallery", label: "画廊入口" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function YarlLightboxDemo() {
  const [variant, setVariant] = useState<VariantKey>("bottom");
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const slide = SLIDES[index];
  const thumbPosition = variant === "end" ? "end" : "bottom";

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setDragOffset(0);
  }, []);

  const showNotice = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    if (next === "gallery") {
      setOpen(false);
    } else {
      setOpen(true);
    }
    resetTransform();
  };

  const goTo = useCallback(
    (nextIndex: number) => {
      const wrapped = (nextIndex + SLIDES.length) % SLIDES.length;
      setIndex(wrapped);
      resetTransform();
    },
    [resetTransform],
  );

  const clampZoom = (val: number) => Math.min(4, Math.max(1, Number(val.toFixed(2))));

  const handleZoomIn = () => {
    setZoom((z) => clampZoom(z + 0.5));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = clampZoom(z - 0.5);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => {
      const next = clampZoom(z + delta);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleDoubleClick = () => {
    if (zoom > 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      setZoom(2.2);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (zoom > 1) {
      const limit = 260 * (zoom - 1);
      setPan({
        x: Math.max(-limit, Math.min(limit, d.startPanX + dx)),
        y: Math.max(-limit, Math.min(limit, d.startPanY + dy)),
      });
    } else {
      setDragOffset(dx);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    if (zoom <= 1) {
      const dx = e.clientX - d.startX;
      if (dx < -60) {
        goTo(index + 1);
      } else if (dx > 60) {
        goTo(index - 1);
      } else {
        setDragOffset(0);
      }
    }
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = slide.src;
    a.download = slide.filename;
    a.click();
    showNotice(`已下载 ${slide.filename}`);
  };

  const handleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      showNotice(next ? "已切换至宽幕影院高度" : "已恢复默认高度");
      return next;
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      handleZoomIn();
    } else if (e.key === "-") {
      e.preventDefault();
      handleZoomOut();
    }
  };

  return (
    <div className="yarl-lightbox-root flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          {open ? (
            <span className="tabular-nums">
              缩放 {Math.round(zoom * 100)}% · 旋转 {((rotation % 360) + 360) % 360}°
            </span>
          ) : (
            <span>点击任意缩略图打开 YARL 灯箱</span>
          )}
        </div>
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 transition-[height] duration-300 dark:border-neutral-800 dark:bg-neutral-900",
          isFullscreen ? "h-[540px]" : "h-[460px]",
        )}
      >
        {/* 底层画廊网格 */}
        <div className="flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                YARL 插件组合画廊
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Zoom · Rotate · Thumbnails · Fullscreen · Download · Captions · Counter
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                resetTransform();
              }}
              className="cursor-pointer rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              打开灯箱
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {SLIDES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIndex(i);
                  resetTransform();
                  setOpen(true);
                }}
                className={cn(
                  "group relative cursor-pointer overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950 text-left dark:border-neutral-800",
                  i === 0 ? "col-span-2 h-44" : "h-36",
                  i === 1 && "h-44",
                )}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-white">
                  {item.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* YARL 全能插件灯箱层 */}
        {open && (
          <div
            role="dialog"
            aria-label="Yet Another React Lightbox"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={cn(
              "yarl-lightbox-portal",
              thumbPosition === "end"
                ? "yarl-lightbox-portal-end"
                : "yarl-lightbox-portal-bottom",
            )}
          >
            {/* 主显示舞台 */}
            <div
              ref={stageRef}
              className="yarl-lightbox-stage"
              onWheel={handleWheel}
              onDoubleClick={handleDoubleClick}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in" }}
            >
              {/* Counter 插件 */}
              <div className="yarl-lightbox-counter">
                {index + 1} / {SLIDES.length}
              </div>

              {/* Captions 标题栏（当不与计数器冲突时偏移） */}
              {showCaptions && (
                <div
                  className="yarl-lightbox-captions-title"
                  style={{ paddingLeft: 76, paddingRight: 248 }}
                >
                  <div className="truncate text-sm font-semibold text-white">
                    {slide.title}
                  </div>
                </div>
              )}

              {/* Toolbar 插件组：Zoom / Rotate / Captions / Fullscreen / Download / Close */}
              <div
                className="yarl-lightbox-toolbar"
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="放大"
                  title="放大 (+)"
                  disabled={zoom >= 4}
                  onClick={handleZoomIn}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                    <path d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="缩小"
                  title="缩小 (-)"
                  disabled={zoom <= 1}
                  onClick={handleZoomOut}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="逆时针旋转 90°"
                  title="逆时针旋转 90°"
                  onClick={() => setRotation((r) => r - 90)}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.11 8.53 5.7 7.11C4.8 8.27 4.24 9.61 4.07 11h2.02c.14-.87.49-1.72 1.02-2.47zM6.09 13H4.07c.17 1.39.72 2.73 1.62 3.89l1.41-1.42c-.52-.75-.87-1.59-1.01-2.47zm1.01 5.32c1.16.9 2.51 1.44 3.9 1.61V17.9c-.87-.15-1.71-.49-2.46-1.03L7.1 18.32zM13 4.07V1L8.45 5.55 13 10V6.09c2.84.48 5 2.94 5 5.91s-2.16 5.43-5 5.91v2.02c3.95-.49 7-3.85 7-7.93s-3.05-7.44-7-7.93z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="顺时针旋转 90°"
                  title="顺时针旋转 90°"
                  onClick={() => setRotation((r) => r + 90)}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.55 5.55 11 1v3.07C7.06 4.56 4 7.92 4 12s3.05 7.44 7 7.93v-2.02c-2.84-.48-5-2.94-5-5.91s2.16-5.43 5-5.91V10l4.55-4.45zM19.93 11c-.17-1.39-.72-2.73-1.62-3.89l-1.42 1.42c.54.75.88 1.6 1.02 2.47h2.02zM13 17.9v2.02c1.39-.17 2.74-.71 3.9-1.61l-1.44-1.44c-.75.54-1.59.89-2.46 1.03zm3.89-2.42 1.42 1.41c.9-1.16 1.45-2.5 1.62-3.89h-2.02c-.14.87-.48 1.72-1.02 2.48z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label={showCaptions ? "隐藏图注" : "显示图注"}
                  title={showCaptions ? "隐藏图注" : "显示图注"}
                  onClick={() => setShowCaptions((v) => !v)}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d={
                        showCaptions
                          ? "M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1c0 .55-.45 1-1 1h-3c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1z"
                          : "M19 4H5c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H5V6h14v12zM7 15h3c.55 0 1-.45 1-1v-1H9.5v.5h-2v-3h2v.5H11v-1c0-.55-.45-1-1-1H7c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1zm7 0h3c.55 0 1-.45 1-1v-1h-1.5v.5h-2v-3h2v.5H18v-1c0-.55-.45-1-1-1h-3c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1z"
                      }
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="下载原图"
                  title="下载原图"
                  onClick={handleDownload}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 15v3H6v-3H4v3c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-3h-2zm-1-4-1.41-1.41L13 12.17V4h-2v8.17L8.41 9.59 7 11l5 5 5-5z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label={isFullscreen ? "退出影院高度" : "展开影院高度"}
                  title={isFullscreen ? "退出影院高度" : "展开影院高度"}
                  onClick={handleFullscreen}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d={
                        isFullscreen
                          ? "M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"
                          : "M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"
                      }
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="yarl-lightbox-button"
                  aria-label="关闭灯箱"
                  title="关闭 (Esc)"
                  onClick={() => setOpen(false)}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </svg>
                </button>
              </div>

              {/* 图像显示区 */}
              <div className="flex h-full w-full items-center justify-center p-10">
                <img
                  key={slide.id}
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  className="max-h-full max-w-full rounded-sm object-contain"
                  style={{
                    transform: `translate3d(${pan.x + dragOffset}px, ${pan.y}px, 0) scale(${zoom}) rotate(${rotation}deg)`,
                    transition: isDragging
                      ? "none"
                      : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </div>

              {/* 左右切图按钮 */}
              <button
                type="button"
                className="yarl-lightbox-button yarl-lightbox-nav yarl-lightbox-nav-prev"
                aria-label="上一张"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => goTo(index - 1)}
              >
                <svg className="size-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                </svg>
              </button>
              <button
                type="button"
                className="yarl-lightbox-button yarl-lightbox-nav yarl-lightbox-nav-next"
                aria-label="下一张"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => goTo(index + 1)}
              >
                <svg className="size-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </button>

              {/* Captions 底部描述栏 */}
              {showCaptions && (
                <div className="yarl-lightbox-captions-desc">{slide.description}</div>
              )}

              {/* 操作轻提示 */}
              {toast && (
                <div className="pointer-events-none absolute top-14 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-xs text-white backdrop-blur-md">
                  {toast}
                </div>
              )}
            </div>

            {/* Thumbnails 缩略条插件 */}
            <div
              className={cn(
                "yarl-lightbox-thumbs-container",
                thumbPosition === "end" && "yarl-lightbox-thumbs-container-end",
              )}
            >
              <div
                className={
                  thumbPosition === "end"
                    ? "yarl-lightbox-thumbs-vignette-end"
                    : "yarl-lightbox-thumbs-vignette-bottom"
                }
              />
              <div
                className={cn(
                  "flex items-center justify-center gap-2.5",
                  thumbPosition === "end" ? "flex-col" : "flex-row",
                )}
              >
                {SLIDES.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`切换到第 ${i + 1} 张：${item.title}`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className={cn(
                      "yarl-lightbox-thumb",
                      thumbPosition === "end" ? "h-12 w-16" : "h-12 w-[74px]",
                      i === index && "yarl-lightbox-thumb-active",
                    )}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      draggable={false}
                      className="h-full w-full rounded-[2px] object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
