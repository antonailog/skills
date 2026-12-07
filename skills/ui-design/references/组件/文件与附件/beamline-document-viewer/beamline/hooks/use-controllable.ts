"use client";

import { useCallback, useRef, useState } from "react";

/**
 * One value in both forms (rules/CONVENTIONS.md): the prop while it is passed, otherwise the element's own copy that
 * starts at `initial` (a value, or a function that makes it once). The setter takes a value or an updater; an updater
 * reads the latest value even twice in one event, and every change reaches `onChange`, controlled or not.
 * `Next` is what a change can carry when it is narrower than the state: a range that starts empty (null) but is only
 * ever changed to a range.
 */
export function useControllable<T, Next extends T = T>(
  value: T | undefined,
  initial: T | (() => T),
  onChange?: (next: Next) => void,
) {
  const [own, setOwn] = useState<T>(initial);
  const current = value !== undefined ? value : own;
  const latest = useRef(current);
  latest.current = current;
  const set = useCallback(
    (next: Next | ((was: T) => Next)) => {
      const resolved = typeof next === "function" ? (next as (was: T) => Next)(latest.current) : next;
      latest.current = resolved;
      if (value === undefined) setOwn(resolved);
      onChange?.(resolved);
    },
    [value, onChange],
  );
  return [current, set] as const;
}
