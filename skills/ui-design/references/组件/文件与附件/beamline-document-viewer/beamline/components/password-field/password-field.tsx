"use client";

import { type Translator } from "../../runtime/messages";
import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import { useComponentDefaults } from "../../runtime/appearance";
import type { PasswordFieldDefaults } from "./defaults";
import { cssEase } from "../../lib/motion-tokens";
export type { PasswordFieldDefaults } from "./defaults";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { ArrowBigUp, Eye, EyeOff } from "lucide-react";
import {
  Field,
  FieldFrame,
  fieldControlClass,
  useFieldIds,
  type FieldClassNames,
  type FieldSize,
} from "../_shared/field";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./password-field.module.css";

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** One rule a new password must meet, checked as it is typed ("At least 12 characters"). */
export interface PasswordRequirement {
  /** Text displayed for this item. Required. */
  label: string;
  /** Returns true when the password meets this rule. Required. */
  test: (value: string) => boolean;
}

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Visible label or accessible name for the control. Required. */
  label: ReactNode;
  /** Reports the text after an edit; no callback by default, and native onChange still receives its event. */
  onValueChange?: (value: string) => void;
  /** Shows the label visually while keeping its accessible name; defaults to true. Takes precedence over hideLabel. */
  showLabel?: boolean;
  /** Hides the label; defaults to false. @deprecated Use showLabel={false} instead. */
  hideLabel?: boolean;
  /** Supporting text beneath the label or heading. Defaults to no supporting text. */
  description?: ReactNode;
  /** Error message shown in place of the usual supporting text. Defaults to no error message. */
  error?: ReactNode;
  /** Control size within the supported size steps. Defaults to "md". */
  size?: FieldSize;
  /** Show a strength meter (for creating a password, not for signing in). */
  showStrength?: boolean;
  /** Your own scorer (0 = empty … 4 = strong); the built-in one weighs length, variety and obvious patterns. */
  scoreStrength?: (value: string) => PasswordStrength;
  /** Rules for a new password, ticked off as they are met. The list opens while the field has attention and stays
   *  open while one is unmet; when every rule is met it folds away. */
  requirements?: PasswordRequirement[];
  /** At the end of the label's row: "Forgot password?". */
  aside?: ReactNode;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for documented field parts; root style does not replace native behavior. */
  classNames?: FieldClassNames &
    Partial<Record<"input" | "reveal" | "strength" | "requirements" | "requirement" | "caps", string>>;
  /** Receives the native input; no ref by default. */
  ref?: Ref<HTMLInputElement>;
}

const COMMON = /^(password|passwort|qwerty|letmein|welcome|admin|iloveyou|123456|abc123)/i;
/** Length first, then variety; repeated runs, sequences and well-known passwords are marked down. */
export function scorePassword(v: string): PasswordStrength {
  if (!v) return 0;
  let s = v.length >= 16 ? 3 : v.length >= 12 ? 2 : v.length >= 8 ? 1 : 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(v)).length;
  if (kinds >= 3) s += 1;
  if (/(.)\1{2,}/.test(v) || /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef)/i.test(v)) s -= 1;
  if (COMMON.test(v)) s = Math.min(s, 1);
  return Math.max(1, Math.min(4, s)) as PasswordStrength;
}
function localizedWORDS(i18n: Translator<typeof englishMessages>) {
  return ["", i18n("weak"), i18n("fair"), i18n("good"), i18n("strong")] as const;
}

/**
 * A password field with a reveal control and a Caps Lock notice; for a new password, a strength meter and the rules it
 * must meet, ticked off as it is typed.
 */
