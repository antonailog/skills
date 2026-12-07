// Eased Segmented control used in original prose-demo.tsx (MIT)
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";
import { Indicator, IndicatorGroup } from "./indicator";

export type SegmentedOption<V extends string> = {
  value: V;
  label?: ReactNode;
  icon?: ReactNode;
  "aria-label"?: string;
  disabled?: boolean;
};

export type SegmentedProps<V extends string> = {
  options: readonly SegmentedOption<V>[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  size?: "sm" | "md";
  fullWidth?: boolean;
  name?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

const SIZES = {
  sm: {
    track:
      "h-(--ep-control-sm) rounded-(--ep-radius-control-sm) [--radius-outer:var(--ep-radius-control-sm)]",
    item: "gap-1.5 px-3 text-[0.8125rem]/[1.4] tracking-[-0.003em]",
    icon: "px-2",
  },
  md: {
    track:
      "h-(--ep-control-md) rounded-(--ep-radius-control) [--radius-outer:var(--ep-radius-control)]",
    item: "gap-2 px-3.5 text-[0.875rem]/[1.45] tracking-[-0.006em]",
    icon: "px-2.5",
  },
} as const;

export function Segmented<V extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size = "sm",
  fullWidth = false,
  name,
  disabled,
  className = "",
  ...aria
}: SegmentedProps<V>) {
  const s = SIZES[size];
  return (
    <RadioGroup<V>
      value={value}
      defaultValue={
        value === undefined ? (defaultValue ?? options[0]?.value) : undefined
      }
      onValueChange={(next) => onValueChange?.(next)}
      name={name}
      disabled={disabled}
      {...aria}
      className={`${fullWidth ? "flex w-full" : "inline-flex"} shrink-0 items-stretch border border-(--ep-line-subtle) bg-(--ep-surface-sunken) p-0.5 [--border-w:1px] [--pad:2px] ${s.track} ${className}`}
    >
      <IndicatorGroup>
        {options.map((option) => (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-label={option["aria-label"]}
            nativeButton
            render={(props, state) => (
              <button type="button" {...props}>
                {state.checked && (
                  <Indicator className="inset-0 eased-prose-radius-nested bg-(--ep-surface-raised) shadow-(--ep-shadow-thumb)" />
                )}
                {option.icon && (
                  <span className="relative z-1 flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
                    {option.icon}
                  </span>
                )}
                {option.label !== undefined && (
                  <span className="relative z-1 truncate">{option.label}</span>
                )}
              </button>
            )}
            className={(state) =>
              `relative flex min-w-0 items-center justify-center font-medium whitespace-nowrap eased-prose-radius-nested select-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-(--ep-ease-standard) eased-prose-focus-ring ${
                option.label === undefined ? s.icon : s.item
              } ${fullWidth ? "flex-1" : ""} ${
                state.disabled
                  ? "cursor-not-allowed text-(--ep-text-disabled)"
                  : state.checked
                    ? "cursor-default text-(--ep-text)"
                    : "cursor-pointer text-(--ep-text-muted) hover:text-(--ep-text-secondary)"
              }`
            }
          />
        ))}
      </IndicatorGroup>
    </RadioGroup>
  );
}
