"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { autoUpdate } from "@floating-ui/react-dom";
import { XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

type TourSide = "top" | "right" | "bottom" | "left";
type TourAlign = "start" | "center" | "end";

interface TourStepContext {
  index: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
  next: () => void;
  prev: () => void;
  stop: () => void;
  goTo: (index: number) => void;
}

interface TourStep {
  target?: string | React.RefObject<Element | null> | (() => Element | null);
  title?: React.ReactNode;
  content?: React.ReactNode;
  side?: TourSide;
  align?: TourAlign;
  padding?: number;
  radius?: number;
  interactive?: boolean;
  render?: (ctx: TourStepContext) => React.ReactNode;
  onEnter?: (ctx: { index: number }) => void;
}

type TourEndReason = "finished" | "stopped";

interface TourContextValue {
  active: boolean;
  index: number;
  total: number;
  step: TourStep | null;
  start: (steps?: TourStep[], startIndex?: number) => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

const TourContext = React.createContext<TourContextValue | null>(null);

function useTour() {
  const context = React.useContext(TourContext);
  if (!context) {
    throw new Error("useTour must be used within a <TourProvider />.");
  }
  return context;
}

function resolveTarget(step: TourStep, scope?: HTMLElement | null): Element | null {
  if (!step.target) return null;
  if (typeof step.target === "string") {
    return (scope ?? document).querySelector(step.target);
  }
  if (typeof step.target === "function") {
    return step.target();
  }
  return step.target.current;
}

function padRect(rect: DOMRect, padding: number) {
  return new DOMRect(
    rect.x - padding,
    rect.y - padding,
    rect.width + padding * 2,
    rect.height + padding * 2,
  );
}

interface TourProviderProps {
  children: React.ReactNode;
  steps?: TourStep[];
  padding?: number;
  radius?: number;
  interactive?: boolean;
  scrollIntoView?: ScrollIntoViewOptions | false;
  keyboard?: boolean;
  overlayClick?: "stop" | "next" | "none";
  labels?: { back?: string; next?: string; done?: string };
  /** 演示框容器：传入后将遮罩与弹层完全限定在容器内部 */
  container?: HTMLElement | null;
  onStepChange?: (index: number, step: TourStep) => void;
  onEnd?: (reason: TourEndReason) => void;
}

function TourProvider({
  children,
  steps: defaultSteps,
  padding = 8,
  radius = 10,
  interactive = true,
  scrollIntoView = { behavior: "smooth", block: "center", inline: "nearest" },
  keyboard = true,
  overlayClick = "stop",
  labels,
  container,
  onStepChange,
  onEnd,
}: TourProviderProps) {
  const [steps, setSteps] = React.useState<TourStep[]>([]);
  const [index, setIndex] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  const step = steps[index] ?? null;
  const active = open && step !== null;

  const callbacksRef = React.useRef<{
    onStepChange?: TourProviderProps["onStepChange"];
    onEnd?: TourProviderProps["onEnd"];
    defaultSteps?: TourStep[];
  }>({});
  React.useEffect(() => {
    callbacksRef.current = { onStepChange, onEnd, defaultSteps };
  });

  const start = React.useCallback(
    (nextSteps?: TourStep[], startIndex = 0) => {
      const resolved = nextSteps ?? callbacksRef.current.defaultSteps ?? [];
      if (resolved.length === 0) return;
      setSteps(resolved);
      setIndex(startIndex);
      setOpen(true);
    },
    [],
  );

  const endWith = React.useCallback(
    (reason: TourEndReason) => {
      if (!active) return;
      setOpen(false);
      callbacksRef.current.onEnd?.(reason);
    },
    [active],
  );

  const stop = React.useCallback(() => endWith("stopped"), [endWith]);

  const next = React.useCallback(() => {
    if (!active) return;
    if (index >= steps.length - 1) {
      endWith("finished");
    } else {
      setIndex(index + 1);
    }
  }, [active, index, steps.length, endWith]);

  const prev = React.useCallback(() => {
    if (!active) return;
    setIndex(Math.max(0, index - 1));
  }, [active, index]);

  const goTo = React.useCallback(
    (nextIndex: number) => {
      if (!active) return;
      setIndex(Math.min(Math.max(0, nextIndex), steps.length - 1));
    },
    [active, steps.length],
  );

  const targetEl = React.useMemo(
    () => (step ? resolveTarget(step, container) : null),
    [step, container],
  );

  React.useEffect(() => {
    if (!active || !step) return;
    step.onEnter?.({ index });
    callbacksRef.current.onStepChange?.(index, step);
    if (targetEl && scrollIntoView) {
      targetEl.scrollIntoView(scrollIntoView);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step, index, targetEl]);

  React.useEffect(() => {
    if (!active || !keyboard) return;
    const scopeEl: EventTarget = container ?? window;
    const onKeyDown = (event: Event) => {
      const ke = event as KeyboardEvent;
      if (ke.defaultPrevented) return;
      const target = ke.target;
      if (
        ke.key !== "Escape" &&
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (ke.key === "Escape") {
        ke.preventDefault();
        stop();
      } else if (ke.key === "ArrowRight") {
        ke.preventDefault();
        next();
      } else if (ke.key === "ArrowLeft") {
        ke.preventDefault();
        prev();
      }
    };
    scopeEl.addEventListener("keydown", onKeyDown);
    return () => scopeEl.removeEventListener("keydown", onKeyDown);
  }, [active, keyboard, container, next, prev, stop]);

  const contextValue = React.useMemo<TourContextValue>(
    () => ({
      active,
      index,
      total: steps.length,
      step: active ? step : null,
      start,
      stop,
      next,
      prev,
      goTo,
    }),
    [active, index, steps.length, step, start, stop, next, prev, goTo],
  );

  return (
    <TourContext.Provider value={contextValue}>
      {children}
      {active && step && (
        <TourOverlay
          step={step}
          targetEl={targetEl}
          padding={step.padding ?? padding}
          radius={step.radius ?? radius}
          interactive={step.interactive ?? interactive}
          overlayClick={overlayClick}
          container={container}
          onOverlayStop={stop}
          onOverlayNext={next}
        />
      )}
      <TourPopover
        open={active}
        step={step}
        targetEl={targetEl}
        padding={step?.padding ?? padding}
        container={container}
        ctx={{
          index,
          total: steps.length,
          isFirst: index <= 0,
          isLast: index === steps.length - 1,
          next,
          prev,
          stop,
          goTo,
        }}
        labels={labels}
      />
    </TourContext.Provider>
  );
}

function TourOverlay({
  step,
  targetEl,
  padding,
  radius,
  interactive,
  overlayClick,
  container,
  onOverlayStop,
  onOverlayNext,
}: {
  step: TourStep;
  targetEl: Element | null;
  padding: number;
  radius: number;
  interactive: boolean;
  overlayClick: "stop" | "next" | "none";
  container?: HTMLElement | null;
  onOverlayStop: () => void;
  onOverlayNext: () => void;
}) {
  const spotlightRef = React.useRef<HTMLDivElement>(null);
  const blockerRef = React.useRef<HTMLDivElement>(null);
  const isContained = Boolean(container);

  React.useEffect(() => {
    const spotlight = spotlightRef.current;
    const blocker = blockerRef.current;
    if (!spotlight || !blocker) return;

    const update = () => {
      const containerRect = container ? container.getBoundingClientRect() : null;
      const boundsW = container ? container.clientWidth : window.innerWidth;
      const boundsH = container ? container.clientHeight : window.innerHeight;

      if (targetEl) {
        const raw = targetEl.getBoundingClientRect();
        const rel = containerRect
          ? new DOMRect(
              raw.x - containerRect.left,
              raw.y - containerRect.top,
              raw.width,
              raw.height,
            )
          : raw;
        const rect = padRect(rel, padding);
        spotlight.style.top = `${rect.y}px`;
        spotlight.style.left = `${rect.x}px`;
        spotlight.style.width = `${rect.width}px`;
        spotlight.style.height = `${rect.height}px`;
        spotlight.style.borderRadius = `${radius}px`;
        spotlight.style.backgroundColor = "transparent";
        if (interactive) {
          blocker.style.clipPath = `path("M0 0H${boundsW}V${boundsH}H0Z M${rect.x} ${rect.y}v${rect.height}h${rect.width}v${-rect.height}Z")`;
        } else {
          blocker.style.clipPath = "none";
        }
      } else {
        spotlight.style.top = "0px";
        spotlight.style.left = "0px";
        spotlight.style.width = `${boundsW}px`;
        spotlight.style.height = `${boundsH}px`;
        spotlight.style.borderRadius = "0px";
        spotlight.style.backgroundColor =
          "var(--tour-overlay, oklch(0.145 0 0 / 0.72))";
        blocker.style.clipPath = "none";
      }
    };

    spotlight.style.transitionDuration = "";
    const settle = window.setTimeout(() => {
      spotlight.style.transitionDuration = "0s";
    }, 350);

    let cleanup: (() => void) | undefined;
    if (!targetEl) {
      update();
      window.addEventListener("resize", update);
      cleanup = () => window.removeEventListener("resize", update);
    } else {
      cleanup = autoUpdate(targetEl, spotlight, update);
    }
    return () => {
      window.clearTimeout(settle);
      cleanup?.();
    };
  }, [targetEl, padding, radius, interactive, step, container]);

  const handleOverlayClick = () => {
    if (overlayClick === "stop") onOverlayStop();
    else if (overlayClick === "next") onOverlayNext();
  };

  return createPortal(
    <>
      <div
        ref={blockerRef}
        data-slot="tour-blocker"
        onClick={handleOverlayClick}
        className={isContained ? "absolute inset-0 z-20" : "fixed inset-0 z-[100]"}
      />
      <div
        ref={spotlightRef}
        data-slot="tour-spotlight"
        className={cn(
          "pointer-events-none ring-1 ring-white/10 transition-all duration-300 ease-in-out motion-reduce:transition-none",
          isContained
            ? "absolute z-20 shadow-[0_0_0_9999px_var(--tour-overlay,oklch(0.145_0_0/0.72))]"
            : "fixed z-[100] shadow-[0_0_0_200vmax_var(--tour-overlay,oklch(0.145_0_0/0.72))]",
        )}
      />
    </>,
    container ?? document.body,
  );
}

function TourPopover({
  open,
  step,
  targetEl,
  padding,
  container,
  ctx,
  labels,
}: {
  open: boolean;
  step: TourStep | null;
  targetEl: Element | null;
  padding: number;
  container?: HTMLElement | null;
  ctx: TourStepContext;
  labels?: TourProviderProps["labels"];
}) {
  const positionerRef = React.useRef<HTMLDivElement>(null);
  const hadStepRef = React.useRef(false);

  React.useEffect(() => {
    const node = positionerRef.current;
    if (!open || !node) {
      hadStepRef.current = false;
      return;
    }
    if (!hadStepRef.current) {
      hadStepRef.current = true;
      node.style.transitionDuration = "0s";
      return;
    }
    node.style.transitionDuration = "";
    const settle = window.setTimeout(() => {
      node.style.transitionDuration = "0s";
    }, 350);
    return () => window.clearTimeout(settle);
  }, [open, step, targetEl]);

  const anchor = React.useMemo(
    () => ({
      getBoundingClientRect: () => {
        if (targetEl) {
          return padRect(targetEl.getBoundingClientRect(), padding);
        }
        if (container) {
          const cr = container.getBoundingClientRect();
          return new DOMRect(cr.left + cr.width / 2, cr.top + cr.height / 2, 0, 0);
        }
        return new DOMRect(window.innerWidth / 2, window.innerHeight / 2, 0, 0);
      },
      contextElement: targetEl ?? container ?? undefined,
    }),
    [targetEl, padding, container],
  );

  // 无目标居中步时直接渲染居中卡片（确保在演示框内精确居中）
  if (open && !targetEl && container) {
    return createPortal(
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
        <div
          data-slot="tour-popover"
          className="pointer-events-auto flex w-76 flex-col gap-3 rounded-2xl bg-popover p-4 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/10"
        >
          {step?.render ? (
            step.render(ctx)
          ) : (
            <DefaultPopoverBody step={step} ctx={ctx} labels={labels} />
          )}
        </div>
      </div>,
      container,
    );
  }

  return (
    <PopoverPrimitive.Root
      open={open}
      modal={false}
      onOpenChange={(nextOpen, details) => {
        if (!nextOpen && details.reason === "escape-key") ctx.stop();
      }}
    >
      <PopoverPrimitive.Portal container={container ?? undefined}>
        <PopoverPrimitive.Positioner
          ref={positionerRef}
          anchor={anchor}
          side={step?.side ?? "bottom"}
          align={step?.align ?? "center"}
          sideOffset={12}
          collisionPadding={12}
          collisionBoundary={container ?? undefined}
          positionMethod={container ? "absolute" : "fixed"}
          className={cn(
            "isolate transition-transform duration-300 ease-in-out motion-reduce:transition-none",
            container ? "z-30" : "z-[101]",
          )}
        >
          <PopoverPrimitive.Popup
            data-slot="tour-popover"
            initialFocus={false}
            finalFocus={false}
            className="flex w-76 origin-(--transform-origin) flex-col gap-3 rounded-2xl bg-popover p-4 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/10 outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95"
          >
            {targetEl && (
              <PopoverPrimitive.Arrow
                data-slot="tour-popover-arrow"
                className="z-[-1] size-2.5 rotate-45 rounded-[2px] bg-popover ring-1 ring-foreground/10 data-[side=bottom]:-top-[5px] data-[side=left]:-right-[5px] data-[side=right]:-left-[5px] data-[side=top]:-bottom-[5px]"
              />
            )}
            {step?.render ? (
              step.render(ctx)
            ) : (
              <DefaultPopoverBody step={step} ctx={ctx} labels={labels} />
            )}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

function DefaultPopoverBody({
  step,
  ctx,
  labels,
}: {
  step: TourStep | null;
  ctx: TourStepContext;
  labels?: TourProviderProps["labels"];
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        {step?.title != null && (
          <div
            data-slot="tour-popover-title"
            className="text-base font-medium"
          >
            {step.title}
          </div>
        )}
        <Button
          variant="ghost"
          size="icon-xs"
          className="-mt-1 -mr-1 ml-auto text-muted-foreground"
          aria-label="Close tour"
          onClick={ctx.stop}
        >
          <XIcon />
        </Button>
      </div>
      {step?.content != null && (
        <div
          data-slot="tour-popover-content"
          className="text-muted-foreground"
        >
          {step.content}
        </div>
      )}
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="sr-only">
            Step {ctx.index + 1} of {ctx.total}
          </span>
          {Array.from({ length: ctx.total }, (_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              aria-label={`Go to step ${i + 1}`}
              onClick={() => ctx.goTo(i)}
              className={cn(
                "size-1.5 cursor-pointer rounded-full transition-colors",
                i === ctx.index
                  ? "bg-primary"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50",
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          {!ctx.isFirst && (
            <Button variant="ghost" size="xs" onClick={ctx.prev}>
              {labels?.back ?? "Back"}
            </Button>
          )}
          <Button size="xs" onClick={ctx.next}>
            {ctx.isLast ? (labels?.done ?? "Done") : (labels?.next ?? "Next")}
          </Button>
        </div>
      </div>
    </>
  );
}

export { TourProvider, useTour };
export type {
  TourStep,
  TourStepContext,
  TourEndReason,
  TourProviderProps,
  TourContextValue,
  TourSide,
  TourAlign,
};
