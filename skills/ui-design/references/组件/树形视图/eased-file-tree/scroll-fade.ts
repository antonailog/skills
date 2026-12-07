import { useEffect, type CSSProperties, type RefObject } from "react";

const EDGE_VARS = {
  y: ["--eft-scroll-y-start", "--eft-scroll-y-end"],
} as const;

export function scrollFadeMask(axis: "y", size = 20): CSSProperties {
  const [start, end] = EDGE_VARS[axis];
  const image = `linear-gradient(to bottom, transparent, #000 min(${size}px, var(${start}, 0px)), #000 calc(100% - min(${size}px, var(${end}, 0px))), transparent)`;
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskRepeat: "no-repeat",
  } as CSSProperties;
}

export function useScrollEdges(ref: RefObject<HTMLElement | null>, axis: "y") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const [startVar, endVar] = EDGE_VARS[axis];
    const update = () => {
      const top = el.scrollTop;
      el.style.setProperty(startVar, `${Math.max(0, top)}px`);
      el.style.setProperty(endVar, `${Math.max(0, el.scrollHeight - el.clientHeight - top)}px`);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref, axis]);
}
