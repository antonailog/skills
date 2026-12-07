"use client";

import { useContext, useEffect, useState, type RefObject } from "react";

import { ActivityContext } from "../runtime/activity";

/**
 * Whether an animated element should be doing work: it is (nearly) on screen and the tab is visible. Every
 * continuously animated component gates its loop, shader or CSS animation on this, so an effect scrolled out of view,
 * behind another tab, or in a collapsed panel costs nothing. One IntersectionObserver per element; no polling.
 */
export function useActive(
  ref: RefObject<Element | null>,
  {
    margin = "120px",
    key,
    idle = true,
  }: {
    margin?: string;
    /** Re-attach when this changes (an element that mounts later). */
    key?: unknown;
    /** Pause continuous work at the host idle boundary. Finite sequences set false so they finish. */
    idle?: boolean;
  } = {},
) {
  const active = useContext(ActivityContext);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, key]);
  useEffect(() => {
    const on = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return (!idle || active) && inView && visible;
}
