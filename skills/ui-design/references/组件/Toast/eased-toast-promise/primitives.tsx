import { Button as BaseButton } from "@base-ui/react/button";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  exitFast,
  press,
  reducedFade,
  snappy,
  swap,
  swapIn,
  swapOut,
  swapShown,
  useSafeReducedMotion,
} from "./motion";

/* ---------------------------------------------------------------- TextSwap -------- */

export type TextSwapProps = {
  children: ReactNode;
  swapKey?: string | number;
  animateWidth?: boolean;
  className?: string;
};

/**
 * Eased TextSwap primitive: swaps label/status with y + blur on the snappy spring,
 * optionally springing the width to fit so neighbours glide smoothly.
 */
export function TextSwap({
  children,
  swapKey,
  animateWidth = true,
  className = "",
}: TextSwapProps) {
  const reduced = useSafeReducedMotion();
  const key = swapKey ?? (typeof children === "string" || typeof children === "number" ? String(children) : "slot");
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (!animateWidth || reduced) return;
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [animateWidth, reduced, key]);

  const inner = (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={key}
        ref={measureRef}
        className="inline-block whitespace-nowrap"
        initial={reduced ? { opacity: 0 } : swapIn}
        animate={reduced ? { opacity: 1 } : swapShown}
        exit={
          reduced
            ? { opacity: 0, transition: reducedFade }
            : { ...swapOut, transition: { ...swap, opacity: exitFast, filter: exitFast } }
        }
        transition={reduced ? reducedFade : swap}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );

  if (!animateWidth || reduced) {
    return (
      <span className={`relative inline-flex items-center overflow-hidden align-baseline ${className}`}>
        {inner}
      </span>
    );
  }

  return (
    <motion.span
      className={`relative inline-flex items-center overflow-hidden align-baseline ${className}`}
      animate={width !== undefined ? { width } : undefined}
      transition={snappy}
    >
      {inner}
    </motion.span>
  );
}

/* ---------------------------------------------------------------- Spinner --------- */

export type SpinnerSize = "sm" | "md" | "lg";

export type SpinnerProps = {
  size?: SpinnerSize | number;
  label?: string | false;
  className?: string;
};

const SIZES: Record<SpinnerSize, number> = { sm: 14, md: 16, lg: 20 };

export function Spinner({
  size = "md",
  label = "Loading",
  className = "text-(--eased-text-muted)",
}: SpinnerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const px = typeof size === "number" ? size : SIZES[size];
  const stroke = Math.max(1.5, Math.round(px * 0.114 * 4) / 4);
  const style = { width: px, height: px, "--spinner-w": `${stroke}px` } as CSSProperties;

  return (
    <span
      ref={ref}
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      style={style}
      className={`relative inline-block shrink-0 align-middle ${className}`}
    >
      <span className="absolute inset-0 rounded-full border-(length:--spinner-w) border-current opacity-15" />
      <span
        className="etp-spinner-arc absolute inset-0 rounded-full border-(length:--spinner-w) border-transparent border-t-current"
        style={{ animationPlayState: inView ? "running" : "paused" }}
      />
    </span>
  );
}

/* ---------------------------------------------------------------- Button ---------- */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonEdge = "start" | "end";

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
  swapKey?: string | number;
  scaleOnPress?: boolean;
  edge?: ButtonEdge;
  className?: string;
};

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-(--eased-brand) text-(--eased-text-on-brand) [box-shadow:var(--eased-inset-highlight)] [@media(hover:hover)_and_(pointer:fine)]:hover:not-data-disabled:bg-(--eased-brand-hover) active:not-data-disabled:bg-(--eased-brand-active) data-disabled:not-aria-busy:opacity-50",
  secondary:
    "border-transparent bg-(--eased-surface-hover) text-(--eased-text) [@media(hover:hover)_and_(pointer:fine)]:hover:not-data-disabled:bg-(--eased-surface-active) active:not-data-disabled:bg-(--eased-surface-active) data-disabled:not-aria-busy:bg-(--eased-surface-sunken) data-disabled:not-aria-busy:text-(--eased-text-disabled)",
  ghost:
    "border-transparent text-(--eased-text-muted) [@media(hover:hover)_and_(pointer:fine)]:hover:not-data-disabled:bg-(--eased-surface-hover) [@media(hover:hover)_and_(pointer:fine)]:hover:not-data-disabled:text-(--eased-text) active:not-data-disabled:bg-(--eased-surface-active) data-disabled:not-aria-busy:text-(--eased-text-disabled)",
  danger:
    "border-(--eased-line) text-(--eased-danger-text) [@media(hover:hover)_and_(pointer:fine)]:hover:not-data-disabled:border-(--eased-danger) active:not-data-disabled:bg-(--eased-danger-subtle)",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-(--eased-radius-control-sm) px-3 etp-text-ui-sm",
  md: "h-9 gap-2 rounded-(--eased-radius-control) px-3.5 etp-text-ui",
  lg: "h-10 gap-2 rounded-(--eased-radius-control) px-4 etp-text-ui",
};

