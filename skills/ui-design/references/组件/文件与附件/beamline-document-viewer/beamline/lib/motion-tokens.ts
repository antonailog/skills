import { semanticMotion } from "./motion-source";

export const APPEARANCE_EVENT = "beamline-dv-appearance-change";

export type EaseTuple = readonly [number, number, number, number];

export interface MotionTokens {
  duration: {
    fast: number;
    standard: number;
    considered: number;
    feedback: number;
    flash: number;
    in: number;
    out: number;
    exit: number;
  };
  ease: {
    default: EaseTuple;
    standard: EaseTuple;
    enter: EaseTuple;
    exit: EaseTuple;
    inOut: EaseTuple;
    outStrong: EaseTuple;
    drawer: EaseTuple;
  };
  spring: {
    snappy: { visualDuration: number; bounce: number };
    morph: { visualDuration: number; bounce: number };
    gentle: { visualDuration: number; bounce: number };
  };
  stagger: {
    item: number;
    line: number;
    word: number;
  };
  blur: {
    subtle: number;
  };
  pressScale: number;
  css: {
    spring: string;
    springBounce: string;
    overshoot: string;
  };
}

export function motionAt(factor = 1): MotionTokens {
  const f = Math.max(0.001, factor);
  return {
    duration: {
      fast: semanticMotion.duration.fast * f,
      standard: semanticMotion.duration.standard * f,
      considered: semanticMotion.duration.considered * f,
      feedback: semanticMotion.duration.feedback * f,
      flash: semanticMotion.duration.flash * f,
      in: semanticMotion.duration.in * f,
      out: semanticMotion.duration.out * f,
      exit: semanticMotion.duration.exit * f,
    },
    ease: { ...semanticMotion.ease },
    spring: {
      snappy: {
        visualDuration: semanticMotion.spring.snappy.visualDuration * f,
        bounce: semanticMotion.spring.snappy.bounce,
      },
      morph: {
        visualDuration: semanticMotion.spring.morph.visualDuration * f,
        bounce: semanticMotion.spring.morph.bounce,
      },
      gentle: {
        visualDuration: semanticMotion.spring.gentle.visualDuration * f,
        bounce: semanticMotion.spring.gentle.bounce,
      },
    },
    stagger: {
      item: semanticMotion.stagger.item * f,
      line: semanticMotion.stagger.line * f,
      word: semanticMotion.stagger.word * f,
    },
    blur: { subtle: semanticMotion.blur.subtle },
    pressScale: semanticMotion.pressScale,
    css: {
      spring: "cubic-bezier(0.22, 1, 0.36, 1)",
      springBounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      overshoot: "cubic-bezier(0.22, 1.2, 0.36, 1)",
    },
  };
}

export const motionTokens: MotionTokens = motionAt(1);

export function motionEase(raw: string | undefined, fallback: EaseTuple): EaseTuple {
  if (!raw) return fallback;
  const match = /cubic-bezier\(\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*\)/i.exec(raw);
  if (!match) return fallback;
  const nums = match.slice(1, 5).map(Number);
  if (nums.some((n) => !Number.isFinite(n))) return fallback;
  return [nums[0], nums[1], nums[2], nums[3]] as const;
}

export function cssEase(ease: EaseTuple | string, fallback = "ease-out"): string {
  if (typeof ease === "string") return ease || fallback;
  if (Array.isArray(ease) && ease.length === 4) {
    return `cubic-bezier(${ease[0]}, ${ease[1]}, ${ease[2]}, ${ease[3]})`;
  }
  return fallback;
}

export function parseCssTimeSeconds(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number.parseFloat(trimmed);
  if (!Number.isFinite(num)) return undefined;
  if (trimmed.endsWith("ms")) return num / 1000;
  if (trimmed.endsWith("s")) return num;
  return num;
}

export function readMotionFactor(el: Element | null | undefined): number {
  if (!el || typeof getComputedStyle === "undefined") return 1;
  const style = getComputedStyle(el);
  const scale = Number.parseFloat(style.getPropertyValue("--pui-motion-scale"));
  const look = Number.parseFloat(style.getPropertyValue("--pui-motion-look"));
  return (Number.isFinite(scale) ? scale : 1) * (Number.isFinite(look) ? look : 1);
}
