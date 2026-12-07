// 来源：https://ui.ssych.com/components/new-items-pill | 许可证：MIT（savvasicevs/ssych-ui LICENSE）
// 移植说明：完整保留原作 NewItemsPill、LiveToggle（4 种变体 Morph/Bars/Line/Word）、usePointed 与 scrollHeight 锁位防跳动机制；将内联 keyframes 与 --chart-up/--chart-down 语义色抽离到同目录 ssych-new-items-pill.css 并加 ssych-new-items-pill- 前缀；外层包装无 props 交互 Demo，支持切换 LiveToggle 变体与一键滚动离顶体验「N new」悬浮胶囊。

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { LiveToggle, LiveToggleVariant, type LiveToggleVariantName } from "./live-toggle";
import { usePointed } from "./use-pointed";
import "./ssych-new-items-pill.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const GREEN = "var(--ssych-new-items-pill-chart-up)";
const RED = "var(--ssych-new-items-pill-chart-down)";

export interface FeedFill {
  id: number;
  time: string;
  side: "buy" | "sell";
  symbol: string;
  size: string;
  price: string;
  venue?: string;
}

const INSTRUMENTS = [
  { symbol: "BTC-USD", venue: "Coinbase", base: 97482.5, size: (g: number) => (0.005 + g * 0.82).toFixed(4) },
  { symbol: "ETH-USD", venue: "Coinbase", base: 3714.2, size: (g: number) => (0.05 + g * 18).toFixed(3) },
  { symbol: "NVDA", venue: "Nasdaq", base: 138.27, size: (g: number) => String(Math.round(5 + g * 895)) },
  { symbol: "SOL-USD", venue: "Coinbase", base: 214.63, size: (g: number) => (1 + g * 340).toFixed(2) },
  { symbol: "TAO-USD", venue: "Coinbase", base: 486.9, size: (g: number) => (0.5 + g * 64).toFixed(2) },
];

const OPEN_SECONDS = 9 * 3600 + 32 * 60;

function clock(i: number) {
  const t = OPEN_SECONDS + i * 7;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(t / 3600) % 24)}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;
}

function makeFill(i: number): FeedFill {
  const g = Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;
  const ins = INSTRUMENTS[i % INSTRUMENTS.length]!;
  const h = Math.abs(Math.sin(i * 7.1337 + 11.17) * 24634.6345) % 1;
  return {
    id: i,
    time: clock(i),
    side: g > 0.5 ? "buy" : "sell",
    symbol: ins.symbol,
    venue: ins.venue,
    size: ins.size(h),
    price: (ins.base * (1 + (g - 0.5) * 0.002)).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  };
}

const SEED = 16;
const DEFAULT_FILLS: FeedFill[] = Array.from({ length: SEED }, (_, i) => makeFill(SEED - 1 - i));

const CAP = 80;
const TOP = 4;

const COLS = "grid grid-cols-[64px_1fr_72px_76px] items-center gap-2 px-3";

