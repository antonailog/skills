"use client";

import { useEffect } from "react";

// Bundlers replace NODE_ENV for browser builds; this declaration emits no Node dependency.
declare const process: { env: { NODE_ENV?: string } };

const warned = new Set<string>();

/** Report a legacy prop once after mount in development; production and server renders stay silent. */
export function useDeprecatedProp(component: string, prop: string, replacement: string, supplied: boolean) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !supplied) return;
    const key = `${component}.${prop}`;
    if (warned.has(key)) return;
    warned.add(key);
    console.warn(`[Beamline] ${key} is deprecated. Use ${replacement} instead; the legacy prop still works.`);
  }, [component, prop, replacement, supplied]);
}
