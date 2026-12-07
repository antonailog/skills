"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

export type TourTarget = string | (() => HTMLElement | null) | HTMLElement | null;

export interface TargetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourStep {
  target?: TourTarget;
  title: string;
  description?: string;
  cover?: string;
  mask?: boolean;
  nextButtonText?: string;
  prevButtonText?: string;
  finishButtonText?: string;
}

function useTourTarget(
  target: TourTarget | undefined,
  container?: HTMLElement | null,
) {
  const [rect, setRect] = React.useState<TargetRect | null>(null);
  const elementRef = React.useRef<HTMLElement | null>(null);
  const resizeObsRef = React.useRef<ResizeObserver | null>(null);
  const rafRef = React.useRef(0);
  const targetRef = React.useRef(target);
  targetRef.current = target;
  const containerRef = React.useRef(container);
  containerRef.current = container;

  const resolve = React.useCallback((): HTMLElement | null => {
    const t = targetRef.current;
    if (!t) return null;
    if (typeof t === "string") {
      return (containerRef.current ?? document).querySelector(t) as HTMLElement | null;
    }
    if (typeof t === "function") return t();
    return t;
  }, []);

  const measure = React.useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!elementRef.current) {
        setRect(null);
        return;
      }
      const r = elementRef.current.getBoundingClientRect();
      const c = containerRef.current;
      if (c) {
        const cr = c.getBoundingClientRect();
        setRect({
          x: r.left - cr.left,
          y: r.top - cr.top,
          width: r.width,
          height: r.height,
        });
      } else {
        setRect({ x: r.left, y: r.top, width: r.width, height: r.height });
      }
    });
  }, []);

  const detach = React.useCallback(() => {
    resizeObsRef.current?.disconnect();
    resizeObsRef.current = null;
    window.removeEventListener("scroll", measure, true);
    window.removeEventListener("resize", measure);
    cancelAnimationFrame(rafRef.current);
    elementRef.current = null;
  }, [measure]);

  const attach = React.useCallback(() => {
    detach();
    elementRef.current = resolve();
    if (!elementRef.current) {
      setRect(null);
      return;
    }
    measure();
    if (typeof ResizeObserver !== "undefined") {
      resizeObsRef.current = new ResizeObserver(measure);
      resizeObsRef.current.observe(elementRef.current);
      if (containerRef.current) {
        resizeObsRef.current.observe(containerRef.current);
      }
    }
    window.addEventListener("scroll", measure, { passive: true, capture: true });
    window.addEventListener("resize", measure, { passive: true });
  }, [detach, measure, resolve]);

  React.useEffect(() => detach, [detach]);

  return { rect, attach, detach, measure };
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface TourMaskProps {
  rect: TargetRect | null;
  zIndex: number;
  opacity?: number;
  padding?: number;
  radius?: number;
  contained?: boolean;
}

