"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  autoUpdate,
  flip,
  hide,
  limitShift,
  type Middleware,
  offset,
  arrow as onArrow,
  type Placement,
  shift,
  useFloating,
} from "@floating-ui/react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import * as React from "react";
import * as ReactDOM from "react-dom";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

// 内联替代 @base-ui/utils（包未单独安装，仅用这 4 个轻量 React hook）
const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function useValueAsRef<T>(value: T): React.RefObject<T> {
  const ref = React.useRef(value);
  ref.current = value;
  return ref;
}

function useRefWithInit<T>(init: () => T): React.MutableRefObject<T> {
  const ref = React.useRef<T | typeof UNINITIALIZED>(UNINITIALIZED);
  if (ref.current === UNINITIALIZED) {
    ref.current = init();
  }
  return ref as React.MutableRefObject<T>;
}
const UNINITIALIZED = Symbol("uninitialized");

function useMergedRefs<T>(
  ...refs: Array<React.Ref<T> | undefined | null>
): React.RefCallback<T> {
  return React.useCallback((node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        ref(node);
      } else {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs);
}

const ROOT_NAME = "Tour";
const PORTAL_NAME = "TourPortal";
const STEP_NAME = "TourStep";
const ARROW_NAME = "TourArrow";
const HEADER_NAME = "TourHeader";
const TITLE_NAME = "TourTitle";
const DESCRIPTION_NAME = "TourDescription";
const CLOSE_NAME = "TourClose";
const PREV_NAME = "TourPrev";
const NEXT_NAME = "TourNext";
const SKIP_NAME = "TourSkip";
const FOOTER_NAME = "TourFooter";

const POINTER_DOWN_OUTSIDE = "tour.pointerDownOutside";
const INTERACT_OUTSIDE = "tour.interactOutside";
const OPEN_AUTO_FOCUS = "tour.openAutoFocus";
const CLOSE_AUTO_FOCUS = "tour.closeAutoFocus";
const EVENT_OPTIONS = { bubbles: false, cancelable: true };

const SIDE_OPTIONS = ["top", "right", "bottom", "left"] as const;
const ALIGN_OPTIONS = ["start", "center", "end"] as const;

const DEFAULT_ALIGN_OFFSET = 0;
const DEFAULT_SIDE_OFFSET = 16;
const DEFAULT_SPOTLIGHT_PADDING = 4;

type Side = (typeof SIDE_OPTIONS)[number];
type Align = (typeof ALIGN_OPTIONS)[number];
type Direction = "ltr" | "rtl";

interface ScrollOffset {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

type Boundary = Element | null;

interface DivProps
  extends
    Omit<React.ComponentProps<"div">, "children">,
    useRender.ComponentProps<"div"> {}

type StepElement = HTMLDivElement;
type CloseElement = HTMLButtonElement;
type PrevElement = HTMLButtonElement;
type NextElement = HTMLButtonElement;
type SkipElement = HTMLButtonElement;
type FooterElement = HTMLDivElement;

const OPPOSITE_SIDE: Record<Side, Side> = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
};

function getDataState(open: boolean) {
  return open ? "open" : "closed";
}

interface StepData {
  target: string | React.RefObject<HTMLElement | null> | HTMLElement;
  align?: Align;
  alignOffset?: number;
  side?: Side;
  sideOffset?: number;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  arrowPadding?: number;
  sticky?: "partial" | "always";
  hideWhenDetached?: boolean;
  avoidCollisions?: boolean;
  onStepEnter?: () => void;
  onStepLeave?: () => void;
  required?: boolean;
}

interface StoreState {
  open: boolean;
  value: number;
  steps: StepData[];
  maskPath: string;
  spotlightRect: { x: number; y: number; width: number; height: number } | null;
}

interface Store {
  subscribe: (callback: () => void) => () => void;
  getState: () => StoreState;
  setState: <K extends keyof StoreState>(
    key: K,
    value: StoreState[K],
    opts?: unknown,
  ) => void;
  notify: () => void;
  addStep: (id: string, stepData: StepData) => void;
  removeStep: (id: string) => void;
  updateStep: (id: string, stepData: StepData) => void;
  getStepIndex: (id: string) => number;
}

function useStore<T>(
  selector: (state: StoreState) => T,
  ogStore?: Store | null,
): T {
  const contextStore = React.useContext(StoreContext);
  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = React.useCallback(
    () => selector(store.getState()),
    [store, selector],
  );

  return React.useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

function getIsStepDataEqual(a: StepData, b: StepData) {
  const keys = Object.keys({ ...a, ...b }) as (keyof StepData)[];

  return keys.every((key) => {
    const aValue = a[key];
    const bValue = b[key];
    if (Array.isArray(aValue) && Array.isArray(bValue)) {
      return (
        aValue.length === bValue.length &&
        aValue.every((value, index) => value === bValue[index])
      );
    }
    return Object.is(aValue, bValue);
  });
}

function getTargetElement(
  target: string | React.RefObject<HTMLElement | null> | HTMLElement,
  scope?: HTMLElement | null,
): HTMLElement | null {
  if (typeof target === "string") {
    return (scope ?? document).querySelector(target);
  }
  if (target && "current" in target) {
    return target.current;
  }
  if (target instanceof HTMLElement) {
    return target;
  }
  return null;
}

function getDefaultScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function onScrollToElement(
  element: HTMLElement,
  scrollBehavior: ScrollBehavior = getDefaultScrollBehavior(),
  scrollOffset?: ScrollOffset,
) {
  const offsetVal: Required<ScrollOffset> = {
    top: 100,
    bottom: 100,
    left: 0,
    right: 0,
    ...scrollOffset,
  };
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;

  const isInViewport =
    rect.top >= offsetVal.top &&
    rect.bottom <= viewportHeight - offsetVal.bottom &&
    rect.left >= offsetVal.left &&
    rect.right <= viewportWidth - offsetVal.right;

  if (!isInViewport) {
    const elementTop = rect.top + window.scrollY;
    const scrollTop = elementTop - offsetVal.top;

    window.scrollTo({
      top: Math.max(0, scrollTop),
      behavior: scrollBehavior,
    });
  }
}

function getSideAndAlignFromPlacement(placement: Placement): [Side, Align] {
  const [side, align = "center"] = placement.split("-") as [Side, Align?];
  return [side, align];
}

function getPlacement(side: Side, align: Align): Placement {
  if (align === "center") {
    return side;
  }
  return `${side}-${align}` as Placement;
}

function updateMask(
  store: Store,
  targetElement: HTMLElement,
  padding: number = DEFAULT_SPOTLIGHT_PADDING,
  container?: HTMLElement | null,
) {
  const clientRect = targetElement.getBoundingClientRect();
  const isContained = Boolean(container && container !== document.body);
  const containerRect = isContained ? container!.getBoundingClientRect() : null;
  const boundsW = isContained ? container!.clientWidth : window.innerWidth;
  const boundsH = isContained ? container!.clientHeight : window.innerHeight;
  const relLeft = containerRect ? clientRect.left - containerRect.left : clientRect.left;
  const relTop = containerRect ? clientRect.top - containerRect.top : clientRect.top;

  const x = Math.max(0, relLeft - padding);
  const y = Math.max(0, relTop - padding);
  const width = Math.min(boundsW - x, clientRect.width + padding * 2);
  const height = Math.min(boundsH - y, clientRect.height + padding * 2);

  const path = `polygon(0% 0%, 0% 100%, ${x}px 100%, ${x}px ${y}px, ${x + width}px ${y}px, ${x + width}px ${y + height}px, ${x}px ${y + height}px, ${x}px 100%, 100% 100%, 100% 0%)`;
  store.setState("maskPath", path);
  store.setState("spotlightRect", { x, y, width, height });
}

const StoreContext = React.createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = React.useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

interface TourContextValue {
  dir: Direction;
  alignOffset: number;
  sideOffset: number;
  spotlightPadding: number;
  dismissible: boolean;
  modal: boolean;
  contained: boolean;
  stepFooter?: React.ReactElement;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onInteractOutside?: (event: InteractOutsideEvent) => void;
  onOpenAutoFocus?: (event: OpenAutoFocusEvent) => void;
  onCloseAutoFocus?: (event: CloseAutoFocusEvent) => void;
}

const TourContext = React.createContext<TourContextValue | null>(null);

function useTourContext(consumerName: string) {
  const context = React.useContext(TourContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

interface StepContextValue {
  arrowX?: number;
  arrowY?: number;
  placedAlign: Align;
  placedSide: Side;
  shouldHideArrow: boolean;
  onArrowChange: (arrow: HTMLSpanElement | null) => void;
  onFooterChange: (footer: FooterElement | null) => void;
}

const StepContext = React.createContext<StepContextValue | null>(null);

function useStepContext(consumerName: string) {
  const context = React.useContext(StepContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${STEP_NAME}\``);
  }
  return context;
}

const DefaultFooterContext = React.createContext(false);

interface PortalContextValue {
  portal: HTMLElement | null;
  onPortalChange: (node: HTMLElement | null) => void;
}

const PortalContext = React.createContext<PortalContextValue | null>(null);

function usePortalContext(consumerName: string) {
  const context = React.useContext(PortalContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

type PointerDownOutsideEvent = CustomEvent<{ originalEvent: PointerEvent }>;
type InteractOutsideEvent = CustomEvent<{
  originalEvent: PointerEvent | FocusEvent;
}>;
type OpenAutoFocusEvent = CustomEvent<Record<string, never>>;
type CloseAutoFocusEvent = CustomEvent<Record<string, never>>;

interface TourProps extends DivProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  value?: number;
  defaultValue?: number;
  onValueChange?: (step: number) => void;
  onComplete?: () => void;
  onSkip?: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onInteractOutside?: (event: InteractOutsideEvent) => void;
  onOpenAutoFocus?: (event: OpenAutoFocusEvent) => void;
  onCloseAutoFocus?: (event: CloseAutoFocusEvent) => void;
  dir?: Direction;
  alignOffset?: number;
  sideOffset?: number;
  spotlightPadding?: number;
  autoScroll?: boolean;
  scrollBehavior?: ScrollBehavior;
  scrollOffset?: ScrollOffset;
  dismissible?: boolean;
  modal?: boolean;
  /** 演示框容器模式：使用 absolute 定位替代 fixed、禁用全局锁滚动与全局快捷键 */
  contained?: boolean;
  stepFooter?: React.ReactElement;
}

function Tour(props: TourProps) {
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    onComplete,
    onSkip,
    autoScroll = true,
    scrollBehavior = getDefaultScrollBehavior(),
    scrollOffset,
    onEscapeKeyDown,
    onPointerDownOutside,
    onInteractOutside,
    onOpenAutoFocus,
    onCloseAutoFocus,
    dir: dirProp,
    alignOffset = DEFAULT_ALIGN_OFFSET,
    sideOffset = DEFAULT_SIDE_OFFSET,
    spotlightPadding = DEFAULT_SPOTLIGHT_PADDING,
    dismissible = true,
    modal = true,
    contained = false,
    stepFooter,
    render,
    ...rootProps
  } = props;

  const contextDir = useDirection();
  const dir = dirProp ?? contextDir;

  const [portal, setPortal] = React.useState<HTMLElement | null>(null);
  const portalRef = useValueAsRef(portal);

  const stateRef = useRefWithInit<StoreState>(() => ({
    open: openProp ?? defaultOpen,
    value: valueProp ?? defaultValue,
    steps: [],
    maskPath: "",
    spotlightRect: null,
  }));
  const listenersRef = useRefWithInit<Set<() => void>>(() => new Set());
  const stepIdsMapRef = useRefWithInit<Map<string, number>>(() => new Map());
  const propsRef = useValueAsRef({
    valueProp,
    onOpenChange,
    onValueChange,
    onComplete,
    onSkip,
    onEscapeKeyDown,
    onCloseAutoFocus,
    autoScroll,
    scrollBehavior,
    scrollOffset,
    contained,
  });

  const store = React.useMemo<Store>(() => {
    const store: Store = {
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
      getState: () => {
        return stateRef.current;
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;
        stateRef.current[key] = value;

        if (key === "open" && typeof value === "boolean") {
          propsRef.current.onOpenChange?.(value);

          if (value) {
            if (stateRef.current.steps.length > 0) {
              if (stateRef.current.value >= stateRef.current.steps.length) {
                store.setState("value", 0);
              }
            }
          } else {
            if (
              stateRef.current.value <
              (stateRef.current.steps.length || 0) - 1
            ) {
              propsRef.current.onSkip?.();
            }
          }
        } else if (key === "value" && typeof value === "number") {
          const prevStep = stateRef.current.steps[stateRef.current.value];
          const nextStep = stateRef.current.steps[value];

          prevStep?.onStepLeave?.();
          nextStep?.onStepEnter?.();

          if (value >= stateRef.current.steps.length) {
            propsRef.current.onComplete?.();

            if (propsRef.current.valueProp !== undefined) {
              propsRef.current.onValueChange?.(value);
            }

            store.setState("open", false);
            return;
          }

          if (propsRef.current.valueProp !== undefined) {
            propsRef.current.onValueChange?.(value);
            return;
          }

          propsRef.current.onValueChange?.(value);

          if (nextStep && propsRef.current.autoScroll && !propsRef.current.contained) {
            const targetElement = getTargetElement(nextStep.target, portalRef.current);
            if (targetElement) {
              onScrollToElement(
                targetElement,
                propsRef.current.scrollBehavior,
                propsRef.current.scrollOffset,
              );
            }
          }
        }

        store.notify();
      },
      notify: () => {
        listenersRef.current.forEach((l) => {
          l();
        });
      },
      addStep: (id, stepData) => {
        stepIdsMapRef.current.set(id, stateRef.current.steps.length);
        stateRef.current.steps = [...stateRef.current.steps, stepData];
        store.notify();
      },
      removeStep: (id) => {
        const index = stepIdsMapRef.current.get(id);
        if (index === undefined) return;

        stateRef.current.steps = stateRef.current.steps.filter(
          (_, i) => i !== index,
        );

        stepIdsMapRef.current.delete(id);

        for (const [stepId, stepIndex] of stepIdsMapRef.current.entries()) {
          if (stepIndex > index) {
            stepIdsMapRef.current.set(stepId, stepIndex - 1);
          }
        }

        store.notify();
      },
      updateStep: (id, stepData) => {
        const index = stepIdsMapRef.current.get(id);
        if (index === undefined) return;

        const prevStepData = stateRef.current.steps[index];
        if (prevStepData && getIsStepDataEqual(prevStepData, stepData)) return;

        stateRef.current.steps = stateRef.current.steps.map((step, i) =>
          i === index ? stepData : step,
        );
        store.notify();
      },
      getStepIndex: (id) => stepIdsMapRef.current.get(id) ?? -1,
    };

    return store;
  }, [stateRef, listenersRef, stepIdsMapRef, propsRef, portalRef]);

  const open = useStore((state) => state.open, store);

  // 容器模式下仅响应框内键盘事件，避免多个 Demo 同屏时抢 Esc
  React.useEffect(() => {
    const scopeEl = contained ? portal : document;
    if (!scopeEl || !open) return;

    function onKeyDown(event: Event) {
      const ke = event as KeyboardEvent;
      if (ke.key === "Escape") {
        if (propsRef.current.onEscapeKeyDown) {
          propsRef.current.onEscapeKeyDown(ke);
          if (ke.defaultPrevented) return;
        }
        store.setState("open", false);
      } else if (ke.key === "ArrowRight") {
        ke.preventDefault();
        const s = store.getState();
        store.setState("value", s.value + 1);
      } else if (ke.key === "ArrowLeft") {
        ke.preventDefault();
        const s = store.getState();
        if (s.value > 0) store.setState("value", s.value - 1);
      }
    }

    scopeEl.addEventListener("keydown", onKeyDown);
    return () => scopeEl.removeEventListener("keydown", onKeyDown);
  }, [store, open, contained, portal, propsRef]);

  useIsoLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setState("open", openProp);
    }
  }, [openProp, store]);

  useIsoLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp, store]);

  const contextValue = React.useMemo<TourContextValue>(
    () => ({
      dir,
      alignOffset,
      sideOffset,
      spotlightPadding,
      dismissible,
      modal,
      contained,
      stepFooter,
      onPointerDownOutside,
      onInteractOutside,
      onOpenAutoFocus,
      onCloseAutoFocus,
    }),
    [
      dir,
      alignOffset,
      sideOffset,
      spotlightPadding,
      dismissible,
      modal,
      contained,
      stepFooter,
      onPointerDownOutside,
      onInteractOutside,
      onOpenAutoFocus,
      onCloseAutoFocus,
    ],
  );

  const portalContextValue = React.useMemo<PortalContextValue>(
    () => ({
      portal,
      onPortalChange: setPortal,
    }),
    [portal],
  );

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">({ dir }, rootProps),
    render,
    state: {
      slot: "tour",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <TourContext.Provider value={contextValue}>
        <PortalContext.Provider value={portalContextValue}>
          {element}
        </PortalContext.Provider>
      </TourContext.Provider>
    </StoreContext.Provider>
  );
}

