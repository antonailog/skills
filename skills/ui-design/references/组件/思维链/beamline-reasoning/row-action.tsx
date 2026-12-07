import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";
import styles from "./row-action.module.css";

export interface RowActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  current?: boolean;
  tone?: "accent" | "neutral";
  plate?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** A row pressed as a whole (a list item, a table's record, a disclosure header); its content is the caller's layout. */
export function RowAction({ current, tone = "accent", plate = true, type = "button", className, ref, ...props }: RowActionProps) {
  return (
    <button
      ref={ref}
      type={type}
      data-plate={plate ? "" : undefined}
      data-current={current ? "" : undefined}
      data-tone={tone === "neutral" ? "neutral" : undefined}
      className={cn(styles.root, className)}
      {...props}
    />
  );
}
