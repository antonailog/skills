import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import styles from "./icons.module.css";

type Stroke = {
  d: string;
  cut?: boolean;
  block?: boolean;
  pip?: boolean;
  solid?: boolean;
};

const RING = "M14.25 8a6.25 6.25 0 1 1-12.5 0a6.25 6.25 0 1 1 12.5 0";

const ICONS = {
  close: {
    a: { d: "M4.75 4.75 L11.25 11.25" },
    b: { d: "M4.75 11.25 L11.25 4.75" },
  },
  info: {
    ring: { d: RING },
    stem: { d: "M8 7.25 L8 11.25" },
    dot: { d: "M8 4.75 L8 4.76" },
  },
  alert: {
    ring: { d: RING },
    stem: { d: "M8 4.75 L8 8.5" },
    dot: { d: "M8 11.25 L8 11.26" },
  },
  "check-circle": {
    ring: { d: RING },
    tick: { d: "M5.5 8.25 L7.25 10 L10.5 6.25" },
  },
  warning: {
    tri: {
      d: "M6.92 3.1a1.25 1.25 0 0 1 2.16 0l5 8.65a1.25 1.25 0 0 1-1.08 1.875H3a1.25 1.25 0 0 1-1.08-1.875Z",
    },
    stem: { d: "M8 6.25 L8 9" },
    dot: { d: "M8 11.25 L8 11.26" },
  },
} satisfies Record<string, Record<string, Stroke>>;

export type IconName = keyof typeof ICONS;

const table = ICONS as Record<IconName, Record<string, Stroke>>;

type Pt = readonly [number, number];
type Seg = (t: number) => Pt;

type Strand = {
  key: string;
  d: string;
  sig: string;
  closed: boolean;
  pts: Pt[];
  seg: Pt[];
  cls: string;
};

const N = 49;
const NUM = /-?(?:\d+\.\d+|\.\d+|\d+)(?:e-?\d+)?/g;
const ARITY: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  A: 7,
  Z: 0,
};

const lineSeg =
  (x0: number, y0: number, x1: number, y1: number): Seg =>
  (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];

const cubicSeg =
  (p: number[]): Seg =>
  (t) => {
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const e = t * t * t;
    return [
      a * p[0] + b * p[2] + c * p[4] + e * p[6],
      a * p[1] + b * p[3] + c * p[5] + e * p[7],
    ];
  };

