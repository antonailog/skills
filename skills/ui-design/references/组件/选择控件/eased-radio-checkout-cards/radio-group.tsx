"use client";

import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId, type ReactNode } from "react";
import { Indicator, IndicatorGroup } from "./indicator";

type GroupProps<V extends string> = {
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  children: ReactNode;
};

export type RadioGroupProps<V extends string> = GroupProps<V>;

export function RadioGroup<V extends string>({
  className = "",
  onValueChange,
  children,
  ...props
}: RadioGroupProps<V>) {
  return (
    <BaseRadioGroup<V>
      {...props}
      onValueChange={(v) => onValueChange?.(v)}
      className={`flex flex-col gap-1 ${className}`}
    >
      {children}
    </BaseRadioGroup>
  );
}

function RadioControl({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`eased-radio-checkout-cards-control flex size-4 shrink-0 items-center justify-center rounded-full border border-(--eased-rg-line-strong) bg-(--eased-rg-surface) group-data-checked:border-(--eased-rg-brand) group-data-checked:bg-(--eased-rg-brand) group-data-disabled:border-(--eased-rg-line) group-data-disabled:bg-(--eased-rg-surface-sunken) ${className}`}
    >
      <span className="eased-radio-checkout-cards-dot size-1.5 rounded-full bg-(--eased-rg-text-on-brand) group-data-disabled:bg-(--eased-rg-text-disabled)" />
    </span>
  );
}

export type RadioProps<V extends string> = {
  value: V;
  children: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function Radio<V extends string>({
  value,
  children,
  description,
  disabled,
  className = "",
}: RadioProps<V>) {
  const id = useId();
  return (
    <BaseRadio.Root
      value={value}
      disabled={disabled}
      aria-labelledby={`${id}-label`}
      aria-describedby={description ? `${id}-desc` : undefined}
      className={(state) =>
        `eased-radio-checkout-cards-item eased-radio-checkout-cards-focus-ring group flex min-w-0 items-start gap-2.5 rounded-(--eased-rg-radius-control-xs) py-1.5 text-left select-none ${
          state.disabled ? "cursor-not-allowed" : "cursor-pointer"
        } ${className}`
      }
    >
      <span className="flex h-5 items-center">
        <RadioControl />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          id={`${id}-label`}
          className="eased-radio-checkout-cards-text-ui text-(--eased-rg-text) group-data-disabled:text-(--eased-rg-text-disabled)"
        >
          {children}
        </span>
        {description && (
          <span
            id={`${id}-desc`}
            className="eased-radio-checkout-cards-text-ui-sm text-(--eased-rg-text-muted) text-pretty"
          >
            {description}
          </span>
        )}
      </span>
    </BaseRadio.Root>
  );
}

export type RadioCardsProps<V extends string> = GroupProps<V> & {
  columns?: 1 | 2 | 3;
};

const COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 @min-[22rem]:grid-cols-2",
  3: "grid-cols-1 @min-[30rem]:grid-cols-3",
} as const;

export function RadioCards<V extends string>({
  className = "",
  columns = 1,
  onValueChange,
  children,
  ...props
}: RadioCardsProps<V>) {
  return (
    <div className="@container w-full min-w-0">
      <BaseRadioGroup<V>
        {...props}
        onValueChange={(v) => onValueChange?.(v)}
        className={`isolate grid auto-rows-fr gap-2 ${COLUMNS[columns]} ${className}`}
      >
        <IndicatorGroup>{children}</IndicatorGroup>
      </BaseRadioGroup>
    </div>
  );
}

export type RadioCardProps<V extends string> = {
  value: V;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function RadioCard<V extends string>({
  value,
  title,
  description,
  meta,
  icon,
  disabled,
  className = "",
}: RadioCardProps<V>) {
  const id = useId();
  return (
    <BaseRadio.Root
      value={value}
      disabled={disabled}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      render={(htmlProps, state) => (
        <span {...htmlProps}>
          {state.checked && (
            <Indicator className="-inset-px z-1 rounded-[calc(var(--eased-rg-radius-control)+1px)] border border-(--eased-rg-brand-line) bg-(--eased-rg-brand-subtle)" />
          )}
          <span className="relative z-2 flex min-w-0 items-start gap-2.5">
            {icon && (
              <span className="flex h-5 shrink-0 items-center text-(--eased-rg-text-secondary) [&_svg]:size-4">
                {icon}
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex min-w-0 items-baseline gap-2">
                <span
                  id={`${id}-title`}
                  className="eased-radio-checkout-cards-text-ui min-w-0 flex-1 truncate font-medium text-(--eased-rg-text) group-data-disabled:text-(--eased-rg-text-disabled)"
                >
                  {title}
                </span>
                {meta && (
                  <span className="eased-radio-checkout-cards-text-ui-sm shrink-0 tabular-nums text-(--eased-rg-text-secondary)">
                    {meta}
                  </span>
                )}
              </span>
              {description && (
                <span
                  id={`${id}-desc`}
                  className="eased-radio-checkout-cards-text-ui-sm text-(--eased-rg-text-muted) text-pretty"
                >
                  {description}
                </span>
              )}
            </span>
            <span className="flex h-5 items-center">
              <RadioControl />
            </span>
          </span>
        </span>
      )}
      className={(state) =>
        `eased-radio-checkout-cards-item eased-radio-checkout-cards-card eased-radio-checkout-cards-focus-ring group relative flex min-w-0 flex-col justify-center rounded-(--eased-rg-radius-control) border border-(--eased-rg-line-subtle) bg-(--eased-rg-surface) p-3 text-left select-none ${
          state.disabled
            ? "cursor-not-allowed bg-(--eased-rg-surface-sunken)"
            : state.checked
              ? "cursor-default"
              : "cursor-pointer"
        } ${className}`
      }
    />
  );
}
