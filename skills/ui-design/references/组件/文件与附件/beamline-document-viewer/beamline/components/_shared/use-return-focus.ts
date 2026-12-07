"use client";

import { useRef } from "react";
import { useAppearanceRoot } from "../../runtime/appearance";

/**
 * Where focus goes when a modal layer closes. Radix returns it to its own Trigger; a layer opened another way (a
 * controlled `open`, a menu item, a shortcut) would drop focus on <body>. Spread the result on the Radix content: it
 * remembers what had focus as the layer opened and returns there, unless the caller's own handler prevents it.
 * If that opener is removed, return to its surviving owning region, or the managed scope's visual root.
 */
export function useReturnFocus({
  onOpenAutoFocus,
  onCloseAutoFocus,
}: { onOpenAutoFocus?: (event: Event) => void; onCloseAutoFocus?: (event: Event) => void } = {}) {
  track();
  const before = useRef<HTMLElement | null>(null);
  const regions = useRef<HTMLElement[]>([]);
  const scope = useAppearanceRoot();
  return {
    onOpenAutoFocus: (event: Event) => {
      before.current = outside(document.activeElement, event.currentTarget as Element | null);
      const owners: HTMLElement[] = [];
      let ancestor = before.current;
      while (ancestor) {
        if (ancestor !== document.body && ancestor.matches("[data-return-region]")) owners.push(ancestor);
        ancestor = ancestor.parentElement;
      }
      const root = scope ?? before.current?.closest<HTMLElement>(".pui");
      if (root && root !== document.body && !owners.includes(root)) owners.push(root);
      regions.current = owners;
      onOpenAutoFocus?.(event);
    },
    /** `layer` is the layer's own element, for a caller that runs this itself instead of Radix. */
    onCloseAutoFocus: (event: Event, layer: Element | null = event.currentTarget as Element | null) => {
      onCloseAutoFocus?.(event);
      if (event.defaultPrevented) return;
      // a layer whose field took focus as it mounted (autoFocus) never hears that it opened (Radix skips the mount
      // focus): the opener is then the last element focused outside it
      const el =
        before.current && before.current.isConnected && !layer?.contains?.(before.current)
          ? before.current
          : outside(null, layer);
      if (el && el !== document.body && el.isConnected) {
        event.preventDefault();
        el.focus({ preventScroll: true });
        return;
      }
      const region = regions.current.find((owner) => owner.isConnected);
      if (region) {
        event.preventDefault();
        // Regions need not be tab stops, but they must receive programmatic return focus.
        if (!region.hasAttribute("tabindex")) region.tabIndex = -1;
        region.focus({ preventScroll: true });
      }
    },
  };
}

/** The last elements that took focus or were pressed, newest last, noted as it happened (capture phase, once per
 *  page). Presses count too: a click on a button does not focus it everywhere (Safari), and the control that was
 *  pressed is the opener a layer should give focus back to. */
const trail: Element[] = [];
let tracking = false;
const PRESSABLE =
  "button, a[href], [role=button], [role=menuitem], [role=option], [role=tab], [tabindex], input, select, textarea";
function note(el: Element | null) {
  if (!el || el === document.body) return;
  if (trail.at(-1) === el) return;
  trail.push(el);
  if (trail.length > 24) trail.shift();
}
function track() {
  if (tracking || typeof document === "undefined") return;
  tracking = true;
  // A lazily mounted layer may be the first focus consumer on the page. Remember its opener before child autofocus.
  note(document.activeElement);
  document.addEventListener("focusin", (event) => note(event.target as Element | null), true);
  document.addEventListener(
    "pointerdown",
    (event) => note((event.target as Element | null)?.closest?.(PRESSABLE) ?? null),
    true,
  );
}

/** `active` unless it is inside `layer`; then the most recent element focused outside the layer that still exists. */
function outside(active: Element | null, layer: Element | null): HTMLElement | null {
  if (active && active !== document.body && !layer?.contains?.(active)) return active as HTMLElement;
  for (let i = trail.length - 1; i >= 0; i--) {
    const el = trail[i];
    if (el.isConnected && el !== document.body && !layer?.contains?.(el)) return el as HTMLElement;
  }
  return null;
}