function arcSeg(
  x0: number,
  y0: number,
  rx: number,
  ry: number,
  deg: number,
  large: number,
  sweep: number,
  x1: number,
  y1: number
): Seg {
  if (!rx || !ry) return lineSeg(x0, y0, x1, y1);
  const phi = (deg * Math.PI) / 180;
  const sin = Math.sin(phi);
  const cos = Math.cos(phi);
  const dx = (x0 - x1) / 2;
  const dy = (y0 - y1) / 2;
  const px = cos * dx + sin * dy;
  const py = -sin * dx + cos * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const grow = Math.sqrt((px * px) / (rx * rx) + (py * py) / (ry * ry));
  if (grow > 1) {
    rx *= grow;
    ry *= grow;
  }
  const den = rx * rx * py * py + ry * ry * px * px;
  const k =
    (large === sweep ? -1 : 1) *
    Math.sqrt(Math.max(0, (rx * rx * ry * ry - den) / den));
  const cxp = (k * rx * py) / ry;
  const cyp = (-k * ry * px) / rx;
  const cx = cos * cxp - sin * cyp + (x0 + x1) / 2;
  const cy = sin * cxp + cos * cyp + (y0 + y1) / 2;
  const a0 = Math.atan2((py - cyp) / ry, (px - cxp) / rx);
  let da = Math.atan2((-py - cyp) / ry, (-px - cxp) / rx) - a0;
  if (sweep && da < 0) da += 2 * Math.PI;
  if (!sweep && da > 0) da -= 2 * Math.PI;
  return (t) => {
    const a = a0 + da * t;
    const ex = rx * Math.cos(a);
    const ey = ry * Math.sin(a);
    return [cx + cos * ex - sin * ey, cy + sin * ex + cos * ey];
  };
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const r2 = (n: number) => Math.round(n * 100) / 100;

function resample(line: Pt[], keep: number[] = []): Pt[] {
  const at = [0];
  for (let i = 1; i < line.length; i++)
    at.push(at[i - 1] + dist(line[i - 1], line[i]));
  const total = at[at.length - 1];
  if (total === 0) return Array.from({ length: N }, () => line[0]);
  const point = (len: number): Pt => {
    let i = 1;
    while (i < at.length - 1 && at[i] < len) i++;
    const span = at[i] - at[i - 1] || 1;
    const t = (len - at[i - 1]) / span;
    return [
      line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
      line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t,
    ];
  };
  const out = Array.from({ length: N }, (_, i) => point((total * i) / (N - 1)));
  for (const len of keep) out[Math.round((len / total) * (N - 1))] = point(len);
  return out;
}

function strandsOf(key: string, s: Stroke): Strand[] {
  const out: Strand[] = [];
  const cls = [
    styles.strand,
    s.solid && styles.solid,
    s.block && styles.block,
    s.pip && styles.pip,
  ]
    .filter(Boolean)
    .join(" ");
  let segs: Seg[] = [];
  let sig = "";
  let d = "";
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cx = 0;
  let cy = 0;
  const finish = (closed: boolean) => {
    if (!segs.length) return;
    const fine: Pt[] = [];
    const corners: number[] = [];
    let len = 0;
    for (const seg of segs) {
      for (let i = fine.length ? 1 : 0; i <= 16; i++) {
        const p = seg(i / 16);
        if (fine.length) len += dist(fine[fine.length - 1], p);
        fine.push(p);
      }
      corners.push(len);
    }
    const per = Math.floor((N - 1) / segs.length);
    const seg: Pt[] = [];
    for (const one of segs) for (let i = 0; i < per; i++) seg.push(one(i / per));
    const last = segs[segs.length - 1](1);
    while (seg.length < N) seg.push(last);
    out.push({
      key: `${key}#${out.length}`,
      d,
      sig,
      closed,
      cls,
      pts: resample(fine, corners.slice(0, -1)),
      seg,
    });
    segs = [];
    sig = "";
  };
  for (const cmd of s.d.match(/[a-zA-Z][^a-zA-Z]*/g) ?? []) {
    const c = cmd[0];
    const up = c.toUpperCase();
    const rel = c !== up;
    const n = (cmd.slice(1).match(NUM) ?? []).map(Number);
    const arity = ARITY[up] ?? 0;
    if (up === "Z") {
      if (dist([x, y], [sx, sy]) > 0.001) {
        segs.push(lineSeg(x, y, sx, sy));
        sig += "L";
      }
      d += "Z";
      finish(true);
      x = sx;
      y = sy;
      continue;
    }
    for (let i = 0; i + arity <= n.length; i += arity) {
      const a = n.slice(i, i + arity);
      const ox = rel ? x : 0;
      const oy = rel ? y : 0;
      if (up === "M" && i === 0) {
        finish(false);
        x = sx = a[0] + ox;
        y = sy = a[1] + oy;
        d = `M${r2(x)} ${r2(y)}`;
        continue;
      }
      const as = up === "M" ? "L" : up;
      const word = up === "M" ? (rel ? "l" : "L") : c;
      if (!d) d = `M${r2(x)} ${r2(y)}`;
      d += word + a.join(" ");
      let nx = x;
      let ny = y;
      if (as === "L") [nx, ny] = [a[0] + ox, a[1] + oy];
      else if (as === "H") nx = a[0] + ox;
      else if (as === "V") ny = a[0] + oy;
      else [nx, ny] = [a[arity - 2] + ox, a[arity - 1] + oy];
      if (as === "C") {
        segs.push(
          cubicSeg([
            x,
            y,
            a[0] + ox,
            a[1] + oy,
            a[2] + ox,
            a[3] + oy,
            nx,
            ny,
          ])
        );
        [cx, cy] = [a[2] + ox, a[3] + oy];
      } else if (as === "S") {
        const prev = sig.endsWith("C");
        segs.push(
          cubicSeg([
            x,
            y,
            prev ? 2 * x - cx : x,
            prev ? 2 * y - cy : y,
            a[0] + ox,
            a[1] + oy,
            nx,
            ny,
          ])
        );
        [cx, cy] = [a[0] + ox, a[1] + oy];
      } else if (as === "Q") {
        const qx = a[0] + ox;
        const qy = a[1] + oy;
        segs.push(
          cubicSeg([
            x,
            y,
            x + ((qx - x) * 2) / 3,
            y + ((qy - y) * 2) / 3,
            nx + ((qx - nx) * 2) / 3,
            ny + ((qy - ny) * 2) / 3,
            nx,
            ny,
          ])
        );
      } else if (as === "A") {
        segs.push(arcSeg(x, y, a[0], a[1], a[2], a[3], a[4], nx, ny));
      } else {
        segs.push(lineSeg(x, y, nx, ny));
      }
      sig +=
        as === "S" || as === "Q"
          ? "C"
          : as === "A"
            ? "A"
            : as === "C"
              ? "C"
              : "L";
      x = nx;
      y = ny;
    }
  }
  finish(false);
  return out;
}

const cache = new Map<IconName, Strand[]>();

function strands(name: IconName): Strand[] {
  let all = cache.get(name);
  if (!all) {
    all = Object.entries(table[name]).flatMap(([key, s]) =>
      s.cut ? [] : strandsOf(key, s)
    );
    cache.set(name, all);
  }
  return all;
}

function align(
  from: Pt[],
  to: Pt[],
  closed: boolean
): { pts: Pt[]; cost: number } {
  let best = to;
  let least = Infinity;
  const tryOne = (pts: Pt[]) => {
    let sum = 0;
    for (let i = 0; i < N; i += 2)
      sum += (from[i][0] - pts[i][0]) ** 2 + (from[i][1] - pts[i][1]) ** 2;
    if (sum < least - 1e-6) {
      least = sum;
      best = pts;
    }
  };
  const turned = (pts: Pt[], by: number) => {
    const ring = pts.slice(0, N - 1);
    const out = ring.slice(by).concat(ring.slice(0, by));
    out.push(out[0]);
    return out;
  };
  for (const pts of [to, [...to].reverse()]) {
    tryOne(pts);
    if (closed) for (let by = 3; by < N - 1; by += 3) tryOne(turned(pts, by));
  }
  return { pts: best, cost: Math.sqrt(least / Math.ceil(N / 2)) };
}

function assign(cost: number[][]): number[] {
  const rows = cost.length;
  const cols = cost[0]?.length ?? 0;
  let best: number[] = [];
  let least = Infinity;
  const pick: number[] = [];
  const used = new Array<boolean>(cols).fill(false);
  const walk = (row: number, sum: number) => {
    if (sum >= least) return;
    if (row === rows) {
      least = sum;
      best = [...pick];
      return;
    }
    for (let c = 0; c < cols; c++) {
      if (used[c]) continue;
      used[c] = true;
      pick[row] = c;
      walk(row + 1, sum + cost[row][c]);
      used[c] = false;
    }
  };
  walk(0, 0);
  return best;
}

function nearest(of: Pt[], among: Pt[][]): Pt {
  let best = among[0]?.[0] ?? of[0];
  let least = Infinity;
  for (const pts of among) {
    for (let i = 0; i < pts.length; i += 2) {
      for (let j = 0; j < of.length; j += 4) {
        const far = (pts[i][0] - of[j][0]) ** 2 + (pts[i][1] - of[j][1]) ** 2;
        if (far < least) {
          least = far;
          best = pts[i];
        }
      }
    }
  }
  return best;
}

type El = {
  node: SVGPathElement;
  strand: Strand;
  leaving: boolean;
  now: Pt[];
  from: Pt[];
  to: Pt[];
  trim?: { pts: Pt[]; grow: boolean };
  still: boolean;
};

function bezier(x1: number, y1: number, x2: number, y2: number, t: number) {
  const at = (a: number, b: number, u: number) =>
    3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let lo = 0;
  let hi = 1;
  let u = t;
  for (let i = 0; i < 24; i++) {
    u = (lo + hi) / 2;
    if (at(x1, x2, u) < t) lo = u;
    else hi = u;
  }
  return at(y1, y2, u);
}

function fromNearEnd(pts: Pt[], ink: Pt[][]): Pt[] {
  const near = (p: Pt) => dist(p, nearest([p], ink));
  return near(pts[0]) <= near(pts[pts.length - 1])
    ? [...pts]
    : [...pts].reverse();
}

function head(pts: Pt[], f: number): Pt[] {
  const at = Math.max(0, Math.min(1, f)) * (pts.length - 1);
  const whole = Math.floor(at);
  const out = pts.slice(0, whole + 1);
  if (whole < pts.length - 1) {
    const a = pts[whole];
    const b = pts[whole + 1];
    const t = at - whole;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out.length > 1 ? out : [out[0], out[0]];
}

const poly = (pts: Pt[]) =>
  "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L");

function parseDurationMs(raw: string, fallback: number): number {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const num = parseFloat(trimmed);
  if (Number.isNaN(num)) return fallback;
  if (trimmed.endsWith("ms")) return num;
  if (trimmed.endsWith("s")) return num * 1000;
  return num;
}

function createEngine(host: SVGGElement, start: IconName) {
  let name = start;
  let frame = 0;
  let els: El[] = [];

  const make = (strand: Strand, at: Pt[]): El => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node.setAttribute("class", strand.cls);
    host.appendChild(node);
    return {
      node,
      strand,
      leaving: false,
      now: at,
      from: at,
      to: at,
      still: true,
    };
  };
  const rest = (el: El) => {
    el.node.setAttribute("d", el.strand.d);
    el.now = el.strand.pts;
    el.trim = undefined;
    el.node.style.opacity = "";
    el.still = true;
  };
  const lay = (icon: IconName) => {
    for (const el of els) el.node.remove();
    els = strands(icon).map((strand) => {
      const el = make(strand, strand.pts);
      rest(el);
      return el;
    });
  };
  const settle = () => {
    for (const el of els) {
      if (el.leaving) el.node.remove();
      else rest(el);
    }
    els = els.filter((el) => !el.leaving);
  };

  lay(start);

  const token = (dur: string, ease: string, fallback: number) => {
    const css = getComputedStyle(host);
    const ms = parseDurationMs(css.getPropertyValue(dur), fallback);
    const val = css.getPropertyValue(ease);
    const stops = /linear\(([^)]+)\)/.exec(val)?.[1].split(",").map(parseFloat);
    if (stops && stops.length > 1 && !stops.some(Number.isNaN)) {
      return {
        ms,
        ease: (t: number) => {
          const u = t * (stops.length - 1);
          const i = Math.min(stops.length - 2, Math.floor(u));
          return stops[i] + (stops[i + 1] - stops[i]) * (u - i);
        },
      };
    }
    const [x1, y1, x2, y2] = /cubic-bezier\(([^)]+)\)/
      .exec(val)?.[1]
      .split(",")
      .map(parseFloat) ?? [0.2, 1, 0.3, 1];
    return { ms, ease: (t: number) => bezier(x1, y1, x2, y2, t) };
  };

  const timing = () => token("--ui-dur-glide", "--ui-ease-draw", 320);

  function plan(next: IconName) {
    const want = strands(next);
    const free = new Set(els);
    const open = new Set(want);
    const move = (el: El, strand: Strand, to: Pt[] | null) => {
      free.delete(el);
      open.delete(strand);
      const resting = el.still;
      const was = el.strand;
      el.leaving = false;
      el.trim = undefined;
      el.node.style.opacity = "";
      el.strand = strand;
      el.node.setAttribute("class", strand.cls);
      if (resting && was.d === strand.d) return;
      el.still = false;
      if (to) {
        el.from = resting ? was.seg : el.now;
        el.to = to;
        return;
      }
      el.from = resting ? was.pts : el.now;
      el.to = align(el.from, strand.pts, strand.closed).pts;
    };

    for (const el of [...free]) {
      if (el.leaving) continue;
      const same = [...open].find(
        (s) =>
          s.key === el.strand.key &&
          (s.d === el.strand.d || s.sig === el.strand.sig)
      );
      if (same)
        move(el, same, el.still && same.d !== el.strand.d ? same.seg : null);
    }

    const olds = [...free];
    const news = [...open];
    if (olds.length && news.length) {
      const cost = olds.map((el) =>
        news.map(
          (s) =>
            align(el.now, s.pts, s.closed).cost +
            (el.strand.cls === s.cls ? 0 : 1)
        )
      );
      if (olds.length <= news.length)
        assign(cost).forEach((c, r) => move(olds[r], news[c], null));
      else
        assign(news.map((_, c) => olds.map((_, r) => cost[r][c]))).forEach(
          (r, c) => move(olds[r], news[c], null)
        );
    }

    const ink = els.map((el) => el.now);
    for (const strand of open) {
      const el = make(
        strand,
        Array.from({ length: N }, () => strand.pts[0])
      );
      el.trim = { pts: fromNearEnd(strand.pts, ink), grow: true };
      el.still = false;
      els.push(el);
    }

    const wanted = want.map((s) => s.pts);
    for (const el of free) {
      el.leaving = true;
      el.still = false;
      el.trim = { pts: fromNearEnd(el.now, wanted).reverse(), grow: false };
      el.node.setAttribute(
        "class",
        styles.strand +
          (el.strand.cls.includes(styles.solid) ? " " + styles.solid : "")
      );
    }
  }

  function draw(k: number) {
    for (const el of els) {
      if (el.still) continue;
      if (el.trim) {
        const { pts, grow } = el.trim;
        const f = grow ? k : Math.max(0, 1 - k / 0.6);
        const part = grow
          ? head(pts, f)
          : head([...pts].reverse(), f).reverse();
        el.now = resample(part);
        el.node.setAttribute("d", poly(part));
        el.node.style.opacity = f >= 0.25 ? "" : String(f / 0.25);
      } else {
        el.now = el.from.map(
          (p, i) =>
            [p[0] + (el.to[i][0] - p[0]) * k, p[1] + (el.to[i][1] - p[1]) * k] as Pt
        );
        el.node.setAttribute("d", poly(el.now));
      }
    }
  }

  return {
    to(next: IconName) {
      if (next === name) return;
      cancelAnimationFrame(frame);
      frame = 0;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        name = next;
        lay(next);
        return;
      }
      plan(next);
      name = next;
      const { ms, ease } = timing();
      const began = performance.now();
      draw(0);
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / ms));
        if (t === 1) {
          frame = 0;
          settle();
          return;
        }
        draw(ease(t));
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    stop() {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      settle();
    },
  };
}

