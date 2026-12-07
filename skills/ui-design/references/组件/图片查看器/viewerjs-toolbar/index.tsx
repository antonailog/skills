// 来源：https://fengyuanchen.github.io/viewerjs/ | 许可证：MIT（fengyuanchen/viewerjs）
// 移植说明：工程未安装 viewerjs 包，依据源码 src/js/template.js、defaults.js、constants.js、render.js 还原经典 11 键底部圆钮工具栏（放大/缩小/1:1/重置/上一张/幻灯片播放/下一张/左旋/右旋/水平翻转/垂直翻转）、缩放百分比气泡与底部缩略条；同时提供官方内联模式与模态弹窗模式，弹窗限定在卡片框内 absolute 渲染。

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
  FlipHorizontal2,
  FlipVertical2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./styles.css";

interface ViewerImage {
  id: string;
  name: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  src: string;
}

function encodeSvg(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const IMAGES: ViewerImage[] = [
  {
    id: "blueprint",
    name: "turbine-blueprint.svg",
    alt: "工程剖面图 · 涡轮结构",
    naturalWidth: 1600,
    naturalHeight: 1067,
    src: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <rect width="1600" height="1067" fill="#0d2240"/>
        <defs>
          <pattern id="g1" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e4976" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="1600" height="1067" fill="url(#g1)"/>
        <rect x="70" y="60" width="1460" height="947" fill="none" stroke="#60a5fa" stroke-width="3"/>
        <circle cx="620" cy="520" r="290" fill="none" stroke="#93c5fd" stroke-width="4"/>
        <circle cx="620" cy="520" r="210" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="14 8"/>
        <circle cx="620" cy="520" r="95" fill="#173862" stroke="#bae6fd" stroke-width="4"/>
        <g stroke="#e0f2fe" stroke-width="3">
          <line x1="620" y1="230" x2="620" y2="810"/>
          <line x1="330" y1="520" x2="910" y2="520"/>
          <line x1="415" y1="315" x2="825" y2="725"/>
          <line x1="825" y1="315" x2="415" y2="725"/>
        </g>
        <rect x="980" y="250" width="460" height="310" fill="#102a4e" stroke="#60a5fa" stroke-width="2.5"/>
        <path d="M1020 490 L1110 340 L1210 420 L1300 300 L1400 390" fill="none" stroke="#38bdf8" stroke-width="4"/>
        <text x="1010" y="295" fill="#bae6fd" font-family="monospace" font-size="26">TURBINE UNIT · REV 4.2</text>
        <text x="1010" y="625" fill="#93c5fd" font-family="monospace" font-size="22">SCALE 1:1  |  Ø 580mm</text>
        <text x="1010" y="665" fill="#60a5fa" font-family="monospace" font-size="20">TOLERANCE ±0.02mm  ·  L-R CHECK</text>
        <polygon points="1080,740 1200,740 1200,715 1260,760 1200,805 1200,780 1080,780" fill="#38bdf8" opacity="0.85"/>
      </svg>
    `),
  },
  {
    id: "lighthouse",
    name: "cape-lighthouse.svg",
    alt: "海岸灯塔 · 黄金时刻",
    naturalWidth: 1600,
    naturalHeight: 1067,
    src: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="lhSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1d3557"/>
            <stop offset="55%" stop-color="#457b9d"/>
            <stop offset="100%" stop-color="#f4a261"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="700" fill="url(#lhSky)"/>
        <circle cx="380" cy="490" r="76" fill="#fef3c7" opacity="0.92"/>
        <rect y="695" width="1600" height="372" fill="#1b3a54"/>
        <path d="M900 710 L1140 590 L1420 620 L1600 710 L1600 1067 L780 1067 Z" fill="#1e293b"/>
        <polygon points="1165,595 1205,295 1255,295 1295,595" fill="#f8fafc"/>
        <polygon points="1182,475 1278,475 1269,415 1191,415" fill="#dc2626"/>
        <polygon points="1197,355 1263,355 1258,315 1202,315" fill="#dc2626"/>
        <rect x="1198" y="255" width="64" height="40" fill="#fef08a"/>
        <polygon points="1192,255 1230,218 1268,255" fill="#b91c1c"/>
        <polygon points="1198,275 240,120 240,380" fill="#fef08a" opacity="0.22"/>
      </svg>
    `),
  },
  {
    id: "botanical",
    name: "botanical-plate.svg",
    alt: "植物标本图版 · 龟背竹",
    naturalWidth: 1200,
    naturalHeight: 1500,
    src: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500">
        <rect width="1200" height="1500" fill="#f5efe2"/>
        <rect x="65" y="65" width="1070" height="1370" fill="none" stroke="#8b7355" stroke-width="4"/>
        <rect x="82" y="82" width="1036" height="1336" fill="none" stroke="#8b7355" stroke-width="1.5"/>
        <path d="M600 1260 C590 960 610 720 600 320" stroke="#1b4332" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M600 420 C380 340 250 510 310 700 C370 860 510 890 600 840 C690 890 830 860 890 700 C950 510 820 340 600 420 Z" fill="#2d6a4f"/>
        <g stroke="#f5efe2" stroke-width="24" stroke-linecap="round">
          <line x1="340" y1="530" x2="480" y2="575"/>
          <line x1="335" y1="645" x2="495" y2="660"/>
          <line x1="860" y1="530" x2="720" y2="575"/>
          <line x1="865" y1="645" x2="705" y2="660"/>
        </g>
        <path d="M600 430 L600 840" stroke="#95d5b2" stroke-width="6"/>
        <text x="600" y="1355" text-anchor="middle" fill="#4a3f35" font-family="Georgia, serif" font-size="38">PLATE XIV · MONSTERA DELICIOSA</text>
      </svg>
    `),
  },
  {
    id: "bridge",
    name: "suspension-bridge.svg",
    alt: "悬索大桥夜景 · 钢缆光轨",
    naturalWidth: 1600,
    naturalHeight: 1067,
    src: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="bg4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#090d1a"/>
            <stop offset="65%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#bg4)"/>
        <rect x="380" y="210" width="38" height="630" fill="#ef4444"/>
        <rect x="1182" y="210" width="38" height="630" fill="#ef4444"/>
        <rect x="380" y="340" width="840" height="14" fill="#dc2626" opacity="0.45"/>
        <path d="M0 640 Q210 560 399 225 Q800 710 1201 225 Q1390 560 1600 640" fill="none" stroke="#f87171" stroke-width="8"/>
        <rect y="660" width="1600" height="24" fill="#cbd5e1"/>
        <rect y="672" width="1600" height="6" fill="#fde047"/>
        <rect y="780" width="1600" height="287" fill="#060a14"/>
        <g stroke="#f87171" stroke-opacity="0.35" stroke-width="2">
          <line x1="399" y1="795" x2="399" y2="1020"/>
          <line x1="1201" y1="795" x2="1201" y2="1020"/>
        </g>
      </svg>
    `),
  },
  {
    id: "canyon",
    name: "antelope-canyon.svg",
    alt: "羚羊峡谷光柱 · 砂岩曲线",
    naturalWidth: 1600,
    naturalHeight: 1067,
    src: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1067">
        <defs>
          <linearGradient id="cyn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7c2d12"/>
            <stop offset="50%" stop-color="#c2410c"/>
            <stop offset="100%" stop-color="#431407"/>
          </linearGradient>
        </defs>
        <rect width="1600" height="1067" fill="url(#cyn)"/>
        <path d="M0 0 L620 0 C500 280 710 540 530 1067 L0 1067 Z" fill="#9a3412"/>
        <path d="M1600 0 L980 0 C1120 310 880 560 1080 1067 L1600 1067 Z" fill="#7c2d12"/>
        <path d="M0 0 L420 0 C310 300 470 600 320 1067 L0 1067 Z" fill="#431407"/>
        <path d="M1600 0 L1190 0 C1310 310 1120 620 1270 1067 L1600 1067 Z" fill="#3b1106"/>
        <polygon points="730,0 855,0 945,1067 665,1067" fill="#fef08a" opacity="0.28"/>
        <polygon points="765,0 820,0 870,1067 730,1067" fill="#ffffff" opacity="0.22"/>
      </svg>
    `),
  },
];

const VARIANTS = [
  { key: "inline", label: "内联模式 (inline)" },
  { key: "modal", label: "模态模式 (modal)" },
] as const;

type ModeKey = (typeof VARIANTS)[number]["key"];

export default function ViewerJsToolbarDemo() {
  const [mode, setMode] = useState<ModeKey>("inline");
  const [modalOpen, setModalOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [scaleX, setScaleX] = useState(1);
  const [scaleY, setScaleY] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isOneToOne, setIsOneToOne] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const tooltipTimer = useRef<number | null>(null);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const current = IMAGES[index];
  const isViewerVisible = mode === "inline" || modalOpen;

  const flashTooltip = useCallback(() => {
    setTooltipVisible(true);
    if (tooltipTimer.current) window.clearTimeout(tooltipTimer.current);
    tooltipTimer.current = window.setTimeout(() => setTooltipVisible(false), 1100);
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setRotate(0);
    setScaleX(1);
    setScaleY(1);
    setOffset({ x: 0, y: 0 });
    setIsOneToOne(false);
  }, []);

  const viewIndex = useCallback(
    (next: number) => {
      const wrapped = (next + IMAGES.length) % IMAGES.length;
      setIndex(wrapped);
      resetView();
    },
    [resetView],
  );

  // 自动幻灯片播放
  useEffect(() => {
    if (!playing || !isViewerVisible) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % IMAGES.length);
      resetView();
    }, 2000);
    return () => window.clearInterval(id);
  }, [playing, isViewerVisible, resetView]);

  useEffect(() => {
    return () => {
      if (tooltipTimer.current) window.clearTimeout(tooltipTimer.current);
    };
  }, []);

  const zoomBy = useCallback(
    (delta: number) => {
      setIsOneToOne(false);
      setScale((s) => {
        const next = Math.min(4, Math.max(0.25, Number((s + delta).toFixed(2))));
        return next;
      });
      flashTooltip();
    },
    [flashTooltip],
  );

  const toggleOneToOne = useCallback(() => {
    setIsOneToOne((prev) => {
      const next = !prev;
      setScale(next ? 2 : 1);
      setOffset({ x: 0, y: 0 });
      return next;
    });
    flashTooltip();
  }, [flashTooltip]);

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.15 : -0.15);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    setOffset({
      x: d.originX + (e.clientX - d.startX),
      y: d.originY + (e.clientY - d.startY),
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isViewerVisible) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      viewIndex(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      viewIndex(index + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      zoomBy(0.2);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      zoomBy(-0.2);
    } else if (e.key === "Escape" && mode === "modal") {
      e.preventDefault();
      setPlaying(false);
      setModalOpen(false);
    }
  };

  const renderViewerCanvas = () => (
    <div
      tabIndex={0}
      role="region"
      aria-label="Viewer.js 图像查看器"
      onKeyDown={handleKeyDown}
      className="viewerjs-toolbar-container"
    >
      {/* 右上角经典四分之一圆按钮（内联模式切换展开，模态模式关闭） */}
      <button
        type="button"
        className="viewerjs-toolbar-corner-btn"
        aria-label={mode === "modal" ? "关闭查看器" : expanded ? "恢复默认高度" : "展开高度"}
        title={mode === "modal" ? "关闭 (Esc)" : expanded ? "退出展开" : "展开查看"}
        onClick={() => {
          if (mode === "modal") {
            setPlaying(false);
            setModalOpen(false);
          } else {
            setExpanded((v) => !v);
          }
        }}
      >
        <span className="viewerjs-toolbar-corner-icon">
          {mode === "modal" ? (
            <X className="size-4" />
          ) : expanded ? (
            <Minimize2 className="size-4" />
          ) : (
            <Maximize2 className="size-4" />
          )}
        </span>
      </button>

      {/* 主画布区 */}
      <div
        className="flex h-full w-full items-center justify-center pb-[112px] pt-6"
        onWheel={handleWheel}
        onDoubleClick={toggleOneToOne}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ cursor: dragging ? "grabbing" : "grab" }}
      >
        <img
          src={current.src}
          alt={current.alt}
          draggable={false}
          className="max-h-full max-w-[88%] object-contain"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale * scaleX}, ${scale * scaleY}) rotate(${rotate}deg)`,
            transition: dragging ? "none" : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>

      {/* 居中缩放百分比气泡 */}
      <div
        className="viewerjs-toolbar-tooltip"
        style={{ opacity: tooltipVisible ? 1 : 0 }}
        aria-live="polite"
      >
        {Math.round(scale * 100)}%
      </div>

      {/* 底部：标题 + 11 键工具栏 + 缩略条 */}
      <div className="viewerjs-toolbar-footer">
        <div className="viewerjs-toolbar-title">
          {current.name} ({current.naturalWidth} × {current.naturalHeight})
          {playing ? " · 自动播放中" : ""}
        </div>

        <div className="viewerjs-toolbar-bar" role="toolbar" aria-label="图片操作工具栏">
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="放大"
            aria-label="放大"
            onClick={() => zoomBy(0.25)}
          >
            <ZoomIn className="size-3.5" />
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="缩小"
            aria-label="缩小"
            onClick={() => zoomBy(-0.25)}
          >
            <ZoomOut className="size-3.5" />
          </button>
          <button
            type="button"
            className={cn(
              "viewerjs-toolbar-btn text-[9px] font-bold tracking-tighter",
              isOneToOne && "viewerjs-toolbar-btn-active",
            )}
            title="1:1 原尺寸切换"
            aria-label="1:1 原尺寸"
            onClick={toggleOneToOne}
          >
            1:1
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="重置"
            aria-label="重置"
            onClick={() => {
              resetView();
              flashTooltip();
            }}
          >
            <RefreshCw className="size-3.5" />
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="上一张"
            aria-label="上一张"
            onClick={() => viewIndex(index - 1)}
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            className={cn(
              "viewerjs-toolbar-btn viewerjs-toolbar-btn-large",
              playing && "viewerjs-toolbar-btn-active",
            )}
            title={playing ? "暂停幻灯片" : "播放幻灯片"}
            aria-label={playing ? "暂停幻灯片" : "播放幻灯片"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="下一张"
            aria-label="下一张"
            onClick={() => viewIndex(index + 1)}
          >
            <ChevronRight className="size-3.5" />
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="逆时针旋转 90°"
            aria-label="逆时针旋转 90°"
            onClick={() => setRotate((r) => r - 90)}
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            className="viewerjs-toolbar-btn"
            title="顺时针旋转 90°"
            aria-label="顺时针旋转 90°"
            onClick={() => setRotate((r) => r + 90)}
          >
            <RotateCw className="size-3.5" />
          </button>
          <button
            type="button"
            className={cn(
              "viewerjs-toolbar-btn",
              scaleX === -1 && "viewerjs-toolbar-btn-active",
            )}
            title="水平翻转"
            aria-label="水平翻转"
            onClick={() => setScaleX((v) => (v === 1 ? -1 : 1))}
          >
            <FlipHorizontal2 className="size-3.5" />
          </button>
          <button
            type="button"
            className={cn(
              "viewerjs-toolbar-btn",
              scaleY === -1 && "viewerjs-toolbar-btn-active",
            )}
            title="垂直翻转"
            aria-label="垂直翻转"
            onClick={() => setScaleY((v) => (v === 1 ? -1 : 1))}
          >
            <FlipVertical2 className="size-3.5" />
          </button>
        </div>

        {/* 底部缩略图导航条 */}
        <div className="viewerjs-toolbar-navbar" role="navigation" aria-label="缩略图导航">
          {IMAGES.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={`查看 ${img.alt}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => viewIndex(i)}
              className={cn(
                "viewerjs-toolbar-thumb",
                i === index && "viewerjs-toolbar-thumb-active",
              )}
            >
              <img
                src={img.src}
                alt={img.alt}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setPlaying(false);
            if (next === "modal") {
              setModalOpen(false);
            }
            resetView();
          }}
        />
        <span className="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
          {Math.round(scale * 100)}% · {((rotate % 360) + 360) % 360}°
          {scaleX === -1 ? " · 水平镜像" : ""}
          {scaleY === -1 ? " · 垂直镜像" : ""}
        </span>
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 transition-[height] duration-300 dark:border-neutral-800 dark:bg-neutral-900",
          expanded ? "h-[520px]" : "h-[450px]",
        )}
      >
        {mode === "inline" ? (
          renderViewerCanvas()
        ) : (
          <>
            <div className="flex h-full flex-col justify-between p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    点击任意图片呼出模态查看器
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    支持滚轮缩放、1:1 原图、左右旋转 90°、镜像翻转与幻灯片播放
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetView();
                    setModalOpen(true);
                  }}
                  className="cursor-pointer rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                >
                  预览全部 ({IMAGES.length})
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {IMAGES.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => {
                      setIndex(i);
                      resetView();
                      setModalOpen(true);
                    }}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950 text-left dark:border-neutral-800",
                      i < 2 ? "h-40" : "h-36",
                      i === 0 && "col-span-2",
                    )}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-[11px] text-white">
                      {img.alt}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {modalOpen && (
              <div className="viewerjs-toolbar-backdrop-modal">{renderViewerCanvas()}</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