const EDGE: Record<ButtonSize, Record<ButtonEdge, string>> = {
  sm: { start: "-ms-[calc(--spacing(3)+1px)]", end: "-me-[calc(--spacing(3)+1px)]" },
  md: { start: "-ms-[calc(--spacing(3.5)+1px)]", end: "-me-[calc(--spacing(3.5)+1px)]" },
  lg: { start: "-ms-[calc(--spacing(4)+1px)]", end: "-me-[calc(--spacing(4)+1px)]" },
};

const WIDE = 220;

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  children,
  swapKey,
  scaleOnPress = true,
  edge,
  disabled,
  focusableWhenDisabled,
  className = "",
  style,
  onPointerDown,
  onFocus,
  type = "button",
  ...props
}: ButtonProps) {
  const reduced = useSafeReducedMotion();
  const still = !scaleOnPress || disabled || loading;
  const pressScale = still ? "1" : undefined;

  const measure = (el: HTMLElement) => {
    if (still) return;
    el.style.setProperty(
      "--eased-press-scale",
      el.offsetWidth > WIDE ? "var(--eased-press-scale-wide)" : "var(--eased-press-scale)",
    );
  };

  const swappable = swapKey !== undefined || typeof children === "string" || typeof children === "number";
  const label = swappable ? <TextSwap swapKey={swapKey}>{children}</TextSwap> : children;

  return (
    <BaseButton
      {...props}
      type={type}
      disabled={disabled || loading}
      focusableWhenDisabled={loading || focusableWhenDisabled}
      aria-busy={loading || undefined}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        measure(e.currentTarget);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        measure(e.currentTarget);
      }}
      style={{ ...(pressScale ? { "--eased-press-scale": pressScale } : null), ...(style as CSSProperties) } as CSSProperties}
      className={`relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-medium whitespace-nowrap select-none data-disabled:cursor-not-allowed aria-busy:cursor-progress [&_svg]:size-4 [&_svg]:shrink-0 ${press} ${VARIANT[variant]} ${SIZE[size]} ${edge ? EDGE[size][edge] : ""} ${className}`}
    >
      <motion.span
        className="inline-flex items-center justify-center gap-[inherit]"
        initial={false}
        animate={loading ? (reduced ? { opacity: 0 } : swapOut) : reduced ? { opacity: 1 } : swapShown}
        transition={reduced ? reducedFade : loading ? { ...swap, opacity: exitFast, filter: exitFast } : swap}
      >
        {label}
      </motion.span>
      <AnimatePresence initial={false}>
        {loading && (
          <motion.span
            key="spinner"
            className="absolute inset-0 flex items-center justify-center"
            initial={reduced ? { opacity: 0 } : swapIn}
            animate={reduced ? { opacity: 1 } : swapShown}
            exit={
              reduced
                ? { opacity: 0, transition: reducedFade }
                : { ...swapIn, transition: { ...swap, opacity: exitFast, filter: exitFast } }
            }
            transition={reduced ? reducedFade : swap}
          >
            <Spinner size="sm" label={false} className="text-current" />
          </motion.span>
        )}
      </AnimatePresence>
    </BaseButton>
  );
}

/* ---------------------------------------------------------------- DemoFrame ------- */

export function DemoFrame({
  title,
  meta,
  actions,
  className = "",
  children,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`@container relative mx-auto flex h-[420px] w-full max-w-[460px] min-w-0 flex-col overflow-hidden rounded-(--eased-radius-panel) border border-(--eased-line-subtle) bg-(--eased-surface) etp-text-ui text-(--eased-text) [--pad:16px] [--radius-outer:var(--eased-radius-panel)] ${className}`}
    >
      {title !== undefined && (
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-(--pad)">
          <div className="flex min-w-0 items-center gap-2 etp-text-ui font-medium text-(--eased-text)">
            {typeof title === "string" ? <p className="truncate">{title}</p> : title}
          </div>
          {(meta !== undefined || actions) && (
            <div className="flex shrink-0 items-center gap-2">
              {meta !== undefined && <div className="etp-text-ui-sm text-(--eased-text-muted) tabular-nums">{meta}</div>}
              {actions}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
