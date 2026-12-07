"use client";

import { useRef, type CSSProperties, type Ref } from "react";
import { cn } from "@/lib/utils";
import { useActive, useComposedRef } from "./runtime";
import styles from "./spinner.module.css";

const PX = {
  sm: "var(--pui-icon-sm)",
  md: "var(--pui-icon-md)",
  lg: "var(--pui-icon-lg)",
} as const;

export function Spinner({
  state = "loading",
  size = "md",
  label = "Loading",
  delay = 0,
  className,
  style,
  ref,
}: {
  state?: "loading" | "success" | "error";
  size?: "sm" | "md" | "lg";
  label?: string;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const attach = useComposedRef(host, ref);
  const active = useActive(host);
  const box = PX[size];
  const done = state !== "loading";

  return (
    <span
      ref={attach}
      data-slot="spinner"
      data-state={state}
      data-delay={delay > 0 && state === "loading" ? "" : undefined}
      role={done ? "img" : "status"}
      aria-label={state === "success" ? "Done" : state === "error" ? "Failed" : label}
      className={cn(
        styles.root,
        "relative inline-grid shrink-0 place-items-center",
        className,
      )}
      style={
        {
          width: box,
          height: box,
          color:
            state === "success"
              ? "var(--pui-success)"
              : state === "error"
                ? "var(--pui-danger)"
                : "var(--pui-ink-2)",
          "--_delay": `${delay}ms`,
          ...style,
        } as CSSProperties
      }
    >
      <svg
        viewBox="0 0 24 24"
        width="100%"
        height="100%"
        fill="none"
        aria-hidden="true"
        data-state={state}
        data-paused={active ? undefined : ""}
        className={styles.svg}
      >
        <circle
          className={styles.track}
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeWidth="2.5"
        />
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
          <path
            className={styles.mark}
            d="M7.5 12.5l3 3 6-6.5"
            pathLength={1}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {state === "error" && (
          <path
            className={styles.mark}
            d="M8.5 8.5l7 7M15.5 8.5l-7 7"
            pathLength={1}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    </span>
  );
}
