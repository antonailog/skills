"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { TooltipDefaults } from "./defaults";
export type { TooltipDefaults } from "./defaults";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { Tooltip as RadixTooltip } from "radix-ui";
import { usePortalContainer } from "../../runtime/appearance";
import { cn } from "../../lib/utils";
import styles from "./tooltip.module.css";

/** How long after one tooltip of a group closes the next opens at once (and travels from where the last one was). */
const SKIP = 400;
/** The last control of a group whose tooltip showed: its centre and when its tooltip opened or closed. */
type Last = { el: Element; x: number; y: number; at: number };
const Grouped = createContext<RefObject<Last | null> | null>(null);

/** Tooltips inside a group open instantly one after another (a toolbar): only the first waits, and each next one
 *  travels from where the last one stood. */
export function TooltipGroup({
  children,
  delay = 500,
}: {
  /** Content rendered inside the component. Required. */
  children: ReactNode;
  /** Milliseconds before the first tooltip in the group opens. Defaults to 500. */
  delay?: number;
}) {
  const last = useRef<Last | null>(null);
  return (
    <RadixTooltip.Provider delayDuration={delay} skipDelayDuration={SKIP}>
      <Grouped.Provider value={last}>{children}</Grouped.Provider>
    </RadixTooltip.Provider>
  );
}

export interface TooltipClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the trigger part; no override by default. */
  trigger?: string;
  /** Classes for the shortcut part; no override by default. */
  shortcut?: string;
}

export interface TooltipProps {
  /** What the control does; a few words. */
  content: ReactNode;
  /** A keyboard shortcut shown after the text, e.g. "⌘B". */
  shortcut?: string;
  /** The control: one element that can take a ref (a button). */
  children: ReactElement;
  /** Edge from which the panel or anchored content opens. Defaults to "top". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment within the available space. Defaults to "center". */
  align?: "start" | "center" | "end";
  /** Open state, controlled or uncontrolled; the tooltip opens on hover and on keyboard focus either way. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Reports open state after a change; no callback by default. */
  onOpenChange?: (open: boolean) => void;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: TooltipClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Short supporting text for a control: it opens on hover after a moment and at once on keyboard focus, and closes on
 * Escape. It arrives out of its control on whichever side it opens. Inside a TooltipGroup the next one opens instantly
 * and travels from where the last one stood. Never put essential information or anything clickable in a tooltip.
 */
export function Tooltip({
  content,
  shortcut,
  children,
  side = "top",
  align: alignProp,
  open,
  defaultOpen,
  onOpenChange,
  className,
  classNames,
  style,
  ref,
}: TooltipProps) {
  const scopeDefaults = useComponentDefaults<TooltipDefaults>("tooltip", ["align"]);
  const align = alignProp ?? scopeDefaults.align ?? "center";

  const group = useContext(Grouped);
  const container = usePortalContainer();
  const trigger = useRef<HTMLButtonElement>(null); // the control, whatever element it is (Radix types it as a button)
  // in a group, how far this tooltip is from the last one, so it can start there and travel to its own control
  const [travel, setTravel] = useState<{ x: number; y: number } | null>(null);
  const change = (next: boolean) => {
    const el = trigger.current;
    if (group && el) {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const last = group.current;
      if (next) {
        const near = last && last.el !== el && performance.now() - last.at < SKIP;
        setTravel(near ? { x: last.x - x, y: last.y - y } : null);
        group.current = { el, x, y, at: Infinity };
      } else if (last?.el === el) last.at = performance.now();
    }
    onOpenChange?.(next);
  };
  const tip = (
    <RadixTooltip.Root open={open} defaultOpen={defaultOpen} onOpenChange={change}>
      <RadixTooltip.Trigger ref={trigger} asChild data-slot="tooltip-trigger" className={classNames?.trigger}>
        {children}
      </RadixTooltip.Trigger>
      {container !== null && (
        <RadixTooltip.Portal container={container}>
          <RadixTooltip.Content
            data-slot="tooltip"
            data-grouped={group ? "" : undefined}
            data-travel={travel ? "" : undefined}
            style={travel ? ({ "--_tx": `${travel.x}px`, "--_ty": `${travel.y}px`, ...style } as CSSProperties) : style}
            ref={ref}
            side={side}
            align={align}
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              "flex max-w-[min(260px,calc(100vw-16px))] items-center gap-2 rounded-chip bg-tooltip px-2 py-1 text-xs leading-snug text-tooltip-fg shadow-overlay",
              styles.tip,
              classNames?.root,
              className,
            )}
          >
            {content}
            {shortcut && (
              <kbd
                data-slot="tooltip-shortcut"
                className={cn("font-mono text-2xs text-[var(--pui-tooltip-muted)]", classNames?.shortcut)}
              >
                {shortcut}
              </kbd>
            )}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      )}
    </RadixTooltip.Root>
  );
  return group ? tip : <RadixTooltip.Provider delayDuration={500}>{tip}</RadixTooltip.Provider>;
}

export default Tooltip;
