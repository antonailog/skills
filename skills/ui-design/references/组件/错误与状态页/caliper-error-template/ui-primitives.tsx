import { Slot } from "radix-ui";
import {
  Check,
  CircleAlert,
  CircleCheck,
  Copy,
  LoaderCircle,
} from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-block max-w-full text-sm leading-5 font-medium [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  );
}

const sizes = {
  sm: "h-8 gap-1.5 rounded-full px-3 text-[13px]",
  md: "h-[var(--control-height)] gap-2 rounded-full px-3.5 text-sm",
  lg: "h-11 gap-2 rounded-full px-[18px] text-[15px]",
  icon: "size-[var(--control-height)] rounded-full p-0",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "default" | "secondary" | "ghost" | "destructive";
  size?: keyof typeof sizes;
  asChild?: boolean;
  loading?: boolean;
  feedbackKey?: string;
};

export function Button({
  className,
  variant = "default",
  size = "md",
  asChild = false,
  loading = false,
  feedbackKey,
  disabled,
  "aria-disabled": ariaDisabled,
  children,
  onClick,
  onClickCapture,
  tabIndex,
  type = "button",
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  const nativeDisabled = Boolean(disabled);
  const blocked =
    nativeDisabled ||
    loading ||
    ariaDisabled === true ||
    ariaDisabled === "true";

  return (
    <Component
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? undefined : type}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap border border-transparent font-medium tracking-[-0.006em] outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none aria-disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        sizes[size],
        className,
      )}
      disabled={asChild ? undefined : nativeDisabled}
      aria-disabled={nativeDisabled || ariaDisabled ? true : undefined}
      aria-busy={loading || undefined}
      tabIndex={asChild && nativeDisabled ? -1 : tabIndex}
      {...props}
      onKeyDown={(event) => {
        if (blocked && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
        }
        props.onKeyDown?.(event);
      }}
      onClickCapture={(event) => {
        if (blocked) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      onClick={onClick}
    >
      {loading && asChild && (
        <LoaderCircle data-slot="loading-indicator" aria-hidden="true" />
      )}
      {loading && !asChild && feedbackKey === undefined && (
        <span data-slot="button-busy" aria-hidden="true">
          <LoaderCircle data-slot="loading-indicator" />
        </span>
      )}
      <Slot.Slottable>
        {loading && !asChild && feedbackKey === undefined ? (
          <span data-slot="button-label" data-hidden="true">
            {children}
          </span>
        ) : feedbackKey !== undefined && !asChild ? (
          <ButtonFeedback stateKey={feedbackKey}>
            {loading && (
              <LoaderCircle data-slot="loading-indicator" aria-hidden="true" />
            )}
            {children}
          </ButtonFeedback>
        ) : (
          children
        )}
      </Slot.Slottable>
    </Component>
  );
}

function ButtonFeedback({
  stateKey,
  children,
}: {
  stateKey: string;
  children: ReactNode;
}) {
  const content = useRef<HTMLSpanElement>(null);
  const [initialKey] = useState(stateKey);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;
    const measure = () => setWidth(element.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [stateKey]);
  return (
    <span data-slot="button-feedback" style={{ width }}>
      <span
        key={stateKey}
        ref={content}
        data-slot="button-feedback-label"
        data-enter={stateKey !== initialKey}
      >
        {children}
      </span>
    </span>
  );
}

export function shortenValue(value: string, head = 10, tail = 4) {
  return value.length <= head + tail + 1
    ? value
    : `${value.slice(0, head)}…${value.slice(-tail)}`;
}

async function writeClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

