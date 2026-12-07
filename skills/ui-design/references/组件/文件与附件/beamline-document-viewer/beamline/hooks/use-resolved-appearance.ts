"use client";

import { useEffect, useState, type RefObject } from "react";
import { parseCssTimeSeconds } from "../lib/motion-tokens";
import { useReducedMotionSafe } from "./use-reduced-motion-safe";

export interface ResolvedAppearanceRequest {
  times?: string[];
  easings?: string[];
  numbers?: string[];
  typography?: boolean;
}

export interface ResolvedAppearance {
  ready: boolean;
  reducedMotion: boolean;
  motionMode: "full" | "reduced" | "none";
  times: Record<string, number | undefined>;
  easings: Record<string, string | undefined>;
  numbers: Record<string, number | undefined>;
}

export function useResolvedAppearance(
  hostRef?: RefObject<HTMLElement | null>,
  request?: ResolvedAppearanceRequest,
): ResolvedAppearance {
  const reduced = useReducedMotionSafe();
  const [state, setState] = useState<ResolvedAppearance>(() => ({
    ready: false,
    reducedMotion: reduced,
    motionMode: reduced ? "reduced" : "full",
    times: {},
    easings: {},
    numbers: {},
  }));

  const timesKey = request?.times?.join(",") ?? "";
  const easingsKey = request?.easings?.join(",") ?? "";
  const numbersKey = request?.numbers?.join(",") ?? "";

  useEffect(() => {
    const el = hostRef?.current ?? document.documentElement;
    if (!el || typeof getComputedStyle === "undefined") {
      setState({
        ready: true,
        reducedMotion: reduced,
        motionMode: reduced ? "reduced" : "full",
        times: {},
        easings: {},
        numbers: {},
      });
      return;
    }

    const style = getComputedStyle(el);
    const times: Record<string, number | undefined> = {};
    for (const name of timesKey ? timesKey.split(",") : []) {
      times[name] = parseCssTimeSeconds(style.getPropertyValue(`--pui-${name}`));
    }
    const easings: Record<string, string | undefined> = {};
    for (const name of easingsKey ? easingsKey.split(",") : []) {
      const v = style.getPropertyValue(`--pui-${name}`).trim();
      easings[name] = v || undefined;
    }
    const numbers: Record<string, number | undefined> = {};
    for (const name of numbersKey ? numbersKey.split(",") : []) {
      const v = Number.parseFloat(style.getPropertyValue(`--pui-${name}`));
      numbers[name] = Number.isFinite(v) ? v : undefined;
    }

    setState({
      ready: true,
      reducedMotion: reduced,
      motionMode: reduced ? "reduced" : "full",
      times,
      easings,
      numbers,
    });
  }, [hostRef, reduced, timesKey, easingsKey, numbersKey]);

  return state;
}
