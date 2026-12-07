import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * StatusBadge — a status pill with a tinted fill, hairline edge and a leading dot, in six tones that share lightness.
 */
const statusBadgeVariants = cva(
  [
    "inline-flex h-[22px] items-center gap-1.5 rounded-md border px-2 text-xs font-medium whitespace-nowrap",
    "before:size-1.5 before:shrink-0 before:rounded-full before:bg-current",
  ].join(" "),
  {
    variants: {
      tone: {
        neutral:
          "border-border bg-(--minidev-publish-bar-sunken) text-(--minidev-publish-bar-fg-muted) before:bg-(--minidev-publish-bar-fg-subtle)",
        success:
          "border-[color-mix(in_oklch,var(--minidev-publish-bar-success)_20%,transparent)] bg-[color-mix(in_oklch,var(--minidev-publish-bar-success)_10%,transparent)] text-(--minidev-publish-bar-success)",
        warning:
          "border-[color-mix(in_oklch,var(--minidev-publish-bar-warning)_25%,transparent)] bg-[color-mix(in_oklch,var(--minidev-publish-bar-warning)_12%,transparent)] text-[color-mix(in_oklch,var(--minidev-publish-bar-warning)_70%,var(--minidev-publish-bar-fg))]",
        danger:
          "border-[color-mix(in_oklch,var(--minidev-publish-bar-danger)_20%,transparent)] bg-[color-mix(in_oklch,var(--minidev-publish-bar-danger)_10%,transparent)] text-(--minidev-publish-bar-danger)",
        accent:
          "border-(--minidev-publish-bar-accent-line) bg-(--minidev-publish-bar-accent-soft) text-(--minidev-publish-bar-accent-fg)",
        info: "border-[color-mix(in_oklch,var(--minidev-publish-bar-info)_20%,transparent)] bg-[color-mix(in_oklch,var(--minidev-publish-bar-info)_10%,transparent)] text-(--minidev-publish-bar-info)",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

type StatusBadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof statusBadgeVariants>;

function StatusBadge({
  className,
  tone,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      data-slot="status-badge"
      data-tone={tone ?? "neutral"}
      className={cn(statusBadgeVariants({ tone }), className)}
      {...props}
    >
      {children}
    </span>
  );
}

export { StatusBadge, statusBadgeVariants };
export type { StatusBadgeProps };