interface TourStepProps extends DivProps {
  target: string | React.RefObject<HTMLElement | null> | HTMLElement;
  side?: Side;
  sideOffset?: number;
  align?: Align;
  alignOffset?: number;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  arrowPadding?: number;
  sticky?: "partial" | "always";
  hideWhenDetached?: boolean;
  avoidCollisions?: boolean;
  required?: boolean;
  forceMount?: boolean;
  onStepEnter?: () => void;
  onStepLeave?: () => void;
}

function TourStep(props: TourStepProps) {
  const {
    target,
    side = "bottom",
    sideOffset,
    align = "center",
    alignOffset,
    collisionBoundary = [],
    collisionPadding = 8,
    arrowPadding = 8,
    sticky = "partial",
    hideWhenDetached = false,
    avoidCollisions = true,
    required = false,
    forceMount = false,
    onStepEnter,
    onStepLeave,
    onPointerDownCapture: onPointerDownCaptureProp,
    onFocusCapture: onFocusCaptureProp,
    onBlurCapture: onBlurCaptureProp,
    children,
    className,
    style,
    render,
    ...stepProps
  } = props;

  const store = useStoreContext(STEP_NAME);
  const portalContext = usePortalContext(STEP_NAME);

  const [arrow, setArrow] = React.useState<HTMLSpanElement | null>(null);
  const [footer, setFooter] = React.useState<FooterElement | null>(null);

  const stepId = React.useId();
  const stepRef = React.useRef<StepElement | null>(null);
  const isPointerInsideReactTreeRef = React.useRef(false);

  const open = useStore((state) => state.open);
  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);
  const context = useTourContext(STEP_NAME);

  const resolvedSideOffset = sideOffset ?? context.sideOffset;
  const resolvedAlignOffset = alignOffset ?? context.alignOffset;

  const stepOptions: StepData = {
    target,
    align,
    alignOffset: resolvedAlignOffset,
    side,
    sideOffset: resolvedSideOffset,
    collisionBoundary,
    collisionPadding,
    arrowPadding,
    sticky,
    hideWhenDetached,
    avoidCollisions,
    onStepEnter,
    onStepLeave,
    required,
  };
  const stepOptionsRef = useValueAsRef(stepOptions);

  useIsoLayoutEffect(() => {
    store.addStep(stepId, stepOptionsRef.current);

    return () => {
      store.removeStep(stepId);
    };
  }, [store, stepId, stepOptionsRef]);

  useIsoLayoutEffect(() => {
    store.updateStep(stepId, stepOptions);
  });

  const stepData = steps[value];
  const containerEl = context.contained ? portalContext.portal : null;
  const targetElement = stepData
    ? getTargetElement(stepData.target, containerEl)
    : null;

  const stepIndex = useStore(() => store.getStepIndex(stepId));
  const isCurrentStep = stepIndex === value;

  const middleware = React.useMemo(() => {
    if (!stepData) return [];

    const mainAxisOffset = stepData.sideOffset ?? resolvedSideOffset;
    const crossAxisOffset = stepData.alignOffset ?? resolvedAlignOffset;

    const padding =
      typeof stepData.collisionPadding === "number"
        ? stepData.collisionPadding
        : {
            top: stepData.collisionPadding?.top ?? 8,
            right: stepData.collisionPadding?.right ?? 8,
            bottom: stepData.collisionPadding?.bottom ?? 8,
            left: stepData.collisionPadding?.left ?? 8,
          };

    const explicitBoundary = Array.isArray(stepData.collisionBoundary)
      ? stepData.collisionBoundary
      : stepData.collisionBoundary
        ? [stepData.collisionBoundary]
        : [];
    const boundary =
      explicitBoundary.length > 0
        ? explicitBoundary
        : containerEl
          ? [containerEl]
          : [];
    const hasExplicitBoundaries = boundary.length > 0;

    const detectOverflowOptions = {
      padding,
      boundary: boundary.filter((b): b is Element => b !== null),
      altBoundary: hasExplicitBoundaries,
    };

    return [
      offset({
        mainAxis: mainAxisOffset,
        alignmentAxis: crossAxisOffset,
      }),
      stepData.avoidCollisions &&
        shift({
          mainAxis: true,
          crossAxis: false,
          limiter: stepData.sticky === "partial" ? limitShift() : undefined,
          ...detectOverflowOptions,
        }),
      stepData.avoidCollisions && flip({ ...detectOverflowOptions }),
      arrow && onArrow({ element: arrow, padding: stepData.arrowPadding }),
      stepData.hideWhenDetached &&
        hide({
          strategy: "referenceHidden",
          ...detectOverflowOptions,
        }),
    ].filter(Boolean) as Middleware[];
  }, [stepData, resolvedSideOffset, resolvedAlignOffset, arrow, containerEl]);

  const placement = getPlacement(
    stepData?.side ?? side,
    stepData?.align ?? align,
  );

  const {
    refs,
    floatingStyles,
    placement: finalPlacement,
    middlewareData,
  } = useFloating({
    placement,
    middleware,
    strategy: context.contained ? "absolute" : "fixed",
    whileElementsMounted: autoUpdate,
    elements: {
      reference: targetElement,
    },
  });

  const composedRef = useMergedRefs(refs.setFloating, stepRef);

  const [placedSide, placedAlign] =
    getSideAndAlignFromPlacement(finalPlacement);

  const arrowX = middlewareData.arrow?.x;
  const arrowY = middlewareData.arrow?.y;
  const cannotCenterArrow = middlewareData.arrow?.centerOffset !== 0;
  const isHidden = hideWhenDetached && middlewareData.hide?.referenceHidden;

  const stepContextValue = React.useMemo<StepContextValue>(
    () => ({
      arrowX,
      arrowY,
      placedAlign,
      placedSide,
      shouldHideArrow: cannotCenterArrow,
      onArrowChange: setArrow,
      onFooterChange: setFooter,
    }),
    [arrowX, arrowY, placedSide, placedAlign, cannotCenterArrow],
  );

  React.useEffect(() => {
    if (open && targetElement && isCurrentStep) {
      updateMask(store, targetElement, context.spotlightPadding, containerEl);

      let rafId: number | null = null;
      const scheduleUpdate = () => {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
          if (targetElement) {
            updateMask(
              store,
              targetElement,
              context.spotlightPadding,
              containerEl,
            );
          }
          rafId = null;
        });
      };

      const ro =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(scheduleUpdate)
          : null;
      ro?.observe(targetElement);
      if (containerEl) ro?.observe(containerEl);

      window.addEventListener("resize", scheduleUpdate);
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      return () => {
        ro?.disconnect();
        window.removeEventListener("resize", scheduleUpdate);
        window.removeEventListener("scroll", scheduleUpdate);
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
      };
    }
  }, [open, targetElement, isCurrentStep, store, context.spotlightPadding, containerEl]);

  // 点击框内遮罩外部区域时关闭（仅监听容器内事件，不影响页面其他候选卡）
  React.useEffect(() => {
    if (!open || !isCurrentStep) return;

    const stepElement = stepRef.current;
    if (!stepElement) return;

    const eventRoot = context.contained && containerEl ? containerEl : stepElement.ownerDocument;

    function onPointerDown(event: Event) {
      const pe = event as PointerEvent;
      if (pe.target && !isPointerInsideReactTreeRef.current) {
        const pointerDownOutsideEvent = new CustomEvent(POINTER_DOWN_OUTSIDE, {
          ...EVENT_OPTIONS,
          detail: { originalEvent: pe },
        });
        context.onPointerDownOutside?.(pointerDownOutsideEvent);

        const interactOutsideEvent = new CustomEvent(INTERACT_OUTSIDE, {
          ...EVENT_OPTIONS,
          detail: { originalEvent: pe },
        });
        context.onInteractOutside?.(interactOutsideEvent);

        if (
          !pointerDownOutsideEvent.defaultPrevented &&
          !interactOutsideEvent.defaultPrevented &&
          context.dismissible &&
          !stepData?.required
        ) {
          store.setState("open", false);
        }
      }

      isPointerInsideReactTreeRef.current = false;
    }

    const timerId = window.setTimeout(() => {
      eventRoot.addEventListener("pointerdown", onPointerDown);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      eventRoot.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, isCurrentStep, store, context, containerEl, stepData?.required]);

  const onPointerDownCapture = React.useCallback(
    (event: React.PointerEvent<StepElement>) => {
      onPointerDownCaptureProp?.(event);
      isPointerInsideReactTreeRef.current = true;
    },
    [onPointerDownCaptureProp],
  );

  const onFocusCapture = React.useCallback(
    (event: React.FocusEvent<StepElement>) => {
      onFocusCaptureProp?.(event);
    },
    [onFocusCaptureProp],
  );

  const onBlurCapture = React.useCallback(
    (event: React.FocusEvent<StepElement>) => {
      onBlurCaptureProp?.(event);
    },
    [onBlurCaptureProp],
  );

  React.useEffect(() => {
    if (!open || !isCurrentStep || !targetElement) return;

    function onTargetPointerDownCapture() {
      isPointerInsideReactTreeRef.current = true;
    }

    targetElement.addEventListener(
      "pointerdown",
      onTargetPointerDownCapture,
      true,
    );

    return () => {
      targetElement.removeEventListener(
        "pointerdown",
        onTargetPointerDownCapture,
        true,
      );
    };
  }, [open, isCurrentStep, targetElement]);

  const stepChildren = React.useMemo(
    () => (
      <>
        {children}
        {!footer && (
          <DefaultFooterContext.Provider value={true}>
            {context.stepFooter}
          </DefaultFooterContext.Provider>
        )}
      </>
    ),
    [children, footer, context.stepFooter],
  );

  const element = useRender({
    defaultTagName: "div",
    ref: composedRef,
    props: {
      ...mergeProps<"div">(
        {
          dir: context.dir,
          tabIndex: -1,
          className: cn(
            context.contained ? "absolute z-30" : "fixed z-50",
            "flex w-76 flex-col gap-3 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md outline-none",
            className,
          ),
          style: {
            ...style,
            ...floatingStyles,
            visibility: isHidden ? "hidden" : undefined,
            pointerEvents: isHidden ? "none" : undefined,
          },
          children: stepChildren,
        },
        stepProps,
      ),
      onPointerDownCapture,
      onFocusCapture,
      onBlurCapture,
    },
    render,
    state: {
      slot: "tour-step",
      side: placedSide,
      align: placedAlign,
    },
  });

  if (!open || !stepData || (!targetElement && !forceMount) || !isCurrentStep) {
    return null;
  }

  return (
    <StepContext.Provider value={stepContextValue}>
      {element}
    </StepContext.Provider>
  );
}

interface TourSpotlightProps extends DivProps {
  forceMount?: boolean;
}

function TourSpotlight(props: TourSpotlightProps) {
  const {
    render,
    className,
    style,
    forceMount = false,
    ...backdropProps
  } = props;

  const open = useStore((state) => state.open);
  const maskPath = useStore((state) => state.maskPath);
  const context = useTourContext("TourSpotlight");

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          context.contained ? "absolute inset-0 z-20" : "fixed inset-0 z-50",
          "bg-black/75 transition-[clip-path] duration-200 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          className,
        ),
        style: {
          clipPath: maskPath,
          ...style,
        },
      },
      backdropProps,
    ),
    render,
    state: {
      slot: "tour-spotlight",
      state: getDataState(open),
    },
  });

  if (!open && !forceMount) return null;

  return element;
}

