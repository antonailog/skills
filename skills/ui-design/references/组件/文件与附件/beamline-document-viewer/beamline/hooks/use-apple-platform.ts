"use client";

import { useSyncExternalStore } from "react";
import { isApplePlatform } from "../lib/platform";

const never = () => () => {};

/** isApplePlatform() for rendering: false on the server and in the first hydrated paint, the real answer after. */
export function useApplePlatform() {
  return useSyncExternalStore(never, isApplePlatform, () => false);
}
