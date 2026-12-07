import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Ref,
  type RefObject,
} from "react";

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
      const resolved =
        typeof next === "function"
          ? (next as (was: T) => Next)(latest.current)
          : next;
      latest.current = resolved;
      if (value === undefined) setOwn(resolved);
      onChange?.(resolved);
    },
    [value, onChange],
  );
  return [current, set] as const;
}

export function useComposedRef<T>(
  internal: RefObject<T | null>,
  external?: Ref<T>,
) {
  return useCallback(
    (node: T | null) => {
      internal.current = node;
      if (typeof external === "function") {
        const cleanup = external(node);
        if (typeof cleanup === "function")
          return () => {
            internal.current = null;
            cleanup();
          };
      } else if (external) {
        external.current = node;
      }
    },
    [internal, external],
  );
}

const lists = new Map<string, MediaQueryList>();
const list = (query: string) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return undefined;
  let m = lists.get(query);
  if (!m) lists.set(query, (m = window.matchMedia(query)));
  return m;
};

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const m = list(query);
      m?.addEventListener("change", notify);
      return () => m?.removeEventListener("change", notify);
    },
    () => list(query)?.matches ?? false,
    () => false,
  );
}

export function useReducedMotionSafe(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export const MOTION_TOKENS = {
  duration: { morph: 0.2 },
  blur: { subtle: 2 },
  spring: {
    morph: { type: "spring" as const, visualDuration: 0.24, bounce: 0.12 },
  },
  ease: { default: "cubic-bezier(0.2, 0, 0, 1)" },
};

export function useWidthMorph(ref: RefObject<HTMLElement | null>, key: unknown) {
  const reduced = useReducedMotionSafe();
  const last = useRef<number | null>(null);
  const easing = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (!easing.current) last.current = el.getBoundingClientRect().width;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || key === null) return;
    const from = easing.current ? el.getBoundingClientRect().width : last.current;
    easing.current?.cancel();
    easing.current = null;
    const box = el.getBoundingClientRect();
    const to = box.width;
    last.current = to;
    const ms = MOTION_TOKENS.duration.morph * 1000;
    if (from === null || Math.abs(from - to) < 0.5 || reduced || ms < 2) return;
    if (
      box.bottom < 0 ||
      box.top > window.innerHeight ||
      box.right < 0 ||
      box.left > window.innerWidth
    )
      return;
    const animation = el.animate([{ width: `${from}px` }, { width: `${to}px` }], {
      duration: ms,
      easing: MOTION_TOKENS.ease.default,
    });
    easing.current = animation;
    void animation.finished.then(
      () => {
        if (easing.current !== animation) return;
        easing.current = null;
        last.current = el.getBoundingClientRect().width;
      },
      () => {},
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
