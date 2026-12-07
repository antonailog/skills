"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type RefObject,
} from "react";
import { Moon, Sun } from "lucide-react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export type TransitionVariant =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon"
  | "rectangle"
  | "star";

interface ScopedAnimatedThemeTogglerProps
  extends ComponentPropsWithoutRef<"button"> {
  duration?: number;
  variant?: TransitionVariant;
  fromCenter?: boolean;
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  stageRef: RefObject<HTMLElement | null>;
}

function polygonCollapsed(point: string, vertexCount: number): string {
  const pairs = Array.from({ length: vertexCount }, () => point).join(", ");
  return `polygon(${pairs})`;
}

export function getThemeTransitionClipPaths(
  variant: TransitionVariant,
  cx: number,
  cy: number,
  maxRadius: number,
  viewportWidth: number,
  viewportHeight: number,
): [string, string] {
  const toX = (x: number) => `${(x / viewportWidth) * 100}%`;
  const toY = (y: number) => `${(y / viewportHeight) * 100}%`;
  const point = (x: number, y: number) => `${toX(x)} ${toY(y)}`;
  const toRadius = (r: number) =>
    `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

  switch (variant) {
    case "circle":
      return [
        `circle(0% at ${point(cx, cy)})`,
        `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`,
      ];
    case "square": {
      const halfW = Math.max(cx, viewportWidth - cx);
      const halfH = Math.max(cy, viewportHeight - cy);
      const halfSide = Math.max(halfW, halfH) * 1.05;
      const end = [
        point(cx - halfSide, cy - halfSide),
        point(cx + halfSide, cy - halfSide),
        point(cx + halfSide, cy + halfSide),
        point(cx - halfSide, cy + halfSide),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "triangle": {
      const scale = maxRadius * 2.2;
      const dx = (Math.sqrt(3) / 2) * scale;
      const verts = [
        point(cx, cy - scale),
        point(cx + dx, cy + 0.5 * scale),
        point(cx - dx, cy + 0.5 * scale),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 3), `polygon(${verts})`];
    }
    case "diamond": {
      const R = maxRadius * Math.SQRT2;
      const end = [
        point(cx, cy - R),
        point(cx + R, cy),
        point(cx, cy + R),
        point(cx - R, cy),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "hexagon": {
      const R = maxRadius * Math.SQRT2;
      const verts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        verts.push(point(cx + R * Math.cos(a), cy + R * Math.sin(a)));
      }
      return [
        polygonCollapsed(point(cx, cy), 6),
        `polygon(${verts.join(", ")})`,
      ];
    }
    case "rectangle": {
      const halfW = Math.max(cx, viewportWidth - cx);
      const halfH = Math.max(cy, viewportHeight - cy);
      const end = [
        point(cx - halfW, cy - halfH),
        point(cx + halfW, cy - halfH),
        point(cx + halfW, cy + halfH),
        point(cx - halfW, cy + halfH),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "star": {
      const R = maxRadius * Math.SQRT2 * 1.03;
      const innerRatio = 0.42;
      const starPolygon = (radius: number) => {
        const verts: string[] = [];
        for (let i = 0; i < 5; i++) {
          const outerA = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          verts.push(
            point(
              cx + radius * Math.cos(outerA),
              cy + radius * Math.sin(outerA),
            ),
          );
          const innerA = outerA + Math.PI / 5;
          verts.push(
            point(
              cx + radius * innerRatio * Math.cos(innerA),
              cy + radius * innerRatio * Math.sin(innerA),
            ),
          );
        }
        return `polygon(${verts.join(", ")})`;
      };
      const startR = Math.max(2, R * 0.025);
      return [starPolygon(startR), starPolygon(R)];
    }
    default:
      return [
        `circle(0% at ${point(cx, cy)})`,
        `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`,
      ];
  }
}

export function triggerScopedMaskTransition({
  stage,
  originEl,
  shape,
  fromCenter,
  duration,
  applyUpdate,
  activeAnimRef,
  isTransitioningRef,
}: {
  stage: HTMLElement | null;
  originEl: HTMLElement | null;
  shape: TransitionVariant;
  fromCenter: boolean;
  duration: number;
  applyUpdate: () => void;
  activeAnimRef: RefObject<Animation | null>;
  isTransitioningRef: RefObject<boolean>;
}) {
  const root = document.documentElement;
  if (
    !stage ||
    isTransitioningRef.current ||
    root.dataset.magicuiVtMask === "active"
  ) {
    return;
  }

  if (typeof document.startViewTransition !== "function") {
    applyUpdate();
    return;
  }

  const stageRect = stage.getBoundingClientRect();
  const stageWidth = stageRect.width;
  const stageHeight = stageRect.height;

  let x: number;
  let y: number;
  if (fromCenter || !originEl) {
    x = stageWidth / 2;
    y = stageHeight / 2;
  } else {
    const btnRect = originEl.getBoundingClientRect();
    x = btnRect.left - stageRect.left + btnRect.width / 2;
    y = btnRect.top - stageRect.top + btnRect.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, stageWidth - x),
    Math.max(y, stageHeight - y),
  );

  const clipPath = getThemeTransitionClipPaths(
    shape,
    x,
    y,
    maxRadius,
    stageWidth,
    stageHeight,
  );

  stage.style.viewTransitionName = "magicui-vt-mask-stage";
  root.dataset.magicuiVtMask = "active";
  root.style.setProperty("--magicui-vt-mask-duration", `${duration}ms`);
  root.style.setProperty("--magicui-vt-mask-clip-from", clipPath[0]);

  const cleanup = () => {
    isTransitioningRef.current = false;
    stage.style.removeProperty("view-transition-name");
    delete root.dataset.magicuiVtMask;
    root.style.removeProperty("--magicui-vt-mask-duration");
    root.style.removeProperty("--magicui-vt-mask-clip-from");
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  };

  isTransitioningRef.current = true;
  const transition = document.startViewTransition(() => {
    flushSync(applyUpdate);
  });

  if (typeof transition?.finished?.finally === "function") {
    transition.finished.finally(cleanup).catch(() => {});
  } else {
    cleanup();
  }

  const ready = transition?.ready;
  if (ready && typeof ready.then === "function") {
    ready
      .then(() => {
        const anim = document.documentElement.animate(
          { clipPath },
          {
            duration,
            easing: shape === "star" ? "linear" : "ease-in-out",
            fill: "forwards",
            pseudoElement: "::view-transition-new(magicui-vt-mask-stage)",
          },
        );
        activeAnimRef.current = anim;
      })
      .catch(() => {});
  }
}

export const AnimatedThemeToggler = ({
  className,
  duration = 500,
  variant = "circle",
  fromCenter = false,
  theme,
  onThemeChange,
  stageRef,
  children,
  ...props
}: ScopedAnimatedThemeTogglerProps) => {
  const isDark = theme === "dark";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  useEffect(() => {
    return () => {
      activeAnimRef.current?.cancel();
      activeAnimRef.current = null;
      const root = document.documentElement;
      if (root.dataset.magicuiVtMask === "active") {
        delete root.dataset.magicuiVtMask;
        root.style.removeProperty("--magicui-vt-mask-duration");
        root.style.removeProperty("--magicui-vt-mask-clip-from");
      }
      stageRef.current?.style.removeProperty("view-transition-name");
    };
  }, [stageRef]);

  const toggleTheme = useCallback(() => {
    triggerScopedMaskTransition({
      stage: stageRef.current,
      originEl: buttonRef.current,
      shape: variant,
      fromCenter,
      duration,
      applyUpdate: () => onThemeChange(isDark ? "light" : "dark"),
      activeAnimRef,
      isTransitioningRef,
    });
  }, [stageRef, variant, fromCenter, duration, isDark, onThemeChange]);

  return (
    <button
      type="button"
      ref={buttonRef}
      onClick={toggleTheme}
      className={cn(className)}
      {...props}
    >
      {children ?? (isDark ? <Sun className="size-4" /> : <Moon className="size-4" />)}
      <span className="sr-only">Toggle theme</span>
    </button>
  );
};
