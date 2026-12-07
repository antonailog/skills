"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Icon } from "./icons";
import { TextMorph } from "./text-morph";
import styles from "./code-input.module.css";

type CodeInputProps = {
  label: string;
  hideLabel?: boolean;
  length?: number;
  group?: number | number[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  characters?: "digits" | "alphanumeric";
  hint?: string;
  error?: string | null;
  name?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  status?: CodeInputStatus;
  labels?: { verifying?: string; success?: string; error?: string };
  retry?: "select" | "clear";
};

export type CodeInputStatus = "idle" | "verifying" | "success" | "error";

type Phase = "cells" | "verifying" | "success";

const defaultLabels = {
  verifying: "Verifying",
  success: "Verified",
  error: "That code didn’t work. Check it and try again.",
};

export function CodeInput({
  label,
  hideLabel = false,
  length = 6,
  group,
  value: controlled,
  defaultValue = "",
  onValueChange,
  onComplete,
  characters = "digits",
  hint,
  error,
  name,
  disabled,
  autoFocus,
  className,
  status,
  labels: labelsProp,
  retry = "select",
}: CodeInputProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const statusId = `${id}-status`;
  const labels = { ...defaultLabels, ...labelsProp };
  const [uncontrolled, setUncontrolled] = useState(() =>
    clean(defaultValue, characters).slice(0, length),
  );
  const value =
    controlled !== undefined
      ? clean(controlled, characters).slice(0, length)
      : uncontrolled;
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const phase = usePhase(status);
  const collapsed = phase !== "cells";
  const [folds, setFolds] = useState(0);
  const [wasCollapsed, setWasCollapsed] = useState(collapsed);
  const [pillText, setPillText] = useState(
    phase === "success" ? labels.success : labels.verifying,
  );
  if (collapsed !== wasCollapsed) {
    setWasCollapsed(collapsed);
    if (collapsed) setFolds((n) => n + 1);
  }
  const nextPillText =
    phase === "success" ? labels.success : phase === "verifying" ? labels.verifying : pillText;
  if (nextPillText !== pillText) setPillText(nextPillText);

  const locked = status === "verifying" || status === "success";
  const pendingFocus = useRef<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);

  const complete = value.length === length;
  const errorText = error || (status === "error" ? labels.error : null);
  const invalid = Boolean(errorText);
  const message = errorText || hint;
  const hasMessage = Boolean(hint || error !== undefined || status !== undefined);
  const [lastError, setLastError] = useState(errorText);
  if (errorText && errorText !== lastError) setLastError(errorText);

  const failed = status === "error" && !collapsed;
  const [wasFailed, setWasFailed] = useState(failed);
  const [lastPhase, setLastPhase] = useState(phase);
  const [nudge, setNudge] = useState(0);
  const [nudgeLate, setNudgeLate] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const retried = useRef(0);
  const held = useRef(false);
  if (failed !== wasFailed || phase !== lastPhase) {
    setWasFailed(failed);
    setLastPhase(phase);
    if (failed && !wasFailed) {
      setNudge((n) => n + 1);
      setNudgeLate(lastPhase !== "cells");
      if (retry === "clear" && controlled === undefined) setUncontrolled("");
      if (retry === "select") setReplacing(true);
    }
  }

  function focus(index: number) {
    const box = boxes.current[Math.max(0, Math.min(index, length - 1))];
    box?.focus();
    box?.select();
  }

  function commit(next: string, focusIndex?: number) {
    if (locked) return;
    next = next.slice(0, length);
    if (next === value) {
      if (focusIndex !== undefined) focus(Math.min(focusIndex, value.length));
      return;
    }
    pendingFocus.current = focusIndex ?? null;
    if (controlled === undefined) setUncontrolled(next);
    onValueChange?.(next);
    setReplacing(false);
    if (next.length === length) onComplete?.(next);
  }

  useLayoutEffect(() => {
    if (pendingFocus.current === null) return;
    const index = pendingFocus.current;
    pendingFocus.current = null;
    focus(index);
  });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const pill = pillRef.current;
    const row = rowRef.current;
    if (!stage || !pill || !row) return;
    const measure = () => {
      const width = pill.offsetWidth;
      stage.style.setProperty("--code-pill-width", `${width}px`);
      const center = stage.clientWidth / 2;
      for (const box of boxes.current) {
        if (!box) continue;
        const drift = (center - (box.offsetLeft + box.offsetWidth / 2)) * 0.6;
        box.style.setProperty("--code-drift", `${Math.round(drift)}px`);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pill);
    observer.observe(row);
    return () => observer.disconnect();
  }, [length]);

  const reachable = (index: number) => Math.min(index, value.length, length - 1);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const row = rowRef.current;
    if (!root || !row) return;
    const active = document.activeElement;
    if (collapsed) {
      if (row.contains(active)) root.focus();
      held.current = document.activeElement === root;
      row.inert = true;
      return;
    }
    row.inert = false;
    const hadFocus =
      row.contains(active) ||
      (held.current && (active === root || active === document.body));
    held.current = false;
    if (retried.current === nudge) {
      if (hadFocus && !row.contains(active)) focus(reachable(length - 1));
      return;
    }
    retried.current = nudge;
    if (retry === "clear" && controlled !== undefined && value) onValueChange?.("");
    if (hadFocus) focus(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed, nudge]);

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const typed = clean(input.value, characters);
    const current = value[index] ?? "";

    if (replacing) {
      if (typed.length >= length) fill(0, typed);
      else commit(typed.slice(-1), typed ? 1 : 0);
      return;
    }

    if (typed === "") {
      commit(value.slice(0, index) + value.slice(index + 1), index);
      return;
    }

    if (typed.length === 2 && current && typed.includes(current)) {
      const caret = input.selectionStart ?? 2;
      const char = typed[caret - 1] ?? typed.replace(current, "");
      commit(value.slice(0, index) + char + value.slice(index + 1), index + 1);
      return;
    }

    if (typed.length > 1) {
      fill(index, typed);
      return;
    }

    commit(value.slice(0, index) + typed + value.slice(index + 1), index + 1);
  }

  function fill(index: number, chars: string) {
    const next =
      chars.length >= length || replacing ? chars : value.slice(0, index) + chars;
    commit(next, Math.min(next.length, length - 1));
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    const chars = clean(event.clipboardData.getData("text"), characters);
    event.preventDefault();
    if (chars) fill(index, chars);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (replacing && (event.key === "Backspace" || event.key === "Delete")) {
      event.preventDefault();
      commit("", 0);
      return;
    }
    if (
      replacing &&
      event.key.length === 1 &&
      !event.metaKey &&
      !event.ctrlKey &&
      clean(event.key, characters)
    ) {
      event.preventDefault();
      commit(clean(event.key, characters), 1);
      return;
    }
    switch (event.key) {
      case "Backspace": {
        event.preventDefault();
        if (value[index]) commit(value.slice(0, index) + value.slice(index + 1), index);
        else if (index > 0) commit(value.slice(0, index - 1) + value.slice(index), index - 1);
        break;
      }
      case "Delete": {
        event.preventDefault();
        commit(value.slice(0, index) + value.slice(index + 1), index);
        break;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        event.preventDefault();
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const back = (event.key === "ArrowLeft") !== rtl;
        setReplacing(false);
        focus(back ? Math.max(0, index - 1) : reachable(index + 1));
        break;
      }
      case "Home":
        event.preventDefault();
        setReplacing(false);
        focus(0);
        break;
      case "End":
        event.preventDefault();
        setReplacing(false);
        focus(reachable(length - 1));
        break;
      default:
        if (
          event.key.length === 1 &&
          event.key === value[index] &&
          !event.metaKey &&
          !event.ctrlKey
        ) {
          event.preventDefault();
          focus(index + 1);
        }
    }
  }

  function handleFocus(index: number) {
    const target = reachable(index);
    setFocused(target);
    if (target !== index) focus(target);
    else boxes.current[index]?.select();
  }

  function handleMouseDown(index: number, event: MouseEvent<HTMLInputElement>) {
    if (disabled) return;
    event.preventDefault();
    setReplacing(false);
    focus(reachable(index));
  }

  const groupStarts = groupBoundaries(length, group);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={
        [collapsed && statusId, hasMessage && message && messageId]
          .filter(Boolean)
          .join(" ") || undefined
      }
      aria-busy={status === "verifying" || undefined}
      tabIndex={collapsed ? -1 : undefined}
      className={className ? `${styles.root} ${className}` : styles.root}
      data-complete={complete || undefined}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled || undefined}
      data-phase={phase}
    >
      <label
        id={labelId}
        className={hideLabel ? styles.srOnly : styles.label}
        htmlFor={`${id}-${reachable(length - 1)}`}
      >
        {label}
      </label>
      <div ref={stageRef} className={styles.stage}>
        <div
          ref={rowRef}
          className={styles.boxes}
          data-nudge={nudge ? nudge % 2 : undefined}
          data-nudge-late={nudgeLate || undefined}
        >
          {Array.from({ length }, (_, i) => [
            groupStarts.has(i) && (
              <span key={`dot-${i}`} className={styles.separator} aria-hidden="true" />
            ),
            <input
              key={i}
              ref={(node) => {
                boxes.current[i] = node;
              }}
              id={`${id}-${i}`}
              className={styles.box}
              data-filled={value[i] ? "" : undefined}
              data-replacing={(replacing && value[i]) || undefined}
              value={value[i] ?? ""}
              aria-label={`${characters === "digits" ? "Digit" : "Character"} ${i + 1} of ${length}`}
              aria-invalid={invalid || undefined}
              readOnly={locked}
              inputMode={characters === "digits" ? "numeric" : "text"}
              pattern={characters === "digits" ? "[0-9]*" : undefined}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoCapitalize={characters === "digits" ? undefined : "characters"}
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={i === length - 1 ? "done" : "next"}
              disabled={disabled}
              autoFocus={autoFocus && i === 0}
              tabIndex={i === (focused ?? reachable(length - 1)) ? 0 : -1}
              onBlur={() => setFocused(null)}
              onChange={(e) => handleChange(i, e)}
              onPaste={(e) => handlePaste(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={() => handleFocus(i)}
              onMouseDown={(e) => handleMouseDown(i, e)}
            />,
          ])}
        </div>
        <div className={styles.pill} aria-hidden="true">
          <div ref={pillRef} className={styles.pillContent}>
            <svg className={styles.glyph} viewBox="0 0 16 16">
              <circle className={styles.ring} cx="8" cy="8" r="6.25" />
              <circle className={styles.dot} cx="8" cy="8" r="2.75" />
              <path
                className={styles.check}
                d="M5.4 8.2l1.8 1.8 3.4-3.8"
                pathLength={1}
              />
            </svg>
            <TextMorph key={folds} className={styles.pillText}>
              {pillText}
            </TextMorph>
          </div>
        </div>
      </div>
      <span id={statusId} className={styles.srOnly} role="status">
        {phase === "verifying"
          ? labels.verifying
          : phase === "success"
            ? labels.success
            : ""}
      </span>
      {name && <input type="hidden" name={name} value={value} />}
      {hasMessage && (
        <p id={messageId} className={styles.message} aria-live="polite">
          {hint && (
            <span className={styles.hint} data-shown={!invalid || undefined}>
              {hint}
            </span>
          )}
          {lastError && (
            <span className={styles.error} data-shown={invalid || undefined}>
              <Icon name="alert" />
              <span key={lastError} className={styles.errorText}>
                {lastError}
              </span>
            </span>
          )}
        </p>
      )}
    </div>
  );
}

