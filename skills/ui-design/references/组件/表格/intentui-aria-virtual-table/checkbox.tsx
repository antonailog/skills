import type { ComponentProps } from "react";
import {
  Checkbox as CheckboxPrimitive,
  type CheckboxProps,
} from "react-aria-components/Checkbox";
import { CheckIcon, MinusIcon } from "@heroicons/react/20/solid";
import { cn, cx } from "./primitive";

export function CheckboxField({
  className,
  ...props
}: ComponentProps<"div"> & { slot?: string }) {
  return (
    <div
      data-slot="control"
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    />
  );
}

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive
      {...props}
      className={cx(
        "group relative inline-flex cursor-pointer items-center justify-center outline-hidden",
        className,
      )}
    >
      {({ isSelected, isIndeterminate, isFocusVisible, isDisabled }) => (
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
            isSelected || isIndeterminate
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background group-hover:border-foreground/40",
            isFocusVisible && "ring-2 ring-ring ring-offset-1",
            isDisabled && "opacity-50",
          )}
        >
          {isIndeterminate ? (
            <MinusIcon className="size-3.5" aria-hidden />
          ) : isSelected ? (
            <CheckIcon className="size-3.5" aria-hidden />
          ) : null}
        </span>
      )}
    </CheckboxPrimitive>
  );
}
