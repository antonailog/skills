export const RUBBER_BAND = 0.55;
export const DECELERATION = { normal: 0.998, fast: 0.99 } as const;

export function project(
  velocity: number,
  decelerationRate: number = DECELERATION.normal,
) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function nearest(value: number, points: readonly number[]) {
  let best = 0;
  for (let i = 1; i < points.length; i++) {
    if (Math.abs(points[i] - value) < Math.abs(points[best] - value)) best = i;
  }
  return best;
}

type Sample = { t: number; p: number };

export function createVelocityTracker(window = 100, rest = 60) {
  let samples: Sample[] = [];
  return {
    reset() {
      samples = [];
    },
    add(p: number, t = performance.now()) {
      samples.push({ t, p });
      while (samples.length > 2 && t - samples[1].t > window) samples.shift();
    },
    velocity(now = performance.now()) {
      if (samples.length < 2) return 0;
      const last = samples[samples.length - 1];
      if (now - last.t > rest) return 0;
      const first = samples[0];
      const dt = (last.t - first.t) / 1000;
      return dt > 0 ? (last.p - first.p) / dt : 0;
    },
  };
}