export function NewItemsPill({
  fills = DEFAULT_FILLS,
  intervalMs = 2600,
  live = true,
  title = "Desk fills, Coinbase and Nasdaq",
  className,
  scrollerRef,
}: {
  fills?: FeedFill[];
  intervalMs?: number;
  live?: boolean;
  title?: string;
  className?: string;
  scrollerRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const reduced = useReducedMotion();
  const internalScroller = useRef<HTMLDivElement>(null);
  const scroller = scrollerRef ?? internalScroller;
  const next = useRef(SEED);
  const before = useRef(0);
  const seeded = useRef(new Set(fills.map((f) => f.id)));
  const opening = useRef(new Set<number>());

  const [tape, setTape] = useState(fills);
  const [pending, setPending] = useState(0);
  const [away, setAway] = useState(false);
  const [on, setOn] = useState(live);
  useEffect(() => setOn(live), [live]);

  const { ref, live: pointed, bind } = usePointed();
  const running = on && (pointed || away);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      const el = scroller.current;
      before.current = el ? el.scrollHeight : 0;
      const parked = !el || el.scrollTop < TOP;
      const fill = makeFill(next.current++);
      if (parked) {
        opening.current.add(fill.id);
        if (opening.current.size > CAP) {
          const oldest = opening.current.values().next().value;
          if (typeof oldest === "number") opening.current.delete(oldest);
        }
      }
      setTape((prev) => [fill, ...prev].slice(0, CAP));
      if (!parked) setPending((n) => n + 1);
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [running, intervalMs, scroller]);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !before.current) return;
    const delta = el.scrollHeight - before.current;
    if (delta > 0 && el.scrollTop > 0) el.scrollTop += delta;
    before.current = 0;
  }, [tape, scroller]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const parked = el.scrollTop < TOP;
    setAway(!parked);
    if (parked) setPending(0);
  };

  const jump = () => {
    scroller.current?.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    setPending(0);
  };

  const showPill = pending > 0 && away;

  return (
    <div
      ref={ref}
      {...bind}
      role="group"
      aria-label={title}
      className={cn(
        "ssych-new-items-pill-root relative w-[440px] max-w-full tabular-nums",
        className,
      )}
    >
      <div className="flex justify-end pb-1.5">
        <LiveToggle
          live={on}
          onLiveChange={setOn}
          animate={running}
          aria-label={on ? "Live, press to pause the tape" : "Paused, press to resume the tape"}
        />
      </div>

      <div className={cn(COLS, "border-b border-foreground/[0.04] pb-1.5 text-[10.5px] text-foreground/45")}>
        <span>Time</span>
        <span>Symbol</span>
        <span className="text-right">Size</span>
        <span className="text-right">Price</span>
      </div>

      <div className="relative">
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-2"
        >
          <AnimatePresence>
            {showPill && (
              <motion.button
                type="button"
                onClick={jump}
                aria-label={`${pending} new, back to the top`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: reduced ? 0.15 : 0.25, ease: EASE },
                }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0.15 } }
                    : { opacity: 0, y: -4, transition: { duration: 0.15, ease: EASE } }
                }
                whileTap={
                  reduced
                    ? undefined
                    : { scale: 0.97, transition: { type: "spring", stiffness: 500, damping: 30 } }
                }
                className="pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-[9px] bg-[color-mix(in_srgb,var(--foreground)_14%,var(--background))] px-2.5 py-1 text-[11px] outline-none transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--foreground)_20%,var(--background))] focus-visible:bg-[color-mix(in_srgb,var(--foreground)_20%,var(--background))] motion-reduce:transition-none"
              >
                <ArrowUp className="h-3 w-3 text-foreground/45" strokeWidth={1.8} aria-hidden />
                <span className="font-semibold text-foreground/90">{pending}</span>
                <span className="text-foreground/45">new</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div
          ref={scroller}
          onScroll={onScroll}
          role="log"
          aria-label={`${title}, newest first`}
          className="group/tape h-[264px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            overflowAnchor: "none",
            maskImage: `linear-gradient(to bottom, ${away ? "transparent 0, black 20px" : "black 0"}, black calc(100% - 24px), transparent 100%)`,
            WebkitMaskImage: `linear-gradient(to bottom, ${away ? "transparent 0, black 20px" : "black 0"}, black calc(100% - 24px), transparent 100%)`,
          }}
        >
          {tape.map((f, i) => {
            const fresh = !seeded.current.has(f.id);
            const up = f.side === "buy";
            const enters = fresh || i < 8;
            const opens = !reduced && opening.current.has(f.id);
            return (
              <motion.div
                key={f.id}
                layout={reduced ? false : "position"}
                layoutDependency={tape[0]?.id}
                initial={
                  enters
                    ? reduced
                      ? { opacity: 0 }
                      : opens
                        ? { opacity: 0, y: -6 }
                        : { opacity: 0, y: 6 }
                    : false
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: fresh ? 0.25 : 0.3,
                  ease: EASE,
                  delay: fresh ? 0 : i * 0.035,
                  layout: { duration: 0.25, ease: EASE },
                }}
              >
                <div
                  className={cn(
                    COLS,
                    "rounded-[6px] py-2.5 transition-[opacity,background-color] duration-150 hover:bg-foreground/[0.04] group-hover/tape:[&:not(:hover)]:opacity-50 motion-reduce:transition-none",
                  )}
                >
                  <span className="text-[10.5px] text-foreground/45">{f.time}</span>
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden
                      className="h-3 w-[2px] rounded-[1px]"
                      style={{ background: up ? GREEN : RED }}
                    />
                    <span className="sr-only">{up ? "Buy" : "Sell"}</span>
                    <span className="truncate text-[12.5px] text-foreground/90">{f.symbol}</span>
                    {f.venue && (
                      <span className="shrink-0 text-[10.5px] text-foreground/45">{f.venue}</span>
                    )}
                  </span>
                  <span className="text-right text-[12px] text-foreground/60">{f.size}</span>
                  <span className="text-right text-[12.5px] text-foreground/90">{f.price}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const TOGGLE_VARIANTS = [
  { key: "c", label: "Morph" },
  { key: "a", label: "Bars" },
  { key: "b", label: "Line" },
  { key: "d", label: "Word" },
] as const;

export default function SsychNewItemsPillDemo() {
  const [toggleVariant, setToggleVariant] = useState<LiveToggleVariantName>("c");
  const [resetKey, setResetKey] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollDownToLock = () => {
    scrollerRef.current?.scrollTo({ top: 140, behavior: "smooth" });
  };

  return (
    <div className="mx-auto flex w-full max-w-[488px] flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={TOGGLE_VARIANTS}
          value={toggleVariant}
          onChange={setToggleVariant}
          ariaLabel="LiveToggle 样式"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={scrollDownToLock}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground/80 transition-colors hover:bg-muted"
          >
            <ArrowDown className="size-3" />
            下滚锁位
          </button>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            aria-label="重置实时流"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            重置
          </button>
        </div>
      </div>

      <div className="flex w-full flex-col items-center rounded-2xl border border-border/60 bg-background px-5 py-5 shadow-xs">
        <LiveToggleVariant variant={toggleVariant}>
          <NewItemsPill key={resetKey} intervalMs={1400} scrollerRef={scrollerRef} />
        </LiveToggleVariant>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        悬停在列表上开始实时流入；向下滚动（或点「下滚锁位」）锁定视口并在顶部累计「N new」胶囊，点击胶囊回到顶部
      </p>
    </div>
  );
}
