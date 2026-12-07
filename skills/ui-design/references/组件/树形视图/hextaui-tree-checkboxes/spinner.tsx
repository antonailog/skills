"use client";

import { IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export function Spinner({
  size = "default",
  label = "Loading",
  className,
}: {
  size?: "sm" | "default";
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <IconLoader2
        className={cn(
          "animate-spin text-muted-foreground",
          size === "sm" ? "size-3.5" : "size-4",
        )}
      />
    </span>
  );
}