export type IconProps = Omit<ComponentProps<"svg">, "children"> & {
  name: IconName;
};

export function Icon({ name, className, ...props }: IconProps) {
  const [state, setState] = useState(() => ({
    name,
    first: name,
    gen: 0,
  }));
  if (state.name !== name)
    setState({ name, first: state.first, gen: state.gen + 1 });

  const maskId = `uipolish-alert-banner-icon-${useId()}`;
  const host = useRef<SVGGElement>(null);
  const engine = useRef<ReturnType<typeof createEngine> | null>(null);

  useLayoutEffect(() => {
    if (state.gen === 0 || !host.current) return;
    engine.current ??= createEngine(host.current, state.first);
    engine.current.to(state.name);
  }, [state.gen, state.name, state.first]);
  useEffect(() => () => engine.current?.stop(), []);

  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      data-icon={name}
      data-ready={state.gen > 0 ? "" : undefined}
      data-mask={maskId}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      {...props}
    >
      <g>
        {state.gen === 0 &&
          Object.entries(table[name]).map(([key, s]) =>
            s.cut ? null : (
              <path
                key={key}
                d={s.d}
                className={[
                  styles.strand,
                  s.solid && styles.solid,
                  s.block && styles.block,
                  s.pip && styles.pip,
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            )
          )}
        <g ref={host} />
      </g>
    </svg>
  );
}
