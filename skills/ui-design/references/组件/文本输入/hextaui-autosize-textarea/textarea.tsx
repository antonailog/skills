import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useAutosize } from "./use-autosize";
import { useComposedRef } from "./use-composed-ref";
import { useInvalidShake } from "./use-invalid-shake";

const inputVariants = cva(
  "w-full min-w-0 rounded-md border border-input bg-background text-sm text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-10 px-3.5 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

function clampRows(value: number | undefined, fallback: number) {
  const rows = Math.floor(Number(value));
  return Number.isFinite(rows) ? Math.min(100, Math.max(1, rows)) : fallback;
}

type TextareaProps = Omit<React.ComponentProps<"textarea">, "rows"> & {
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  submitOnShortcut?: boolean;
  shake?: boolean;
};

function Textarea({
  className,
  autoResize = true,
  minRows = 3,
  maxRows = 10,
  submitOnShortcut = false,
  shake = true,
  onKeyDown,
  ref,
  ...props
}: TextareaProps) {
  const [textareaRef, setRef] = useComposedRef<HTMLTextAreaElement>(ref);
  const min = clampRows(minRows, 3);
  const max = Math.max(min, clampRows(maxRows, 10));

  React.useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    textarea.style.setProperty("--textarea-min-rows", String(min));
    textarea.style.setProperty("--textarea-max-rows", String(max));
  }, [textareaRef, min, max]);

  useAutosize(textareaRef, autoResize, props.value);
  useInvalidShake(textareaRef, shake);

  return (
    <InputPrimitive
      data-slot="textarea"
      data-autoresize={autoResize ? "" : undefined}
      render={<textarea ref={setRef} rows={min} />}
      className={cn(
        inputVariants({ size: null }),
        "block min-h-[calc(var(--textarea-min-rows,3)*1lh+1rem)] px-3 py-2 leading-5 wrap-break-word not-data-autoresize:resize-y data-autoresize:max-h-[calc(var(--textarea-max-rows,10)*1lh+1rem)] data-autoresize:resize-none data-autoresize:overflow-y-hidden",
        className,
      )}
      onKeyDown={(event) => {
        const keyEvent =
          event as unknown as React.KeyboardEvent<HTMLTextAreaElement>;
        onKeyDown?.(keyEvent);
        if (
          submitOnShortcut &&
          !keyEvent.defaultPrevented &&
          keyEvent.key === "Enter" &&
          (keyEvent.metaKey || keyEvent.ctrlKey) &&
          !keyEvent.nativeEvent.isComposing
        ) {
          const form = keyEvent.currentTarget.form;
          if (form) {
            keyEvent.preventDefault();
            form.requestSubmit();
          }
        }
      }}
      {...(props as InputPrimitive.Props)}
    />
  );
}

export { Textarea };
export type { TextareaProps };
