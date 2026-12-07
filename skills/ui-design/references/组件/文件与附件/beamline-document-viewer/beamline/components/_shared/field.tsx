"use client";
import { useMessages } from "../../runtime/localization";
import { english } from "./messages";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type TransitionEvent,
} from "react";
import { AlertCircle, CircleCheck } from "lucide-react";
import { Label } from "../label/label";
import { Spinner } from "../spinner/spinner";
import { cn } from "../../lib/utils";
import styles from "./field.module.css";

export type FieldSize = "sm" | "md" | "lg";
export type FieldClassNames = Partial<
  Record<"root" | "label" | "frame" | "leading" | "trailing" | "description" | "error" | "success" | "aside", string>
>;

export interface FieldOptions {
  /** Visible label, also the accessible name. */
  label?: ReactNode;
  /** Keep the label for assistive tech only (dense rows, toolbars). */
  hideLabel?: boolean;
  /** One line of help under the control. */
  description?: ReactNode;
  /** The problem and its fix; replaces the description and marks the control invalid. */
  error?: ReactNode;
  /** The confirmation that the value works ("@mira is available"): replaces the description, with a check. */
  success?: ReactNode;
  required?: boolean;
  size?: FieldSize;
}

/** Ids and aria wiring for one field: the control gets these spread onto it. */
export function useFieldIds(
  id?: string,
  { description, error, success }: Pick<FieldOptions, "description" | "error" | "success"> = {},
) {
  const auto = useId();
  const controlId = id ?? `field-${auto}`;
  // the line under the field is one of three, and the control points at whichever is there
  const descriptionId = (success || description) && !error ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return {
    controlId,
    descriptionId,
    errorId,
    aria: {
      id: controlId,
      "aria-describedby": [descriptionId, errorId].filter(Boolean).join(" ") || undefined,
      "aria-invalid": error ? true : undefined,
      "aria-errormessage": errorId,
    },
  };
}

/** Label above (with an optional aside at the end of its row: a counter, a link), control frame, then the message. */
export function Field({
  label,
  hideLabel,
  description,
  error,
  success,
  required,
  controlId,
  descriptionId,
  errorId,
  aside,
  className,
  classNames,
  style,
  slot = "field",
  requiredOnControl,
  children,
}: FieldOptions & {
  controlId: string;
  descriptionId?: string;
  errorId?: string;
  /** At the end of the label's row: a character count, "Forgot password?", "Optional". */
  aside?: ReactNode;
  className?: string;
  classNames?: FieldClassNames;
  style?: CSSProperties;
  slot?: string;
  /** The control carries `required` itself, so the label does not repeat it in the control's name. */
  requiredOnControl?: boolean;
  children: ReactNode;
}) {
  const labelNode = label != null && (
    <Label
      htmlFor={controlId}
      required={required}
      requiredOnControl={requiredOnControl}
      className={cn("text-label", hideLabel && "sr-only", classNames?.label)}
    >
      {label}
    </Label>
  );
  return (
    <div
      data-slot={slot}
      data-invalid={error ? "" : undefined}
      style={style}
      className={cn(styles.field, aside != null && "reveal-host", classNames?.root, className)}
    >
      {aside != null ? (
        <div data-slot="field-label-row" className={styles.labelRow}>
          {labelNode}
          <span data-slot="field-aside" className={cn(styles.aside, classNames?.aside)}>
            {aside}
          </span>
        </div>
      ) : (
        labelNode
      )}
      {children}
      <FieldMessage
        error={error}
        success={success}
        description={description}
        errorId={errorId}
        descriptionId={descriptionId}
        classNames={classNames}
      />
    </div>
  );
}

type Tone = "error" | "success" | "description";
interface Line {
  key: string;
  tone: Tone;
  content: ReactNode;
}
const ICON = { error: AlertCircle, success: CircleCheck } as const;

/**
 * The line under a field: its problem when there is one, else its confirmation, else its help. Shared by every field
 * and choice group. A change of line keeps its path: the new line grows in under the control while the old one folds
 * away above it, so what sits below glides instead of jumping, and a quick reversal turns around from where it is.
 * The leaving line is a still copy, hidden from assistive tech and inert; ids and aria point only at the line that is
 * there. It is gone when its fold ends, and by the clock as well: a line that leaves in the frame it arrived has no
 * fold to run, so no end is reported.
 */
