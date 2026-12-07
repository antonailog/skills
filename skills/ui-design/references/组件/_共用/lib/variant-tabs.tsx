import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** 候选页统一的变体切换条：各候选 Demo 顶部与主筛选条共用，带弹簧滑块 */
export function VariantTabs<T extends string>({
  items,
  value,
  onChange,
  className,
  ariaLabel = "变体",
}: {
  items: readonly { key: T; label: string; count?: number }[];
  value: string;
  onChange: (key: T) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-neutral-300/90 bg-neutral-100/90 p-0.5 shadow-xs dark:border-neutral-700 dark:bg-neutral-800/90",
        className,
      )}
    >
      {items.map((x) => {
        const active = x.key === value;
        return (
          <button
            key={x.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(x.key)}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors select-none",
              active
                ? "text-white dark:text-neutral-950"
                : "text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white",
            )}
          >
            {active && (
              <motion.span
                layoutId={`vtabs-${id}`}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-[6px] bg-neutral-900 shadow-xs dark:bg-white"
              />
            )}
            <span className="relative z-10">{x.label}</span>
            {typeof x.count === "number" && (
              <span
                className={cn(
                  "relative z-10 rounded-full px-1.5 py-0.2 text-[11px] leading-4 tabular-nums transition-colors",
                  active
                    ? "bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900"
                    : "bg-neutral-200/90 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300",
                )}
              >
                {x.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
