import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  if (range === 0) return min;
  return ((((value - min) % range) + range) % range) + min;
}

interface PointerSample {
  x: number;
  t: number;
}

interface VirtualSlotProps {
  index: number;
  offset: MotionValue<number>;
  itemWidth: number;
  itemHeight: number;
  itemStep: number;
  totalSpan: number;
  children: ReactNode;
}

function VirtualSlot({
  index,
  offset,
  itemWidth,
  itemHeight,
  itemStep,
  totalSpan,
  children,
}: VirtualSlotProps) {
  const x = useTransform(offset, (latest) =>
    wrap(-itemStep, totalSpan - itemStep, latest + index * itemStep),
  );

  return (
    <motion.div
      style={{
        x,
        width: itemWidth,
        height: itemHeight,
      }}
      className="absolute top-0 left-0 will-change-transform select-none"
    >
      {children}
    </motion.div>
  );
}

export interface DraggableTickerProps {
  items: ReactNode[];
  itemWidth?: number;
  itemHeight?: number;
  gap?: number;
  /** Cruise velocity in px/s (negative scrolls left, positive scrolls right) */
  velocity?: number;
  /** Multiplier applied to cruise velocity on hover (1 = unchanged, 0 = full stop) */
  hoverFactor?: number;
  /** Exponential damping rate when settling back from a fling to target velocity */
  damping?: number;
  paused?: boolean;
  fadeEdges?: boolean;
  className?: string;
}

export function DraggableTicker({
  items,
  itemWidth = 114,
  itemHeight = 162,
  gap = 10,
  velocity = -48,
  hoverFactor = 1,
  damping = 2.8,
  paused = false,
  fadeEdges = true,
  className = "",
}: DraggableTickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(640);
  const [isDragging, setIsDragging] = useState(false);
  const reducedMotion = useReducedMotion();

  const offset = useMotionValue(0);
  const currentVelocityRef = useRef(velocity);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const samplesRef = useRef<PointerSample[]>([]);

  // Reset velocity cleanly when mode changes
  useEffect(() => {
    if (!isDraggingRef.current) {
      currentVelocityRef.current = velocity;
    }
  }, [velocity]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const next = el.clientWidth;
      if (next > 0) setContainerWidth(next);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const itemStep = itemWidth + gap;

  const slotCount = useMemo(() => {
    if (items.length === 0) return 0;
    const needed = Math.ceil(containerWidth / itemStep) + 2;
    return Math.max(items.length, needed);
  }, [items.length, containerWidth, itemStep]);

  const totalSpan = slotCount * itemStep;

  useAnimationFrame((_, delta) => {
    if (isDraggingRef.current || items.length === 0) return;

    const dt = Math.min(delta, 50) / 1000;
    const baseTarget =
      paused || reducedMotion
        ? 0
        : isHoveredRef.current
          ? velocity * hoverFactor
          : velocity;

    const blend = 1 - Math.exp(-dt * damping);
    currentVelocityRef.current +=
      (baseTarget - currentVelocityRef.current) * blend;

    // Avoid micro-drift when target is 0
    if (baseTarget === 0 && Math.abs(currentVelocityRef.current) < 0.35) {
      currentVelocityRef.current = 0;
      return;
    }

    offset.set(offset.get() + currentVelocityRef.current * dt);
  });

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const el = containerRef.current;
      if (!el) return;

      isDraggingRef.current = true;
      setIsDragging(true);
      pointerIdRef.current = e.pointerId;
      dragStartXRef.current = e.clientX;
      dragStartOffsetRef.current = offset.get();
      samplesRef.current = [{ x: e.clientX, t: performance.now() }];
      currentVelocityRef.current = 0;

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
    },
    [offset],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;

      const dx = e.clientX - dragStartXRef.current;
      offset.set(dragStartOffsetRef.current + dx);

      const now = performance.now();
      samplesRef.current.push({ x: e.clientX, t: now });
      // Keep sliding window of last 90ms for responsive fling velocity
      while (
        samplesRef.current.length > 2 &&
        now - samplesRef.current[0].t > 90
      ) {
        samplesRef.current.shift();
      }
    },
    [offset],
  );

  const finishDrag = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;
    const el = containerRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    isDraggingRef.current = false;
    pointerIdRef.current = null;
    setIsDragging(false);

    const now = performance.now();
    const samples = samplesRef.current;
    let releaseVelocity = 0;

    if (samples.length >= 2) {
      const last = samples[samples.length - 1];
      // If pointer stopped moving for > 70ms before release, don't fling
      if (now - last.t < 70) {
        const first = samples[0];
        const dtMs = Math.max(last.t - first.t, 12);
        releaseVelocity = ((last.x - first.x) / dtMs) * 1000;
      }
    }

    currentVelocityRef.current = Math.max(
      -2600,
      Math.min(2600, releaseVelocity),
    );
    samplesRef.current = [];
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        currentVelocityRef.current = -520;
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        currentVelocityRef.current = 520;
      }
    },
    [],
  );

  const maskStyle = fadeEdges
    ? {
        maskImage:
          "linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)",
      }
    : undefined;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="可拖拽无限跑马灯"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerEnter={() => {
        isHoveredRef.current = true;
      }}
      onPointerLeave={() => {
        isHoveredRef.current = false;
      }}
      onKeyDown={handleKeyDown}
      style={{
        height: itemHeight,
        touchAction: "pan-y",
        ...maskStyle,
      }}
      className={`relative w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      {Array.from({ length: slotCount }, (_, slotIndex) => (
        <VirtualSlot
          key={slotIndex}
          index={slotIndex}
          offset={offset}
          itemWidth={itemWidth}
          itemHeight={itemHeight}
          itemStep={itemStep}
          totalSpan={totalSpan}
        >
          {items[slotIndex % items.length]}
        </VirtualSlot>
      ))}
    </div>
  );
}
