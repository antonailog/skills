import {
  createContext,
  useCallback,
  useContext,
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

export interface TickerItemContextValue {
  /** Real-time horizontal offset of this item relative to viewport left edge (px) */
  offset: MotionValue<number>;
  /** Normalized item center position across the viewport (0 = left edge, 1 = right edge) */
  progress: MotionValue<number>;
  itemWidth: number;
}

const TickerItemContext = createContext<TickerItemContextValue | null>(null);

export function useTickerItem(): TickerItemContextValue {
  const ctx = useContext(TickerItemContext);
  if (!ctx) {
    throw new Error("useTickerItem must be used inside PositionTicker");
  }
  return ctx;
}

interface PointerSample {
  x: number;
  t: number;
}

interface ItemSlotProps {
  index: number;
  trackOffset: MotionValue<number>;
  containerWidthMV: MotionValue<number>;
  itemWidth: number;
  itemHeight: number;
  itemStep: number;
  totalSpan: number;
  children: ReactNode;
}

function ItemSlot({
  index,
  trackOffset,
  containerWidthMV,
  itemWidth,
  itemHeight,
  itemStep,
  totalSpan,
  children,
}: ItemSlotProps) {
  const x = useTransform(trackOffset, (latest) =>
    wrap(-itemStep, totalSpan - itemStep, latest + index * itemStep),
  );

  const progress = useTransform([x, containerWidthMV], (values: number[]) => {
    const [latestX, width] = values;
    return (latestX + itemWidth * 0.5) / Math.max(width, 1);
  });

  const ctxValue = useMemo<TickerItemContextValue>(
    () => ({
      offset: x,
      progress,
      itemWidth,
    }),
    [x, progress, itemWidth],
  );

  return (
    <motion.div
      style={{
        x,
        width: itemWidth,
        height: itemHeight,
        perspective: 800,
      }}
      className="absolute top-0 left-0 will-change-transform select-none"
    >
      <TickerItemContext.Provider value={ctxValue}>
        {children}
      </TickerItemContext.Provider>
    </motion.div>
  );
}

export interface PositionTickerProps {
  items: ReactNode[];
  itemWidth?: number;
  itemHeight?: number;
  gap?: number;
  /** Cruise velocity in px/s (negative scrolls right-to-left) */
  velocity?: number;
  paused?: boolean;
  className?: string;
}

export function PositionTicker({
  items,
  itemWidth = 112,
  itemHeight = 162,
  gap = 10,
  velocity = -46,
  paused = false,
  className = "",
}: PositionTickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(640);
  const [isDragging, setIsDragging] = useState(false);
  const reducedMotion = useReducedMotion();

  const trackOffset = useMotionValue(0);
  const containerWidthMV = useMotionValue(640);
  const currentVelocityRef = useRef(velocity);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const samplesRef = useRef<PointerSample[]>([]);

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
      if (next > 0) {
        setContainerWidth(next);
        containerWidthMV.set(next);
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerWidthMV]);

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
    const baseTarget = paused || reducedMotion ? 0 : velocity;

    const blend = 1 - Math.exp(-dt * 2.8);
    currentVelocityRef.current +=
      (baseTarget - currentVelocityRef.current) * blend;

    if (baseTarget === 0 && Math.abs(currentVelocityRef.current) < 0.35) {
      currentVelocityRef.current = 0;
      return;
    }

    trackOffset.set(trackOffset.get() + currentVelocityRef.current * dt);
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
      dragStartOffsetRef.current = trackOffset.get();
      samplesRef.current = [{ x: e.clientX, t: performance.now() }];
      currentVelocityRef.current = 0;

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    },
    [trackOffset],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;

      const dx = e.clientX - dragStartXRef.current;
      trackOffset.set(dragStartOffsetRef.current + dx);

      const now = performance.now();
      samplesRef.current.push({ x: e.clientX, t: now });
      while (
        samplesRef.current.length > 2 &&
        now - samplesRef.current[0].t > 90
      ) {
        samplesRef.current.shift();
      }
    },
    [trackOffset],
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
      if (now - last.t < 70) {
        const first = samples[0];
        const dtMs = Math.max(last.t - first.t, 12);
        releaseVelocity = ((last.x - first.x) / dtMs) * 1000;
      }
    }

    currentVelocityRef.current = Math.max(
      -2400,
      Math.min(2400, releaseVelocity),
    );
    samplesRef.current = [];
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="视口景深联动跑马灯"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={{
        height: itemHeight + 36,
        touchAction: "pan-y",
        perspective: 900,
      }}
      className={`relative flex w-full items-center overflow-hidden select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      <div
        className="relative w-full"
        style={{ height: itemHeight }}
      >
        {Array.from({ length: slotCount }, (_, slotIndex) => (
          <ItemSlot
            key={slotIndex}
            index={slotIndex}
            trackOffset={trackOffset}
            containerWidthMV={containerWidthMV}
            itemWidth={itemWidth}
            itemHeight={itemHeight}
            itemStep={itemStep}
            totalSpan={totalSpan}
          >
            {items[slotIndex % items.length]}
          </ItemSlot>
        ))}
      </div>
    </div>
  );
}
