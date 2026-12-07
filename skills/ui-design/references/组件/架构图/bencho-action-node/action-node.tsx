import "./action-node.css";
import { useEffect, useRef, useState } from "react";
import { Copy, GitCommitHorizontal, Link2, Plus, Settings2 } from "lucide-react";

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const springOf = (tune: number) => ({
  k: 0.08 + (tune / 100) * 0.16,
  d: 0.62 + (tune / 100) * 0.2,
});

function useSpring(target: number, tune = 50, instant = false) {
  const [at, setAt] = useState(target);
  const cur = useRef(target);
  const vel = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    if (instant) {
      cur.current = target;
      vel.current = 0;
      setAt(target);
      return;
    }
    const { k, d } = springOf(tune);
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      vel.current += (target - cur.current) * k * dt;
      vel.current *= Math.pow(d, dt);
      cur.current += vel.current * dt;
      if (
        Math.abs(target - cur.current) < 0.02 &&
        Math.abs(vel.current) < 0.02
      ) {
        cur.current = target;
        vel.current = 0;
        setAt(target);
        raf.current = 0;
        return;
      }
      setAt(cur.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [target, tune, instant]);

  return at;
}

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const AVATARS: Record<string, string> = {
  kai: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28187%2C187%2C189%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EA%3C%2Ftext%3E%3C%2Fsvg%3E",
  mara: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28164%2C164%2C166%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EP%3C%2Ftext%3E%3C%2Fsvg%3E",
  sofia:
    "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28201%2C201%2C203%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EN%3C%2Ftext%3E%3C%2Fsvg%3E",
  ines: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28178%2C178%2C180%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EM%3C%2Ftext%3E%3C%2Fsvg%3E",
};

const DOT = 36;
const R = DOT / 2;
const SPACING = DOT + 12;

function ride(s: number, corner: number, off: number) {
  const arc = Math.max(0.001, corner + off);
  const len = (arc * Math.PI) / 2;
  if (s <= 0) {
    return { x: -corner + s, y: -off, nx: 0, ny: -1 };
  }
  if (s >= len) {
    return { x: off, y: corner + (s - len), nx: 1, ny: 0 };
  }
  const th = Math.PI / 2 - s / arc;
  return {
    x: -corner + arc * Math.cos(th),
    y: corner - arc * Math.sin(th),
    nx: Math.cos(th),
    ny: -Math.sin(th),
  };
}

const hideAt = (corner: number) =>
  corner >= R + 2
    ? corner * Math.SQRT2
    : Math.max(R * Math.SQRT2 + 2, corner * Math.SQRT2 + corner + 2);

const gapPx = (reach: number) => 6 + (clamp(reach, 20, 40) / 100) * 24;
const AIR = Math.ceil(gapPx(100) + DOT);
const BEAT = 90;

const ACTS = [
  { id: "link", label: "Connect", Icon: Link2 },
  { id: "add", label: "Add a step", Icon: Plus },
  { id: "copy", label: "Duplicate", Icon: Copy },
  { id: "settings", label: "Settings", Icon: Settings2 },
] as const;

const CREW = [
  { id: "mara", name: "Mara Quinn" },
  { id: "ines", name: "Tomás Oliveira" },
  { id: "kai", name: "Lars Andersen" },
];

const ON_STEP = 6;

const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export interface ActionNodeProps {
  reach?: number;
  bounce?: number;
  stagger?: number;
  count?: number;
  corner?: number;
  title?: string;
  description?: string;
  pinnedOpen?: boolean;
  onAction?: (id: string, label: string) => void;
}

