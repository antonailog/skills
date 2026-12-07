import type { ComponentProps } from "react";
import { Label as RadixLabel } from "radix-ui";
import { cn } from "@/lib/utils";
import { labelEnglish, useMessages } from "./runtime";

export interface LabelProps extends ComponentProps<typeof RadixLabel.Root> {
  required?: boolean;
  requiredOnControl?: boolean;
}

export function Label({
  required = false,
  requiredOnControl = false,
  className,
  children,
  ...props
}: LabelProps) {
  const i18n = useMessages(labelEnglish);

  return (
    <RadixLabel.Root
      data-slot="label"
      {...props}
      className={cn(
        "inline-flex items-center gap-[var(--pui-space-1)] text-sm leading-tight font-medium text-(--pui-ink) select-none",
        className,
      )}
    >
      {children}
      {required && (
        <>
          <span aria-hidden className="text-(--pui-red)">
            *
          </span>
          {!requiredOnControl && <span className="sr-only">{i18n("required")}</span>}
        </>
      )}
    </RadixLabel.Root>
  );
}
