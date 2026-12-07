"use client";
// organism-allow-file: raw-control -- the shared part every element draws this control from

import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "../../lib/utils";
import styles from "./icon-action.module.css";

/** 20 · 24 · 28 · 32 px. A 20px action keeps a 24px hit outside its square. */
export type IconActionSize = "xs" | "sm" | "md" | "lg";

export interface IconActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The action's name: the button holds only an icon. */
  "aria-label": string;
  size?: IconActionSize;
  /** Rest ink: ink-3 (the default, an action beside content), ink-2 (an action that is the row's point), inverse (on
   *  an inverted ink surface) or inherit (on a painted surface that brings its own colours). */
  tone?: "ink-3" | "ink-2" | "inverse" | "inherit";
  /** Holds the hover plate while what it opens is open, or while it is switched on. */
  pressed?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * The small square icon action inside another element (clear, remove, dismiss, previous, next, retry). One recipe for
 * all of them; a full-size action with words is a Button, and Button with iconOnly is the standalone square.
 */
export function IconAction({
  size = "sm",
  tone = "ink-3",
  pressed,
  type = "button",
  className,
  ref,
  ...props
}: IconActionProps) {
  return (
    <button
      ref={ref}
      type={type}
      data-tone={tone === "ink-3" ? undefined : tone}
      data-pressed={pressed ? "" : undefined}
      className={cn(styles.root, styles[size], className)}
      {...props}
    />
  );
}