interface TourSpotlightRingProps extends DivProps {
  forceMount?: boolean;
}

function TourSpotlightRing(props: TourSpotlightRingProps) {
  const { render, className, style, forceMount = false, ...ringProps } = props;

  const open = useStore((state) => state.open);
  const spotlightRect = useStore((state) => state.spotlightRect);
  const context = useTourContext("TourSpotlightRing");

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          context.contained ? "pointer-events-none absolute z-20" : "pointer-events-none fixed z-50",
          "rounded-lg border border-ring ring-[3px] ring-ring/50 transition-all duration-200 ease-out",
          className,
        ),
        style: spotlightRect
          ? {
              left: spotlightRect.x,
              top: spotlightRect.y,
              width: spotlightRect.width,
              height: spotlightRect.height,
              ...style,
            }
          : style,
      },
      ringProps,
    ),
    render,
    state: {
      slot: "tour-spotlight-ring",
      state: getDataState(open),
    },
  });

  if (!open && !forceMount) return null;
  if (!spotlightRect) return null;

  return element;
}

interface TourPortalProps {
  children?: React.ReactNode;
  container?: HTMLElement | null;
}

function TourPortal(props: TourPortalProps) {
  const { children, container } = props;

  const portalContext = usePortalContext(PORTAL_NAME);

  const [mounted, setMounted] = React.useState(false);

  useIsoLayoutEffect(() => {
    setMounted(true);

    const node = container ?? document.body;

    portalContext?.onPortalChange(node);
    return () => {
      portalContext?.onPortalChange(null);
    };
  }, [container, portalContext]);

  if (!mounted) return null;

  const portalContainer = container ?? portalContext?.portal ?? document.body;

  return ReactDOM.createPortal(children, portalContainer);
}

