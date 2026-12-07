"use client";

import { isValidElement, type ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type TooltipSide = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content?: ReactNode;
  children?: ReactNode;
  side?: TooltipSide;
  sideOffset?: number;
  delay?: number;
  className?: string;
}

/**
 * Lightweight adapter for beUI's Tooltip surface using the installed radix-ui Tooltip
 * (substituting @floating-ui/dom which is not installed in package.json).
 */
export function Tooltip({
  content,
  children,
  side = "top",
  sideOffset = 8,
  delay = 120,
  className,
}: TooltipProps) {
  if (content == null || content === false || content === "" || !isValidElement(children)) {
    return <>{children}</>;
  }

  return (
    <TooltipPrimitive.Root delayDuration={delay}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={sideOffset}
          className={cn(
            "z-50 max-w-[min(20rem,calc(100vw-16px))] rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-lg",
            "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
            className,
          )}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
