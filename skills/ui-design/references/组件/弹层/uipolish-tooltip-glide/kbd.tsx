"use client";

import type { ComponentProps } from "react";
import styles from "./kbd.module.css";

type Platform = "apple" | "other";

const KEYS: Record<string, [[string, string], [string, string]]> = {
  mod: [["⌘", "Command"], ["Ctrl", "Control"]],
  cmd: [["⌘", "Command"], ["⌘", "Command"]],
  ctrl: [["⌃", "Control"], ["Ctrl", "Control"]],
  alt: [["⌥", "Option"], ["Alt", "Alt"]],
  option: [["⌥", "Option"], ["Alt", "Alt"]],
  shift: [["⇧", "Shift"], ["Shift", "Shift"]],
  enter: [["↵", "Return"], ["↵", "Enter"]],
  return: [["↵", "Return"], ["↵", "Enter"]],
  backspace: [["⌫", "Delete"], ["⌫", "Backspace"]],
  delete: [["⌦", "Forward delete"], ["Del", "Delete"]],
  tab: [["Tab", "Tab"], ["Tab", "Tab"]],
  esc: [["esc", "Escape"], ["Esc", "Escape"]],
  escape: [["esc", "Escape"], ["Esc", "Escape"]],
  space: [["Space", "Space"], ["Space", "Space"]],
  up: [["↑", "Up arrow"], ["↑", "Up arrow"]],
  down: [["↓", "Down arrow"], ["↓", "Down arrow"]],
  left: [["←", "Left arrow"], ["←", "Left arrow"]],
  right: [["→", "Right arrow"], ["→", "Right arrow"]],
};

function key(name: string, platform: Platform): [string, string] {
  const known = KEYS[name.toLowerCase()];
  if (known) return known[platform === "apple" ? 0 : 1];
  const shown = name.length === 1 ? name.toUpperCase() : name;
  return [shown, shown];
}

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "apple";
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(
    nav.userAgentData?.platform || nav.platform || nav.userAgent,
  )
    ? "apple"
    : "other";
}

type KbdProps = Omit<ComponentProps<"kbd">, "children"> & {
  keys: string[];
  variant?: "caps" | "plain";
  size?: "sm" | "md";
  platform?: Platform;
};

export function Kbd({
  keys,
  variant = "caps",
  size = "md",
  platform,
  className,
  ...props
}: KbdProps) {
  const p = platform ?? detectPlatform();
  const parts = keys.map((k) => key(k, p));
  const look =
    variant === "caps"
      ? parts.map(([shown]) => shown)
      : [parts.map(([shown]) => shown).join(p === "apple" ? "" : "+")];
  const read = parts.map(([, r]) => r).join(" ");

  return (
    <kbd
      className={className ? `${styles.root} ${className}` : styles.root}
      data-variant={variant}
      data-size={size}
      {...props}
    >
      <span className={styles.spelling}>
        <span className={styles.keys} aria-hidden="true">
          {variant === "caps"
            ? look.map((shown, i) => (
                <kbd key={i} className={styles.key}>
                  {shown}
                </kbd>
              ))
            : look[0]}
        </span>
        <span className={styles.srOnly}>{read}</span>
      </span>
    </kbd>
  );
}
