"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";

const same = (width: number) => width;

/**
 * The width of an element's content box, kept current with a ResizeObserver. It is first read in a layout effect, so
 * a layout chosen by width (a narrow mode, a chart's scale) is right in the first frame instead of jumping a frame
 * later. `fallback` stands in on the server and until the element exists; `key` re-measures when the element is
 * replaced (one that exists only in one view).
 */
export function useContentWidth(ref: RefObject<HTMLElement | null>, fallback: number, key?: unknown): number {
  return useWidthAs(ref, same, fallback, key);
}

/**
 * The same width, kept as what a part needs from it (`(w) => w < 640` for a narrow mode): the part renders again only
 * when that changes, not at every pixel.
 */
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
    // the computed width is fractional and ignores transforms, like the observer's content box
    const s = getComputedStyle(el);
    const edges = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"] as const;
    const box = parseFloat(s.width);
    const outer = Number.isFinite(box) ? box : el.offsetWidth;
    const inner =
      Number.isFinite(box) && s.boxSizing !== "border-box" ? 0 : edges.reduce((w, k) => w + parseFloat(s[k]), 0);
    setValue(latest.current(outer - inner));
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setValue(latest.current(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, key]);
  return value;
}

/**
 * The height of an element's content box, kept current like `useContentWidth`: for parts that lay out at whatever
 * height their parent gives them (a chart, a map or a book that fills its panel). Read in a layout effect, so the first
 * frame is right; with `enabled` false nothing is measured and the fallback stands.
 */
export function useContentHeight(
  ref: RefObject<HTMLElement | null>,
  fallback: number,
  key?: unknown,
  enabled = true,
): number {
  const [value, setValue] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const s = getComputedStyle(el);
    setValue(el.clientHeight - (parseFloat(s.paddingTop) || 0) - (parseFloat(s.paddingBottom) || 0));
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setValue(e.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, key, enabled]);
  return enabled ? value : fallback;
}
