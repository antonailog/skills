"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  createContext,
  useContext,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import "./popover.css";

export type FloatingSide =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline-start"
  | "inline-end";
export type FloatingAlign = "start" | "center" | "end";

export type FloatingMotion = {
  sideOffset: number;
  distance: number;
  scale: number;
  fade: number;
  exit: number;
};

const POPOVER_MOTION: FloatingMotion = {
  sideOffset: 6,
  distance: 5,
  scale: 0.97,
  fade: 200,
  exit: 150,
};

const PopoverContainerContext = createContext<HTMLElement | null>(null);

export function PopoverBoundary({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: ReactNode;
}) {
  return (
    <PopoverContainerContext.Provider value={container}>
      {children}
    </PopoverContainerContext.Provider>
  );
}

export type EasedButtonVariant = "primary" | "secondary" | "ghost";
export type EasedButtonSize = "sm" | "md" | "icon-sm";

export type EasedButtonProps = Omit<ComponentProps<"button">, "className"> & {
  variant?: EasedButtonVariant;
  size?: EasedButtonSize;
  edge?: "start" | "end";
  className?: string;
};

export function EasedButton({
  variant = "secondary",
  size = "sm",
  edge,
  className = "",
  type = "button",
  ...props
}: EasedButtonProps) {
  const variantClass =
    variant === "primary"
      ? "bg-(--eps-brand) text-(--eps-text-on-brand) hover:bg-(--eps-brand-hover) active:bg-(--eps-brand-active) disabled:opacity-45"
      : variant === "ghost"
        ? "bg-transparent text-(--eps-text-secondary) hover:bg-(--eps-surface-hover) hover:text-(--eps-text) active:bg-(--eps-surface-active) data-[popup-open]:bg-(--eps-surface-active) data-[popup-open]:text-(--eps-text)"
        : "border border-(--eps-line) bg-(--eps-surface-raised) text-(--eps-text) shadow-(--eps-shadow-resting) hover:bg-(--eps-surface-hover) active:bg-(--eps-surface-active) data-[popup-open]:bg-(--eps-surface-active) data-[popup-open]:border-(--eps-line-strong) disabled:opacity-45";

  const sizeClass =
    size === "md"
      ? "h-9 px-3.5 text-[14px] rounded-(--eps-radius-control)"
      : size === "icon-sm"
        ? "size-8 rounded-(--eps-radius-control-sm)"
        : "h-8 px-2.5 text-[13px] rounded-(--eps-radius-control-sm)";

  const edgeClass =
    edge === "start" ? "-ml-2" : edge === "end" ? "-mr-2" : "";

  return (
    <button
      type={type}
      className={cn(
        "eps-focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none disabled:cursor-not-allowed",
        variantClass,
        sizeClass,
        edgeClass,
        className,
      )}
      {...props}
    />
  );
}

export const Popover = BasePopover.Root;
export const PopoverClose = BasePopover.Close;

export type PopoverTriggerProps = Omit<
  ComponentProps<typeof BasePopover.Trigger>,
  "className"
> & {
  variant?: EasedButtonVariant;
  size?: EasedButtonSize;
  className?: string;
};

export function PopoverTrigger({
  variant = "secondary",
  size = "sm",
  className = "",
  render,
  ...props
}: PopoverTriggerProps) {
  return (
    <BasePopover.Trigger
      {...props}
      render={
        render ?? (
          <EasedButton variant={variant} size={size} className={className} />
        )
      }
    />
  );
}

export type PopoverContentProps = {
  side?: FloatingSide;
  align?: FloatingAlign;
  sideOffset?: number;
  alignOffset?: number;
  collisionPadding?: number;
  motion?: Partial<FloatingMotion>;
  initialFocus?: ComponentProps<typeof BasePopover.Popup>["initialFocus"];
  finalFocus?: ComponentProps<typeof BasePopover.Popup>["finalFocus"];
  container?: HTMLElement | null;
  zIndex?: number;
  className?: string;
  children?: ReactNode;
};

export function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset,
  alignOffset = 0,
  collisionPadding = 8,
  motion,
  initialFocus,
  finalFocus,
  container,
  zIndex = 50,
  className = "",
  children,
}: PopoverContentProps) {
  const ctxContainer = useContext(PopoverContainerContext);
  const resolvedContainer = container ?? ctxContainer ?? undefined;
  const m = { ...POPOVER_MOTION, ...motion };

  const vars = {
    "--eps-float-distance": `${m.distance}px`,
    "--eps-float-scale": m.scale,
    "--eps-float-fade": `${m.fade}ms`,
    "--eps-float-exit": `${m.exit}ms`,
  } as CSSProperties;

  return (
    <BasePopover.Portal container={resolvedContainer}>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset ?? m.sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        collisionBoundary={resolvedContainer}
        style={{ zIndex }}
      >
        <BasePopover.Popup
          initialFocus={initialFocus}
          finalFocus={finalFocus}
          style={vars}
          className={cn(
            "eps-popup flex w-80 max-w-(--available-width) flex-col overflow-hidden p-4 text-[14px] leading-[1.45] [--pad:16px] [--radius-outer:var(--eps-radius-panel)]",
            className,
          )}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export function PopoverTitle({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <BasePopover.Title
      className={cn(
        "text-[14px] leading-[1.45] font-medium text-balance text-(--eps-text)",
        className,
      )}
    >
      {children}
    </BasePopover.Title>
  );
}

export function PopoverDescription({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <BasePopover.Description
      className={cn(
        "mt-1 text-[13px] leading-[1.4] text-pretty text-(--eps-text-secondary)",
        className,
      )}
    >
      {children}
    </BasePopover.Description>
  );
}

export function PopoverFooter({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "-mx-(--pad) mt-(--pad) -mb-(--pad) flex items-center justify-between gap-2 border-t border-(--eps-line-subtle) bg-(--eps-surface-sunken) px-(--pad) py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
