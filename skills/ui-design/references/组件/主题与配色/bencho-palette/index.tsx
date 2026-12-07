// 来源：https://bencho.dev/blocks/palette（https://bencho.dev/r/palette.json）| 许可证：MIT（cabralorenzo/bencho，不含 Bencho 品牌名与山羊标）
// 移植改动：所有全局类名加 bencho-palette- 前缀，bencho-tokens 变量收敛到 .bencho-palette-scope 内避免全局污染；保留原作 OKLCH 5 种情绪算法、色域钳制与 SVG Goo 液态刷新动效，补充原作 Props（count / corner / morph）调参及色值点击复制条

"use client";

import "./palette.css";
import { useEffect, useId, useRef, useState } from "react";
import { Check, RefreshCw } from "lucide-react";

function useGoo(blur = 7, cut = 28) {
  const id = `bencho-palette-goo-${useId().replace(/:/g, "")}`;
  const goo = (
    <svg className="bencho-palette-liq-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter
          id={id}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="smear" />
          <feColorMatrix
            in="smear"
            type="matrix"
            values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${cut} ${-(cut / 2)}`}
          />
        </filter>
      </defs>
    </svg>
  );
  return { id, url: `url(#${id})`, goo };
}

const rate = (speed: number) => 1.6 - (speed / 100) * 1.2;

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

function hex(L: number, C: number, H: number) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  return (
    "#" +
    lin
      .map((v) => {
        const g =
          v <= 0.0031308
            ? 12.92 * v
            : 1.055 * Math.abs(v) ** (1 / 2.4) - 0.055;
        return Math.round(clamp(g, 0, 1) * 255)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

function fits(L: number, C: number, H: number) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const e = 0.0005;
  return (
    r >= -e && r <= 1 + e && g >= -e && g <= 1 + e && bl >= -e && bl <= 1 + e
  );
}

function vivid(L: number, C: number, H: number) {
  let c = C;
  while (c > 0.01 && !fits(L, c, H)) c -= 0.004;
  return hex(L, c, H);
}

export type Swatch = { hex: string };

type Mood = "ramp" | "spread" | "pair" | "triad" | "accent";
const MOODS: Mood[] = ["ramp", "spread", "pair", "triad", "accent"];
let lastBase = 215;
let lastMood: Mood | null = null;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (h: number) => ((h % 360) + 360) % 360;

function make(n: number): { swatches: Swatch[]; mood: Mood } {
  const base = wrap(lastBase + rnd(60, 300));
  lastBase = base;
  const pool = MOODS.filter((m) => m !== lastMood);
  const mood = pool[Math.floor(Math.random() * pool.length)];
  lastMood = mood;
  const dir = Math.random() < 0.5 ? -1 : 1;

  const out: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p = n === 1 ? 0 : i / (n - 1);
    switch (mood) {
      case "ramp": {
        const step = rnd(14, 26) * dir;
        out.push([
          0.9 - p * 0.48,
          0.12 + Math.sin(p * Math.PI) * 0.12,
          base + i * step,
        ]);
        break;
      }
      case "spread": {
        const step = rnd(40, 70) * dir;
        out.push([rnd(0.66, 0.8), 0.24, base + i * step]);
        break;
      }
      case "pair": {
        const other = i % 2 === 1;
        const deep = i >= n / 2;
        out.push([
          deep ? rnd(0.46, 0.56) : rnd(0.8, 0.88),
          0.22,
          base + (other ? rnd(160, 190) : 0),
        ]);
        break;
      }
      case "triad": {
        out.push([
          rnd(0.58, 0.82),
          0.22,
          base + (i % 3) * 120 * dir + rnd(-8, 8),
        ]);
        break;
      }
      default: {
        const deep = i === n - 1;
        out.push(
          deep
            ? [0.52, 0.26, base + 180 * dir]
            : [rnd(0.8, 0.87), 0.18, base + i * 18 * dir]
        );
      }
    }
  }

  out.sort((x, y) => y[0] - x[0]);
  for (const c of out) {
    const h = wrap(c[2]);
    if (h > 60 && h < 120 && c[0] < 0.62) {
      c[0] = 0.62 + (0.62 - c[0]) * 0.2;
    }
  }
  return {
    swatches: out.map(([L, C, H]) => ({ hex: vivid(L, C, wrap(H)) })),
    mood,
  };
}

const W = 300;
const PAD = 10;
const BAR_H = 58;
const TOOL = 30;
const GAP = 6;
const CORNER = 14;
const BASE = 760;
const SEAM = 4;
const HEAT = 5;
const OUT = 0.4;

const back = (k: number) => {
  const c = 1.7;
  const u = k - 1;
  return 1 + (c + 1) * u ** 3 + c * u ** 2;
};

const swellOf = (ti: number) =>
  ti <= 0
    ? 0
    : ti < OUT
      ? 1 - (1 - ti / OUT) ** 3
      : 1 - back((ti - OUT) / (1 - OUT));

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function Palette({
  count = 4,
  corner = CORNER,
  morph = 50,
  onPaletteChange,
}: {
  count?: number;
  corner?: number;
  morph?: number;
  onPaletteChange?: (swatches: Swatch[], mood: Mood) => void;
} = {}) {
  const n = clamp(Math.round(count), 3, 5);
  const [initial] = useState(() => make(n));
  const [pal, setPal] = useState<Swatch[]>(initial.swatches);
  const [next, setNext] = useState<Swatch[] | null>(null);
  const [t, setT] = useState(0);
  const [spins, setSpins] = useState(0);
  const raf = useRef(0);
  const still = stillness();

  useEffect(() => {
    onPaletteChange?.(initial.swatches, initial.mood);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    if (pal.length !== n) {
      if (raf.current) {
        cancelAnimationFrame(raf.current);
        raf.current = 0;
      }
      const fresh = make(n);
      setPal(fresh.swatches);
      setNext(null);
      setT(0);
      onPaletteChange?.(fresh.swatches, fresh.mood);
    }
  }, [n, pal.length, onPaletteChange]);

  const heat = Math.sin(Math.PI * clamp(t, 0, 1)) * HEAT;
  const { url: gooUrl, goo } = useGoo(heat, 26);

  const roll = () => {
    if (raf.current) return;
    setSpins((s) => s + 1);

    const fresh = make(n);
    if (still) {
      setPal(fresh.swatches);
      onPaletteChange?.(fresh.swatches, fresh.mood);
      return;
    }

    setNext(fresh.swatches);
    const ms = BASE * rate(clamp(morph, 0, 100));
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setT(p);
      if (p < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = 0;
        setPal(fresh.swatches);
        setNext(null);
        setT(0);
        onPaletteChange?.(fresh.swatches, fresh.mood);
      }
    };
    raf.current = requestAnimationFrame(tick);
  };

  const toolW = TOOL + PAD * 2;
  const barW = W - toolW - GAP - PAD * 2;
  const seg = (barW - SEAM * (n - 1)) / n;
  const step = seg + SEAM;
  const r = clamp(corner, 0, BAR_H / 2);
  const slabR = r + PAD * Math.min(1, r / CORNER);
  const beat = 1 - 0.035 * swellOf(clamp(t, 0, 1));

  return (
    <div className="bencho-palette-pal" style={{ width: W, gap: GAP }}>
      <div
        className="bencho-palette-slab"
        style={{ padding: PAD, borderRadius: slabR, scale: beat }}
      >
        <div className="bencho-palette-bar" style={{ height: BAR_H, width: barW }}>
          <div
            className="bencho-palette-blobs"
            aria-hidden="true"
            style={{ filter: gooUrl }}
          >
            {pal.map((c, i) => {
              const ti = clamp(t, 0, 1);
              const shown = next && ti >= OUT ? next[i]?.hex ?? c.hex : c.hex;
              const d = Math.max(0, swellOf(ti));

              const side = mix(seg, BAR_H * 0.66, d);
              const h = mix(BAR_H, BAR_H * 0.66, d);
              return (
                <span
                  key={i}
                  className="bencho-palette-seg"
                  style={{
                    background: shown,
                    width: side,
                    height: h,
                    top: (BAR_H - h) / 2,
                    borderRadius: mix(r, h / 2, d),
                    transform: `translateX(${(i * step + (seg - side) / 2).toFixed(2)}px)`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div
        className="bencho-palette-slab bencho-palette-tool"
        style={{ padding: PAD, borderRadius: slabR }}
      >
        <button
          type="button"
          className="bencho-palette-go"
          onClick={roll}
          aria-label="Generate a new palette"
          style={{ width: TOOL, height: BAR_H, borderRadius: r }}
        >
          <RefreshCw
            size={18}
            strokeWidth={2}
            style={{ rotate: `${spins * 180}deg` }}
          />
        </button>
      </div>

      {goo}
    </div>
  );
}

export default function BenchoPaletteDemo() {
  const [count, setCount] = useState(4);
  const [corner, setCorner] = useState(14);
  const [morph, setMorph] = useState(50);
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [mood, setMood] = useState<Mood>("ramp");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHex(value);
      setTimeout(() => {
        setCopiedHex((prev) => (prev === value ? null : prev));
      }, 1200);
    } catch {
      setCopiedHex(null);
    }
  };

  return (
    <div
      className="bencho-palette-scope flex w-full flex-col items-center gap-5 py-2"
      data-stroke="on"
    >
      <Palette
        count={count}
        corner={corner}
        morph={morph}
        onPaletteChange={(nextSwatches, nextMood) => {
          setSwatches(nextSwatches);
          setMood(nextMood);
        }}
      />

      {/* Click-to-copy HEX readout kept outside the SVG goo filter */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {swatches.map((swatch, idx) => {
          const isCopied = copiedHex === swatch.hex;
          return (
            <button
              key={`${idx}-${swatch.hex}`}
              type="button"
              onClick={() => handleCopy(swatch.hex)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground shadow-2xs transition-colors hover:bg-muted"
              title={`Copy ${swatch.hex}`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: swatch.hex }}
              />
              <span>{isCopied ? "Copied" : swatch.hex.toUpperCase()}</span>
              {isCopied && <Check className="size-3 text-emerald-500" />}
            </button>
          );
        })}
      </div>

      {/* Original Bencho bench controls: Colours (3-5), Corner (0-29), Morph (0-100) */}
      <div className="grid w-full max-w-sm grid-cols-3 gap-3 rounded-lg border bg-background/80 px-3.5 py-2.5 text-xs">
        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Colours</span>
            <span className="font-mono text-foreground tabular-nums">{count}</span>
          </span>
          <input
            type="range"
            min={3}
            max={5}
            step={1}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Corner</span>
            <span className="font-mono text-foreground tabular-nums">{corner}px</span>
          </span>
          <input
            type="range"
            min={0}
            max={29}
            step={1}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Morph</span>
            <span className="font-mono text-foreground tabular-nums">{morph}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={morph}
            onChange={(e) => setMorph(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-foreground"
          />
        </label>
      </div>

      <p className="text-[11px] text-muted-foreground">
        OKLCH mood: <span className="font-mono font-medium uppercase text-foreground">{mood}</span> · 点击右侧刷新按钮查看液态 Goo 过渡
      </p>
    </div>
  );
}
