import React, { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface RatingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  lowLabel?: string;
  highLabel?: string;
  readOnly?: boolean;
  disabled?: boolean;
}

export function Rating03({
  value,
  defaultValue,
  onValueChange,
  max = 10,
  lowLabel = "Extremely difficult",
  highLabel = "Extremely easy",
  readOnly = false,
  disabled = false,
  className,
  ...props
}: RatingProps) {
  const name = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const isInteractive = !readOnly && !disabled;

  const commitValue = (next: number) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>

      <div
        role="radiogroup"
        aria-label={`Rating: ${currentValue ?? "none"} out of ${max}`}
        aria-disabled={disabled || undefined}
        className={cn(
          "flex items-center justify-between gap-1",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        {Array.from({ length: max + 1 }, (_, index) => {
          const isSelected = currentValue === index;

          return (
            <label
              key={index}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <span className="text-sm text-muted-foreground tabular-nums">{index}</span>
              <input
                type="radio"
                name={name}
                value={index}
                checked={isSelected}
                disabled={disabled}
                readOnly={readOnly}
                onChange={() => isInteractive && commitValue(index)}
                aria-label={`${index} out of ${max}`}
                className={cn(
                  "size-5 shrink-0 appearance-none rounded-full border-2 border-muted-foreground/40 transition-colors",
                  "checked:border-emerald-600 checked:bg-emerald-600",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isInteractive && "cursor-pointer hover:border-emerald-600/70",
                )}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
