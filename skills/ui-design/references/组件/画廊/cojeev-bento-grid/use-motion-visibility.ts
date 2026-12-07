"use client";
import * as React from "react";

function subscribePreferences(listener: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", listener);
  document.addEventListener("visibilitychange", listener);
  return () => {
    media.removeEventListener("change", listener);
    document.removeEventListener("visibilitychange", listener);
  };
}

function readPreferences() {
  return (
    document.visibilityState === "visible" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useMotionVisibility(
  ref: React.RefObject<Element | null>,
  mountedElement?: Element | null,
) {
  const permitted = React.useSyncExternalStore(
    subscribePreferences,
    readPreferences,
    () => false,
  );
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const element = mountedElement ?? ref.current;
    if (!element) {
      setInView(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, mountedElement]);

  return { enabled: permitted, inView };
}
