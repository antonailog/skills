// 自建仿制：参考 https://motion.dev/examples/react-scroll-velocity-linked-offset，不是原作代码
// 布局类迷你应用框（h-[560px]）适配：使用框内 overflow-y-auto 容器驱动无限循环 16 帧 3D 透视波浪画廊，支持滚轮/触控板、拖拽冲浪、快捷脉冲演示及点击展开详情。

import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Play,
  RotateCcw,
  Square,
  Waves,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { GALLERY_FRAMES } from "./artwork";
import "./motion-velocity-wave.css";

const TOTAL = GALLERY_FRAMES.length;
const PIXELS_PER_CARD = 210;
const TRACK_HEIGHT = 12600;
const CENTER_SCROLL = TRACK_HEIGHT / 2;
const INITIAL_OFFSET = 6; // 默认让 06 WINDOWLINE 处于视觉中心，与参考截图一致
const VISIBLE_SLOTS = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7] as const;

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%/";

function positiveMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function ScrambleLabel({ text }: { text: string }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 14;
    let raf = 0;

    const tick = () => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * text.length);
      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || i < revealCount) {
          next += ch;
        } else {
          next +=
            SCRAMBLE_GLYPHS[(i * 7 + frame * 5) % SCRAMBLE_GLYPHS.length];
        }
      }
      setDisplay(next);
      if (frame < totalFrames) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return <span>{display}</span>;
}

