import { Field as BaseField } from "@base-ui/react/field";
import { AnimatePresence, animate, motion, useIsPresent } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ComponentPropsWithoutRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AutoHeight } from "./auto-height";
import { enter, exitFast, reducedFade, smooth, swap, swapIn, swapOut, swapShown, useSafeReducedMotion } from "./motion";

export type ControlSize = "sm" | "md" | "lg";

export const controlSizeClass: Record<ControlSize, string> = {
  sm: "min-h-(--efi-control-sm) rounded-(--efi-radius-control-sm) gap-1.5 efi-text-ui-sm [--pad:6px] [--radius-outer:var(--efi-radius-control-sm)]",
  md: "min-h-(--efi-control-md) rounded-(--efi-radius-control) gap-2 efi-text-ui [--pad:8px] [--radius-outer:var(--efi-radius-control)]",
  lg: "min-h-(--efi-control-lg) rounded-(--efi-radius-control) gap-2 efi-text-ui [--pad:8px] [--radius-outer:var(--efi-radius-control)]",
};

export const controlPadClass: Record<ControlSize, string> = { sm: "px-2.5", md: "px-3", lg: "px-3.5" };

export const controlClass =
  "efi-control min-w-0 flex-1 self-stretch bg-transparent text-(--efi-text) outline-none placeholder:text-(--efi-text-muted) disabled:cursor-not-allowed disabled:text-(--efi-text-disabled) disabled:placeholder:text-(--efi-text-disabled)";

export type FieldRootProps = Omit<ComponentProps<typeof BaseField.Root>, "className"> & { className?: string };

export function FieldRoot({ className = "", ...props }: FieldRootProps) {
  return (
    <BaseField.Root
      {...props}
      className={`group/field flex min-w-0 flex-col gap-1.5 ${className}`}
    />
  );
}

export type FieldLabelProps = Omit<ComponentProps<typeof BaseField.Label>, "className"> & { className?: string };

export function FieldLabel({ className = "", ...props }: FieldLabelProps) {
  return (
    <BaseField.Label
      {...props}
      className={`w-fit cursor-default efi-text-ui font-medium text-(--efi-text) group-data-disabled/field:text-(--efi-text-disabled) ${className}`}
    />
  );
}

export type FieldMessageProps = {
  description?: ReactNode;
  error?: ReactNode;
  className?: string;
};

export function FieldMessage(props: FieldMessageProps) {
  return <BaseField.Validity>{(v) => <MessageSlot {...props} validity={v} />}</BaseField.Validity>;
}

function MessageSlot({
  description,
  error,
  className = "",
  validity,
}: FieldMessageProps & { validity: BaseField.Validity.State }) {
  const reduced = useSafeReducedMotion();
  const invalid = validity.validity.valid === false;
  const errorKey = typeof error === "string" ? error : validity.errors.join("\n") || validity.error || "invalid";
  const delay = invalid && !description && !reduced ? 0.08 : 0;

  return (
    <AutoHeight fade={false} transition={{ ...smooth, delay }} className={`-mt-1.5 ${className}`} aria-live="polite">
      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          {invalid ? (
            <MessageLine key={`error:${errorKey}`} reduced={reduced} delay={delay} tone="error">
              <ErrorIcon />
              <ErrorText error={error} />
            </MessageLine>
          ) : description ? (
            <MessageLine key={typeof description === "string" ? `description:${description}` : "description"} reduced={reduced} delay={0} tone="description">
              <BaseField.Description className="min-w-0 text-pretty">{description}</BaseField.Description>
            </MessageLine>
          ) : null}
        </AnimatePresence>
      </div>
    </AutoHeight>
  );
}

function MessageLine({
  children,
  reduced,
  delay,
  tone,
  ref,
}: {
  children: ReactNode;
  reduced: boolean;
  delay: number;
  tone: "error" | "description";
  ref?: React.Ref<HTMLDivElement>;
}) {
  const present = useIsPresent();
  return (
    <motion.div
      ref={ref}
      aria-hidden={present ? undefined : true}
      initial={reduced ? { opacity: 0 } : swapIn}
      animate={reduced ? { opacity: 1 } : swapShown}
      exit={
        reduced
          ? { opacity: 0, transition: reducedFade }
          : { ...swapOut, transition: { ...swap, opacity: exitFast, filter: exitFast } }
      }
      transition={reduced ? reducedFade : { ...swap, opacity: { ...enter, delay }, filter: { ...enter, delay }, delay }}
      className={`flex w-full items-start gap-1.5 pt-1.5 efi-text-ui-sm ${
        tone === "error" ? "text-(--efi-danger-text)" : "text-(--efi-text-secondary)"
      }`}
    >
      {children}
    </motion.div>
  );
}

