import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Badge as ShadcnBadge } from "@/ui/badge";

export const badgeVariants = cva("", {
  variants: {
    font: {
      normal: "",
      retro: "bitcn-404-retro",
    },
    variant: {
      default: "border-primary bg-primary",
      destructive: "border-destructive bg-destructive",
      outline: "border-background bg-background",
      secondary: "border-secondary bg-secondary",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface BitBadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

function Badge({
  children,
  className = "",
  font,
  variant,
  ...props
}: BitBadgeProps) {
  const color = badgeVariants({ variant, font });
  const classes = className.split(" ");

  const visualClasses = classes.filter(
    (c) =>
      c.startsWith("bg-") ||
      c.startsWith("border-") ||
      c.startsWith("text-") ||
      c.startsWith("rounded-"),
  );

  const containerClasses = classes.filter(
    (c) =>
      !(
        c.startsWith("bg-") ||
        c.startsWith("border-") ||
        c.startsWith("text-") ||
        c.startsWith("rounded-")
      ),
  );

  return (
    <div className={cn("relative inline-flex items-stretch", containerClasses)}>
      <ShadcnBadge
        {...props}
        className={cn(
          "h-full w-full rounded-none",
          font !== "normal" && "bitcn-404-retro",
          visualClasses,
        )}
        variant={variant}
      >
        {children}
      </ShadcnBadge>

      <div
        className={cn(
          "absolute inset-y-[4px] -left-1.5 w-1.5",
          color,
          visualClasses,
        )}
      />
      <div
        className={cn(
          "absolute inset-y-[4px] -right-1.5 w-1.5",
          color,
          visualClasses,
        )}
      />
    </div>
  );
}

export { Badge };