export function PasswordField({
  label,
  hideLabel: hideLabelProp,
  showLabel,
  description,
  error,
  size: sizeProp,
  showStrength = false,
  scoreStrength = scorePassword,
  requirements,
  aside,
  id,
  className,
  classNames,
  style,
  required,
  disabled,
  value,
  defaultValue,
  onChange,
  onValueChange,
  onKeyDown,
  onKeyUp,
  onFocus,
  onBlur,
  ref,
  ...props
}: PasswordFieldProps) {
  const i18n = useMessages("password-field", englishMessages);

  useDeprecatedProp("PasswordField", "hideLabel", "showLabel={false}", hideLabelProp !== undefined);
  const hideLabel = showLabel === undefined ? hideLabelProp : !showLabel;
  const scopeDefaults = useComponentDefaults<PasswordFieldDefaults>("password-field", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const { controlId, descriptionId, errorId, aria } = useFieldIds(id, { description, error });
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  const [focused, setFocused] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const attach = useComposedRef(field, ref);
  const motion = useMotionTokens(field);
  // the native change event is passed on as it is, so the hook only holds the text
  const [text, setText] = useControllable(value !== undefined ? String(value) : undefined, String(defaultValue ?? ""));
  const score = showStrength ? scoreStrength(text) : 0;
  const met = requirements?.map((r) => r.test(text)) ?? [];
  const metCount = met.filter(Boolean).length;
  // the rules wait for attention, stay while one is unmet, and fold away once every one is met
  const rulesOpen = !!requirements?.length && (focused || (text !== "" && metCount < met.length));
  const readCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);
  // a caller that already says it (an auth form's own hint under the field) is not repeated at the end of the frame
  const [saidByCaller, setSaidByCaller] = useState(false);
  useLayoutEffect(() => {
    const said = !!field.current?.closest("[data-slot=field]")?.querySelector("[data-slot=caps-lock-hint]");
    setSaidByCaller((s) => (s === said ? s : said));
  }, [caps, focused]);
  const showCaps = caps && focused && !saidByCaller;
  const reveal = (
    <button
      type="button"
      data-slot="password-reveal"
      disabled={disabled}
      aria-label={visible ? i18n("hidePassword") : i18n("showPassword")}
      aria-pressed={visible}
      onClick={() => {
        setVisible((v) => !v);
        // dots and letters swap through a short blur, so the change reads as one text turning, not a jump
        if (!motion.reduced) {
          const ease = motion.ease.standard;
          field.current?.animate(
            [
              { filter: "blur(3px)", opacity: 0.4 },
              { filter: "none", opacity: 1 },
            ],
            {
              duration: motion.duration.standard * 1000,
              easing: cssEase(ease, undefined),
            },
          );
        }
      }}
      className={cn(styles.reveal, classNames?.reveal)}
    >
      {visible ? (
        <EyeOff key="off" className="size-4 animate-enter-scale" />
      ) : (
        <Eye key="on" className="size-4 animate-enter-scale" />
      )}
    </button>
  );
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      aside={aside}
      required={required}
      requiredOnControl
      controlId={controlId}
      descriptionId={descriptionId}
      errorId={errorId}
      className={className}
      classNames={classNames}
      style={style}
    >
      <FieldFrame
        classNames={classNames}
        size={size}
        invalid={!!error}
        disabled={disabled}
        trailing={
          <>
            {showCaps && (
              // said where the typing happens, the moment it matters: a password typed in capitals fails silently
              <span data-slot="password-caps" className={cn(styles.caps, classNames?.caps)}>
                <ArrowBigUp aria-hidden />
                <span className={styles.capsWord}>{i18n("capsLock")}</span>
              </span>
            )}
            {reveal}
          </>
        }
      >
        <input
          ref={attach}
          data-slot="password-field"
          {...aria}
          type={visible ? "text" : "password"}
          required={required}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={cn(fieldControlClass, classNames?.input)}
          onChange={(e) => {
            setText(e.target.value);
            onChange?.(e);
            onValueChange?.(e.target.value);
          }}
          onKeyDown={(e) => {
            readCaps(e);
            onKeyDown?.(e);
          }}
          onKeyUp={(e) => {
            readCaps(e);
            onKeyUp?.(e);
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
        {/* live words stay inside the frame (it is positioned), heard when they change, never at every key */}
        <span className="sr-only" aria-live="polite">
          {showCaps ? i18n("capsLockIsOn") : ""}
        </span>
        {!!requirements?.length && (
          <span className="sr-only" aria-live="polite">
            {text ? i18n("ofRulesMet", { metCount: metCount, length: met.length }) : ""}
          </span>
        )}
      </FieldFrame>
      {showStrength && (
        <div data-slot="password-strength" data-score={score} className={cn(styles.strength, classNames?.strength)}>
          <div className={styles.meter} aria-hidden>
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                data-on={score >= i ? "" : undefined}
                className={styles.segment}
                style={{ "--i": i - 1 } as CSSProperties}
              />
            ))}
          </div>
          {/* a new word rises in where the old one was; it is also what assistive tech hears, once per change */}
          <span className={styles.word} aria-live="polite">
            {text ? (
              <span key={score} className={styles.wordIn}>
                {localizedWORDS(i18n)[score]}
              </span>
            ) : (
              ""
            )}
          </span>
        </div>
      )}
      {!!requirements?.length && (
        <div
          data-slot="password-requirements"
          data-open={rulesOpen ? "" : undefined}
          className={cn("disclosure-panel", styles.rules, classNames?.requirements)}
        >
          <div>
            <ul className={styles.ruleList} aria-label={i18n("passwordRules")}>
              {requirements.map((r, i) => (
                <li
                  key={r.label}
                  data-slot="password-requirement"
                  data-met={met[i] ? "" : undefined}
                  className={cn(styles.rule, classNames?.requirement)}
                >
                  <svg viewBox="0 0 12 12" aria-hidden className={styles.tick}>
                    <circle className={styles.dot} cx="6" cy="6" r="1.5" />
                    <path className={styles.check} d="M2.5 6.2 5 8.6l4.6-5" />
                  </svg>
                  {r.label}
                  <span className="sr-only">{met[i] ? i18n("met") : i18n("notMetYet")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Field>
  );
}

export default PasswordField;
