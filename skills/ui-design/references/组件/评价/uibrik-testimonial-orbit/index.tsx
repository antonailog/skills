// 自建仿制：参考 https://uibrik.com/components/testimonial-orbit，不是原作代码
// 还原特性：8 位客户头像沿细线圆环缓慢公转，选中头像离轨留下虚线圆环占位并经 Motion layoutId 飞入圆心，中央大引用与归属平滑交叉淡入；悬停暂停公转、支持键盘方向键切换与窄屏自动降级布局。

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORBIT_TESTIMONIALS, type OrbitTestimonial } from "./avatars";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export type TestimonialOrbitProps = {
  testimonials?: OrbitTestimonial[];
  /** Auto-advance the featured testimonial on an interval. */
  autoplay?: boolean;
  /** Seconds per testimonial when autoplay is enabled. */
  interval?: number;
  /** Angular speed in degrees per second for the orbital ring. */
  orbitSpeed?: number;
  className?: string;
};

export function TestimonialOrbit({
  testimonials = ORBIT_TESTIMONIALS,
  autoplay = false,
  interval = 5,
  orbitSpeed = 5.5,
  className,
}: TestimonialOrbitProps) {
  const prefersReduced = useReducedMotion();
  const groupId = useId();
  const count = testimonials.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [orbitAngle, setOrbitAngle] = useState(-68);
  const [stageWidth, setStageWidth] = useState(520);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Track container width for crisp ring geometry & narrow-screen fallback
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStageWidth(el.clientWidth || 520);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isCompact = stageWidth < 410;
  const paused = hovered || focused;

  // Gentle orbital drift via rAF (pauses smoothly on hover/focus or reduced motion)
  useEffect(() => {
    if (prefersReduced || paused || isCompact) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setOrbitAngle((deg) => (deg + orbitSpeed * dt) % 360);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced, paused, isCompact, orbitSpeed]);

  // Optional autoplay cycling
  useEffect(() => {
    if (!autoplay || paused || count < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, interval * 1000);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, interval, count]);

  const handleSelect = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count < 2) return;
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (activeIndex + step + count) % count;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  if (count === 0) return null;

  const active = testimonials[activeIndex];
  const ringDiameter = Math.min(Math.max(stageWidth - 76, 320), 444);
  const radius = ringDiameter / 2;
  const avatarSize = ringDiameter >= 400 ? 52 : 44;
  const centerAvatarSize = ringDiameter >= 400 ? 64 : 56;
  const stageHeight = ringDiameter + avatarSize + 18;

  return (
    <LayoutGroup id={`uibrik-orbit-${groupId}`}>
      <section
        ref={stageRef}
        aria-roledescription="carousel"
        aria-label="Customer testimonials orbit"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        className={cn("relative w-full select-none", className)}
      >
        {isCompact ? (
          /* Narrow-width graceful fallback layout */
          <div className="flex flex-col items-center gap-6 px-2 py-6">
            <div
              role="tablist"
              aria-label="Select a testimonial"
              onKeyDown={onKeyDown}
              className="flex flex-wrap items-center justify-center gap-2.5"
            >
              {testimonials.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    aria-label={`${item.name}, ${idx + 1} of ${count}`}
                    onClick={() => handleSelect(idx)}
                    className={cn(
                      "relative grid size-11 cursor-pointer place-items-center rounded-full transition-transform duration-200 active:scale-95",
                      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400",
                      isSelected
                        ? "border border-dashed border-foreground/25 bg-muted/40"
                        : "hover:scale-105",
                    )}
                  >
                    {!isSelected && (
                      <motion.div
                        layoutId={`uibrik-orbit-avatar-${item.id}`}
                        transition={{
                          type: "spring",
                          stiffness: 290,
                          damping: 28,
                          mass: 0.9,
                        }}
                        className="size-full overflow-hidden rounded-full bg-muted shadow-sm ring-1 ring-black/8 dark:ring-white/12"
                      >
                        <img
                          src={item.avatar}
                          alt={item.name}
                          draggable={false}
                          className="size-full object-cover"
                        />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex max-w-xs flex-col items-center text-center">
              <div className="relative mb-4 size-14">
                <motion.div
                  key={active.id}
                  layoutId={`uibrik-orbit-avatar-${active.id}`}
                  transition={{
                    type: "spring",
                    stiffness: 290,
                    damping: 28,
                    mass: 0.9,
                  }}
                  className="size-full overflow-hidden rounded-full bg-muted shadow-md ring-1 ring-black/8 dark:ring-white/15"
                >
                  <img
                    src={active.avatar}
                    alt={active.name}
                    draggable={false}
                    className="size-full object-cover"
                  />
                </motion.div>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, filter: "blur(3px)" }
                  }
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="flex flex-col items-center"
                >
                  <blockquote className="text-lg leading-[1.35] font-medium tracking-[-0.02em] text-pretty text-foreground">
                    “{active.quote}”
                  </blockquote>
                  <div className="mt-4 flex flex-col items-center gap-0.5">
                    <span className="text-sm font-medium text-foreground">
                      {active.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {active.role}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          /* Desktop / Card Orbital Ring Layout */
          <div
            className="relative mx-auto flex items-center justify-center"
            style={{ height: stageHeight }}
          >
            {/* Fine hairline orbit ring */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/[0.09] dark:border-foreground/[0.14]"
              style={{ width: ringDiameter, height: ringDiameter }}
            />

            {/* Orbiting avatar slots */}
            <div
              role="tablist"
              aria-label="Choose a testimonial"
              onKeyDown={onKeyDown}
              className="pointer-events-none absolute inset-0"
            >
              {testimonials.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const deg = orbitAngle + (idx * 360) / count;
                const rad = (deg * Math.PI) / 180;
                const offsetX = Math.cos(rad) * radius;
                const offsetY = Math.sin(rad) * radius;

                return (
                  <div
                    key={item.id}
                    className="pointer-events-auto absolute top-1/2 left-1/2"
                    style={{
                      width: avatarSize,
                      height: avatarSize,
                      transform: `translate(-50%, -50%) translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`,
                    }}
                  >
                    <button
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      aria-label={`${item.name}, ${idx + 1} of ${count}`}
                      title={`${item.name} · ${item.role}`}
                      onClick={() => handleSelect(idx)}
                      className={cn(
                        "group relative grid size-full cursor-pointer place-items-center rounded-full transition-transform duration-200 ease-out active:scale-95",
                        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 dark:focus-visible:outline-zinc-500",
                        isSelected
                          ? "border border-dashed border-foreground/22 bg-background/70 dark:border-foreground/25"
                          : "hover:z-20 hover:scale-110",
                      )}
                    >
                      {!isSelected && (
                        <motion.div
                          layoutId={`uibrik-orbit-avatar-${item.id}`}
                          transition={{
                            type: "spring",
                            stiffness: 270,
                            damping: 27,
                            mass: 0.9,
                          }}
                          className="size-full overflow-hidden rounded-full bg-muted shadow-[0_6px_18px_rgb(0_0_0/0.12)] ring-2 ring-background transition-shadow duration-200 group-hover:shadow-[0_10px_24px_rgb(0_0_0/0.18)]"
                        >
                          <img
                            src={item.avatar}
                            alt={item.name}
                            draggable={false}
                            className="size-full object-cover"
                          />
                        </motion.div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Center spotlight avatar + quote */}
            <div
              className="pointer-events-none relative z-10 flex flex-col items-center px-6 text-center"
              style={{ maxWidth: Math.min(ringDiameter * 0.74, 316) }}
            >
              <div
                className="relative mb-4 shrink-0"
                style={{ width: centerAvatarSize, height: centerAvatarSize }}
              >
                <motion.div
                  key={active.id}
                  layoutId={`uibrik-orbit-avatar-${active.id}`}
                  transition={{
                    type: "spring",
                    stiffness: 270,
                    damping: 27,
                    mass: 0.9,
                  }}
                  className="size-full overflow-hidden rounded-full bg-muted shadow-[0_10px_28px_rgb(0_0_0/0.14)] ring-2 ring-background"
                >
                  <img
                    src={active.avatar}
                    alt={active.name}
                    draggable={false}
                    className="size-full object-cover"
                  />
                </motion.div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={active.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 7, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -5, filter: "blur(3px)" }
                  }
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="flex flex-col items-center"
                >
                  <blockquote className="text-[17px] leading-[1.36] font-medium tracking-[-0.02em] text-pretty text-foreground sm:text-[19px]">
                    “{active.quote}”
                  </blockquote>
                  <figcaption className="mt-4 flex flex-col items-center gap-0.5">
                    <span className="text-[13.5px] font-medium text-foreground">
                      {active.name}
                    </span>
                    <span className="text-[12.5px] text-muted-foreground">
                      {active.role}
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </div>
        )}
      </section>
    </LayoutGroup>
  );
}

export default function UibrikTestimonialOrbitDemo() {
  const [autoplay, setAutoplay] = useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex w-full items-center justify-between px-1">
        <span className="text-xs text-muted-foreground">
          点击轨道头像飞入圆心 · 悬停暂停公转
        </span>
        <button
          type="button"
          onClick={() => setAutoplay((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {autoplay ? (
            <>
              <Pause className="size-3" />
              自动轮换中
            </>
          ) : (
            <>
              <Play className="size-3" />
              开启自动轮换
            </>
          )}
        </button>
      </div>
      <TestimonialOrbit autoplay={autoplay} interval={4.5} orbitSpeed={5.5} />
    </div>
  );
}
