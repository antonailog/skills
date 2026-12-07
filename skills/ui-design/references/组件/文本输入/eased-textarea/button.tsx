import { Button as BaseButton } from "@base-ui/react/button";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { exitFast, reducedFade, swap, swapIn, swapOut, swapShown, useSafeReducedMotion } from "./motion";

type SpinnerSize = "sm" | "md" | "lg";
const SPINNER_SIZES: Record<SpinnerSize, number> = { sm: 14, md: 16, lg: 20 };

function Spinner({
  size = "md",
  label = "Loading",
  className = "text-(--et-text-muted)",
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
      <span className="absolute inset-0 rounded-(--et-radius-pill) border-(length:--spinner-w) border-current opacity-15" />
      <span
        className="et-spinner-arc absolute inset-0 rounded-(--et-radius-pill) border-(length:--spinner-w) border-transparent border-t-current"
        style={{ animationPlayState: inView ? "running" : "paused" }}
      />
    </span>
  );
}

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonEdge = "start" | "end";

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
  edge?: ButtonEdge;
  className?: string;
};

const VARIANT: Record<ButtonVariant, string> = {
  primary: "et-btn-primary",
  secondary: "et-btn-secondary",
  ghost: "et-btn-ghost",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-(--et-control-sm) gap-1.5 rounded-(--et-radius-control-sm) px-3 et-text-ui-sm",
  md: "h-(--et-control-md) gap-2 rounded-(--et-radius-control) px-3.5 et-text-ui",
  lg: "h-(--et-control-lg) gap-2 rounded-(--et-radius-control) px-4 et-text-ui",
};

const EDGE: Record<ButtonSize, Record<ButtonEdge, string>> = {
  sm: { start: "-ms-[13px]", end: "-me-[13px]" },
  md: { start: "-ms-[15px]", end: "-me-[15px]" },
  lg: { start: "-ms-[17px]", end: "-me-[17px]" },
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  children,
  edge,
  disabled,
  focusableWhenDisabled,
  className = "",
  style,
  type = "button",
  ...props
}: ButtonProps) {
  const reduced = useSafeReducedMotion();
  const still = Boolean(disabled || loading);

  return (
    <BaseButton
      {...props}
      type={type}
      disabled={disabled || loading}
      focusableWhenDisabled={loading || focusableWhenDisabled}
      aria-busy={loading || undefined}
      style={
        {
          ...(still ? { "--et-press-scale": "1" } : null),
          ...(style as CSSProperties),
        } as CSSProperties
      }
      className={`et-press relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-medium whitespace-nowrap select-none data-disabled:cursor-not-allowed aria-busy:cursor-progress [&_svg]:size-4 [&_svg]:shrink-0 ${VARIANT[variant]} ${SIZE[size]} ${edge ? EDGE[size][edge] : ""} ${className}`}
    >
      <motion.span
        className="inline-flex items-center justify-center gap-[inherit]"
        initial={false}
        animate={loading ? (reduced ? { opacity: 0 } : swapOut) : reduced ? { opacity: 1 } : swapShown}
        transition={reduced ? reducedFade : loading ? { ...swap, opacity: exitFast, filter: exitFast } : swap}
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
