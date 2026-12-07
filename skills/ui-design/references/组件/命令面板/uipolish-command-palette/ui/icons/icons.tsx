// 移植：原作 icons.tsx 是会在图标之间做笔画形变的 Icon（42KB），命令面板和它的演示只用到 search / plus / send / duplicate 四个静态图标，
// 这里只保留这四个的笔画（路径照原文），渲染方式同原作首帧（viewBox 16、非缩放描边）。
import type { ComponentProps } from "react";
import styles from "./icons.module.css";

const BACK_SHEET = "M9.25 2.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9.25";
const SHEET = "M5.76 5.76 C5.43 6.09 5.25 6.54 5.25 7 L5.25 11.5 C5.25 12.47 6.03 13.25 7 13.25 L11.5 13.25";
const RIM = "M5.76 5.76A1.75 1.75 0 0 1 7 5.25H11.5A1.75 1.75 0 0 1 13.25 7V11.5A1.75 1.75 0 0 1 11.5 13.25";

const ICONS = {
  search: ["M11.75 7.25a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0", "M10.5 10.5 L13.25 13.25"],
  plus: ["M3.25 8 L12.75 8", "M8 12.75 L8 3.25"],
  send: ["M8 3.25 L8 12.75", "M8 3.25 L3.75 7.5", "M8 3.25 L12.25 7.5"],
  duplicate: [BACK_SHEET, SHEET, RIM, "M9.25 7.5v3.5M7.5 9.25h3.5"],
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className, ...props }: { name: IconName } & Omit<ComponentProps<"svg">, "name">) {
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
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
