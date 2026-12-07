"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { createContext, useContext, type ReactElement, type ReactNode } from "react";
import "./tooltip.css";

export type FloatingSide = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
export type FloatingAlign = "start" | "center" | "end";

const TooltipContainerContext = createContext<HTMLElement | null>(null);

export type TooltipProviderProps = {
  /** How long the pointer must rest on the first trigger before its tooltip opens, ms. Default 400. */
  delay?: number;
  /** How long a tooltip stays after the pointer leaves, ms. Default 0. */
  closeDelay?: number;
  /** After a tooltip closes, the next one within this window opens instantly and unanimated, ms. Default 400. */
  timeout?: number;
  /** Portal container for in-card containment. */
  container?: HTMLElement | null;
  children: ReactNode;
};

export function TooltipProvider({
  delay = 400,
  closeDelay = 0,
  timeout = 400,
  container = null,
  children,
}: TooltipProviderProps) {
  return (
    <TooltipContainerContext.Provider value={container}>
      <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
        {children}
      </BaseTooltip.Provider>
    </TooltipContainerContext.Provider>
  );
}

const SPOKEN: Record<string, string> = {
  "⌘": "Command",
  "⌥": "Option",
  "⇧": "Shift",
  "⌃": "Control",
  "↵": "Enter",
  "⎋": "Escape",
};

/** Eased Kbd keycaps (visual hint inside tooltips, no global keydown listener). */
export function EasedKbd({
  keys,
  size = "sm",
}: {
  keys: string[];
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "h-5 min-w-5 px-1 text-[11px]" : "h-6 min-w-6 px-1.5 text-[12px]";
  return (
    <kbd className="inline-flex items-center gap-0.5 font-sans">
      {keys.map((glyph, i) => (
        <kbd
          key={`${glyph}-${i}`}
          className="inline-flex shrink-0 rounded-(--etg-radius-control-xs) bg-(--etg-line) pb-px align-middle font-sans"
        >
          <span
            className={`inline-flex items-center justify-center rounded-(--etg-radius-control-xs) border border-(--etg-line-subtle) bg-(--etg-surface-raised) font-medium text-(--etg-text-secondary) ${sizeClass}`}
          >
            {SPOKEN[glyph] ? (
              <>
                <span aria-hidden>{glyph}</span>
                <span className="sr-only">{SPOKEN[glyph]}</span>
              </>
            ) : (
              glyph
            )}
          </span>
        </kbd>
      ))}
    </kbd>
  );
}

export type TooltipProps = {
  content: ReactNode;
  shortcut?: string | string[];
  children: ReactElement;
  side?: FloatingSide;
  align?: FloatingAlign;
  sideOffset?: number;
  delay?: number;
  closeDelay?: number;
  closeOnClick?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  zIndex?: number;
  container?: HTMLElement | null;
  className?: string;
};

export function Tooltip({
  content,
  shortcut,
  children,
  side = "top",
  align = "center",
  sideOffset = 6,
  delay,
  closeDelay,
  closeOnClick = true,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  zIndex = 50,
  container,
  className = "",
}: TooltipProps) {
  const ctxContainer = useContext(TooltipContainerContext);
  const resolvedContainer = container ?? ctxContainer ?? undefined;
  const keys = typeof shortcut === "string" ? [shortcut] : shortcut;

  return (
    <BaseTooltip.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      disabled={disabled}
    >
      <BaseTooltip.Trigger
        render={children}
        delay={delay}
        closeDelay={closeDelay}
        closeOnClick={closeOnClick}
      />
      <BaseTooltip.Portal container={resolvedContainer}>
        <BaseTooltip.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          collisionBoundary={resolvedContainer}
          style={{ zIndex }}
        >
          <BaseTooltip.Popup
            className={`etg-popup flex max-w-[min(16rem,var(--available-width))] items-center gap-2 px-2.5 py-1 text-[13px] leading-snug text-pretty ${className}`}
          >
            <span className="min-w-0">{content}</span>
            {keys && keys.length > 0 && (
              <span aria-hidden className="-mr-1 inline-flex shrink-0">
                <EasedKbd keys={keys} />
              </span>
            )}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
