import { useEffect, type RefObject } from "react";

export function useScrollFades(ref: RefObject<HTMLElement | null>, axis: "x" | "y" = "y") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const [start, end] =
      axis === "x"
        ? ["--eased-tabs-fade-start", "--eased-tabs-fade-end"]
        : ["--eased-tabs-fade-top", "--eased-tabs-fade-bottom"];
    const update = () => {
      const [pos, size, view] =
        axis === "x"
          ? [el.scrollLeft, el.scrollWidth, el.clientWidth]
          : [el.scrollTop, el.scrollHeight, el.clientHeight];
      el.style.setProperty(start, pos > 1 ? "20px" : "0px");
      el.style.setProperty(end, size - view - pos > 1 ? "20px" : "0px");
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref, axis]);
}
