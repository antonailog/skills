"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

const browser = typeof window !== "undefined";
if (browser) {
  gsap.registerPlugin(useGSAP, CustomEase);
  CustomEase.create("cuelark-stepper-cue", "M0,0 C0.23,1 0.32,1 1,1");
  CustomEase.create("cuelark-stepper-cue-snap", "M0,0 C0.25,1.4 0.4,1 1,1");
}

export function motionScale(el?: Element | null): number {
  if (typeof window === "undefined") return 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const raw = getComputedStyle(el ?? document.documentElement).getPropertyValue(
    "--cuelark-stepper-motion",
  );
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? Math.max(0, value) : 1;
}

export function cueTo(
  target: Element,
  vars: gsap.TweenVars,
  scale = motionScale(target),
) {
  return scale === 0
    ? gsap.set(target, { ...vars, duration: 0, delay: 0 })
    : gsap.to(target, {
        ease: "cuelark-stepper-cue",
        duration: 0.35,
        ...vars,
      });
}

export { gsap, useGSAP };
