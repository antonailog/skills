"use client";

/**
 * Ported from Cuelark UI src/lib/motion.ts (MIT).
 * Uses prefixed CustomEase names and CSS variable `--cuelark-flip-grid-motion`
 * to avoid collisions across candidate demos.
 */
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

export const CUE_EASE = "cuelark-flip-grid-cue";
export const CUE_SNAP_EASE = "cuelark-flip-grid-cue-snap";

const browser = typeof window !== "undefined";
if (browser) {
  gsap.registerPlugin(useGSAP, CustomEase);
  CustomEase.create(CUE_EASE, "M0,0 C0.23,1 0.32,1 1,1");
  CustomEase.create(CUE_SNAP_EASE, "M0,0 C0.25,1.4 0.4,1 1,1");
}

export function motionScale(el?: Element | null): number {
  if (typeof window === "undefined") return 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const raw = getComputedStyle(el ?? document.documentElement).getPropertyValue(
    "--cuelark-flip-grid-motion",
  );
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? Math.max(0, value) : 1;
}

export function cuePing(
  host: HTMLElement,
  event: { clientX: number; clientY: number },
) {
  const scale = motionScale(host);
  if (scale === 0) return;
  const rect = host.getBoundingClientRect();
  const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
  const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
  const size =
    Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2;
  const ring = document.createElement("span");
  ring.setAttribute("aria-hidden", "true");
  ring.dataset.slot = "ping";
  Object.assign(ring.style, {
    position: "absolute",
    left: `${x}px`,
    top: `${y}px`,
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: `${-size / 2}px`,
    marginTop: `${-size / 2}px`,
    borderRadius: "9999px",
    border: "1.5px solid var(--cuelark-flip-grid-signal, currentColor)",
    pointerEvents: "none",
  });
  host.appendChild(ring);
  gsap.fromTo(
    ring,
    { scale: 0.1, opacity: 0.45 },
    {
      scale: 1,
      opacity: 0,
      duration: 0.5 + 0.1 * scale,
      ease: CUE_EASE,
      onComplete: () => ring.remove(),
    },
  );
}

export { gsap, useGSAP };