export default function MotionVelocityWaveDemo() {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const echoRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Continuous physics state stored in refs for 60fps zero-re-render motion
  const scrollProgressRef = useRef<number>(INITIAL_OFFSET);
  const smoothedProgressRef = useRef<number>(INITIAL_OFFSET);
  const velocityRef = useRef<number>(0);
  const smoothVelocityRef = useRef<number>(0);
  const wavePhaseRef = useRef<number>(0);
  const hoveredIdRef = useRef<number | null>(null);
  const activeIdRef = useRef<number>(INITIAL_OFFSET);
  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    startX: number;
    startScrollTop: number;
    moved: boolean;
  }>({
    active: false,
    startY: 0,
    startX: 0,
    startScrollTop: CENTER_SCROLL,
    moved: false,
  });

  // React state for discrete UI elements
  const [centerIndex, setCenterIndex] = useState<number>(INITIAL_OFFSET);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [autoSurfing, setAutoSurfing] = useState<boolean>(false);
  const [velocityHud, setVelocityHud] = useState<number>(0);

  // Initialize scroll container to center so user can scroll infinitely both ways
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTop = CENTER_SCROLL;
  }, []);

  // Compute the discrete frame slots around current center index
  const visibleSlots = VISIBLE_SLOTS.map((rel) => {
    const absIdx = centerIndex + rel;
    const frameIdx = positiveMod(absIdx, TOTAL);
    return {
      slotIndex: rel,
      frame: GALLERY_FRAMES[frameIdx],
    };
  });

  const applyCardTransforms = useCallback(
    (progress: number, vel: number, phase: number) => {
      const baseIndex = Math.round(progress);
      const frac = progress - baseIndex; // in [-0.5, 0.5]
      const clampedVel = Math.max(-3.6, Math.min(3.6, vel));
      const absVel = Math.abs(clampedVel);
      const waveAmp = Math.min(1, absVel / 1.45);

      for (const rel of VISIBLE_SLOTS) {
        const node = cardRefs.current[rel];
        if (!node) continue;

        const absIdx = baseIndex + rel;
        const frameId = positiveMod(absIdx, TOTAL);
        // Continuous signed coordinate u along the 3D ribbon (0 = focal card)
        const u = rel - frac;

        // Per-card velocity-linked delay offset: further/trailing cards lag behind
        const lagOffset =
          -clampedVel * (0.22 + Math.abs(u) * 0.095) * (1 + u * 0.04);
        const uEff = u + lagOffset;

        // Base 3D diagonal ribbon sweeping from bottom-left foreground up to top-right horizon
        const baseX = uEff * 212 + 24;
        const baseY =
          -uEff * 52 +
          46 -
          Math.pow(Math.max(uEff, 0), 1.55) * 6.5;
        const baseZ = -uEff * 126 + 56;

        // Velocity-driven 3D sine wave ripple (matching Motion+ reference curve: upright cards undulating smoothly)
        const wavePrimary = Math.sin(uEff * 0.9 - phase) * clampedVel * 46;
        const waveHarmonic =
          Math.cos(uEff * 0.52 - phase * 0.65) * absVel * 14;
        const hoverLift = hoveredIdRef.current === frameId ? -14 : 0;
        const hoverPush = hoveredIdRef.current === frameId ? 30 : 0;

        const y = baseY + wavePrimary + waveHarmonic + hoverLift;
        const z = baseZ + hoverPush - Math.abs(wavePrimary) * 0.25;

        // Card 3D angles: right edge closer (rotateY negative) with restrained upright wave pitch
        const rotateY =
          -28 -
          clampedVel * 2.8 +
          Math.cos(uEff * 0.85 - phase) * clampedVel * 2.6;
        const rotateX =
          -clampedVel * 1.4 -
          Math.sin(uEff * 0.85 - phase) * clampedVel * 1.8;
        const rotateZ = Math.cos(uEff * 0.85 - phase) * clampedVel * 1.1;

        // Gentle fade only near far viewport clip boundaries
        let opacity = 1;
        if (uEff < -2.45) {
          opacity = Math.max(0, 1 - (-2.45 - uEff) * 1.1);
        } else if (uEff > 5.4) {
          opacity = Math.max(0, 1 - (uEff - 5.4) * 0.7);
        }

        const zIndex = Math.round(120 - uEff * 12);

        node.style.transform = `translate3d(${baseX.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) translate(-50%, -50%) rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg)`;
        node.style.opacity = opacity.toFixed(3);
        node.style.zIndex = String(zIndex);

        const echoNode = echoRefs.current[rel];
        if (echoNode) {
          const echoOpacity = waveAmp > 0.16 ? Math.min(0.42, (waveAmp - 0.16) * 0.5) : 0;
          const echoX = -clampedVel * 14;
          const echoY = clampedVel * 6;
          echoNode.style.opacity = echoOpacity.toFixed(3);
          echoNode.style.transform = `translate3d(${echoX.toFixed(1)}px, ${echoY.toFixed(1)}px, 0)`;
        }
      }
    },
    []
  );

  // Main 60fps physics loop: reads container scrollTop, computes velocity + wave + spring settle
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();
    let lastScrollTop = scrollBoxRef.current?.scrollTop ?? CENTER_SCROLL;
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = scrollBoxRef.current;
      if (el) {
        const currentScrollTop = el.scrollTop;
        const deltaPx = currentScrollTop - lastScrollTop;
        lastScrollTop = currentScrollTop;

        // Seamless infinite recenter when user scrolls very far from center
        if (
          Math.abs(deltaPx) < 0.5 &&
          (currentScrollTop < 1200 || currentScrollTop > TRACK_HEIGHT - 1200)
        ) {
          const steps = Math.round((currentScrollTop - CENTER_SCROLL) / PIXELS_PER_CARD);
          const wrapAdjust = Math.round(steps / TOTAL) * TOTAL * PIXELS_PER_CARD;
          if (wrapAdjust !== 0) {
            el.scrollTop = currentScrollTop - wrapAdjust;
            lastScrollTop = el.scrollTop;
          }
        }

        // Convert scroll position to continuous card progress
        const targetProgress =
          INITIAL_OFFSET + (el.scrollTop - CENTER_SCROLL) / PIXELS_PER_CARD;
        scrollProgressRef.current = targetProgress;

        // Instantaneous scroll velocity in cards/sec, smoothed via critically damped spring
        const instVel = dt > 0 ? (deltaPx / PIXELS_PER_CARD) / dt : 0;
        const velLerp = 1 - Math.exp(-dt * 12);
        velocityRef.current += (instVel * 0.28 - velocityRef.current) * velLerp;

        const smoothVelLerp = 1 - Math.exp(-dt * 7.5);
        smoothVelocityRef.current +=
          (velocityRef.current - smoothVelocityRef.current) * smoothVelLerp;
        if (Math.abs(smoothVelocityRef.current) < 0.002 && Math.abs(deltaPx) < 0.1) {
          smoothVelocityRef.current = 0;
        }

        // Smoothly follow target scroll progress so fast flicks feel spring-elastic
        const posLerp = 1 - Math.exp(-dt * 11.5);
        smoothedProgressRef.current +=
          (targetProgress - smoothedProgressRef.current) * posLerp;

        // Advance traveling wave phase proportionally to velocity
        wavePhaseRef.current += smoothVelocityRef.current * dt * 2.8;

        const rounded = Math.round(smoothedProgressRef.current);
        if (rounded !== activeIdRef.current) {
          activeIdRef.current = rounded;
          setCenterIndex(rounded);
        }

        applyCardTransforms(
          smoothedProgressRef.current,
          smoothVelocityRef.current,
          wavePhaseRef.current
        );

        hudTick += 1;
        if (hudTick % 4 === 0) {
          const roundedVel = Math.round(smoothVelocityRef.current * 10) / 10;
          setVelocityHud((prev) => (prev === roundedVel ? prev : roundedVel));
        }
      }

      raf = requestAnimationFrame(loop);
    };

    // Initial paint
    applyCardTransforms(INITIAL_OFFSET, 0, 0);
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [applyCardTransforms]);

  // Auto-surf animation when user toggles "自动冲浪"
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!autoSurfing || !el) return;

    let raf = 0;
    let last = performance.now();
    const start = last;

    const stop = () => setAutoSurfing(false);
    el.addEventListener("wheel", stop, { passive: true });
    el.addEventListener("touchstart", stop, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = (now - start) / 1000;
      // Modulate surfing speed gently so the wave swells & breathes rhythmically
      const pxPerSec = 310 + Math.sin(elapsed * 1.4) * 240;
      el.scrollTop += pxPerSec * dt;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", stop);
      el.removeEventListener("touchstart", stop);
    };
  }, [autoSurfing]);

  // Trigger a smooth programmatic velocity burst (for easy clicking in candidate page)
  const triggerBurst = useCallback((deltaCards: number, durationMs: number) => {
    setAutoSurfing(false);
    const el = scrollBoxRef.current;
    if (!el) return;

    const startTop = el.scrollTop;
    const totalDelta = deltaCards * PIXELS_PER_CARD;
    const startTime = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Ease out quintic for snappy fast burst + silky spring settle
      const eased = 1 - Math.pow(1 - t, 3.6);
      el.scrollTop = startTop + totalDelta * eased;
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleReset = useCallback(() => {
    setAutoSurfing(false);
    setSelectedId(null);
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTo({ top: CENTER_SCROLL, behavior: "smooth" });
  }, []);

  // Pointer drag-to-surf inside the 3D stage
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (selectedId !== null) return;
    const el = scrollBoxRef.current;
    if (!el) return;
    setAutoSurfing(false);
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startX: e.clientX,
      startScrollTop: el.scrollTop,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const el = scrollBoxRef.current;
    if (!drag.active || !el) return;
    const dy = drag.startY - e.clientY;
    const dx = drag.startX - e.clientX;
    const combined = dy * 1.1 + dx * 1.35;
    if (Math.abs(dy) > 5 || Math.abs(dx) > 5) {
      drag.moved = true;
    }
    el.scrollTop = drag.startScrollTop + combined;
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  // Support horizontal wheel / trackpad swipe inside the box too
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedId !== null) return;
    const el = scrollBoxRef.current;
    if (!el) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
      el.scrollTop += e.deltaX * 0.9;
    }
  };

  const handleCardClick = (frameId: number) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setAutoSurfing(false);
    setSelectedId(frameId);
  };

  const focalFrame = GALLERY_FRAMES[positiveMod(centerIndex, TOTAL)];
  const activeOverlayId = hoveredId ?? focalFrame.id;
  const selectedFrame =
    selectedId !== null ? GALLERY_FRAMES[positiveMod(selectedId, TOTAL)] : null;

  // Bind Escape / ArrowLeft / ArrowRight ONLY while a card lightbox is open
  useEffect(() => {
    if (selectedId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "ArrowRight") {
        setSelectedId((prev) => (prev === null ? null : positiveMod(prev + 1, TOTAL)));
      } else if (e.key === "ArrowLeft") {
        setSelectedId((prev) => (prev === null ? null : positiveMod(prev - 1, TOTAL)));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  const speedLabel =
    Math.abs(velocityHud) < 0.1
      ? "静止"
      : `${velocityHud > 0 ? "+" : ""}${velocityHud.toFixed(1)} 帧/s`;

  return (
    <div className="flex w-full flex-col gap-2.5">
      {/* 顶部控制条：实时状态 + 快捷速度脉冲按钮，方便在候选页反复体验 */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          框内滚轮 / 拖拽冲浪：速度越快 3D 队列弯曲波浪越明显，停滚弹性回正，点击任意帧展开大图
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            帧 {focalFrame.indexLabel}/15 · {speedLabel}
          </span>
          <button
            type="button"
            onClick={() => triggerBurst(2.5, 900)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            轻滚
          </button>
          <button
            type="button"
            onClick={() => triggerBurst(6.5, 1150)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Waves className="size-3" />
            疾速波浪
          </button>
          <button
            type="button"
            onClick={() => triggerBurst(-5.5, 1100)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            反向冲浪
          </button>
          <button
            type="button"
            onClick={() => setAutoSurfing((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {autoSurfing ? (
              <>
                <Square className="size-3" />
                停止
              </>
            ) : (
              <>
                <Play className="size-3" />
                自动冲浪
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSelectedId(focalFrame.id)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Expand className="size-3" />
            展开 {focalFrame.indexLabel}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            aria-label="重置位置"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      </div>

      {/* 560px 布局类迷你应用框 */}
      <div
        className="mvw-stage relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-black"
        onWheel={handleWheel}
      >
        {/* 内部滚动容器（不碰 window scroll） */}
        <div
          ref={scrollBoxRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="mvw-scroll-box h-full w-full cursor-grab overflow-x-hidden overflow-y-auto overscroll-contain active:cursor-grabbing"
        >
          <div style={{ height: `${TRACK_HEIGHT}px`, position: "relative" }}>
            {/* 粘性 3D 舞台 */}
            <div className="sticky top-0 h-[560px] w-full overflow-hidden">
              {/* 左上角 MOTION+ GALLERY LIST 标题 */}
              <div className="mvw-title-block absolute top-11 left-10 z-30 text-[34px] text-white sm:text-[42px]">
                <div className="pl-[1.15em]">MOTION+</div>
                <div>GALLERY LIST</div>
              </div>

              {/* 3D 透视波浪画廊轨道 */}
              <div className="mvw-scene absolute inset-0">
                {visibleSlots.map(({ slotIndex, frame }) => {
                  const isActive = frame.id === activeOverlayId;
                  return (
                    <div
                      key={slotIndex}
                      ref={(el) => {
                        cardRefs.current[slotIndex] = el;
                      }}
                      data-active={isActive ? "true" : "false"}
                      className="mvw-card-shell cursor-pointer"
                      onMouseEnter={() => {
                        hoveredIdRef.current = frame.id;
                        setHoveredId(frame.id);
                      }}
                      onMouseLeave={() => {
                        if (hoveredIdRef.current === frame.id) {
                          hoveredIdRef.current = null;
                          setHoveredId(null);
                        }
                      }}
                      onClick={() => handleCardClick(frame.id)}
                    >
                      <span className="mvw-card-index">{frame.indexLabel}</span>

                      <div className="mvw-card-frame">
                        <img
                          src={frame.image}
                          alt={`${frame.indexLabel} ${frame.title}`}
                          draggable={false}
                          className="h-full w-full object-cover"
                        />

                        {/* 疾速滚动时的速度偏移残影层 */}
                        <div
                          ref={(el) => {
                            echoRefs.current[slotIndex] = el;
                          }}
                          className="mvw-card-echo"
                          style={{ opacity: 0 }}
                        >
                          <img
                            src={frame.image}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        {/* 当前焦点/悬停帧的横线与解码标题 */}
                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              key={frame.title}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0, transition: { duration: 0.08 } }}
                              transition={{ duration: 0.16 }}
                              className="pointer-events-none absolute inset-x-0 bottom-[26%] flex items-center gap-2 pr-3 pl-2"
                            >
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                exit={{ scaleX: 0 }}
                                transition={{
                                  duration: 0.32,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="mvw-hairline flex-1"
                              />
                              <span className="font-mono text-[9.5px] font-medium tracking-[0.14em] whitespace-nowrap text-white/95 drop-shadow">
                                <ScrambleLabel text={frame.title} />
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 边缘柔暗晕影 */}
              <div className="mvw-vignette absolute inset-0 z-20" />

              {/* 右下角操作提示 */}
              <div className="pointer-events-none absolute right-7 bottom-5 z-30 font-mono text-[10px] tracking-[0.12em] text-white/75 uppercase">
                SCROLL TO SURF, CLICK TO OPEN
              </div>
            </div>
          </div>
        </div>

        {/* 框内点击展开大图遮罩层（不使用 Radix Dialog，完全局限在 560px 框内） */}
        <AnimatePresence>
          {selectedFrame && (
            <motion.div
              key="lightbox-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setSelectedId(null)}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/88 px-8 py-6 backdrop-blur-md"
            >
              <motion.div
                key={selectedFrame.id}
                initial={{ opacity: 0, scale: 0.9, y: 18, rotateY: -14 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{
                  type: "spring",
                  stiffness: 290,
                  damping: 26,
                }}
                onClick={(e) => e.stopPropagation()}
                className="relative flex w-full max-w-[780px] flex-col items-center gap-7 sm:flex-row sm:items-stretch"
              >
                {/* 展开大图 */}
                <div className="relative h-[380px] w-[280px] shrink-0 overflow-hidden bg-neutral-950 shadow-[0_32px_90px_rgba(0,0,0,0.9)] ring-1 ring-white/15 sm:h-[430px] sm:w-[316px]">
                  <img
                    src={selectedFrame.image}
                    alt={selectedFrame.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-black/65 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-white/85 backdrop-blur-sm">
                    FRAME {selectedFrame.indexLabel} / 15
                  </div>
                </div>

                {/* 右侧画廊档案信息与切换 */}
                <div className="flex flex-1 flex-col justify-between py-2 text-left text-white">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[11px] tracking-[0.18em] text-white/50">
                        MOTION+ ARCHIVE · {selectedFrame.indexLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        aria-label="关闭大图"
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    <h3 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-white uppercase sm:text-4xl">
                      <ScrambleLabel text={selectedFrame.title} />
                    </h3>

                    <div
                      className="mt-3 h-0.5 w-12"
                      style={{ backgroundColor: selectedFrame.accent }}
                    />

                    <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
                      {selectedFrame.subtitle}
                    </p>

                    <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-white/12 pt-5 font-mono text-[11px]">
                      <div>
                        <dt className="text-white/40 uppercase">OPTICS</dt>
                        <dd className="mt-1 text-white/85">
                          {selectedFrame.camera}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-white/40 uppercase">LOCATION</dt>
                        <dd className="mt-1 text-white/85">
                          {selectedFrame.location}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/12 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(positiveMod(selectedFrame.id - 1, TOTAL))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] tracking-wider text-white/85 uppercase transition-colors hover:bg-white/15"
                      >
                        <ChevronLeft className="size-3.5" />
                        PREV
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(positiveMod(selectedFrame.id + 1, TOTAL))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] tracking-wider text-white/85 uppercase transition-colors hover:bg-white/15"
                      >
                        NEXT
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
                      CLICK BACKDROP OR ESC
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
