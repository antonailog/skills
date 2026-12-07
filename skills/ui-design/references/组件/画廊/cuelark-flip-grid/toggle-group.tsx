"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { CUE_EASE, cuePing, gsap, motionScale } from "./motion";

type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root>;

function ToggleGroup({
  className,
  children,
  value,
  ...props
}: ToggleGroupProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const pillRef = React.useRef<HTMLSpanElement>(null);
  const initialized = React.useRef(false);

  const syncPill = React.useCallback((animate: boolean) => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;
    const active = container.querySelector<HTMLElement>('[data-state="on"]');
    if (!active) {
      gsap.set(pill, { opacity: 0 });
      return;
    }
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    const scale = motionScale(container);
    if (!animate || !scale) {
      gsap.set(pill, { x: left, width, opacity: 1 });
    } else {
      gsap.to(pill, {
        x: left,
        width,
        opacity: 1,
        duration: 0.32,
        ease: CUE_EASE,
        overwrite: "auto",
      });
    }
  }, []);

  React.useLayoutEffect(() => {
    syncPill(initialized.current);
    initialized.current = true;
  }, [value, syncPill]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => syncPill(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [syncPill]);

  return (
    <ToggleGroupPrimitive.Root
      ref={containerRef}
      value={value as never}
      data-slot="toggle-group"
      className={cn(
        "relative inline-flex items-center rounded-lg border border-border bg-muted/75 p-1",
        className,
      )}
      {...(props as React.ComponentProps<typeof ToggleGroupPrimitive.Root>)}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="cuelark-flip-grid-shadow-control pointer-events-none absolute top-1 bottom-1 left-0 rounded-md border border-border/80 bg-card opacity-0"
      />
      {children}
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      onPointerDown={(e) => {
        cuePing(e.currentTarget, e);
        onPointerDown?.(e);
      }}
      className={cn(
        "relative z-10 inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring data-[state=on]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
