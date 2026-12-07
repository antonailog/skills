"use client";

import { useSyncExternalStore } from "react";

// one MediaQueryList per query: React reads the snapshot on every render, and a part that renders thirty times a
// second (a playing audio player's clock) would otherwise ask the browser for a new list each time
const lists = new Map<string, MediaQueryList>();
const list = (query: string) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
  let m = lists.get(query);
  if (!m) lists.set(query, (m = window.matchMedia(query)));
  return m;
};

/** True while the media query matches; false on the server and in the first client render of SSR output. */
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

/** Phone-width layouts: below 768px. */
export const usePhone = () => useMediaQuery("(max-width: 767px)");