export function ActionNode({
  reach = 25,
  bounce = 20,
  stagger = 55,
  count = 4,
  corner = 20,
  title = "Node 07",
  description = "Reads the thread, writes a summary, and posts it back to the channel it came from.",
  pinnedOpen = false,
  onAction,
}: ActionNodeProps = {}) {
  const n = clamp(Math.round(count), 2, 4);
  const still = stillness();

  const [hovered, setHovered] = useState(false);
  const on = pinnedOpen || hovered;
  const [lit, setLit] = useState([false, false, false, false]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const gap = still ? 0 : (clamp(stagger, 0, 100) / 100) * BEAT;
    for (let i = 0; i < 4; i += 1) {
      const place = on ? i : n - 1 - i;
      const at = gap * place;
      const set = () =>
        setLit((prev) => {
          if (prev[i] === on) return prev;
          const next = [...prev];
          next[i] = on;
          return next;
        });
      if (at <= 0) set();
      else timers.current.push(window.setTimeout(set, at));
    }
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [on, n, stagger, still]);

  const p0 = useSpring(lit[0] ? 100 : 0, bounce, still);
  const p1 = useSpring(lit[1] ? 100 : 0, bounce, still);
  const p2 = useSpring(lit[2] ? 100 : 0, bounce, still);
  const p3 = useSpring(lit[3] ? 100 : 0, bounce, still);
  const at = [p0, p1, p2, p3];

  const c = clamp(corner, 0, 32);
  const off = gapPx(reach) + R;
  const mid = ((c + off) * Math.PI) / 4;
  const spots = Array.from({ length: n }, (_, i) =>
    ride(mid + (i - (n - 1) / 2) * SPACING, c, off),
  );

  const deep = hideAt(c) / Math.SQRT2;
  const hid = { x: -deep, y: deep };

  const BLEED = 6;
  const box = spots.reduce(
    (b, s) => ({
      l: Math.min(b.l, s.x - R - BLEED),
      r: Math.max(b.r, s.x + R + BLEED),
      t: Math.min(b.t, s.y - R - BLEED),
      d: Math.max(b.d, s.y + R + BLEED),
    }),
    { l: 0, r: 0, t: 0, d: 0 },
  );
  const pw = box.r - box.l;
  const ph = box.d - box.t;
  const px = -box.l;
  const py = -box.t;
  const bx = Math.max(0, px - c);
  const by = Math.min(ph, py + c);

  return (
    <div
      className="bencho-an-nod"
      style={
        {
          "--bencho-an-r": `${c}px`,
          "--bencho-an-mark-r": `${Math.min(15, c * 0.47).toFixed(2)}px`,
          paddingBlock: AIR,
        } as React.CSSProperties
      }
      onPointerEnter={() => setHovered(true)}
      onPointerOut={(e) => {
        const to = e.relatedTarget as Node | null;
        if (!to || !e.currentTarget.contains(to)) setHovered(false);
      }}
      onPointerCancel={() => setHovered(false)}
    >
      <div className="bencho-an-card" data-on={on || undefined}>
        <div className="bencho-an-top">
          <span className="bencho-an-mark" aria-hidden="true">
            <GitCommitHorizontal size={18} strokeWidth={2} />
          </span>
          <span className="bencho-an-name">{title}</span>
        </div>

        <p className="bencho-an-say">{description}</p>

        <div className="bencho-an-chain" aria-hidden="true">
          {CREW.map((p) => (
            <span key={p.id} className="bencho-an-link">
              {AVATARS[p.id] ? (
                <img src={AVATARS[p.id]} alt="" draggable={false} />
              ) : (
                initials(p.name)
              )}
            </span>
          ))}
          <span className="bencho-an-more">+{ON_STEP - CREW.length}</span>
        </div>
      </div>

      <div className="bencho-an-fan" style={{ top: AIR, right: 0 }}>
        <i
          className="bencho-an-reach"
          aria-hidden="true"
          data-on={on || undefined}
          style={{
            left: box.l,
            top: box.t,
            width: pw,
            height: ph,
            clipPath: `polygon(0 0, ${pw}px 0, ${pw}px ${ph}px, ${bx}px ${ph}px, ${bx}px ${by}px, 0 ${by}px)`,
          }}
        />
        {ACTS.slice(0, n).map((a, i) => {
          const u = clamp(at[i] / 100, 0, 1.4);
          const spot = spots[i];
          const put = (aVal: number, bVal: number) => aVal + (bVal - aVal) * u;
          return (
            <button
              key={a.id}
              className="bencho-an-act"
              type="button"
              aria-label={a.label}
              title={a.label}
              tabIndex={on ? 0 : -1}
              onClick={() => onAction?.(a.id, a.label)}
              style={
                {
                  width: DOT,
                  height: DOT,
                  marginTop: -R,
                  marginLeft: -R,
                  translate: `${put(hid.x, spot.x)}px ${put(hid.y, spot.y)}px`,
                  "--bencho-an-pop": 0.82 + 0.18 * Math.min(u, 1),
                } as React.CSSProperties
              }
            >
              <a.Icon size={16} strokeWidth={2} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
