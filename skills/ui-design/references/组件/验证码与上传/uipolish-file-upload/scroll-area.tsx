"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type Ref } from "react";
import styles from "./scroll-area.module.css";

type ScrollAreaProps = Omit<ComponentProps<"div">, "ref"> & {
  label?: string;
  orientation?: "vertical" | "horizontal";
  fade?: boolean;
  ref?: Ref<HTMLDivElement>;
};

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, summary, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

const PRESSABLE = "a[href], button, input, select, textarea, label, summary, [role], [tabindex]";

export function ScrollArea({
  label,
  orientation = "vertical",
  fade = true,
  className,
  style,
  children,
  ref,
  "aria-labelledby": labelledBy,
  ...props
}: ScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [tabStop, setTabStop] = useState(false);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const vertical = orientation === "vertical";
    const cssFades = typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");
    let frame = 0;
    let ready = false;

    const measure = () => {
      const pos = Math.abs(vertical ? viewport.scrollTop : viewport.scrollLeft);
      const max = vertical
        ? viewport.scrollHeight - viewport.clientHeight
        : viewport.scrollWidth - viewport.clientWidth;
      viewport.toggleAttribute("data-fits", max <= 1);
      if (!cssFades) {
        viewport.style.setProperty("--uipolish-file-upload-scroll-start", pos > 1 ? "0" : "1");
        viewport.style.setProperty("--uipolish-file-upload-scroll-end", pos < max - 1 ? "0" : "1");
      }
      const bar = vertical ? viewport.offsetWidth - viewport.clientWidth : viewport.offsetHeight - viewport.clientHeight;
      viewport.style.setProperty("--uipolish-file-upload-scroll-bar", `${Math.max(0, bar)}px`);
      setTabStop(max > 1 && content.querySelector(FOCUSABLE) === null);
      if (!ready) {
        ready = true;
        frame = requestAnimationFrame(() => {
          viewport.dataset.ready = "";
        });
      }
    };

    let pending = 0;
    const onScroll = () => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        measure();
      });
    };

    const onWheel = (event: WheelEvent) => {
      if (vertical || event.ctrlKey || event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = viewport.scrollWidth - viewport.clientWidth;
      if (max <= 1) return;
      const rtl = getComputedStyle(viewport).direction === "rtl";
      const step =
        event.deltaMode === 1
          ? event.deltaY * 16
          : event.deltaMode === 2
            ? event.deltaY * viewport.clientWidth
            : event.deltaY;
      const pos = Math.abs(viewport.scrollLeft);
      const forward = step > 0;
      if ((forward && pos >= max - 1) || (!forward && pos <= 1)) return;
      event.preventDefault();
      viewport.scrollLeft += rtl ? -step : step;
    };

    const reveal = (target: Element | null) => {
      if (!target || !content.contains(target)) return;
      const computed = getComputedStyle(viewport);
      const pad = parseFloat(vertical ? computed.scrollPaddingTop : computed.scrollPaddingLeft) || 0;
      const v = viewport.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const [start, end, from, to] = vertical
        ? [t.top, t.bottom, v.top, v.bottom]
        : [t.left, t.right, v.left, v.right];
      if (end - start > to - from - pad * 2) return;
      const by = start < from + pad ? start - from - pad : end > to - pad ? end - to + pad : 0;
      if (Math.abs(by) < 1) return;
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      viewport.scrollBy({ [vertical ? "top" : "left"]: by, behavior });
    };
    const onClick = (event: MouseEvent) => {
      if (event.isTrusted && event.target instanceof Element) reveal(event.target.closest(PRESSABLE));
    };
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches(":focus-visible")) reveal(event.target);
    };

    measure();
    viewport.addEventListener("click", onClick);
    viewport.addEventListener("focusin", onFocusIn);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("wheel", onWheel, { passive: false });
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(content);
    const mutation = new MutationObserver(measure);
    mutation.observe(content, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "tabindex", "href"],
    });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      viewport.removeEventListener("click", onClick);
      viewport.removeEventListener("focusin", onFocusIn);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("wheel", onWheel);
      resize.disconnect();
      mutation.disconnect();
      delete viewport.dataset.ready;
      viewport.removeAttribute("data-fits");
    };
  }, [orientation]);

  function setRefs(node: HTMLDivElement | null) {
    viewportRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  const named = Boolean(label || labelledBy);

  return (
    <div
      className={className ? `${styles.root} ${className}` : styles.root}
      style={style}
      data-orientation={orientation}
    >
      <div
        ref={setRefs}
        className={styles.viewport}
        data-orientation={orientation}
        data-fade={fade ? "" : undefined}
        role={named ? "region" : undefined}
        aria-label={label}
        aria-labelledby={labelledBy}
        tabIndex={tabStop ? 0 : undefined}
        {...props}
      >
        <div ref={contentRef} className={styles.content}>
          {children}
        </div>
      </div>
    </div>
  );
}