export function FieldMessage({
  error,
  success,
  description,
  errorId,
  descriptionId,
  slot = "field",
  classNames,
}: Pick<FieldOptions, "error" | "description" | "success"> & {
  errorId?: string;
  descriptionId?: string;
  /** The slot names' prefix: "checkbox" names the lines checkbox-error, checkbox-description. */
  slot?: string;
  classNames?: Pick<FieldClassNames, "error" | "description" | "success">;
}) {
  const tone: Tone | null = error ? "error" : success ? "success" : description ? "description" : null;
  const content = error || success || description;
  // a new text is a new line (one problem replacing another also folds and grows); rich content changes in place
  const text = typeof content === "string" || typeof content === "number" ? String(content) : "";
  const current: Line | null = tone ? { key: `${tone}\u0000${text}`, tone, content } : null;
  const [last, setLast] = useState<Line | null>(current);
  const [leaving, setLeaving] = useState<Line | null>(null);
  // the line a field is drawn with is simply there; only a change of line moves
  const [changed, setChanged] = useState(false);
  if ((last?.key ?? null) !== (current?.key ?? null)) {
    // the line that was there leaves (one at a time: a line already leaving is gone at once)
    setLeaving(last && last.key !== current?.key ? last : null);
    setLast(current);
    setChanged(true);
  }
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!leaving) return;
    // the clock is the leaving line's own longest transition, read once as it starts to leave (the fold's end event
    // usually comes first), so a field resolves no motion tokens of its own
    const el = box.current?.querySelector<HTMLElement>("[data-leaving]");
    const longest = el
      ? Math.max(
          0,
          ...getComputedStyle(el)
            .transitionDuration.split(",")
            .map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 1 : 1000) || 0),
        )
      : 0;
    const id = window.setTimeout(() => setLeaving((l) => (l === leaving ? null : l)), longest + 250);
    return () => window.clearTimeout(id);
  }, [leaving]);
  if (!current && !leaving) return null;
  const shown = leaving && leaving.key === current?.key ? null : leaving;
  const ids = { error: errorId, success: descriptionId, description: descriptionId };
  const line = (l: Line, gone: boolean) => {
    const Icon = l.tone === "description" ? null : ICON[l.tone];
    return (
      <div
        key={l.key}
        data-slot="field-message-line"
        data-leaving={gone ? "" : undefined}
        data-initial={changed ? undefined : ""}
        aria-hidden={gone || undefined}
        inert={gone || undefined}
        className={styles.line}
        onTransitionEnd={
          gone
            ? (e: TransitionEvent<HTMLDivElement>) => {
                if (e.target === e.currentTarget && e.propertyName === "grid-template-rows") setLeaving(null);
              }
            : undefined
        }
      >
        <div className={styles.clip}>
          <p
            id={gone ? undefined : ids[l.tone]}
            data-slot={`${slot}-${l.tone}`}
            className={cn(styles.message, styles[l.tone], classNames?.[l.tone])}
          >
            {Icon && <Icon aria-hidden className={styles.icon} />}
            {l.content}
          </p>
        </div>
      </div>
    );
  };
  return (
    <div ref={box} data-slot="field-message" className={styles.messages}>
      {shown && line(shown, true)}
      {current && line(current, false)}
    </div>
  );
}

/** What the end of a text field says about its work: a spinner while a value is checked, a drawn check when it works. */
export type FieldStatus = "busy" | "success";

/** The frame a text-like control sits in; clicking anywhere on it focuses the control. */
export function FieldFrame({
  size = "md",
  invalid,
  disabled,
  readOnly,
  multiline,
  status,
  statusLabel: statusLabelProp,
  leading,
  trailing,
  className,
  classNames,
  children,
  onPointerDown,
  ref,
}: {
  size?: FieldSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  multiline?: boolean;
  /** busy: a spinner at the end while the value is checked or saved; success: the ring closes into a check. */
  status?: FieldStatus;
  /** What the spinner says while busy ("Checking", "Saving"). */
  statusLabel?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  classNames?: FieldClassNames;
  children: ReactNode;
  onPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void;
  /** The frame itself, for a control that lays out by the frame's width (useWidthAs). */
  ref?: Ref<HTMLDivElement>;
}) {
  const i18n = useMessages("_shared", english);
  const statusLabel = statusLabelProp === undefined ? i18n("statusLabel") : statusLabelProp;

  return (
    <div
      ref={ref}
      data-slot="field-control"
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      data-status={status}
      className={cn(styles.frame, "m-field nest-corner", styles[size], multiline && styles.multiline, classNames?.frame, className)}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        // a click on the frame's padding or an adornment that is not itself interactive focuses the control
        const t = e.target as HTMLElement;
        if (t === e.currentTarget || (t.closest("[data-adornment]") && !t.closest("button, a, input, [role=button]"))) {
          e.preventDefault();
          e.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus();
        }
      }}
    >
      {leading && (
        <span
          data-slot="field-adornment"
          data-adornment="leading"
          className={cn(styles.adornment, classNames?.leading)}
        >
          {leading}
        </span>
      )}
      {children}
      {status && (
        // one ring for both: it spins while the value is checked and closes into the check when it works
        <span data-slot="field-status" data-adornment="status" className={styles.status}>
          <Spinner size="sm" state={status === "busy" ? "loading" : "success"} label={statusLabel} />
        </span>
      )}
      {trailing && (
        <span
          data-slot="field-adornment"
          data-adornment="trailing"
          className={cn(styles.adornment, classNames?.trailing)}
        >
          {trailing}
        </span>
      )}
    </div>
  );
}