function ErrorText({ error }: { error?: ReactNode }) {
  const present = useIsPresent();
  const frozen = useRef<ReactNode>(null);
  return (
    <BaseField.Error
      match
      className="min-w-0 text-pretty"
      {...(error !== undefined ? { children: error } : null)}
      render={(props) => {
        if (present) frozen.current = props.children;
        return <div {...props}>{present ? props.children : frozen.current}</div>;
      }}
    />
  );
}

function ErrorIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="mt-px size-4 shrink-0 translate-y-[0.5px]">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.75v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="10.9" r="0.85" fill="currentColor" />
    </svg>
  );
}

export type FieldProps = Omit<FieldRootProps, "children"> & {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
};

export function Field({ label, description, error, children, ...props }: FieldProps) {
  return (
    <FieldRoot {...props}>
      {label !== undefined && <FieldLabel>{label}</FieldLabel>}
      {children}
      {(description !== undefined || error !== undefined || props.validate !== undefined) && (
        <FieldMessage description={description} error={error} />
      )}
    </FieldRoot>
  );
}

export type InputGroupProps = ComponentPropsWithoutRef<"div"> & {
  size?: ControlSize;
  invalid?: boolean;
  multiline?: boolean;
};

export function InputGroup({
  size = "md",
  invalid: invalidProp,
  multiline = false,
  className = "",
  onPointerDown,
  children,
  ...props
}: InputGroupProps) {
  const reduced = useSafeReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const controlInvalid = useControlInvalid(ref);
  const invalid = invalidProp ?? controlInvalid;
  useShakeOnInvalid(ref, invalid, reduced);

  const focusControl = (e: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);
    if (e.defaultPrevented || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select, button, a, [role=button], [contenteditable=true]")) return;
    const control = ref.current?.querySelector<HTMLElement>("input, textarea");
    if (!control || control.matches(":disabled")) return;
    e.preventDefault();
    control.focus();
  };

  return (
    <div
      ref={ref}
      {...props}
      data-invalid={invalid || undefined}
      onPointerDown={focusControl}
      className={`efi-input-group relative flex w-full min-w-0 cursor-text border motion-reduce:transition-none ${
        multiline ? "flex-col items-stretch" : `items-center ${controlPadClass[size]}`
      } ${controlSizeClass[size]} ${className}`}
    >
      {children}
    </div>
  );
}

function useControlInvalid(ref: React.RefObject<HTMLElement | null>) {
  const [invalid, setInvalid] = useState(false);
  useLayoutEffect(() => {
    const control = ref.current?.querySelector("input, textarea");
    if (!control) return;
    const read = () =>
      setInvalid(control.hasAttribute("data-invalid") || control.getAttribute("aria-invalid") === "true");
    read();
    const mo = new MutationObserver(read);
    mo.observe(control, { attributes: true, attributeFilter: ["data-invalid", "aria-invalid"] });
    return () => mo.disconnect();
  }, [ref]);
  return invalid;
}

export function useShakeOnInvalid(ref: React.RefObject<HTMLElement | null>, invalid: boolean, reduced: boolean) {
  const was = useRef(invalid);
  useEffect(() => {
    const turnedOn = invalid && !was.current;
    was.current = invalid;
    if (!turnedOn || reduced || !ref.current) return;
    const shake = animate(ref.current, { x: [0, -6, 5, -3, 1.5, 0] }, { duration: 0.36, ease: "easeOut" });
    return () => shake.stop();
  }, [invalid, reduced, ref]);
}

export type InputGroupAddonProps = ComponentPropsWithoutRef<"span">;

export function InputGroupAddon({ className = "", ...props }: InputGroupAddonProps) {
  return (
    <span
      {...props}
      className={`inline-flex shrink-0 items-center gap-1.5 text-(--efi-text-muted) select-none [&_svg]:size-4 [&_svg]:shrink-0 ${className}`}
    />
  );
}