export function CopyButton({
  value,
  label,
  display,
  iconOnly = false,
  variant = "secondary",
  size = "sm",
  resetAfterMs = 1800,
  onCopy,
  className,
  children,
}: {
  value: string;
  label: string;
  display?: string;
  iconOnly?: boolean;
  variant?: ButtonProps["variant"];
  size?: Exclude<ButtonProps["size"], "icon">;
  resetAfterMs?: number;
  onCopy?: (ok: boolean) => void;
  className?: string;
  children?: ReactNode;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const fallback = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), resetAfterMs);
    return () => clearTimeout(timer);
  }, [state, resetAfterMs]);

  useEffect(() => {
    if (state === "failed") fallback.current?.select();
  }, [state]);

  async function copy() {
    const ok = await writeClipboard(value);
    setState(ok ? "copied" : "failed");
    onCopy?.(ok);
  }

  const copied = state === "copied";
  const iconClass = {
    sm: "size-8 rounded-[var(--radius-control)]",
    md: undefined,
    lg: "size-11 rounded-[var(--radius-touch)]",
  }[size];

  return (
    <span
      data-slot="copy-button"
      className={cn("relative inline-flex", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && state !== "idle") setState("idle");
      }}
    >
      <span
        data-slot="copy-ticket"
        data-state={state}
        role={state === "failed" ? "alert" : "status"}
        aria-live={state === "failed" ? "assertive" : "polite"}
      >
        {copied && (
          <span data-slot="copy-ticket-body">
            <Check aria-hidden="true" />
            Copied{" "}
            <span className="font-mono text-[11px] opacity-75">
              {display ?? shortenValue(value)}
            </span>
          </span>
        )}
        {state === "failed" && (
          <span data-slot="copy-ticket-body" data-tone="error">
            <span>
              Couldn&apos;t copy. The browser blocked the clipboard; press ⌘C or
              Ctrl+C.
            </span>
            <input
              ref={fallback}
              readOnly
              value={value}
              aria-label={`${label}: value to copy by hand`}
              onBlur={() => setState("idle")}
              className="w-full rounded-[6px] bg-background px-2 py-1 font-mono text-xs text-foreground outline-none"
            />
          </span>
        )}
      </span>
      <Button
        variant={variant}
        size={iconOnly ? "icon" : size}
        aria-label={label}
        data-copied={copied}
        className={iconOnly ? iconClass : undefined}
        onClick={copy}
      >
        <span data-slot="copy-icon" data-copied={copied} aria-hidden="true">
          <Copy />
          <Check />
        </span>
        {!iconOnly && (
          <span data-slot="action-labels">
            <span data-slot="action-label" data-active={!copied}>
              {children ?? "Copy"}
            </span>
            <span data-slot="action-label" data-active={copied}>
              Copied
            </span>
          </span>
        )}
      </Button>
    </span>
  );
}

const fieldText =
  "w-full min-w-0 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm";

export type InputProps = ComponentProps<"input"> & {
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function Input({ className, leading, trailing, ...props }: InputProps) {
  if (leading === undefined && trailing === undefined) {
    return (
      <input
        data-slot="input"
        className={cn(
          "flex h-[var(--control-height)] rounded-[var(--radius-button)] px-3",
          fieldText,
          className,
        )}
        {...props}
      />
    );
  }
  return (
    <span
      data-slot="input-group"
      data-disabled={props.disabled || undefined}
      data-invalid={
        props["aria-invalid"] === true ||
        props["aria-invalid"] === "true" ||
        undefined
      }
      data-readonly={props.readOnly || undefined}
      className={cn(
        "flex h-[var(--control-height)] w-full min-w-0 items-center gap-2 rounded-[var(--radius-button)] px-3",
        className,
      )}
    >
      {leading !== undefined && <span data-slot="input-affix">{leading}</span>}
      <input
        data-slot="input-bare"
        className={cn("h-full flex-1 bg-transparent", fieldText)}
        {...props}
      />
      {trailing !== undefined && (
        <span data-slot="input-trailing">{trailing}</span>
      )}
    </span>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "block max-h-[200px] min-h-[76px] w-full min-w-0 resize-none rounded-[var(--radius-button)] px-3 py-[9px] text-base leading-[22px] text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm md:leading-[22px]",
        className,
      )}
      {...props}
    />
  );
}

export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
};

export function Field({
  label,
  description,
  error,
  status,
  statusTone = "pending",
  count,
  required,
  optional,
  action,
  className,
  children,
}: {
  label: string;
  description?: ReactNode;
  error?: string;
  status?: string;
  statusTone?: "pending" | "success";
  count?: string;
  required?: boolean;
  optional?: boolean;
  action?: ReactNode;
  className?: string;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  const message = `${id}-message`;
  const hasMessage = Boolean(error || status || description || count);
  const tone = error ? "error" : status ? statusTone : "hint";
  return (
    <div data-slot="field" className={cn("grid gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>
          {label}
          {optional && (
            <span className="ml-1 font-normal text-muted-foreground">
              (optional)
            </span>
          )}
        </Label>
        {action}
      </div>
      {children({
        id,
        "aria-describedby": hasMessage ? message : undefined,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}
      <p
        id={message}
        data-slot="field-message"
        data-tone={tone}
        aria-live={error ? "assertive" : "polite"}
        role={error ? "alert" : undefined}
      >
        {tone === "error" && <CircleAlert aria-hidden="true" />}
        {tone === "success" && <CircleCheck aria-hidden="true" />}
        {tone === "pending" && (
          <LoaderCircle data-slot="loading-indicator" aria-hidden="true" />
        )}
        <span data-slot="field-error" className="min-w-0 flex-1">
          {error ?? status ?? description}
        </span>
        {count && <span data-slot="field-count">{count}</span>}
      </p>
    </div>
  );
}
