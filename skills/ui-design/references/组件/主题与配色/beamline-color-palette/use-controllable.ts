"use client";

import { useCallback, useRef, useState } from "react";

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
