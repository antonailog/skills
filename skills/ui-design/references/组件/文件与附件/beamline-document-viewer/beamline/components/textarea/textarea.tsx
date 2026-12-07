"use client";

import { useResolvedAppearance } from "../../hooks/use-resolved-appearance";
import { useComposedRef } from "../../hooks/use-composed-ref";

import { useLayoutEffect, useRef, useState, type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import {
  Field,
  FieldCount,
  FieldFrame,
  fieldControlClass,
  useFieldIds,
  type FieldClassNames,
} from "../_shared/field";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: ReactNode;
  /** Reports the text after an edit; no callback by default, and native onChange still receives its event. */
  onValueChange?: (value: string) => void;
  hideLabel?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  /** Grow with the content between `rows` and `maxRows`, then scroll. Default true. */
  autoGrow?: boolean;
  maxRows?: number;
  /** With `maxLength`: the count at the end of the label's row, quiet ("58/140") while the field has attention and in
   *  words as the limit nears ("12 left"). */
  showCount?: boolean;
  className?: string;
  /** Classes for documented field parts; root style does not replace native behavior. */
  classNames?: FieldClassNames & Partial<Record<"input" | "count", string>>;
  ref?: Ref<HTMLTextAreaElement>;
}

/** Multi-line plain text that grows with what is typed, up to a limit, then scrolls. */
export function Textarea({
  label,
  hideLabel,
  description,
  error,
  autoGrow = true,
  rows = 3,
  maxRows = 12,
  showCount = false,
  id,
  className,
  classNames,
  style,
  required,
  disabled,
  readOnly,
  maxLength,
  value,
  defaultValue,
  onChange,
  onValueChange,
  ref,
  ...props
}: TextareaProps) {
  const { controlId, descriptionId, errorId, aria } = useFieldIds(id, { description, error });
  const own = useRef<HTMLTextAreaElement | null>(null);
  const attach = useComposedRef(own, ref);
  // the count follows the text, typed or set by the caller
  const [typed, setTyped] = useState(String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : typed;
  // Refit after managed appearance, explicit refresh and relevant font changes.
  useResolvedAppearance(own);
  // Browsers without field-sizing grow the box by measuring its scroll height.
  const fit = () => {
    const el = own.current;
    if (!el || !autoGrow || el.ownerDocument.defaultView?.CSS?.supports?.("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, Number.parseFloat(getComputedStyle(el).maxHeight))}px`;
  };
  useLayoutEffect(fit);
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      aside={
        showCount && maxLength != null ? (
          <FieldCount length={length} max={maxLength} slot="textarea-count" className={classNames?.count} />
        ) : undefined
      }
      required={required}
      requiredOnControl
      controlId={controlId}
      descriptionId={descriptionId}
      errorId={errorId}
      className={className}
      classNames={classNames}
      style={style}
    >
      <FieldFrame classNames={classNames} multiline invalid={!!error} disabled={disabled} readOnly={readOnly}>
        <textarea
          ref={attach}
          data-slot="textarea"
          {...aria}
          rows={rows}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          className={cn(fieldControlClass, classNames?.input)}
          style={{
            minHeight: `calc(${rows} * 1lh)`,
            maxHeight: autoGrow ? `calc(${maxRows} * 1lh)` : undefined,
            overflowY: "auto",
            fieldSizing: autoGrow ? "content" : "fixed",
          }}
          onChange={(e) => {
            fit();
            if (showCount) setTyped(e.target.value.length);
            onChange?.(e);
            onValueChange?.(e.target.value);
          }}
          {...props}
        />
      </FieldFrame>
    </Field>
  );
}

export default Textarea;
