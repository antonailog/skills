import { readMotionFactor } from "./motion-tokens";

/**
 * The arithmetic of a hand on a part, shared by every part that is dragged, thrown or pulled (useDrag is the pointer
 * side). Three pieces, each from how real interfaces feel (Apple, "Designing Fluid Interfaces", WWDC 2018):
 *
 * - velocity: read from the last ~100 ms of movement, so the release carries the speed of the flick, not of the whole drag;
 * - projection: where a thrown thing would come to rest if it slid on with the look's carry (`project`), so a part
 *   can decide on release (the nearest value, step or preset to that point) instead of after an animation;
 * - give: past a limit the part follows the hand less and less (`rubberband`) instead of stopping dead, and springs back.
 *
 * How much a part carries and gives is the look's material, read once per gesture from the element (`readHand`):
 * `--m-hand-carry`, `--m-hand-give` and `--m-hand-bounce` (preset-source.css), with `--m-morph-weight` scaling how
 * long things take to settle (times a motion token's duration, which carries the speed setting). Reduced motion
 * carries nothing, gives nothing and never bounces.
 */

export interface Hand {
  /** How far a release carries: 0 stops where the hand let go, 1 slides on freely (see `project`). */
  carry: number;
  /** How much a part follows the hand past a limit: 0 is a hard stop, 0.55 a phone's rubber band. */
  give: number;
  /** Bounce of a released held object (0 critically damped). Only for what the pointer held. */
  bounce: number;
  /** The look's weight (`--m-morph-weight`): multiply a motion token's duration by it. The token already carries the
   *  speed setting, so the weight never does. */
  weight: number;
  /** Reduced or no motion: land at once. */
  reduced: boolean;
}

/** The hand the defaults describe; also what a server or a test without styles gets. */
export const DEFAULT_HAND: Hand = { carry: 0.8, give: 0.45, bounce: 0.14, weight: 1, reduced: false };

const num = (style: CSSStyleDeclaration, name: string, fallback: number) => {
  const v = Number.parseFloat(style.getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
};

/** The look's physics at `el`, read once at the start of a gesture (never per frame). */
export function readHand(el: Element | null | undefined): Hand {
  if (!el || typeof getComputedStyle === "undefined") return DEFAULT_HAND;
  const style = getComputedStyle(el);
  const factor = readMotionFactor(el);
  // the motion factor is ~0.005 under reduced motion and 1 at the foundation default
  const reduced = factor < 0.05;
  if (reduced) return { carry: 0, give: 0, bounce: 0, weight: 1, reduced: true };
  return {
    carry: num(style, "--m-hand-carry", DEFAULT_HAND.carry),
    give: num(style, "--m-hand-give", DEFAULT_HAND.give),
    bounce: num(style, "--m-hand-bounce", DEFAULT_HAND.bounce),
    weight: num(style, "--m-morph-weight", 1),
    reduced: false,
  };
}

/** Samples of a pointer's path, kept for the last `window` ms, to read its velocity at release. */
export class VelocityTracker {
  private samples: { t: number; x: number; y: number }[] = [];
  // a declared field, not a parameter property: shipped source must also compile under erasableSyntaxOnly (Vite's
  // TypeScript template turns it on), where TypeScript-only syntax with runtime meaning is refused
  private readonly window: number;
  constructor(window = 100) {
    this.window = window;
  }

  add(t: number, x: number, y: number) {
    this.samples.push({ t, x, y });
    const from = t - this.window;
    while (this.samples.length > 2 && this.samples[0].t < from) this.samples.shift();
  }

  /** Units per second over the kept window; 0 when the hand stopped before letting go (a pause of more than the window). */
  velocity(now = this.samples.at(-1)?.t ?? 0): [number, number] {
    const s = this.samples.filter((p) => p.t >= now - this.window);
    if (s.length < 2) return [0, 0];
    // least squares slope over the window: one jittery last sample does not decide the throw
    const n = s.length;
    const mt = s.reduce((a, p) => a + p.t, 0) / n;
    const mx = s.reduce((a, p) => a + p.x, 0) / n;
    const my = s.reduce((a, p) => a + p.y, 0) / n;
    let tt = 0;
    let tx = 0;
    let ty = 0;
    for (const p of s) {
      tt += (p.t - mt) ** 2;
      tx += (p.t - mt) * (p.x - mx);
      ty += (p.t - mt) * (p.y - my);
    }
    if (tt === 0) return [0, 0];
    return [(tx / tt) * 1000, (ty / tt) * 1000];
  }

  reset() {
    this.samples = [];
  }
}

/**
 * How far something released at `velocity` (units/s) slides before friction stops it, with the look's carry. `rate` is
 * the speed kept per millisecond: 0.99 (the default) suits controls on a short scale (a thumb, a puck, a cut), where a
 * flick should carry a little way; 0.998 is a phone list's deceleration, for long scrolling content.
 */
export function project(velocity: number, carry: number, rate = 0.99): number {
  if (carry <= 0) return 0;
  return (((velocity / 1000) * rate) / (1 - rate)) * carry;
}

/**
 * Where a part drawn `overshoot` units past its limit sits, given the room `extent` it moves in: it follows less and
 * less the further it goes and never reaches `extent`. `give` 0 is a hard stop.
 */
export function rubberband(overshoot: number, extent: number, give: number): number {
  if (give <= 0 || extent <= 0) return 0;
  const sign = Math.sign(overshoot);
  const x = Math.abs(overshoot);
  return sign * (1 - 1 / ((x * give) / extent + 1)) * extent;
}

/** `value` held inside [min, max], with the part's give past either end. */
export function within(value: number, min: number, max: number, extent: number, give: number): number {
  if (value < min) return min + rubberband(value - min, extent, give);
  if (value > max) return max + rubberband(value - max, extent, give);
  return value;
}

/** The nearest of `stops` to `value` (a projected landing point picks its step or preset this way). */
export function nearest(value: number, stops: readonly number[]): number {
  let best = stops[0];
  for (const s of stops) if (Math.abs(s - value) < Math.abs(best - value)) best = s;
  return best;
}
