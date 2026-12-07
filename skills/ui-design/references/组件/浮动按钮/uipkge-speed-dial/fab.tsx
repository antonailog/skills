import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const fabVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium shadow-lg transition-[color,background-color,box-shadow,transform,scale] duration-200 outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] active:scale-95 touch-manipulation [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90",
        outline:
          "border bg-background text-foreground hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
      },
      size: {
        mini: "size-10 [&_svg:not([class*='size-'])]:size-4",
        default: "size-14",
        large: "size-16 [&_svg:not([class*='size-'])]:size-7",
        extended: "h-14 px-5",
      },
      position: {
        "bottom-right": "fixed bottom-6 right-6",
        "bottom-left": "fixed bottom-6 left-6",
        "top-right": "fixed top-6 right-6",
        "top-left": "fixed top-6 left-6",
        "bottom-center": "fixed bottom-6 left-1/2 -translate-x-1/2",
        inline: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      position: "bottom-right",
    },
  },
);

export type FabVariants = VariantProps<typeof fabVariants>;

export interface FabProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    FabVariants {
  /** Label text — renders an extended FAB. Use children for the icon. */
  label?: string;
  /** Render the child element as the FAB (merging props/styles) instead of emitting a <button>. */
  asChild?: boolean;
  /** Use absolute instead of fixed positioning (for contained FABs). */
  absolute?: boolean;
  /** Accessible label. Defaults to the label prop or 'Floating action'. */
  ariaLabel?: string;
}

const Fab = React.forwardRef<HTMLButtonElement, FabProps>(
  (
    {
      className,
      label,
      asChild = false,
      variant,
      size,
      position,
      absolute = false,
      disabled,
      ariaLabel,
      "aria-label": ariaLabelAttr,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot.Root : "button";
    const resolvedSize = label ? "extended" : size;
    const finalAriaLabel =
      ariaLabelAttr || ariaLabel || label || "Floating action";
    return (
      <Comp
        data-uipkge=""
        data-slot="fab"
        data-variant={variant ?? undefined}
        data-size={resolvedSize ?? undefined}
        data-position={position ?? undefined}
        disabled={disabled}
        aria-label={finalAriaLabel}
        className={cn(
          fabVariants({ variant, size: resolvedSize, position }),
          absolute && position !== "inline" && "absolute",
          className,
        )}
        onClick={(e) => {
          if (disabled) return;
          onClick?.(e);
        }}
        ref={ref}
        {...props}
      >
        {children}
        {label ? <span className="pr-1">{label}</span> : null}
      </Comp>
    );
  },
);
Fab.displayName = "Fab";

export { Fab };
