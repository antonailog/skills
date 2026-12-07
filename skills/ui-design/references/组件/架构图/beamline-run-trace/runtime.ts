"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";

export const FALLBACK_LOCALE = "en-US";

export type MessageDefinitions = Record<string, string>;

export type Translator<T extends MessageDefinitions> = ((
  key: keyof T,
  params?: Record<string, string | number>,
) => string) & {
  locale: string;
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
};

export function numberFormatter(
  locale = FALLBACK_LOCALE,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat(locale, options);
}

export function createFormatters(locale = FALLBACK_LOCALE) {
  return {
    number: (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(locale, options).format(value),
  };
}

export function useMessages<T extends MessageDefinitions>(
  _ns: string,
  messages: T,
): Translator<T> {
  const fn = ((key: keyof T, params?: Record<string, string | number>) => {
    let text = String(messages[key] ?? String(key));
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  }) as Translator<T>;
  fn.locale = FALLBACK_LOCALE;
  fn.number = (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(FALLBACK_LOCALE, options).format(value);
  return fn;
}

export function useLocale(override?: string) {
  return override ?? FALLBACK_LOCALE;
}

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
      } else if (external) external.current = node;
    },
    [internal, external],
  );
}

export function useWidthAs<T>(
  ref: RefObject<HTMLElement | null>,
  read: (width: number) => T,
  fallback: T,
  key?: unknown,
): T {
  const [value, setValue] = useState(fallback);
  const latest = useRef(read);
  latest.current = read;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = getComputedStyle(el);
    const edges = [
      "paddingLeft",
      "paddingRight",
      "borderLeftWidth",
      "borderRightWidth",
    ] as const;
    const box = parseFloat(s.width);
    const outer = Number.isFinite(box) ? box : el.offsetWidth;
    const inner =
      Number.isFinite(box) && s.boxSizing !== "border-box"
        ? 0
        : edges.reduce((w, k) => w + parseFloat(s[k]), 0);
    setValue(latest.current(outer - inner));
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setValue(latest.current(e.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, key]);
  return value;
}

export function useActive(
  ref: RefObject<Element | null>,
  { margin = "120px" }: { margin?: string } = {},
) {
  const [inView, setInView] = useState(true);
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => setInView(e ? e.isIntersecting : true),
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  useEffect(() => {
    const on = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return inView && visible;
}

export function useNow(ticking = false, every = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useLayoutEffect(() => {
    setNow(Date.now());
    if (!ticking) return;
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [ticking, every]);
  return now;
}

type Seen = { el: HTMLElement; x: number; y: number; w: number; h: number };

export function useFlip(container: RefObject<HTMLElement | null>) {
  const last = useRef<Map<string, Seen> | null>(null);
  const lastWidth = useRef(0);

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) {
      last.current = null;
      return;
    }
    const box = root.getBoundingClientRect();
    const now = new Map<string, Seen>();
    for (const el of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      const r = el.getBoundingClientRect();
      now.set(el.dataset.flip!, {
        el,
        x: r.left - box.left + root.scrollLeft,
        y: r.top - box.top + root.scrollTop,
        w: r.width,
        h: r.height,
      });
    }
    const reflowed = Math.abs(box.width - lastWidth.current) > 0.5;
    lastWidth.current = box.width;
    const before = reflowed ? null : last.current;
    last.current = now;
    if (!before) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    for (const [key, at] of now) {
      const was = before.get(key);
      if (!was) {
        at.el.animate(
          [
            { opacity: 0, transform: "translateY(-4px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" },
        );
        continue;
      }
      const dy = was.y - at.y;
      if (Math.abs(dy) > 0.5) {
        at.el.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: "none" }],
          { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" },
        );
      }
    }
  });
}