/**
 * A character count for the label's row (Field `aside`): quiet ("58/140") and shown while the field has attention,
 * then always shown and in words as the limit nears ("12 left", "Limit reached", "3 over"), so it never competes with
 * the label at rest. Assistive tech hears it only when it crosses into those words, not at every key.
 */
export function FieldCount({
  length,
  max,
  near: nearAt,
  slot = "field-count",
  className,
}: {
  length: number;
  max: number;
  /** How many left turns it into words: by default 10 % of the limit, at least 5 (characters); 1 suits a few tags. */
  near?: number;
  slot?: string;
  className?: string;
}) {
  const i18n = useMessages("_shared", english);
  const left = max - length;
  const near = left <= (nearAt ?? Math.max(5, Math.ceil(max * 0.1)));
  const state = left < 0 ? "over" : left === 0 ? "full" : near ? "near" : "room";
  const words =
    state === "over"
      ? i18n("fieldOver", { count: -left })
      : state === "full"
        ? i18n("fieldFull")
        : i18n("fieldLeft", { count: left });
  return (
    <span
      data-slot={slot}
      data-state={state}
      data-shown={state === "room" ? undefined : ""}
      className={cn("reveal", styles.count, className)}
    >
      <span aria-hidden>{state === "room" ? `${i18n.number(length)}/${i18n.number(max)}` : words}</span>
      <span className="sr-only" aria-live="polite">
        {state === "room" ? "" : words}
      </span>
    </span>
  );
}

/** The class a native input or textarea needs inside a FieldFrame. */
export const fieldControlClass = styles.control;

/** What a choice group (segmented control, radio cards) spreads onto its own root when it is a form field. */
export interface ChoiceFieldAria {
  "aria-labelledby": string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

/**
 * Whether a choice control (segmented control, radio cards, chip group) is laid out as a form field, its label shown
 * above like every field's: when asked (`field`), when it has a description, error or required mark, and whenever its
 * label is not hidden. A view switch or a quick filter passes `hideLabel`: its label stays for assistive tech only.
 * (Trials t16 and t19: agents wrote <SegmentedControl label="Catering needed" …> and the question never showed.)
 */
export function choiceIsField(
  field: boolean | undefined,
  label: ReactNode,
  hideLabel: boolean | undefined,
  marked: boolean,
) {
  return field ?? (marked || (label != null && label !== "" && !hideLabel));
}

/**
 * A choice group as a form field: the visible label above (with the required marker), the group, then its help or its
 * problem — the same frame and message every text field has. Groups that name themselves only for assistive tech
 * (a view switch in a toolbar) do not use it.
 */
export function ChoiceField({
  slot,
  label,
  hideLabel,
  required,
  description,
  error,
  className,
  style,
  classNames,
  requiredOnControl,
  children,
}: Omit<FieldOptions, "size" | "success"> & {
  slot: string;
  /** The group carries `aria-required` itself (a radiogroup), so the label does not repeat it in the group's name. */
  requiredOnControl?: boolean;
  className?: string;
  style?: CSSProperties;
  classNames?: Pick<FieldClassNames, "label" | "description" | "error">;
  children: (aria: ChoiceFieldAria) => ReactNode;
}) {
  const auto = useId();
  const labelId = `choice-${auto}-label`;
  const messageId = error || description ? `choice-${auto}-message` : undefined;
  return (
    <div data-slot={slot} data-invalid={error ? "" : undefined} style={style} className={cn(styles.field, className)}>
      <Label
        id={labelId}
        required={required}
        requiredOnControl={requiredOnControl}
        className={cn("text-label", hideLabel && "sr-only", classNames?.label)}
      >
        {label}
      </Label>
      {children({
        "aria-labelledby": labelId,
        ...(messageId ? { "aria-describedby": messageId } : {}),
        ...(error ? { "aria-invalid": true as const } : {}),
      })}
      <FieldMessage
        error={error}
        description={description}
        errorId={messageId}
        descriptionId={messageId}
        classNames={classNames}
      />
    </div>
  );
}
