import { Button as BaseButton } from "@base-ui/react/button";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  exitFast,
  reducedFade,
  swap,
  swapIn,
  swapOut,
  swapShown,
  useSafeReducedMotion,
} from "./motion";

type SpinnerSize = "sm" | "md" | "lg";

const SPINNER_SIZES: Record<SpinnerSize, number> = { sm: 14, md: 16, lg: 20 };

export function Spinner({
  size = "md",
  label = "Loading",
  className = "text-(--eab-text-muted)",
}: {
  size?: SpinnerSize | number;
  label?: string | false;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const px = typeof size === "number" ? size : SPINNER_SIZES[size];
  const stroke = Math.max(1.5, Math.round(px * 0.114 * 4) / 4);
  const style = {
    width: px,
    height: px,
    "--spinner-w": `${stroke}px`,
  } as CSSProperties;
  return (
    <span
      ref={ref}
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      style={style}
      className={`relative inline-block shrink-0 align-middle ${className}`}
    >
      <span className="absolute inset-0 rounded-(--eab-radius-pill) border-(length:--spinner-w) border-current opacity-15" />
      <span
        className="eab-spinner-arc absolute inset-0 rounded-(--eab-radius-pill) border-(length:--spinner-w) border-transparent border-t-current"
        style={{ animationPlayState: inView ? "running" : "paused" }}
      />
    </span>
  );
}

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-solid";
export type ButtonSize = "sm" | "md" | "lg" | "icon-sm" | "icon" | "icon-lg";
export type ButtonEdge = "start" | "end";

export type ButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "children"
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
  scaleOnPress?: boolean;
  hitArea?: boolean;
  edge?: ButtonEdge;
  className?: string;
};

const VARIANT: Record<ButtonVariant, string> = {
  primary: "eab-btn-primary",
  secondary: "eab-btn-secondary",
  ghost: "eab-btn-ghost",
  danger: "eab-btn-danger",
  "danger-solid": "eab-btn-danger-solid",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-(--eab-control-sm) gap-1.5 rounded-(--eab-radius-control-sm) px-3 eab-text-ui-sm",
  md: "h-(--eab-control-md) gap-2 rounded-(--eab-radius-control) px-3.5 eab-text-ui",
  lg: "h-(--eab-control-lg) gap-2 rounded-(--eab-radius-control) px-4 eab-text-ui",
  "icon-sm": "size-8 rounded-(--eab-radius-control-sm) eab-text-ui-sm",
  icon: "size-9 rounded-(--eab-radius-control) eab-text-ui",
  "icon-lg": "size-10 rounded-(--eab-radius-control) eab-text-ui",
};

const EDGE: Record<ButtonSize, Record<ButtonEdge, string>> = {
  sm: { start: "-ms-[13px]", end: "-me-[13px]" },
  md: { start: "-ms-[15px]", end: "-me-[15px]" },
  lg: { start: "-ms-[17px]", end: "-me-[17px]" },
  "icon-sm": { start: "-ms-2", end: "-me-2" },
  icon: { start: "-ms-2.5", end: "-me-2.5" },
  "icon-lg": { start: "-ms-3", end: "-me-3" },
};

const ICON_SIZES = new Set<ButtonSize>(["icon-sm", "icon", "icon-lg"]);
const WIDE = 220;

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  children,
  scaleOnPress = true,
  hitArea = size === "icon-sm",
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
  const icon = ICON_SIZES.has(size);
  const trigger =
    props["aria-haspopup"] !== undefined && props["aria-haspopup"] !== false;
  const still = !scaleOnPress || trigger || disabled || loading;

  const pressScale = still
    ? "1"
    : icon
      ? "var(--eab-press-scale-icon)"
      : undefined;

  const measure = (el: HTMLElement) => {
    if (still || icon) return;
    el.style.setProperty(
      "--eab-press-scale",
      el.offsetWidth > WIDE ? "var(--eab-press-scale-wide)" : "0.97"
    );
  };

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
      style={
        {
          ...(pressScale ? { "--eab-press-scale": pressScale } : null),
          ...(style as CSSProperties),
        } as CSSProperties
      }
      className={`eab-press relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-medium whitespace-nowrap select-none data-disabled:cursor-not-allowed aria-busy:cursor-progress [&_svg]:size-4 [&_svg]:shrink-0 ${VARIANT[variant]} ${SIZE[size]} ${hitArea ? "eab-hit-area" : ""} ${edge ? EDGE[size][edge] : ""} ${className}`}
    >
      <motion.span
        className="inline-flex items-center justify-center gap-[inherit]"
        initial={false}
        animate={
          loading
            ? reduced
              ? { opacity: 0 }
              : swapOut
            : reduced
              ? { opacity: 1 }
              : swapShown
        }
        transition={
          reduced
            ? reducedFade
            : loading
              ? { ...swap, opacity: exitFast, filter: exitFast }
              : swap
        }
      >
        {children}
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
                : {
                    ...swapIn,
                    transition: {
                      ...swap,
                      opacity: exitFast,
                      filter: exitFast,
                    },
                  }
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
