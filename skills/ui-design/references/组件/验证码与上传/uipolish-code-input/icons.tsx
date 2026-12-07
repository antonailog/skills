"use client";

import type { ComponentProps } from "react";
import styles from "./icons.module.css";

const RING = "M14.25 8a6.25 6.25 0 1 1-12.5 0a6.25 6.25 0 1 1 12.5 0";

const ICONS = {
  alert: {
    ring: RING,
    stem: "M8 4.75 L8 8.5",
    dot: "M8 11.25 L8 11.26",
  },
} as const;

export type IconName = keyof typeof ICONS;

export type IconProps = Omit<ComponentProps<"svg">, "children"> & { name: IconName };

export function Icon({ name, className, ...props }: IconProps) {
  const strokes = ICONS[name];
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      data-icon={name}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      {...props}
    >
      <g>
        {Object.entries(strokes).map(([key, d]) => (
          <path key={key} d={d} className={styles.strand} />
        ))}
      </g>
    </svg>
  );
}
