"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { EmptyStateDefaults } from "./defaults";
export type { EmptyStateDefaults } from "./defaults";

import { useRef, type CSSProperties, type Ref, type ReactNode } from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { cn } from "../../lib/utils";
import styles from "./empty-state.module.css";

export interface EmptyStateClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the icon part; no override by default. */
  icon?: string;
  /** Classes for the ring part; no override by default. */
  ring?: string;
  /** Classes for the body part; no override by default. */
  body?: string;
  /** Classes for the title part; no override by default. */
  title?: string;
  /** Classes for the description part; no override by default. */
  description?: string;
  /** Classes for the actions part; no override by default. */
  actions?: string;
}

export interface EmptyStateProps {
  /** Say what will be here: "No reports yet". */
  title: ReactNode;
  /** Why it is empty and what happens next. */
  description?: ReactNode;
  /** The next step: create, import, invite. */
  action?: ReactNode;
  /** A quieter second step: docs, a sample. */
  secondary?: ReactNode;
  /** Icon element shown beside the label. Defaults to no leading icon. */
  icon?: ReactNode;
  /** compact for panels and table bodies. */
  size?: "md" | "sm";
  /** stack (default): centred. row: a strip for a list body or table section — icon, words and actions in one line
   *  from 32rem, the stack below. */
  layout?: "stack" | "row";
  /** The region's name, when the title is not text. */
  label?: string;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: EmptyStateClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

/** What a place will hold and the first step to fill it, instead of a blank. For filters with no results, say which
 *  filter to loosen. */
export function EmptyState({
  title,
  description,
  action,
  secondary,
  icon,
  size: sizeProp,
  layout = "stack",
  label,
  className,
  classNames,
  style,
  ref,
}: EmptyStateProps) {
  const scopeDefaults = useComponentDefaults<EmptyStateDefaults>("empty-state", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const host = useRef<HTMLElement>(null);
  const attach = useComposedRef(host, ref);
  // the room, read once per change of step: narrow below 16rem, wide from 42rem, a row (for layout row) from 32rem of
  // content at the default padding. Read on the outer width: the padding steps with the room, so the content width
  // would flip it back and forth every frame when it sits near a step.
  const pad = size === "sm" ? 32 : 48;
  const room = useWidthAs(
    host,
    (w) => {
      const s = host.current ? getComputedStyle(host.current) : null;
      const outer = w + (s ? parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) : pad) - pad;
      return outer < 256 ? "narrow" : outer >= 672 ? "wide" : outer >= 512 ? "row" : "default";
    },
    "default",
  );

  return (
    <section
      ref={attach}
      style={style}
      data-slot="empty-state"
      data-size={size}
      data-room={room === "row" ? "default" : room}
      data-row={layout === "row" && (room === "row" || room === "wide") ? "" : undefined}
      aria-label={label ?? (typeof title === "string" ? title : undefined)}
      className={cn(styles.root, classNames?.root, className)}
    >
      {icon && (
        <span data-slot="empty-state-icon" aria-hidden className={cn(styles.icon, "m-control", classNames?.icon)}>
          <span data-slot="empty-state-ring" className={cn(styles.ring, classNames?.ring)} />
          {icon}
        </span>
      )}
      <div data-slot="empty-state-body" className={cn(styles.body, classNames?.body)}>
        <h3
          data-slot="empty-state-title"
          className={cn("text-ink", size === "md" ? "text-subheading" : "text-label", classNames?.title)}
        >
          {title}
        </h3>
        {description && (
          <p
            data-slot="empty-state-description"
            className={cn("leading-relaxed text-ink-3", size === "md" ? "text-sm" : "text-xs", classNames?.description)}
          >
            {description}
          </p>
        )}
      </div>
      {(action || secondary) && (
        <div data-slot="empty-state-actions" className={cn(styles.actions, classNames?.actions)}>
          {action}
          {secondary}
        </div>
      )}
    </section>
  );
}

export default EmptyState;
