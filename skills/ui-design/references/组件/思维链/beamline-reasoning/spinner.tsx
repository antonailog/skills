// 原作 components/spinner：去掉 defaults/i18n/useActive，只留 loading/success/error 三态
import { type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./hooks";
import styles from "./spinner.module.css";

const PX = { sm: "var(--pui-icon-sm)", md: "var(--pui-icon-md)", lg: "var(--pui-icon-lg)" } as const;

export function Spinner({
  state = "loading",
  size = "md",
  label = "Loading",
  className,
}: {
  state?: "loading" | "success" | "error";
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const box = PX[size];
  const done = state !== "loading";
  const tone = state === "success" ? "text-(--pui-green)" : state === "error" ? "text-(--pui-red)" : "text-(--pui-ink-2)";
  return (
    <span
      data-slot="spinner"
      data-state={state}
      role={done ? "img" : "status"}
      aria-label={state === "success" ? "Done" : state === "error" ? "Failed" : label}
      className={cn(styles.root, "relative inline-grid shrink-0 place-items-center", tone, className)}
      style={{ width: box, height: box } as CSSProperties}
    >
      <svg
        viewBox="0 0 24 24"
        width="100%"
        height="100%"
        fill="none"
        aria-hidden="true"
        data-state={state}
        data-reduced={reduced ? "" : undefined}
        className={styles.svg}
      >
        <circle className={styles.track} cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.5" />
        <circle
          className={styles.arc}
          cx="12"
          cy="12"
          r="9.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          transform="rotate(-90 12 12)"
        />
        {state === "success" && (
          <path className={styles.mark} d="M7.5 12.5l3 3 6-6.5" pathLength={1} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {state === "error" && (
          <path className={styles.mark} d="M8.5 8.5l7 7M15.5 8.5l-7 7" pathLength={1} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}
