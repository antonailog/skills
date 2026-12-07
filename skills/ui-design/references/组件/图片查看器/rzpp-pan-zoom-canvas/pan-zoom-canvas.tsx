"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useGesture } from "@use-gesture/react";
import { animate, motion, useMotionValue, useMotionValueEvent } from "motion/react";

export type TransformState = {
  scale: number;
  positionX: number;
  positionY: number;
};

export type TransformControls = {
  state: TransformState;
  zoomIn: (step?: number) => void;
  zoomOut: (step?: number) => void;
  resetTransform: () => void;
  centerView: (scale?: number) => void;
  setTransform: (x: number, y: number, scale: number, animated?: boolean) => void;
  zoomToPoint: (contentX: number, contentY: number, scale?: number) => void;
};

type InternalContext = TransformControls & {
  minScale: number;
  maxScale: number;
  limitToBounds: boolean;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  xMV: ReturnType<typeof useMotionValue<number>>;
  yMV: ReturnType<typeof useMotionValue<number>>;
  scaleMV: ReturnType<typeof useMotionValue<number>>;
  clampPosition: (x: number, y: number, s: number) => { x: number; y: number };
};

const TransformContext = createContext<InternalContext | null>(null);

const SPRING = { type: "spring", stiffness: 360, damping: 34, mass: 0.8 } as const;