interface TourArrowProps extends React.ComponentProps<"svg"> {
  width?: number;
  height?: number;
  asChild?: boolean;
}

function TourArrow(props: TourArrowProps) {
  const {
    width = 10,
    height = 5,
    className,
    children,
    asChild,
    ...arrowProps
  } = props;

  const { placedSide, arrowX, arrowY, shouldHideArrow, onArrowChange } =
    useStepContext(ARROW_NAME);
  const baseSide = OPPOSITE_SIDE[placedSide];

  return (
    <span
      ref={onArrowChange}
      data-slot="tour-arrow"
      style={{
        position: "absolute",
        left: arrowX != null ? `${arrowX}px` : undefined,
        top: arrowY != null ? `${arrowY}px` : undefined,
        [baseSide]: 0,
        transformOrigin: {
          top: "",
          right: "0 0",
          bottom: "center 0",
          left: "100% 0",
        }[placedSide],
        transform: {
          top: "translateY(100%)",
          right: "translateY(50%) rotate(90deg) translateX(-50%)",
          bottom: "rotate(180deg)",
          left: "translateY(50%) rotate(-90deg) translateX(50%)",
        }[placedSide],
        visibility: shouldHideArrow ? "hidden" : undefined,
      }}
    >
      <svg
        viewBox="0 0 30 10"
        preserveAspectRatio="none"
        width={width}
        height={height}
        {...arrowProps}
        className={cn("block fill-popover stroke-border", className)}
      >
        {asChild ? children : <polygon points="0,0 30,0 15,10" />}
      </svg>
    </span>
  );
}

