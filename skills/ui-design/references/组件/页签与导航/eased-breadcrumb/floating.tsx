"use client";

import type { ComponentProps, ComponentType, CSSProperties, ReactNode } from "react";

const duration = {
  instant: 0.1,
  fast: 0.15,
  standard: 0.2,
  slow: 0.3,
} as const;

export type FloatingSide = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
export type FloatingAlign = "start" | "center" | "end";
export type FloatingRole = "tooltip" | "popover" | "card";

export type FloatingMotion = {
  sideOffset: number;
  distance: number;
  scale: number;
  fade: number;
  exit: number;
  honourInstant: boolean;
};

const ms = (s: number) => Math.round(s * 1000);

export const FLOATING_ROLES: Record<FloatingRole, FloatingMotion & { side: FloatingSide }> = {
  tooltip: { side: "top", sideOffset: 6, distance: 3, scale: 0.97, fade: ms(duration.fast), exit: ms(duration.instant), honourInstant: true },
  popover: { side: "bottom", sideOffset: 6, distance: 5, scale: 0.97, fade: ms(duration.standard), exit: ms(duration.fast), honourInstant: false },
  card: { side: "bottom", sideOffset: 8, distance: 5, scale: 0.97, fade: ms(duration.standard), exit: ms(duration.fast), honourInstant: false },
};

export function floatingVars(motion: Pick<FloatingMotion, "distance" | "scale" | "fade" | "exit">): CSSProperties {
  return {
    "--eb-float-distance": `${motion.distance}px`,
    "--eb-float-scale": motion.scale,
    "--eb-float-fade": `${motion.fade}ms`,
    "--eb-float-exit": `${motion.exit}ms`,
  } as CSSProperties;
}

export const floatingSurface =
  "border border-(--eb-line) bg-(--eb-surface-raised) text-[0.875rem] leading-[1.45] tracking-[-0.006em] text-(--eb-text) [box-shadow:var(--eb-shadow-floating)] outline-none";

export const floatingTrigger = "eased-breadcrumb-focus-ring cursor-pointer select-none";

type Part = { className?: string; style?: CSSProperties; children?: ReactNode };

export type FloatingParts = {
  Portal: ComponentType<{ children?: ReactNode; container?: HTMLElement | null }>;
  Positioner: ComponentType<
    Part & { side?: FloatingSide; align?: FloatingAlign; sideOffset?: number; alignOffset?: number; collisionPadding?: number }
  >;
  Popup: ComponentType<Part>;
};

type Reserved = "className" | "style" | "children" | "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding";

export type FloatingLayerProps<P extends FloatingParts> = {
  parts: P;
  role?: FloatingRole;
  side?: FloatingSide;
  align?: FloatingAlign;
  sideOffset?: number;
  alignOffset?: number;
  collisionPadding?: number;
  motion?: Partial<FloatingMotion>;
  container?: HTMLElement | null;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
  positionerProps?: Omit<ComponentProps<P["Positioner"]>, Reserved>;
  popupProps?: Omit<ComponentProps<P["Popup"]>, Reserved>;
  children?: ReactNode;
};

export function FloatingLayer<P extends FloatingParts>({
  parts,
  role = "popover",
  side,
  align = "center",
  sideOffset,
  alignOffset = 0,
  collisionPadding = 8,
  motion,
  container,
  zIndex = 50,
  className = "",
  style,
  positionerProps,
  popupProps,
  children,
}: FloatingLayerProps<P>) {
  const { Portal, Positioner, Popup } = parts as FloatingParts;
  const m = { ...FLOATING_ROLES[role], ...motion };

  return (
    <Portal container={container}>
      <Positioner
        {...positionerProps}
        side={side ?? m.side}
        align={align}
        sideOffset={sideOffset ?? m.sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        style={{ zIndex }}
      >
        <Popup
          {...popupProps}
          className={`eased-breadcrumb-floating ${className}`}
          style={{ ...floatingVars(m), ...style }}
        >
          {children}
        </Popup>
      </Positioner>
    </Portal>
  );
}
