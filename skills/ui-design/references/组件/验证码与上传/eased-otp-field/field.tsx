"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { AnimatePresence, animate, motion, useIsPresent } from "motion/react";
import {
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { AutoHeight } from "./auto-height";
import {
  enter,
  exitFast,
  reducedFade,
  smooth,
  swap,
  swapIn,
  swapOut,
  swapShown,
  useSafeReducedMotion,
} from "./motion";

export type FieldRootProps = Omit<
  ComponentProps<typeof BaseField.Root>,
  "className"
> & { className?: string };

export function FieldRoot({ className = "", ...props }: FieldRootProps) {
  return (
    <BaseField.Root
      {...props}
      className={`group/field flex min-w-0 flex-col gap-1.5 ${className}`}
    />
  );
}

export type FieldLabelProps = Omit<
  ComponentProps<typeof BaseField.Label>,
  "className"
> & { className?: string };

export function FieldLabel({ className = "", ...props }: FieldLabelProps) {
  return (
    <BaseField.Label
      {...props}
      className={`w-fit cursor-default text-sm leading-5 font-medium text-foreground group-data-disabled/field:text-muted-foreground/45 ${className}`}
    />
  );
}

export type FieldMessageProps = {
  description?: ReactNode;
  error?: ReactNode;
  className?: string;
};

export function FieldMessage(props: FieldMessageProps) {
  return (
    <BaseField.Validity>
      {(v) => <MessageSlot {...props} validity={v} />}
    </BaseField.Validity>
  );
}

function MessageSlot({
  description,
  error,
  className = "",
  validity,
}: FieldMessageProps & { validity: BaseField.Validity.State }) {
  const reduced = useSafeReducedMotion();
  const invalid = validity.validity.valid === false || Boolean(error);
  const errorKey =
    typeof error === "string"
      ? error
      : validity.errors.join("\n") || validity.error || "invalid";
  const delay = invalid && !description && !reduced ? 0.08 : 0;

  return (
    <AutoHeight
      fade={false}
      transition={{ ...smooth, delay }}
      className={`-mt-1.5 ${className}`}
      aria-live="polite"
    >
      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          {invalid ? (
            <MessageLine
              key={`error:${errorKey}`}
              reduced={reduced}
              delay={delay}
              tone="error"
            >
              <ErrorIcon />
              <ErrorText error={error} />
            </MessageLine>
          ) : description ? (
            <MessageLine
              key={
                typeof description === "string"
                  ? `description:${description}`
                  : "description"
              }
              reduced={reduced}
              delay={0}
              tone="description"
            >
              <BaseField.Description className="min-w-0 text-pretty">
                {description}
              </BaseField.Description>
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
          : {
              ...swapOut,
              transition: { ...swap, opacity: exitFast, filter: exitFast },
            }
      }
      transition={
        reduced
          ? reducedFade
          : {
              ...swap,
              opacity: { ...enter, delay },
              filter: { ...enter, delay },
              delay,
            }
      }
      className={`flex w-full items-start gap-1.5 pt-1.5 text-[13px] leading-[18px] ${
        tone === "error" ? "text-destructive" : "text-muted-foreground"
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
        return (
          <div {...props}>{present ? props.children : frozen.current}</div>
        );
      }}
    />
  );
}

function ErrorIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className="mt-px size-4 shrink-0 translate-y-[0.5px]"
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 4.75v3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="10.9" r="0.85" fill="currentColor" />
    </svg>
  );
}

export function useShakeOnInvalid(
  ref: React.RefObject<HTMLElement | null>,
  invalid: boolean,
  reduced: boolean,
) {
  const was = useRef(invalid);
  useEffect(() => {
    const turnedOn = invalid && !was.current;
    was.current = invalid;
    if (!turnedOn || reduced || !ref.current) return;
    const shake = animate(
      ref.current,
      { x: [0, -6, 5, -3, 1.5, 0] },
      { duration: 0.36, ease: "easeOut" },
    );
    return () => shake.stop();
  }, [invalid, reduced, ref]);
}

export function Field({
  label,
  description,
  error,
  children,
  className = "",
}: {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <FieldRoot invalid={Boolean(error)} className={className}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {children}
      <FieldMessage description={description} error={error} />
    </FieldRoot>
  );
}