function roundNumber(v: number, digits = 2) {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

export function useTransformContext() {
  const ctx = useContext(TransformContext);
  if (!ctx) throw new Error("Must be used inside TransformWrapper");
  return ctx;
}

export function TransformWrapper({
  children,
  initialScale = 1,
  minScale = 0.5,
  maxScale = 5,
  limitToBounds = true,
  centerOnInit = true,
}: {
  children: ReactNode | ((controls: TransformControls) => ReactNode);
  initialScale?: number;
  minScale?: number;
  maxScale?: number;
  limitToBounds?: boolean;
  centerOnInit?: boolean;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const scaleMV = useMotionValue(initialScale);
  const xMV = useMotionValue(0);
  const yMV = useMotionValue(0);

  const [state, setState] = useState<TransformState>({
    scale: initialScale,
    positionX: 0,
    positionY: 0,
  });

  const syncState = useCallback(() => {
    setState({
      scale: scaleMV.get(),
      positionX: xMV.get(),
      positionY: yMV.get(),
    });
  }, [scaleMV, xMV, yMV]);

  useMotionValueEvent(scaleMV, "change", syncState);
  useMotionValueEvent(xMV, "change", syncState);
  useMotionValueEvent(yMV, "change", syncState);

  const getSizes = useCallback(() => {
    const wEl = wrapperRef.current;
    const cEl = contentRef.current;
    return {
      vw: wEl?.clientWidth ?? 0,
      vh: wEl?.clientHeight ?? 0,
      cw: cEl?.offsetWidth ?? 0,
      ch: cEl?.offsetHeight ?? 0,
    };
  }, []);

  const clampPosition = useCallback(
    (x: number, y: number, s: number) => {
      if (!limitToBounds) return { x, y };
      const { vw, vh, cw, ch } = getSizes();
      if (!vw || !vh || !cw || !ch) return { x, y };
      const scaledW = cw * s;
      const scaledH = ch * s;

      let cx: number;
      if (scaledW <= vw) {
        cx = (vw - scaledW) / 2;
      } else {
        cx = Math.min(0, Math.max(vw - scaledW, x));
      }

      let cy: number;
      if (scaledH <= vh) {
        cy = (vh - scaledH) / 2;
      } else {
        cy = Math.min(0, Math.max(vh - scaledH, y));
      }

      return { x: cx, y: cy };
    },
    [getSizes, limitToBounds],
  );

  const applyTransform = useCallback(
    (nx: number, ny: number, ns: number, animated = false) => {
      const clampedScale = Math.min(maxScale, Math.max(minScale, ns));
      const { x, y } = clampPosition(nx, ny, clampedScale);
      if (animated) {
        animate(scaleMV, clampedScale, SPRING);
        animate(xMV, x, SPRING);
        animate(yMV, y, SPRING);
      } else {
        scaleMV.stop();
        xMV.stop();
        yMV.stop();
        scaleMV.set(clampedScale);
        xMV.set(x);
        yMV.set(y);
      }
    },
    [clampPosition, maxScale, minScale, scaleMV, xMV, yMV],
  );

  const centerView = useCallback(
    (targetScale?: number) => {
      const { vw, vh, cw, ch } = getSizes();
      if (!vw || !vh || !cw || !ch) return;
      const fitScale = Math.min((vw - 24) / cw, (vh - 24) / ch);
      const s = targetScale ?? Math.min(maxScale, Math.max(minScale, fitScale));
      const x = (vw - cw * s) / 2;
      const y = (vh - ch * s) / 2;
      applyTransform(x, y, s, true);
    },
    [applyTransform, getSizes, maxScale, minScale],
  );

  const resetTransform = useCallback(() => {
    const { vw, vh, cw, ch } = getSizes();
    if (!vw || !vh || !cw || !ch) {
      applyTransform(0, 0, initialScale, true);
      return;
    }
    const fitScale = Math.min((vw - 24) / cw, (vh - 24) / ch);
    const s = centerOnInit ? Math.min(maxScale, Math.max(minScale, fitScale)) : initialScale;
    const x = (vw - cw * s) / 2;
    const y = (vh - ch * s) / 2;
    applyTransform(x, y, s, true);
  }, [applyTransform, centerOnInit, getSizes, initialScale, maxScale, minScale]);

  const zoomAtViewportPoint = useCallback(
    (nextScale: number, vx: number, vy: number, animated = true) => {
      const curScale = scaleMV.get();
      const clampedScale = Math.min(maxScale, Math.max(minScale, nextScale));
      const ratio = clampedScale / curScale;
      const nx = vx - (vx - xMV.get()) * ratio;
      const ny = vy - (vy - yMV.get()) * ratio;
      applyTransform(nx, ny, clampedScale, animated);
    },
    [applyTransform, maxScale, minScale, scaleMV, xMV, yMV],
  );

  const zoomIn = useCallback(
    (step = 0.45) => {
      const { vw, vh } = getSizes();
      zoomAtViewportPoint(scaleMV.get() * (1 + step), vw / 2, vh / 2, true);
    },
    [getSizes, scaleMV, zoomAtViewportPoint],
  );

  const zoomOut = useCallback(
    (step = 0.35) => {
      const { vw, vh } = getSizes();
      zoomAtViewportPoint(scaleMV.get() / (1 + step), vw / 2, vh / 2, true);
    },
    [getSizes, scaleMV, zoomAtViewportPoint],
  );

  const zoomToPoint = useCallback(
    (contentX: number, contentY: number, targetScale?: number) => {
      const { vw, vh } = getSizes();
      const s = targetScale ?? scaleMV.get();
      const nx = vw / 2 - contentX * s;
      const ny = vh / 2 - contentY * s;
      applyTransform(nx, ny, s, true);
    },
    [applyTransform, getSizes, scaleMV],
  );

  // Center on initial mount once sizes exist
  useEffect(() => {
    if (!centerOnInit) return;
    const run = () => {
      const { vw, vh, cw, ch } = getSizes();
      if (!vw || !vh || !cw || !ch) return;
      const fitScale = Math.min((vw - 24) / cw, (vh - 24) / ch);
      const s = Math.min(maxScale, Math.max(minScale, fitScale));
      applyTransform((vw - cw * s) / 2, (vh - ch * s) / 2, s, false);
    };
    const raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [applyTransform, centerOnInit, getSizes, maxScale, minScale]);

  const controls: TransformControls = useMemo(
    () => ({
      state,
      zoomIn,
      zoomOut,
      resetTransform,
      centerView,
      setTransform: applyTransform,
      zoomToPoint,
    }),
    [applyTransform, centerView, resetTransform, state, zoomIn, zoomOut, zoomToPoint],
  );

  const ctxValue: InternalContext = useMemo(
    () => ({
      ...controls,
      minScale,
      maxScale,
      limitToBounds,
      wrapperRef,
      contentRef,
      xMV,
      yMV,
      scaleMV,
      clampPosition,
    }),
    [clampPosition, controls, limitToBounds, maxScale, minScale, scaleMV, xMV, yMV],
  );

  return (
    <TransformContext.Provider value={ctxValue}>
      {typeof children === "function" ? children(controls) : children}
    </TransformContext.Provider>
  );
}

export function TransformComponent({
  children,
  wrapperClass = "",
  contentClass = "",
  infinite = false,
}: {
  children: ReactNode;
  wrapperClass?: string;
  contentClass?: string;
  infinite?: boolean;
}) {
  const {
    wrapperRef,
    contentRef,
    xMV,
    yMV,
    scaleMV,
    minScale,
    maxScale,
    setTransform,
    state,
  } = useTransformContext();

  const [dragging, setDragging] = useState(false);

  useGesture(
    {
      onDrag: ({ delta: [dx, dy], first, last }) => {
        if (first) setDragging(true);
        if (last) setDragging(false);
        setTransform(xMV.get() + dx, yMV.get() + dy, scaleMV.get(), false);
      },
      onWheel: ({ event, delta: [, dy] }) => {
        event.preventDefault();
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const vx = event.clientX - rect.left;
        const vy = event.clientY - rect.top;
        const factor = Math.exp(-dy * 0.0022);
        const curScale = scaleMV.get();
        const nextScale = Math.min(maxScale, Math.max(minScale, curScale * factor));
        const ratio = nextScale / curScale;
        const nx = vx - (vx - xMV.get()) * ratio;
        const ny = vy - (vy - yMV.get()) * ratio;
        setTransform(nx, ny, nextScale, false);
      },
      onPinch: ({ origin: [ox, oy], offset: [d] }) => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const vx = ox - rect.left;
        const vy = oy - rect.top;
        const curScale = scaleMV.get();
        const nextScale = Math.min(maxScale, Math.max(minScale, d));
        const ratio = nextScale / curScale;
        const nx = vx - (vx - xMV.get()) * ratio;
        const ny = vy - (vy - yMV.get()) * ratio;
        setTransform(nx, ny, nextScale, false);
      },
    },
    {
      target: wrapperRef,
      eventOptions: { passive: false },
      drag: { filterTaps: true },
      pinch: { scaleBounds: { min: minScale, max: maxScale }, from: () => [scaleMV.get(), 0] },
    },
  );

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const vx = e.clientX - rect.left;
    const vy = e.clientY - rect.top;
    const curScale = scaleMV.get();
    const targetScale = curScale < 1.8 ? Math.min(maxScale, curScale * 1.9) : Math.max(minScale, 0.72);
    const ratio = targetScale / curScale;
    const nx = vx - (vx - xMV.get()) * ratio;
    const ny = vy - (vy - yMV.get()) * ratio;
    setTransform(nx, ny, targetScale, true);
  };

  return (
    <div
      ref={wrapperRef}
      onDoubleClick={handleDoubleClick}
      className={`relative size-full overflow-hidden select-none touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${wrapperClass}`}
      style={
        infinite
          ? {
              backgroundImage:
                "radial-gradient(circle, rgba(148,163,184,0.35) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              backgroundPosition: `${state.positionX}px ${state.positionY}px`,
            }
          : undefined
      }
    >
      <motion.div
        ref={contentRef}
        className={`inline-block origin-top-left will-change-transform ${contentClass}`}
        style={{
          x: xMV,
          y: yMV,
          scale: scaleMV,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Ported MiniMap layout & viewport-mask math from `react-zoom-pan-pinch/src/components/mini-map/mini-map.tsx`.
 */
export function MiniMap({
  children,
  width = 160,
  height = 108,
  borderColor = "#ef4444",
  maskColor = "rgba(15, 23, 42, 0.42)",
  offsetScale = 5,
  className = "",
}: {
  children: ReactNode;
  width?: number;
  height?: number;
  borderColor?: string;
  maskColor?: string;
  offsetScale?: number;
  className?: string;
}) {
  const { wrapperRef, contentRef, state, setTransform, zoomToPoint } = useTransformContext();
  const mainRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const layout = useMemo(() => {
    const wEl = wrapperRef.current;
    const cEl = contentRef.current;
    const vw = wEl?.clientWidth ?? 0;
    const vh = wEl?.clientHeight ?? 0;
    const cw = cEl?.offsetWidth ?? 0;
    const ch = cEl?.offsetHeight ?? 0;
    const { scale, positionX, positionY } = state;

    if (!vw || !vh || !cw || !ch || !scale) return null;

    const viewX = -positionX / scale;
    const viewY = -positionY / scale;
    const viewWidth = vw / scale;
    const viewHeight = vh / scale;

    const minX = Math.min(0, viewX);
    const minY = Math.min(0, viewY);
    const maxX = Math.max(cw, viewX + viewWidth);
    const maxY = Math.max(ch, viewY + viewHeight);
    const boundsWidth = maxX - minX;
    const boundsHeight = maxY - minY;

    const viewScale = Math.max(boundsWidth / width, boundsHeight / height);
    const fitWidth = viewScale * width;
    const fitHeight = viewScale * height;
    const offset = offsetScale * viewScale;

    const originX = minX - (fitWidth - boundsWidth) / 2 - offset;
    const originY = minY - (fitHeight - boundsHeight) / 2 - offset;
    const mapScale = width / (fitWidth + offset * 2);

    return {
      mapScale,
      originX,
      originY,
      contentWidth: cw,
      contentHeight: ch,
      previewX: (viewX - originX) * mapScale,
      previewY: (viewY - originY) * mapScale,
      previewWidth: viewWidth * mapScale,
      previewHeight: viewHeight * mapScale,
    };
  }, [contentRef, height, offsetScale, state, width, wrapperRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !layout) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (!dx && !dy) return;
    drag.moved = true;
    const moveScale = -state.scale / layout.mapScale;
    setTransform(
      state.positionX + dx * moveScale,
      state.positionY + dy * moveScale,
      state.scale,
      false,
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.moved || !layout || !mainRef.current) return;
    const rect = mainRef.current.getBoundingClientRect();
    const contentX = layout.originX + (e.clientX - rect.left) / layout.mapScale;
    const contentY = layout.originY + (e.clientY - rect.top) / layout.mapScale;
    zoomToPoint(contentX, contentY);
  };

  const maskD = layout
    ? `M0 0H${width}V${height}H0Z M${roundNumber(layout.previewX)} ${roundNumber(layout.previewY)}h${roundNumber(layout.previewWidth)}v${roundNumber(layout.previewHeight)}h${-roundNumber(layout.previewWidth)}Z`
    : `M0 0H${width}V${height}H0Z`;

  const containerStyle: CSSProperties = {
    width,
    height,
    touchAction: "none",
  };

  return (
    <div
      ref={mainRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={containerStyle}
      aria-label="MiniMap 鹰眼导航（拖拽或点击定位）"
      className={`relative overflow-hidden rounded-lg border border-white/20 bg-slate-950/90 shadow-lg select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      {layout && (
        <div
          className="pointer-events-none absolute top-0 left-0 origin-top-left"
          style={{
            width: layout.contentWidth,
            height: layout.contentHeight,
            transform: `translate(${roundNumber(-layout.originX * layout.mapScale)}px, ${roundNumber(-layout.originY * layout.mapScale)}px) scale(${roundNumber(layout.mapScale, 4)})`,
          }}
        >
          {children}
        </div>
      )}
      <svg
        className="pointer-events-none absolute top-0 left-0 block"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <path fill={maskColor} fillRule="evenodd" d={maskD} />
      </svg>
      {layout && (
        <div
          className="pointer-events-none absolute top-0 left-0 box-border border-2"
          style={{
            borderColor,
            transform: `translate(${roundNumber(layout.previewX)}px, ${roundNumber(layout.previewY)}px)`,
            width: `${roundNumber(layout.previewWidth)}px`,
            height: `${roundNumber(layout.previewHeight)}px`,
          }}
        />
      )}
    </div>
  );
}