function TourHeader(props: DivProps) {
  const { render, className, ...headerProps } = props;

  const context = useTourContext(HEADER_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        dir: context.dir,
        className: cn("flex flex-col gap-1.5 pr-6 text-left", className),
      },
      headerProps,
    ),
    render,
    state: {
      slot: "tour-header",
    },
  });
}

function TourTitle(props: DivProps) {
  const { render, className, ...titleProps } = props;

  const context = useTourContext(TITLE_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        dir: context.dir,
        className: cn("text-base leading-none font-medium tracking-tight", className),
      },
      titleProps,
    ),
    render,
    state: {
      slot: "tour-title",
    },
  });
}

function TourDescription(props: DivProps) {
  const { render, className, ...descriptionProps } = props;

  const context = useTourContext(DESCRIPTION_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        dir: context.dir,
        className: cn("text-sm text-muted-foreground", className),
      },
      descriptionProps,
    ),
    render,
    state: {
      slot: "tour-description",
    },
  });
}

interface TourCloseProps
  extends
    Omit<React.ComponentProps<"button">, "children">,
    useRender.ComponentProps<"button"> {}

function TourClose(props: TourCloseProps) {
  const {
    render,
    className,
    onClick: onClickProp,
    ...closeButtonProps
  } = props;

  const store = useStoreContext(CLOSE_NAME);

  const onClick = React.useCallback(
    (event: React.MouseEvent<CloseElement>) => {
      onClickProp?.(event);
      if (event.defaultPrevented) return;

      store.setState("open", false);
    },
    [store, onClickProp],
  );

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: "button",
        "aria-label": "Close tour",
        className: cn(
          "absolute top-3 right-3 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
        onClick,
        children: <X className="size-4" />,
      },
      closeButtonProps,
    ),
    render,
    state: {},
  });
}