function usePhase(status: CodeInputStatus | undefined): Phase {
  const target: Phase =
    status === "verifying" ? "verifying" : status === "success" ? "success" : "cells";
  const [phase, setPhase] = useState<Phase>(target === "verifying" ? "cells" : target);
  const since = useRef(0);

  useEffect(() => {
    if (target === phase) return;
    let wait = 0;
    if (target === "verifying" && phase === "cells") wait = 300;
    else if (phase === "verifying")
      wait = Math.max(0, 400 - (performance.now() - since.current));
    const timer = window.setTimeout(() => {
      if (target === "verifying") since.current = performance.now();
      setPhase(target);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [target, phase]);

  return phase;
}

function groupBoundaries(length: number, group: number | number[] | undefined) {
  const starts = new Set<number>();
  if (group === undefined) return starts;
  const sizes = typeof group === "number" ? [group] : group;
  if (!sizes.length || sizes.some((n) => !Number.isInteger(n) || n < 1)) return starts;
  let at = 0;
  for (let g = 0; ; g++) {
    at += sizes[Math.min(g, sizes.length - 1)];
    if (at >= length) break;
    starts.add(at);
  }
  return starts;
}

function clean(text: string, characters: "digits" | "alphanumeric") {
  return characters === "digits"
    ? text.replace(/\D/g, "")
    : text.replace(/[^0-9a-z]/gi, "").toUpperCase();
}
