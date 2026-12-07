"use client";
// beui.dev/components/motion/theme-toggle

import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentPropsWithoutRef, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ActionSwapIcon } from "./action-swap";
import { SPRING_PRESS } from "./ease";
import { cn } from "@/lib/utils";
import "./beui-theme-toggle.css";

export type ThemeVariant = "rectangle" | "circle" | "circle-blur" | "blinds";

export type RectStart =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center"
  | "bottom-up";

export const themeToggleMessages = {
  switchToLight: "Switch to light mode",
  switchToDark: "Switch to dark mode",
};

export type ThemeToggleMessages = typeof themeToggleMessages;

export interface ThemeToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onClick"> {
  /** Animation variant. Default: "rectangle". */
  variant?: ThemeVariant;
  /** Origin direction for the reveal. Default: "bottom-up". */
  start?: RectStart;
  iconClassName?: string;
  /** Override any built-in string. */
  labels?: Partial<ThemeToggleMessages>;
}

const RECT_FROM: Record<RectStart, string> = {
  "top-left": "inset(0 100% 100% 0)",
  "top-right": "inset(0 0 100% 100%)",
  "bottom-left": "inset(100% 100% 0 0)",
  "bottom-right": "inset(100% 0 0 100%)",
  center: "inset(50% 50% 50% 50%)",
  "bottom-up": "inset(100% 0 0 0)",
};

const CIRCLE_ORIGIN: Record<RectStart, string> = {
  "top-left": "0% 0%",
  "top-right": "100% 0%",
  "bottom-left": "0% 100%",
  "bottom-right": "100% 100%",
  center: "50% 50%",
  "bottom-up": "50% 100%",
};

export function useThemeToggle({
  variant = "rectangle",
  start = "bottom-up",
}: { variant?: ThemeVariant; start?: RectStart } = {}) {
  const reduce = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    setMounted(true);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => mo.disconnect();
  }, []);

  const toggle = () => {
    const nextDark = !isDark;
    const apply = () => {
      document.documentElement.classList.toggle("dark", nextDark);
      setIsDark(nextDark);
    };

    if (reduce || typeof document.startViewTransition !== "function") {
      apply();
      return;
    }

    const root = document.documentElement;

    if (variant === "rectangle") {
      root.style.setProperty("--beui-theme-toggle-vt-from", RECT_FROM[start]);
      root.dataset.beuiThemeToggleVt = "rect";
    } else if (variant === "blinds") {
      // Slats sweep the whole viewport; there is no origin point to set.
      root.dataset.beuiThemeToggleVt = "blinds";
    } else {
      root.style.setProperty(
        "--beui-theme-toggle-vt-origin",
        CIRCLE_ORIGIN[start],
      );
      root.dataset.beuiThemeToggleVt = variant;
    }

    const vt = document.startViewTransition(() => {
      flushSync(apply);
    });

    vt.finished
      .finally(() => {
        delete root.dataset.beuiThemeToggleVt;
      })
      .catch(() => {});
  };

  return { isDark, mounted, toggle };
}

export function ThemeToggle({
  variant = "rectangle",
  start = "bottom-up",
  className,
  iconClassName,
  labels,
  ...rest
}: ThemeToggleProps) {
  const { isDark, mounted, toggle } = useThemeToggle({ variant, start });
  const reduce = useReducedMotion() ?? false;
  const switchToLight = labels?.switchToLight ?? themeToggleMessages.switchToLight;
  const switchToDark = labels?.switchToDark ?? themeToggleMessages.switchToDark;

  return (
    <motion.button
      type="button"
      aria-label={mounted && isDark ? switchToLight : switchToDark}
      onClick={toggle}
      whileTap={reduce ? undefined : { scale: 0.94 }}
      transition={SPRING_PRESS}
      className={cn("flex items-center justify-center", className)}
      {...(rest as Record<string, unknown>)}
    >
      {mounted ? (
        <ActionSwapIcon
          value={isDark ? "dark" : "light"}
          animation="blur"
          className={iconClassName}
        >
          {isDark ? (
            <Sun className={iconClassName} />
          ) : (
            <Moon className={iconClassName} />
          )}
        </ActionSwapIcon>
      ) : (
        <span className={iconClassName} aria-hidden="true" />
      )}
    </motion.button>
  );
}
