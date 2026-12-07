// Beamline 的运行时（appearance / localization / activity）和十来个 hooks 收成这一个文件：
// 只留 reasoning 用到的部分，动效时长取 prism 外观的默认值（motion.css），减弱动效读系统设置
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, type Ref, type RefObject } from "react";

/** motion.css 的默认值（秒），--pui-motion-scale = 1 */
export const MOTION = {
  duration: { considered: 0.36, morph: 0.28, standard: 0.2 },
  stagger: { word: 0.03 },
  easeDefault: "cubic-bezier(0.42, 0, 0.58, 1)",
};

const QUERY = "(prefers-reduced-motion: reduce)";
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export function useComposedRef<T>(internal: RefObject<T | null>, external?: Ref<T>) {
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

/** 原作 lib/now 的 useNow：先读一次时间，ticking 时每 every ms 再读 */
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

/** 原作 hooks/use-width-morph：文字变了，宽度从旧值缓到新值，后面的箭头滑过去而不是跳 */
export function useWidthMorph(ref: RefObject<HTMLElement | null>, key: unknown) {
  const reduced = useReducedMotion();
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
    if (!el) return;
    const from = easing.current ? el.getBoundingClientRect().width : last.current;
    easing.current?.cancel();
    easing.current = null;
    const box = el.getBoundingClientRect();
    const to = box.width;
    last.current = to;
    const ms = MOTION.duration.morph * 1000;
    if (from === null || Math.abs(from - to) < 0.5 || reduced) return;
    if (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) return;
    const animation = el.animate([{ width: `${from}px` }, { width: `${to}px` }], {
      duration: ms,
      easing: MOTION.easeDefault,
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
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}
