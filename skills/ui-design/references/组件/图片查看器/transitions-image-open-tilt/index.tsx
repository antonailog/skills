// 自建仿制：参考 https://transitions.dev/detail.html?t=image-open-tilt，不是原作代码
// 依据实拍双态截图与原站动效逐帧观察自建：点击小缩略图触发 iPadOS 风格 3D 透视倾角（perspective + rotateX/rotateY）与柔性边缘弯曲（SVG feDisplacementMap 枕形弯曲波）平滑展开至居中大图，伴随表面光泽扫光与浮动阴影，再次点击或按 Esc 反向弯曲回落；附慢放 0.35× 与多图画廊坐标展开模式。

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TILT_PHOTOS } from "./photos";

const VARIANTS = [
  { key: "single", label: "单图原版" },
  { key: "slow", label: "慢放 0.35×" },
  { key: "grid", label: "多图画廊" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

interface AnimPose {
  x: number;
  y: number;
  scale: number;
  rotateX: number;
  rotateY: number;
  bend: number;
  sheenX: number;
  sheenOpacity: number;
  radius: number;
  shadowProgress: number;
}

const CLOSED_THUMB = { w: 86, h: 62, radius: 10 };
const OPEN_HERO = { w: 348, h: 248, radius: 18 };
const CLOSED_SCALE = CLOSED_THUMB.w / OPEN_HERO.w;

function easeOutExpoSpring(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // iPadOS-inspired crisp spring settle (subtle ~1.8% overshoot around t=0.68)
  const decay = Math.exp(-5.4 * t);
  const osc = Math.cos(6.8 * t);
  return 1 - decay * osc;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** 生成用于 <feDisplacementMap> 的平滑枕形曲面位移贴图（红=X偏移，绿=Y偏移） */
function createBendDisplacementMap(): string {
  if (typeof document === "undefined") return "";
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let py = 0; py < size; py++) {
    const v = (py / (size - 1)) * 2 - 1; // -1 .. 1
    for (let px = 0; px < size; px++) {
      const u = (px / (size - 1)) * 2 - 1; // -1 .. 1
      // 平滑单调的枕形弯曲场：顶部/底部边沿呈柔和连续弧线，四角自然收拢且无断层
      const wx = Math.max(0, 1 - v * v);
      const wy = Math.max(0, 1 - u * u);
      const dx = -u * wx * 0.28;
      const dy = -v * wy * 0.88;
      const idx = (py * size + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(128 + dx * 124)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 124)));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function restingPose(open: boolean, originX = 0, originY = 0): AnimPose {
  return open
    ? {
        x: 0,
        y: 0,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        bend: 0,
        sheenX: 50,
        sheenOpacity: 0,
        radius: OPEN_HERO.radius,
        shadowProgress: 1,
      }
    : {
        x: originX,
        y: originY,
        scale: CLOSED_SCALE,
        rotateX: 0,
        rotateY: 0,
        bend: 0,
        sheenX: 50,
        sheenOpacity: 0,
        radius: CLOSED_THUMB.radius / CLOSED_SCALE,
        shadowProgress: 0,
      };
}

export default function TransitionsImageOpenTiltDemo() {
  const uid = useId().replace(/:/g, "");
  const filterId = `transitions-image-open-tilt-bend-${uid}`;

  const [variant, setVariant] = useState<VariantKey>("single");
  const [isOpen, setIsOpen] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [gridOverlayVisible, setGridOverlayVisible] = useState(false);
  const [hoverTilt, setHoverTilt] = useState({ rx: 0, ry: 0 });
  const [bendMapUrl, setBendMapUrl] = useState("");
  const [pose, setPose] = useState<AnimPose>(() => restingPose(false));

  const stageRef = useRef<HTMLDivElement>(null);
  const gridThumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });
  const speedMultiplier = variant === "slow" ? 0.35 : 1;

  useEffect(() => {
    setBendMapUrl(createBendDisplacementMap());
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stopAnim = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runTransition = useCallback(
    (
      targetOpen: boolean,
      bias: { x: number; y: number },
      originOffset: { x: number; y: number },
      onDone?: () => void,
    ) => {
      stopAnim();
      setAnimating(true);
      setHoverTilt({ rx: 0, ry: 0 });

      const baseDuration = targetOpen ? 560 : 440;
      const duration = baseDuration / speedMultiplier;
      const startTime = performance.now();

      const fromX = targetOpen ? originOffset.x : 0;
      const toX = targetOpen ? 0 : originOffset.x;
      const fromY = targetOpen ? originOffset.y : 0;
      const toY = targetOpen ? 0 : originOffset.y;

      const fromScale = targetOpen ? CLOSED_SCALE : 1;
      const toScale = targetOpen ? 1 : CLOSED_SCALE;

      const fromRadius = targetOpen
        ? CLOSED_THUMB.radius / CLOSED_SCALE
        : OPEN_HERO.radius;
      const toRadius = targetOpen
        ? OPEN_HERO.radius
        : CLOSED_THUMB.radius / CLOSED_SCALE;

      // 倾角方向：结合点击偏移与 iPadOS 标志性的仰角浮起感
      const peakRx = targetOpen ? 16 - bias.y * 7 : -13 + bias.y * 5;
      const peakRy = targetOpen ? -10 + bias.x * 10 : 9 - bias.x * 8;
      const peakBend = targetOpen ? 18 : -14;

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const eased = targetOpen ? easeOutExpoSpring(rawT) : easeInOutCubic(rawT);

        // 3D 倾角与纸面弯曲在中段达到峰值并平滑回正
        const tiltEnv = Math.sin(Math.PI * Math.pow(rawT, 0.72)) * Math.exp(-rawT * 0.95);
        const reboundEnv = targetOpen
          ? -Math.sin(Math.PI * Math.max(0, (rawT - 0.55) / 0.45)) * 0.16
          : 0;
        const bendEnv = Math.sin(Math.PI * Math.pow(rawT, 0.68)) * Math.exp(-rawT * 0.85);

        const rx = peakRx * (tiltEnv + reboundEnv);
        const ry = peakRy * (tiltEnv + reboundEnv);
        const bend = peakBend * bendEnv;

        setPose({
          x: fromX + (toX - fromX) * eased,
          y: fromY + (toY - fromY) * eased,
          scale: Math.max(0.15, fromScale + (toScale - fromScale) * eased),
          rotateX: rx,
          rotateY: ry,
          bend,
          sheenX: targetOpen ? 15 + rawT * 75 : 85 - rawT * 70,
          sheenOpacity: Math.max(0, bendEnv * 0.32),
          radius: fromRadius + (toRadius - fromRadius) * Math.min(1, Math.max(0, eased)),
          shadowProgress: targetOpen ? Math.min(1, rawT * 1.4) : Math.max(0, 1 - rawT * 1.3),
        });

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setAnimating(false);
          setPose(restingPose(targetOpen, originOffset.x, originOffset.y));
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [speedMultiplier, stopAnim],
  );

  const handleSingleToggle = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const biasX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const biasY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    originRef.current = { x: 0, y: 0 };
    runTransition(nextOpen, { x: biasX, y: biasY }, { x: 0, y: 0 });
  };

  const handleGridOpen = (idx: number, e: MouseEvent<HTMLButtonElement>) => {
    const stage = stageRef.current;
    const thumb = gridThumbRefs.current[idx];
    let offset = { x: 0, y: 0 };
    if (stage && thumb) {
      const sBox = stage.getBoundingClientRect();
      const tBox = thumb.getBoundingClientRect();
      offset = {
        x: tBox.left + tBox.width / 2 - (sBox.left + sBox.width / 2),
        y: tBox.top + tBox.height / 2 - (sBox.top + sBox.height / 2),
      };
    }
    const tRect = e.currentTarget.getBoundingClientRect();
    const biasX = ((e.clientX - tRect.left) / Math.max(1, tRect.width) - 0.5) * 2;
    const biasY = ((e.clientY - tRect.top) / Math.max(1, tRect.height) - 0.5) * 2;

    originRef.current = offset;
    setActiveIndex(idx);
    setGridOverlayVisible(true);
    setIsOpen(true);
    runTransition(true, { x: biasX, y: biasY }, offset);
  };

  const handleGridClose = (e?: MouseEvent<HTMLElement>) => {
    if (!isOpen) return;
    let bias = { x: 0, y: 0 };
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      bias = {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
      };
    }
    setIsOpen(false);
    runTransition(false, bias, originRef.current, () => {
      setGridOverlayVisible(false);
    });
  };

  const handleVariantChange = (next: VariantKey) => {
    stopAnim();
    setVariant(next);
    setAnimating(false);
    setIsOpen(false);
    setGridOverlayVisible(false);
    setActiveIndex(0);
    setHoverTilt({ rx: 0, ry: 0 });
    originRef.current = { x: 0, y: 0 };
    setPose(restingPose(false, 0, 0));
  };

  const handleCardMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (animating) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const amp = isOpen ? 3.5 : 7;
    setHoverTilt({ rx: -ny * amp, ry: nx * amp });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      if (variant === "grid") {
        handleGridClose();
      } else {
        setIsOpen(false);
        runTransition(false, { x: 0, y: 0 }, { x: 0, y: 0 });
      }
    }
  };

  const currentPhoto = TILT_PHOTOS[activeIndex];
  const rx = animating ? pose.rotateX : hoverTilt.rx;
  const ry = animating ? pose.rotateY : hoverTilt.ry;
  const applyBendFilter = animating && Math.abs(pose.bend) > 0.35 && Boolean(bendMapUrl);

  const shadowAlpha = 0.1 + pose.shadowProgress * 0.12;
  const shadowBlur = 18 + pose.shadowProgress * 38;
  const shadowY = 6 + pose.shadowProgress * 18;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-2 text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
          {variant === "slow" ? (
            <span>
              tilt {rx.toFixed(1)}° / {ry.toFixed(1)}° · bend {pose.bend.toFixed(0)}
            </span>
          ) : (
            <span>{isOpen ? "点击大图或背景收起" : "点击缩略图体验 3D 倾角弯曲展开"}</span>
          )}
          {variant !== "grid" && (
            <button
              type="button"
              onClick={() => {
                const nextOpen = !isOpen;
                setIsOpen(nextOpen);
                originRef.current = { x: 0, y: 0 };
                runTransition(nextOpen, { x: -0.35, y: -0.25 }, { x: 0, y: 0 });
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3" />
              {isOpen ? "收起" : "展开"}
            </button>
          )}
        </div>
      </div>

      {/* 隐藏 SVG 位移滤镜：用于过渡中段的柔性纸面弯曲（filter 区域与 feImage 严格对齐 0-100%，内留透明边距避免边缘截断或透明采样伪影） */}
      <svg aria-hidden="true" className="pointer-events-none absolute size-0 overflow-hidden">
        <defs>
          <filter
            id={filterId}
            filterUnits="objectBoundingBox"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            {bendMapUrl && (
              <feImage
                href={bendMapUrl}
                result="bendMap"
                preserveAspectRatio="none"
                x="0%"
                y="0%"
                width="100%"
                height="100%"
              />
            )}
            <feDisplacementMap
              in="SourceGraphic"
              in2="bendMap"
              scale={pose.bend}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 主舞台：复刻 transitions.dev 洁净浅白圆角画布 */}
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onClick={(e) => {
          if (e.target === e.currentTarget && isOpen) {
            if (variant === "grid") {
              handleGridClose();
            } else {
              setIsOpen(false);
              runTransition(false, { x: 0, y: 0 }, { x: 0, y: 0 });
            }
          }
        }}
        className="relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200/90 bg-[#fafafa] outline-none select-none dark:border-neutral-800 dark:bg-neutral-950"
      >
        {/* 慢放态角标 */}
        {variant === "slow" && (
          <div className="pointer-events-none absolute top-3.5 right-3.5 rounded-full border border-blue-200/80 bg-blue-50/90 px-2.5 py-0.5 text-[11px] font-medium text-blue-600 dark:border-blue-900 dark:bg-blue-950/70 dark:text-blue-300">
            0.35× Slow Motion
          </div>
        )}

        {/* 单图原版 & 慢放模式 */}
        {variant !== "grid" && (
          <div
            className="flex items-center justify-center"
            style={{ perspective: "920px" }}
          >
            <button
              type="button"
              aria-label={isOpen ? "Close enlarged image" : "Open image with 3D tilt"}
              aria-expanded={isOpen}
              onClick={handleSingleToggle}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={() => setHoverTilt({ rx: 0, ry: 0 })}
              className="relative cursor-pointer border-0 bg-transparent p-4 focus-visible:outline-none"
              style={{
                transform: `translate3d(${pose.x}px, ${pose.y}px, 0) scale(${pose.scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
                transition: animating
                  ? "none"
                  : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                filter: applyBendFilter
                  ? `url(#${filterId}) drop-shadow(0 ${shadowY}px ${Math.round(shadowBlur * 0.45)}px rgba(15, 23, 42, ${shadowAlpha}))`
                  : "none",
                willChange: "transform",
              }}
            >
              <span
                className="relative block overflow-hidden"
                style={{
                  width: OPEN_HERO.w,
                  height: OPEN_HERO.h,
                  borderRadius: `${pose.radius}px`,
                  boxShadow: applyBendFilter
                    ? "none"
                    : `0 ${shadowY}px ${shadowBlur}px -6px rgba(15, 23, 42, ${shadowAlpha})`,
                }}
              >
                <img
                  src={TILT_PHOTOS[0].src}
                  alt={TILT_PHOTOS[0].title}
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover"
                />
                {/* 倾角扫光反射层 */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    opacity: pose.sheenOpacity,
                    background: `linear-gradient(115deg, transparent ${pose.sheenX - 24}%, rgba(255,255,255,0.65) ${pose.sheenX}%, transparent ${pose.sheenX + 24}%)`,
                  }}
                />
              </span>
            </button>
          </div>
        )}

        {/* 多图画廊坐标展开模式 */}
        {variant === "grid" && (
          <>
            <div className="grid grid-cols-3 gap-4 px-8">
              {TILT_PHOTOS.map((item, idx) => {
                const hiddenByOverlay = gridOverlayVisible && activeIndex === idx;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      gridThumbRefs.current[idx] = node;
                    }}
                    type="button"
                    aria-label={`Open ${item.title}`}
                    onClick={(e) => handleGridOpen(idx, e)}
                    className="group relative h-[68px] w-[96px] cursor-pointer overflow-hidden rounded-[10px] shadow-[0_6px_18px_rgba(15,23,42,0.12)] transition-transform duration-200 hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
                    style={{ opacity: hiddenByOverlay ? 0 : 1 }}
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {gridOverlayVisible && (
              <div
                onClick={() => handleGridClose()}
                className="absolute inset-0 z-20 flex items-center justify-center"
                style={{ perspective: "920px" }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#fafafa] backdrop-blur-xs dark:bg-neutral-950"
                  style={{ opacity: pose.shadowProgress * 0.88 }}
                />
                <button
                  type="button"
                  aria-label={`Close ${currentPhoto.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGridClose(e);
                  }}
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={() => setHoverTilt({ rx: 0, ry: 0 })}
                  className="relative z-10 cursor-pointer border-0 bg-transparent p-4 focus-visible:outline-none"
                  style={{
                    transform: `translate3d(${pose.x}px, ${pose.y}px, 0) scale(${pose.scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
                    transition: animating
                      ? "none"
                      : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                    filter: applyBendFilter
                      ? `url(#${filterId}) drop-shadow(0 ${shadowY}px ${Math.round(shadowBlur * 0.45)}px rgba(15, 23, 42, ${shadowAlpha + 0.04}))`
                      : "none",
                    willChange: "transform",
                  }}
                >
                  <span
                    className="relative block overflow-hidden"
                    style={{
                      width: OPEN_HERO.w,
                      height: OPEN_HERO.h,
                      borderRadius: `${pose.radius}px`,
                      boxShadow: applyBendFilter
                        ? "none"
                        : `0 ${shadowY}px ${shadowBlur}px -6px rgba(15, 23, 42, ${shadowAlpha + 0.04})`,
                    }}
                  >
                    <img
                      src={currentPhoto.src}
                      alt={currentPhoto.title}
                      draggable={false}
                      className="pointer-events-none h-full w-full object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: pose.sheenOpacity,
                        background: `linear-gradient(115deg, transparent ${pose.sheenX - 24}%, rgba(255,255,255,0.65) ${pose.sheenX}%, transparent ${pose.sheenX + 24}%)`,
                      }}
                    />
                  </span>
                </button>

                {isOpen && !animating && (
                  <p className="pointer-events-none absolute bottom-6 z-10 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium text-neutral-800 dark:text-neutral-100">
                      {currentPhoto.title}
                    </span>
                    <span className="mx-1.5 text-neutral-300 dark:text-neutral-700">·</span>
                    {currentPhoto.subtitle}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
