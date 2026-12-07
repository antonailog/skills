// 来源：https://smoothui.dev/r/smooth-button.json，许可证 MIT
// 移植：保留 SmoothButton candy / outline 变体、按压缩放与 loading 形态，brand token 改为带 id 前缀的变量。

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

const smoothButtonVariants = cva(
  "relative inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-medium outline-none ring-offset-background transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid focus-visible:outline-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-10 gap-2 rounded-md px-4 py-2 text-sm [&_svg]:size-4",
        sm: "h-9 gap-1.5 rounded-md px-3 text-sm [&_svg]:size-4",
        lg: "h-11 gap-2 rounded-lg px-8 text-base [&_svg]:size-5",
      },
      variant: {
        candy:
          "border-[0.5px] border-white/25 bg-gradient-to-b from-(--smoothui-pricing-toggle-brand) to-(--smoothui-pricing-toggle-brand-secondary) text-(--smoothui-pricing-toggle-on-brand) shadow-black/20 shadow-md ring-1 ring-(--smoothui-pricing-toggle-brand)/40 hover:brightness-95",
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        outline:
          "border border-transparent bg-background text-foreground shadow-black/10 shadow-sm ring-1 ring-foreground/12 hover:bg-muted dark:ring-foreground/15",
      },
    },
  }
);

export type SmoothButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "prefix" | "color"
> &
  VariantProps<typeof smoothButtonVariants> & {
    loading?: boolean;
    prefix?: ReactNode;
    suffix?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
  };

const Spinner = () => (
  <svg
    aria-hidden="true"
    className="size-[1em] animate-spin"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-90"
      d="M12 2a10 10 0 0 1 10 10"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="3"
    />
  </svg>
);

export default function SmoothButton({
  className,
  variant,
  size,
  loading = false,
  prefix,
  suffix,
  disabled,
  children,
  ref,
  ...props
}: SmoothButtonProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      aria-busy={loading || undefined}
      className={cn(smoothButtonVariants({ className, size, variant }))}
      data-variant={variant ?? "default"}
      disabled={disabled || loading}
      ref={ref}
      type={props.type ?? "button"}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center gap-[inherit] transition-opacity duration-150 ease-out motion-reduce:transition-none",
          loading && "opacity-0"
        )}
      >
        {prefix}
        {children}
        {suffix}
      </span>
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.span
            animate={{ opacity: 1, scale: 1 }}
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
            exit={{ opacity: 0, scale: 0.95 }}
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.95 }
            }
            key="spinner"
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { bounce: 0.1, duration: 0.25, type: "spring" }
            }
          >
            <Spinner />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
