import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const reuiBadgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        outline: "border-border bg-background text-foreground",
        "destructive-light":
          "border-transparent bg-red-500/12 text-red-600 dark:bg-red-500/20 dark:text-red-400",
        "primary-light":
          "border-transparent bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
        "warning-light":
          "border-transparent bg-amber-500/14 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
      },
      size: {
        default: "h-5.5 px-2 text-xs",
        sm: "h-5 px-1.5 text-[11px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function ReuiBadge({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof reuiBadgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(reuiBadgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col rounded-xl border bg-card text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("px-3.5 pt-3.5 pb-2.5", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("p-3", className)}
      {...props}
    />
  );
}

export function Frame({
  className,
  variant = "default",
  spacing = "default",
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "default" | "ghost";
  spacing?: "default" | "sm";
}) {
  return (
    <div
      data-slot="frame"
      className={cn(
        "flex flex-col rounded-xl",
        variant === "default" && "border bg-muted/50 dark:bg-muted/30",
        variant === "ghost" && "bg-transparent",
        spacing === "sm" ? "gap-2 p-2.5" : "gap-3 p-3.5",
        className,
      )}
      {...props}
    />
  );
}

export function FrameHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-header"
      className={cn("flex items-center gap-2 px-1 py-0.5", className)}
      {...props}
    />
  );
}

export function FrameTitle({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="frame-title"
      className={cn("text-sm font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function FramePanel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-panel"
      className={cn(
        "rounded-lg border bg-card text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

export function Progress({
  value = 0,
  className,
}: {
  value?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