interface TourPrevProps extends Omit<
  React.ComponentProps<typeof Button>,
  "onClick"
> {
  onClick?: (event: React.MouseEvent<PrevElement>) => void;
}

function TourPrev(props: TourPrevProps) {
  const { children, onClick: onClickProp, ...prevButtonProps } = props;

  const store = useStoreContext(PREV_NAME);
  const value = useStore((state) => state.value);

  const onClick = React.useCallback(
    (event: React.MouseEvent<PrevElement>) => {
      onClickProp?.(event);
      if (event.defaultPrevented) return;

      if (value > 0) {
        store.setState("value", value - 1);
      }
    },
    [value, store, onClickProp],
  );

  return (
    <Button
      type="button"
      aria-label="Previous step"
      data-slot="tour-prev"
      variant="outline"
      size="sm"
      {...prevButtonProps}
      onClick={onClick}
      disabled={value === 0}
    >
      {children ?? (
        <>
          <ChevronLeft className="size-3.5" />
          Previous
        </>
      )}
    </Button>
  );
}

interface TourNextProps extends Omit<
  React.ComponentProps<typeof Button>,
  "onClick"
> {
  onClick?: (event: React.MouseEvent<NextElement>) => void;
}

function TourNext(props: TourNextProps) {
  const { children, onClick: onClickProp, ...nextButtonProps } = props;
  const store = useStoreContext(NEXT_NAME);
  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);

  const isLastStep = value === steps.length - 1;

  const onClick = React.useCallback(
    (event: React.MouseEvent<NextElement>) => {
      onClickProp?.(event);
      if (event.defaultPrevented) return;

      store.setState("value", value + 1);
    },
    [value, store, onClickProp],
  );

  return (
    <Button
      type="button"
      aria-label="Next step"
      data-slot="tour-next"
      size="sm"
      {...nextButtonProps}
      onClick={onClick}
    >
      {children ?? (
        <>
          {isLastStep ? "Finish" : "Next"}
          {!isLastStep && <ChevronRight className="size-3.5" />}
        </>
      )}
    </Button>
  );
}

