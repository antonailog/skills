"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useMergedRef<T>(
  ...refs: Array<React.Ref<T> | undefined | null>
): React.RefCallback<T> {
  return React.useCallback((node: T | null) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        const res = ref(node);
        if (typeof res === "function") cleanups.push(res);
      } else {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
    if (cleanups.length > 0) {
      return () => {
        for (const cleanup of cleanups) cleanup();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs);
}

export function Kbd({
  keys,
  size = "sm",
  className,
}: {
  keys: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "ml-1.5 inline-flex items-center justify-center rounded border border-white/20 bg-white/10 font-mono uppercase text-current",
        size === "sm" ? "h-4 min-w-4 px-1 text-[10px]" : "h-5 min-w-5 px-1.5 text-xs",
        className,
      )}
    >
      {keys}
    </kbd>
  );
}

export function Spinner({
  loading,
  size = "xl",
  className,
  ...props
}: React.ComponentProps<"span"> & {
  loading?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  if (!loading) return null;
  const sizeClass =
    size === "xl"
      ? "size-10"
      : size === "lg"
        ? "size-8"
        : size === "md"
          ? "size-5"
          : "size-4";
  return (
    <span
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    >
      <IconLoader2 className={cn("animate-spin text-foreground", sizeClass)} />
    </span>
  );
}

type TooltipGroupConfig = {
  side?: TooltipPrimitive.Positioner.Props["side"];
  sideOffset?: number;
  portalProps?: {
    container?: React.RefObject<HTMLElement | null> | HTMLElement | null;
  };
};

const TooltipGroupContext = React.createContext<TooltipGroupConfig>({});

export function TooltipGroup({
  side = "top",
  sideOffset = 8,
  portalProps,
  children,
}: TooltipGroupConfig & { children: React.ReactNode }) {
  const value = React.useMemo(
    () => ({ side, sideOffset, portalProps }),
    [side, sideOffset, portalProps],
  );
  return (
    <TooltipPrimitive.Provider delay={350}>
      <TooltipGroupContext.Provider value={value}>
        {children}
      </TooltipGroupContext.Provider>
    </TooltipPrimitive.Provider>
  );
}

export function TooltipTrigger({
  render,
  content,
}: {
  render: React.ReactElement;
  content: React.ReactNode;
}) {
  const { side = "top", sideOffset = 8, portalProps } =
    React.useContext(TooltipGroupContext);

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={render} />
      <TooltipPrimitive.Portal container={portalProps?.container}>
        <TooltipPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          className="z-50"
        >
          <TooltipPrimitive.Popup className="z-50 inline-flex items-center rounded-md border border-white/10 bg-neutral-900/95 px-2 py-1 text-xs font-medium text-white shadow-md backdrop-blur-sm transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export function DropdownMenu({
  modal = false,
  ...props
}: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root modal={modal} {...props} />;
}

export function DropdownMenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger {...props} />;
}

export function DropdownMenuContent({
  className,
  side = "top",
  align = "end",
  sideOffset = 8,
  portalProps,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> & {
    portalProps?: {
      container?: React.RefObject<HTMLElement | null> | HTMLElement | null;
    };
  }) {
  return (
    <MenuPrimitive.Portal container={portalProps?.container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          className={cn(
            "z-50 min-w-32 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup {...props} />;
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-md py-1.5 pr-2 pl-7 text-xs font-medium outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <MenuPrimitive.RadioItemIndicator>
          <IconCheck className="size-3.5" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}
