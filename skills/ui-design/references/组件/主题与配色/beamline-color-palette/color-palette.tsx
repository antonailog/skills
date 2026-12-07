"use client";

import { useRef, useState, type CSSProperties, type ComponentProps, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControllable } from "./use-controllable";
import styles from "./color-palette.module.css";

export interface PaletteSwatch {
  /** Stored value: a CSS colour or a token name your app maps to one. */
  value: string;
  /** Spoken and shown on hover: "Coral", "Mint". */
  name: string;
  /** CSS colour painted by this swatch. Required. */
  color: string;
}

export type ColorPaletteClassNames = Partial<Record<"root" | "halo" | "rim" | "swatch" | "check" | "ring", string>>;

export interface ColorPaletteProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: ColorPaletteClassNames;
  /** Controlled selected swatch value; omit to use defaultValue. */
  value?: string;
  /** Initial selected swatch value when uncontrolled. Defaults to no selected swatch. */
  defaultValue?: string;
  /** Reports selected swatch value after an edit; no callback by default. */
  onValueChange?: (value: string) => void;
  /** 19 by default: twelve hues around the ring, six tints inside, white at the centre. */
  swatches?: PaletteSwatch[];
  /** Maximum wheel diameter in pixels; defaults to 224 and shrinks to fit its room. */
  diameter?: number;
  /** Accessible name of the group. */
  label?: string;
  /** Prevents interaction with the control. Defaults to false. */
  disabled?: boolean;
}

const HUES = [
  ["red", "Red", 25],
  ["coral", "Coral", 40],
  ["orange", "Orange", 60],
  ["amber", "Amber", 80],
  ["lime", "Lime", 125],
  ["green", "Green", 150],
  ["mint", "Mint", 170],
  ["teal", "Teal", 195],
  ["sky", "Sky", 230],
  ["blue", "Blue", 262],
  ["violet", "Violet", 295],
  ["pink", "Pink", 345],
] as const;

export const DEFAULT_SWATCHES: PaletteSwatch[] = [
  ...HUES.map(([key, name, h]) => ({ value: key, name, color: `oklch(0.7 0.17 ${h})` })),
  ...HUES.filter((_, i) => i % 2 === 0).map(([key, name, h]) => ({
    value: `${key}-tint`,
    name: `Pale ${name.toLowerCase()}`,
    color: `oklch(0.9 0.06 ${h})`,
  })),
  { value: "white", name: "White", color: "oklch(0.98 0 0)" },
];

/** Where swatch `i` of `n` sits: its ring (0 outer, 1 inner, 2 centre), angle in degrees, radius and diameter as
 *  fractions of the wheel. */
function place(i: number, n: number) {
  const [ring, index, count] = i < 12 ? [0, i, Math.min(12, n)] : i < 18 ? [1, i - 12, Math.min(6, n - 12)] : [2, 0, 1];
  return { ring, angle: (index / count) * 360 - 90, radius: [0.305, 0.155, 0][ring], d: [0.2, 0.17, 0.15][ring] };
}

/** The turn to `to` nearest to `from` (so the ring orbits the short way round, never through a full lap). */
const nearestTurn = (from: number, to: number) => to + 360 * Math.round((from - to) / 360);

export function ColorPalette({
  value: valueProp,
  defaultValue,
  onValueChange,
  swatches = DEFAULT_SWATCHES,
  diameter = 224,
  label = "Colour",
  disabled,
  className,
  style,
  classNames,
  ...props
}: ColorPaletteProps) {
  const [value, set] = useControllable(valueProp, defaultValue, onValueChange);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = swatches.findIndex((s) => s.value === value);
  const focusIndex = selectedIndex >= 0 ? selectedIndex : 0;
  // the selection ring's place along the wheel: its angle is kept continuous (350° → 10° turns 20°, not back 340°)
  const chosen = selectedIndex >= 0 ? place(selectedIndex, swatches.length) : null;
  const [orbit, setOrbit] = useState({ key: value, angle: chosen?.angle ?? 0 });
  if (orbit.key !== value) {
    setOrbit({ key: value, angle: chosen ? nearestTurn(orbit.angle, chosen.angle) : orbit.angle });
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = swatches.length;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (to < 0) return;
    e.preventDefault();
    refs.current[to]?.focus();
    set(swatches[to].value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot="color-palette"
      className={cn(styles.scope, styles.root, classNames?.root, className)}
      style={{ width: diameter, ...style }}
      {...props}
    >
      <span data-slot="color-palette-halo" className={cn(styles.halo, classNames?.halo)} aria-hidden />
      <span data-slot="color-palette-rim" className={cn(styles.rim, classNames?.rim)} aria-hidden />
      {chosen && (
        <span
          aria-hidden
          data-slot="color-palette-ring"
          className={cn(styles.ring, classNames?.ring)}
          style={
            {
              "--beamline-color-palette-a": `${orbit.angle}deg`,
              "--beamline-color-palette-r": `${chosen.radius * 100}%`,
              "--_d": `${chosen.d * 110}%`,
            } as CSSProperties
          }
        />
      )}
      {swatches.map((s, i) => {
        const { ring, angle, radius, d } = place(i, swatches.length);
        const checked = s.value === value;
        return (
          <button
            key={s.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={s.name}
            data-name={s.name}
            tabIndex={i === focusIndex ? 0 : -1}
            disabled={disabled}
            data-slot="color-palette-swatch"
            data-ring={ring}
            data-state={checked ? "checked" : "unchecked"}
            className={cn(styles.swatch, classNames?.swatch)}
            onClick={() => set(s.value)}
            onKeyDown={(e) => onKey(e, i)}
            style={{
              background: s.color,
              width: `${d * 100}%`,
              height: `${d * 100}%`,
              left: `${50 + Math.cos((angle * Math.PI) / 180) * radius * 100}%`,
              top: `${50 + Math.sin((angle * Math.PI) / 180) * radius * 100}%`,
              zIndex: checked ? 5 : ring + 1,
            }}
          >
            {checked && (
              <Check
                data-slot="color-palette-check"
                className={cn(styles.check, classNames?.check)}
                strokeWidth={3}
                aria-hidden
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default ColorPalette;
