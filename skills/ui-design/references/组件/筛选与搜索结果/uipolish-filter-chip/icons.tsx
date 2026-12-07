import type { ComponentProps } from "react";
import styles from "./icons.module.css";

const ICONS = {
  close: [
    { key: "a", d: "M4.75 4.75 L11.25 11.25" },
    { key: "b", d: "M4.75 11.25 L11.25 4.75" },
  ],
  plus: [
    { key: "a", d: "M3.25 8 L12.75 8" },
    { key: "b", d: "M8 12.75 L8 3.25" },
  ],
  check: [{ key: "tick", d: "M3.75 8.25 L6.75 11.25 L12.75 5.25" }],
} as const;

export type IconName = keyof typeof ICONS;

export type IconProps = Omit<ComponentProps<"svg">, "children"> & {
  name: IconName;
};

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
      {ICONS[name].map((s) => (
        <path key={s.key} d={s.d} className={styles.strand} />
      ))}
    </svg>
  );
}
