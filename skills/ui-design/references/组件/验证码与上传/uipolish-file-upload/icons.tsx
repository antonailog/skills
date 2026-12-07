"use client";

import type { ComponentProps } from "react";
import styles from "./icons.module.css";

const ICONS = {
  upload: ["M8 10.25v-7.5M4.75 6 8 2.75 11.25 6", "M3 13.25h10"],
  plus: ["M3.25 8 L12.75 8", "M8 12.75 L8 3.25"],
  check: ["M3.75 8.25 L6.75 11.25 L12.75 5.25"],
  retry: ["M13.5 8a5.5 5.5 0 1 1-5.5-5.5c1.54 0 3.01.61 4.12 1.67L13.5 5.5", "M13.5 2.44 L13.5 5.5 L10.44 5.5"],
  close: ["M4.75 4.75 L11.25 11.25", "M4.75 11.25 L11.25 4.75"],
} as const;

export type IconName = keyof typeof ICONS;

export type IconProps = Omit<ComponentProps<"svg">, "children"> & { name: IconName };

export function Icon({ name, className, ...props }: IconProps) {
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
      {ICONS[name].map((d, i) => (
        <path key={i} d={d} className={styles.strand} />
      ))}
    </svg>
  );
}
