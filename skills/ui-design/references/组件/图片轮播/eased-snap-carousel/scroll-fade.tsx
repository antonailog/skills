"use client";

import { useEffect, type CSSProperties, type RefObject } from "react";

export type FadeAxis = "x" | "y" | "both";

const EDGE_VARS = {
  x: ["--esc-overflow-x-start", "--esc-overflow-x-end"],
  y: ["--esc-overflow-y-start", "--esc-overflow-y-end"],
} as const;

const edgeGradient = (axis: "x" | "y", size: number) => {
  const [start, end] = EDGE_VARS[axis];
  const dir = axis === "y" ? "to bottom" : "to right";
  return `linear-gradient(${dir}, transparent, #000 min(${size}px, var(${start}, 0px)), #000 calc(100% - min(${size}px, var(${end}, 0px))), transparent)`;
};

export function scrollFadeMask(
  axis: FadeAxis = "y",
  size = 20,
): CSSProperties {
  const image =
    axis === "both"
      ? `${edgeGradient("y", size)}, ${edgeGradient("x", size)}`
      : edgeGradient(axis, size);
  const composite =
    axis === "both"
      ? { maskComposite: "intersect", WebkitMaskComposite: "source-in" }
      : {};
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskRepeat: "no-repeat",
    ...composite,
  } as CSSProperties;
}

export function observeScrollContent(el: HTMLElement, update: () => void) {
  const ro = new ResizeObserver(update);
  ro.observe(el);
  for (const child of el.children) ro.observe(child);
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      for (const node of r.addedNodes) {
        if (node instanceof Element) ro.observe(node);
      }
    }
    update();
  });
  mo.observe(el, { childList: true });
  return () => {
    ro.disconnect();
    mo.disconnect();
  };
}

export function useScrollEdges(
  ref: RefObject<HTMLElement | null>,
  axis: FadeAxis = "y",
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (axis !== "x") {
        const top = el.scrollTop;
        el.style.setProperty(EDGE_VARS.y[0], `${Math.max(0, top)}px`);
        el.style.setProperty(
          EDGE_VARS.y[1],
          `${Math.max(0, el.scrollHeight - el.clientHeight - top)}px`,
        );
      }
      if (axis !== "y") {
        const left = Math.abs(el.scrollLeft);
        el.style.setProperty(EDGE_VARS.x[0], `${Math.max(0, left)}px`);
        el.style.setProperty(
          EDGE_VARS.x[1],
          `${Math.max(0, el.scrollWidth - el.clientWidth - left)}px`,
        );
      }
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const unobserve = observeScrollContent(el, update);
    return () => {
      el.removeEventListener("scroll", update);
      unobserve();
    };
  }, [ref, axis]);
}