interface TourSkipProps extends Omit<
  React.ComponentProps<typeof Button>,
  "onClick"
> {
  onClick?: (event: React.MouseEvent<SkipElement>) => void;
}

function TourSkip(props: TourSkipProps) {
  const { children, onClick: onClickProp, ...skipButtonProps } = props;

  const store = useStoreContext(SKIP_NAME);

  const onClick = React.useCallback(
    (event: React.MouseEvent<SkipElement>) => {
      onClickProp?.(event);
      if (event.defaultPrevented) return;

      store.setState("open", false);
    },
    [store, onClickProp],
  );

  return (
    <Button
      type="button"
      aria-label="Skip tour"
      data-slot="tour-skip"
      variant="outline"
      size="sm"
      {...skipButtonProps}
      onClick={onClick}
    >
      {children ?? "Skip"}
    </Button>
  );
}

interface TourStepCounterProps extends DivProps {
  format?: (current: number, total: number) => string;
}

function TourStepCounter(props: TourStepCounterProps) {
  const {
    format = (current, total) => `${current} / ${total}`,
    render,
    className,
    children,
    ...stepCounterProps
  } = props;

  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("text-xs tabular-nums text-muted-foreground", className),
        children: children ?? format(value + 1, steps.length),
      },
      stepCounterProps,
    ),
    render,
    state: {
      slot: "tour-step-counter",
    },
  });
}

function TourFooter(props: DivProps) {
  const { render, className, ref, ...footerProps } = props;

  const stepContext = useStepContext(FOOTER_NAME);
  const hasDefaultFooter = React.useContext(DefaultFooterContext);
  const context = useTourContext(FOOTER_NAME);

  const composedRef = useMergedRefs(
    ref,
    hasDefaultFooter ? undefined : stepContext.onFooterChange,
  );

  return useRender({
    defaultTagName: "div",
    ref: composedRef,
    props: mergeProps<"div">(
      {
        dir: context.dir,
        className: cn("flex flex-col-reverse gap-1.5 sm:flex-row sm:justify-end", className),
      },
      footerProps,
    ),
    render,
    state: {
      slot: "tour-footer",
    },
  });
}

export {
  Tour,
  TourArrow,
  TourClose,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourPortal,
  TourPrev,
  type TourProps,
  TourSkip,
  TourSpotlight,
  TourSpotlightRing,
  TourStep,
  TourStepCounter,
  TourTitle,
};
