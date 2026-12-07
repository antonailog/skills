import type { ComponentProps } from "react";
import styles from "./icons.module.css";

const ICONS = {
  search: [
    "M11.75 7.25a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0",
    "M10.5 10.5 L13.25 13.25",
  ],
  close: [
    "M4.75 4.75 L11.25 11.25",
    "M4.75 11.25 L11.25 4.75",
  ],
  alert: [
    "M14.25 8a6.25 6.25 0 1 1-12.5 0a6.25 6.25 0 1 1 12.5 0",
    "M8 4.75 L8 8.5",
    "M8 11.25 L8 11.26",
  ],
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
      <g>
        {ICONS[name].map((d, i) => (
          <path key={i} d={d} className={styles.strand} />
        ))}
      </g>
    </svg>
  );
}