function TourMask({
  rect,
  zIndex,
  opacity = 0.5,
  padding = 4,
  radius = 6,
  contained = false,
}: TourMaskProps) {
  const reactId = React.useId();
  const maskId = `uipkge-tour-mask-${reactId.replace(/:/g, "")}`;
  const reduceMotion = prefersReducedMotion();
  const posClass = contained ? "absolute inset-0" : "fixed inset-0";

  const cutout = rect
    ? {
        x: rect.x - padding,
        y: rect.y - padding,
        w: rect.width + padding * 2,
        h: rect.height + padding * 2,
      }
    : null;

  const hitClipPath = cutout
    ? `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${cutout.x}px ${cutout.y}px, ${cutout.x}px ${cutout.y + cutout.h}px, ${cutout.x + cutout.w}px ${cutout.y + cutout.h}px, ${cutout.x + cutout.w}px ${cutout.y}px, ${cutout.x}px ${cutout.y}px)`
    : undefined;

  return (
    <>
      <svg
        className={`pointer-events-none ${posClass}`}
        style={{ zIndex }}
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            {cutout && (
              <rect
                x={cutout.x}
                y={cutout.y}
                width={cutout.w}
                height={cutout.h}
                rx={radius}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`rgba(0, 0, 0, ${opacity})`}
          mask={`url(#${maskId})`}
          style={reduceMotion ? undefined : { transition: "all 200ms ease" }}
        />
      </svg>
      <div
        className={posClass}
        aria-hidden="true"
        style={{
          zIndex,
          clipPath: hitClipPath,
          background: "transparent",
        }}
      />
    </>
  );
}

interface TourCardProps {
  title: string;
  description?: string;
  cover?: string;
  rect: TargetRect | null;
  total: number;
  current: number;
  prevText?: string;
  nextText?: string;
  finishText?: string;
  type?: "default" | "primary";
  zIndex: number;
  container?: HTMLElement | null;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
  onSkip: () => void;
}

function TourCard({
  title,
  description,
  cover,
  rect,
  total,
  current,
  prevText = "Previous",
  nextText = "Next",
  finishText = "Finish",
  type = "default",
  zIndex,
  container,
  onPrev,
  onNext,
  onFinish,
  onSkip,
}: TourCardProps) {
  const isLast = current === total - 1;
  const isFirst = current === 0;
  const titleId = React.useId();
  const descriptionId = React.useId();
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = React.useState(0);
  const isContained = Boolean(container);

  React.useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => setMeasuredHeight(el.getBoundingClientRect().height);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [current, title, description, cover]);

  const cardStyle = React.useMemo<React.CSSProperties>(() => {
    const cardWidth = 300;
    const margin = 12;
    const edgePadding = 10;
    const cardHeight = measuredHeight || (cover ? 240 : 160);
    const position = isContained ? "absolute" : "fixed";
    if (!rect) {
      return {
        position,
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: `${cardWidth}px`,
        zIndex: zIndex + 1,
      };
    }
    const { x, y, height } = rect;
    const boundsH = container ? container.clientHeight : window.innerHeight;
    const boundsW = container ? container.clientWidth : window.innerWidth;
    const placeBelow = y + height + margin + cardHeight < boundsH;
    const top = placeBelow
      ? y + height + margin
      : Math.max(edgePadding, y - margin - cardHeight);
    let left = x;
    if (left + cardWidth > boundsW - edgePadding) {
      left = boundsW - cardWidth - edgePadding;
    }
    if (left < edgePadding) left = edgePadding;
    return {
      position,
      top: `${top}px`,
      left: `${left}px`,
      width: `${cardWidth}px`,
      zIndex: zIndex + 1,
    };
  }, [rect, zIndex, cover, measuredHeight, container, isContained]);

  return (
    <div
      ref={cardRef}
      data-slot="tour-card"
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      tabIndex={-1}
      className={cn(
        "space-y-3 rounded-lg border p-4 shadow-lg outline-none",
        type === "primary"
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-popover text-popover-foreground",
      )}
      style={cardStyle}
    >
      <button
        type="button"
        className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label="Close tour"
        onClick={onSkip}
      >
        <X className="size-4" aria-hidden="true" />
      </button>

      {cover && (
        <img
          src={cover}
          alt=""
          className="h-20 w-full rounded-md border border-foreground/10 object-cover"
        />
      )}

      <div>
        <div id={titleId} className="pr-6 text-sm font-semibold">
          {title}
        </div>
        {description && (
          <div id={descriptionId} className="mt-1 text-xs leading-relaxed opacity-90">
            {description}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div
          className="text-xs tabular-nums opacity-70"
          aria-live="polite"
          aria-atomic="true"
        >
          {current + 1} / {total}
        </div>
        <div className="flex gap-1.5">
          {!isFirst && (
            <Button
              size="xs"
              variant={type === "primary" ? "secondary" : "outline"}
              onClick={onPrev}
            >
              {prevText}
            </Button>
          )}
          {!isLast ? (
            <Button
              size="xs"
              variant={type === "primary" ? "secondary" : "default"}
              onClick={onNext}
            >
              {nextText}
            </Button>
          ) : (
            <Button
              size="xs"
              variant={type === "primary" ? "secondary" : "default"}
              onClick={onFinish}
            >
              {finishText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export interface TourProps {
  open?: boolean;
  current?: number;
  steps: TourStep[];
  mask?: boolean;
  type?: "default" | "primary";
  zIndex?: number;
  container?: HTMLElement | null;
  onOpenChange?: (open: boolean) => void;
  onCurrentChange?: (current: number) => void;
  onChange?: (current: number) => void;
  onFinish?: () => void;
  onClose?: () => void;
}

function Tour({
  open = false,
  current = 0,
  steps,
  mask = true,
  type = "default",
  zIndex = 20,
  container,
  onOpenChange,
  onCurrentChange,
  onChange,
  onFinish,
  onClose,
}: TourProps) {
  const [stepIndex, setStepIndex] = React.useState(current);

  React.useEffect(() => {
    setStepIndex(current);
  }, [current]);

  const currentStep = steps[stepIndex] ?? null;
  const { rect, attach, detach } = useTourTarget(currentStep?.target, container);

  React.useEffect(() => {
    if (!open) {
      detach();
      return;
    }
    attach();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, stepIndex, container]);

  const setStep = React.useCallback(
    (i: number) => {
      setStepIndex(i);
      onCurrentChange?.(i);
      onChange?.(i);
    },
    [onCurrentChange, onChange],
  );

  const next = React.useCallback(() => {
    if (stepIndex < steps.length - 1) setStep(stepIndex + 1);
  }, [stepIndex, steps.length, setStep]);

  const prev = React.useCallback(() => {
    if (stepIndex > 0) setStep(stepIndex - 1);
  }, [stepIndex, setStep]);

  const finish = React.useCallback(() => {
    onFinish?.();
    onOpenChange?.(false);
  }, [onFinish, onOpenChange]);

  const skip = React.useCallback(() => {
    onClose?.();
    onOpenChange?.(false);
  }, [onClose, onOpenChange]);

  const showMask = currentStep?.mask !== undefined ? currentStep.mask : mask;

  if (typeof document === "undefined") return null;
  if (!open || !currentStep) return null;

  return createPortal(
    <>
      {showMask && (
        <TourMask
          rect={rect}
          zIndex={zIndex}
          contained={Boolean(container)}
        />
      )}
      <TourCard
        title={currentStep.title}
        description={currentStep.description}
        cover={currentStep.cover}
        rect={rect}
        total={steps.length}
        current={stepIndex}
        prevText={currentStep.prevButtonText}
        nextText={currentStep.nextButtonText}
        finishText={currentStep.finishButtonText}
        type={type}
        zIndex={zIndex}
        container={container}
        onPrev={prev}
        onNext={next}
        onFinish={finish}
        onSkip={skip}
      />
    </>,
    container ?? document.body,
  );
}

export { Tour };
