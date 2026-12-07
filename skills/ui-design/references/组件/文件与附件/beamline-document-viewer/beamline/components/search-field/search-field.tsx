"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";

import { useComponentDefaults } from "../../runtime/appearance";
import type { SearchFieldDefaults } from "./defaults";
export type { SearchFieldDefaults } from "./defaults";

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Search, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import { IconAction } from "../_shared/icon-action";
import {
  Field,
  FieldFrame,
  fieldControlClass,
  useFieldIds,
  type FieldClassNames,
  type FieldSize,
} from "../_shared/field";
import { Glow } from "../glow/glow";
import { Kbd } from "../kbd/kbd";
import { Spinner } from "../spinner/spinner";

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "value" | "defaultValue"
> {
  /** Accessible name; hidden by default (the magnifier and placeholder say what the field is). */
  label: ReactNode;
  /** Show the label above the field. */
  showLabel?: boolean;
  /** Controlled search text; omit to use defaultValue. */
  value?: string;
  /** Initial search text when uncontrolled. Defaults to an empty string. */
  defaultValue?: string;
  /** Reports search text after an edit; no callback by default. */
  onValueChange?: (value: string) => void;
  /** Control size within the supported size steps. Defaults to "md". */
  size?: FieldSize;
  /** A shortcut hint shown while the field is empty, e.g. "/" or "⌘K". A one-key shortcut ("/") is the field's own: pressed
   *  anywhere but in a text field, it focuses the search. A chord ("⌘K") is shown only; the app binds it. */
  shortcut?: string;
  /** A band of light rides the border: "focus" while focused, true while results are on their way. */
  beam?: boolean | "focus";
  /** Results are on their way: the magnifier turns into a spinner (aria-busy); typing goes on. */
  loading?: boolean;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for documented field parts; root style does not replace native behavior. */
  classNames?: FieldClassNames & Partial<Record<"input" | "clear", string>>;
  /** Receives the native input; no ref by default. */
  ref?: Ref<HTMLInputElement>;
}

/** The search entry point: magnifier, clear button, Escape to clear, an optional shortcut hint and a live beam. */
export function SearchField({
  label,
  showLabel = false,
  value,
  defaultValue = "",
  onValueChange,
  onChange,
  size: sizeProp,
  shortcut,
  beam,
  loading,
  id,
  className,
  classNames,
  style,
  disabled,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  ...props
}: SearchFieldProps) {
  const i18n = useMessages("search-field", englishMessages);

  const scopeDefaults = useComponentDefaults<SearchFieldDefaults>("search-field", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const { controlId, aria } = useFieldIds(id);
  const [text, set] = useControllable(value, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);
  const attach = useComposedRef(input, ref);
  const frameRef = useRef<HTMLDivElement>(null);
  // the shortcut hint is the first thing to go when the field is narrow: the words typed matter more
  const roomy = useWidthAs(frameRef, (w) => w >= 200, true);
  // a one-key shortcut works where it is shown: pressed outside a text field, it brings the person here
  useEffect(() => {
    if (!shortcut || [...shortcut].length !== 1 || disabled) return;
    const down = (e: KeyboardEvent) => {
      if (e.key !== shortcut || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const at = e.target instanceof HTMLElement ? e.target : null;
      if (at?.isContentEditable || at?.closest("input, textarea, select")) return;
      e.preventDefault();
      input.current?.focus();
    };
    /* disabled global shortcut in candidate gallery */ void down;
    return () => void down;
  }, [shortcut, disabled]);
  // the magnifier comes back scaled in after a search, never on the first paint
  const [searched, setSearched] = useState(false);
  if (loading && !searched) setSearched(true);
  const trailing = text ? (
    <IconAction
      data-slot="search-clear"
      aria-label={i18n("clearSearch")}
      disabled={disabled}
      onClick={() => {
        set("");
        input.current?.focus();
      }}
      className={cn("-me-1 animate-enter-scale", classNames?.clear)}
    >
      <X className="size-3.5" />
    </IconAction>
  ) : shortcut && !focused && roomy ? (
    <Kbd className="animate-enter-fade">{shortcut}</Kbd>
  ) : null;
  const frame = (
    <FieldFrame
      ref={frameRef}
      classNames={classNames}
      size={size}
      disabled={disabled}
      leading={
        // one place for what the field is doing: the magnifier, or the ring while results are on their way
        loading ? (
          <Spinner key="busy" size="sm" label={i18n("searching")} className="animate-enter-scale" />
        ) : (
          <Search key="rest" className={searched ? "animate-enter-scale" : undefined} />
        )
      }
      trailing={trailing}
      // nesting input (O1 §14.1): the shortcut keycap (22px) rounds concentric with the field — a pill in a pill field
      className="[--pui-nest-inset:calc((var(--_field-height)-1.375rem)/2)] [--pui-nest-radius:var(--pui-field-radius,var(--pui-radius-control))]"
    >
      {" "}
      <input
        ref={attach}
        data-slot="search-field"
        {...aria}
        type="search"
        role="searchbox"
        aria-busy={loading || undefined}
        value={text}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        className={cn(fieldControlClass, "[&::-webkit-search-cancel-button]:hidden", classNames?.input)}
        onChange={(e) => {
          set(e.target.value);
          onChange?.(e);
        }}
        onKeyDown={(e) => {
          // Escape clears; on an empty field it lets go of the field
          if (e.key === "Escape" && text) {
            e.preventDefault();
            set("");
          } else if (e.key === "Escape") e.currentTarget.blur();
          onKeyDown?.(e);
        }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
    </FieldFrame>
  );
  const active = beam === "focus" ? focused : !!beam;
  return (
    <Field
      label={label}
      hideLabel={!showLabel}
      controlId={controlId}
      className={className}
      classNames={classNames}
      style={style}
    >
      {/* the wrapper stays while a beam is wanted at all, even off: swapping it in and out would remount the input and drop focus */}
      {beam !== undefined ? (
        <Glow effect="ring" active={active} radius="var(--pui-radius-control)" intensity={0.9}>
          {frame}
        </Glow>
      ) : (
        frame
      )}
    </Field>
  );
}

export default SearchField;
