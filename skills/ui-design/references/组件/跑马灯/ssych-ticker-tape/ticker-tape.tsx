import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { usePointed } from "./use-pointed";
import "./ticker-tape.css";

const GREEN = "var(--ssych-ticker-tape-up)";
const RED = "var(--ssych-ticker-tape-down)";

/** one full loop of the tape, seconds */
const LOOP = 30;
/** the tape eases up to speed and coasts to a stop on this time constant, seconds */
const RAMP = 0.12;
/** both ends fade out over 40px */
const FADE =
  "linear-gradient(90deg, transparent, black 40px, black calc(100% - 40px), transparent)";

export interface TickerRow {
  symbol: string;
  price: number;
  /** signed 24h move, percent */
  change: number;
}

export const DEFAULT_ROWS: TickerRow[] = [
  { symbol: "BTC", price: 97482.5, change: 1.84 },
  { symbol: "ETH", price: 3714.2, change: -0.62 },
  { symbol: "NVDA", price: 138.27, change: 2.41 },
  { symbol: "AAPL", price: 229.86, change: 0.34 },
  { symbol: "SPY", price: 601.12, change: -0.18 },
  { symbol: "TAO", price: 486.9, change: 4.07 },
  { symbol: "SOL", price: 214.63, change: -1.29 },
  { symbol: "AMZN", price: 227.48, change: 0.91 },
  { symbol: "MSFT", price: 452.3, change: -0.44 },
  { symbol: "VIX", price: 14.82, change: -3.15 },
];

const fmtPrice = (v: number) =>
  v.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Pass({
  rows,
  hot,
  onHot,
  hidden,
  renderIcon,
}: {
  rows: TickerRow[];
  hot: string | null;
  onHot: (symbol: string | null) => void;
  hidden?: boolean;
  renderIcon?: (symbol: string, size: number) => ReactNode;
}) {
  return (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {rows.map((r) => {
        const up = r.change >= 0;
        return (
          <button
            key={r.symbol}
            type="button"
            tabIndex={hidden ? -1 : 0}
            aria-label={`${r.symbol} ${fmtPrice(r.price)}, ${up ? "up" : "down"} ${Math.abs(r.change).toFixed(2)}%`}
            onPointerDown={() => onHot(r.symbol)}
            onPointerUp={() => onHot(null)}
            onPointerLeave={() => onHot(null)}
            onFocus={() => onHot(r.symbol)}
            onBlur={() => onHot(null)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-[10px] px-5 py-1 outline-none transition-opacity duration-200 focus-visible:bg-foreground/[0.08]",
              hot !== null && hot !== r.symbol && "opacity-45",
            )}
          >
            {renderIcon && (
              <span className="grid shrink-0 place-items-center">
                {renderIcon(r.symbol, 14)}
              </span>
            )}
            <span className="text-[12px] font-semibold text-foreground/90">
              {r.symbol}
            </span>
            <span className="text-[12px] text-foreground/70">
              {fmtPrice(r.price)}
            </span>
            <span className="text-[11px]" style={{ color: up ? GREEN : RED }}>
              {up ? "+" : "−"}
              {Math.abs(r.change).toFixed(2)}%
            </span>
          </button>
        );
      })}
    </div>
  );
}

export interface TickerTapeProps {
  rows?: TickerRow[];
  /** a symbol's mark (token or company logo) at `size` px */
  renderIcon?: (symbol: string, size: number) => ReactNode;
  /** when true, runs continuously at rest and pauses while hovered/pressed/focused; default false matches original usePointed (runs while pointed at) */
  autoPlay?: boolean;
  className?: string;
}

/**
 * A finance tape, the kind that runs under a market header. At rest it stands still; while
 * it is pointed at, the symbols drift left on a seamless loop. Pressing a symbol, or focusing
 * it, holds the tape and steps the others back. Signed moves read green up, red down.
 */
export function TickerTape({
  rows = DEFAULT_ROWS,
  renderIcon,
  autoPlay = false,
  className,
}: TickerTapeProps) {
  const reduced = useReducedMotion();
  const pointed = usePointed();
  const [hot, setHot] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);

  const running = autoPlay
    ? !hovered && hot === null
    : pointed.live && hot === null;

  const track = useRef<HTMLDivElement>(null);
  const loop = useRef<Animation | null>(null);
  const speed = useRef(0);

  useEffect(() => {
    const el = track.current;
    if (reduced || !el) return;
    const a = el.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      {
        duration: LOOP * 1000,
        iterations: Infinity,
      },
    );
    a.pause();
    a.playbackRate = 0;
    speed.current = 0;
    loop.current = a;
    return () => {
      a.cancel();
      loop.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    const a = loop.current;
    if (reduced || !a) return;
    const target = running ? 1 : 0;
    if (running && a.playState !== "running") a.play();
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      speed.current += (target - speed.current) * (1 - Math.exp(-dt / RAMP));
      if (Math.abs(target - speed.current) < 0.002) speed.current = target;
      a.playbackRate = speed.current;
      if (speed.current !== target) raf = requestAnimationFrame(tick);
      else if (target === 0) a.pause();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, reduced]);

  return (
    <div
      ref={pointed.ref}
      {...pointed.bind}
      onPointerEnter={(e) => {
        pointed.bind.onPointerEnter();
        setHovered(true);
        void e;
      }}
      onPointerLeave={(e) => {
        pointed.bind.onPointerLeave();
        setHovered(false);
        void e;
      }}
      className={cn(
        "ssych-ticker-tape-scope w-full max-w-[560px] overflow-hidden py-2 tabular-nums",
        className,
      )}
      style={{ maskImage: FADE, WebkitMaskImage: FADE }}
      role="marquee"
      aria-label={`Market ticker tape, ${rows.length} symbols`}
      onScroll={(e) => {
        e.currentTarget.scrollLeft = 0;
      }}
    >
      {reduced ? (
        <Pass rows={rows} hot={hot} onHot={setHot} renderIcon={renderIcon} />
      ) : (
        <div ref={track} className="flex w-max">
          <Pass rows={rows} hot={hot} onHot={setHot} renderIcon={renderIcon} />
          <Pass
            rows={rows}
            hot={hot}
            onHot={setHot}
            renderIcon={renderIcon}
            hidden
          />
        </div>
      )}
    </div>
  );
}
