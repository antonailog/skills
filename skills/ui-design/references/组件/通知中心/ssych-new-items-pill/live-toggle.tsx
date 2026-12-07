// provenance: original (savvasicevs/ssych-ui, MIT)
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { THUMB } from "./control-classes";

export type LiveToggleVariantName = "a" | "b" | "c" | "d";

const VariantContext = createContext<LiveToggleVariantName>("c");

export function LiveToggleVariant({
  variant,
  children,
}: {
  variant: LiveToggleVariantName;
  children: ReactNode;
}) {
  return <VariantContext.Provider value={variant}>{children}</VariantContext.Provider>;
}

export const useLiveToggleVariant = () => useContext(VariantContext);

const EASE = [0.16, 1, 0.3, 1] as const;

const WIDTH: Record<LiveToggleVariantName, number> = { a: 88, b: 88, c: 28, d: 68 };

const PILL =
  "relative inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-[10.5px] text-[11px] outline-none transition-[color,background-color,scale] duration-150 focus-visible:bg-foreground/[0.08] active:scale-[0.97] motion-reduce:active:scale-100";
const ON = `${THUMB} text-foreground/90`;
const OFF = "text-foreground/60 hover:bg-foreground/[0.04] hover:text-foreground/90";

function PlayMark() {
  return (
    <svg viewBox="0 0 12 12" width={10} height={10} aria-hidden>
      <path
        d="M3.2 1.8 L10.2 6 L3.2 10.2 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PauseMark() {
  return (
    <svg viewBox="0 0 12 12" width={10} height={10} aria-hidden>
      <rect x={2.6} y={2} width={2.4} height={8} rx={0.8} fill="currentColor" />
      <rect x={7} y={2} width={2.4} height={8} rx={0.8} fill="currentColor" />
    </svg>
  );
}

function Bars({ moving }: { moving: boolean }) {
  const bars = [
    { d: 1.05, delay: 0, rest: 0.55 },
    { d: 0.85, delay: -0.35, rest: 1 },
    { d: 1.25, delay: -0.7, rest: 0.7 },
  ];
  return (
    <span aria-hidden className="flex h-[10px] items-center gap-[2px]">
      {bars.map((b, i) => (
        <span
          key={i}
          className="ssych-new-items-pill-sig block h-full w-[2px] rounded-full bg-current"
          style={
            moving
              ? {
                  animation: `ssych-new-items-pill-eq ${b.d}s ease-in-out ${b.delay}s infinite`,
                  transformOrigin: "center",
                }
              : {
                  transform: `scaleY(${b.rest})`,
                  transition: "transform 250ms cubic-bezier(0.16, 1, 0.3, 1)",
                }
          }
        />
      ))}
    </span>
  );
}

const quad = (p: number[]) =>
  `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]} L${p[6]} ${p[7]} Z`;
const PAUSE_L = quad([2.6, 2, 5, 2, 5, 10, 2.6, 10]);
const PAUSE_R = quad([7, 2, 9.4, 2, 9.4, 10, 7, 10]);
const PLAY_L = quad([3.2, 1.8, 7, 4.08, 7, 7.92, 3.2, 10.2]);
const PLAY_R = quad([6.9, 4.02, 10.2, 6, 10.2, 6, 6.9, 7.98]);

function Morph({
  live,
  moving,
  reduced,
}: {
  live: boolean;
  moving: boolean;
  reduced: boolean;
}) {
  const t = reduced ? { duration: 0 } : { duration: 0.25, ease: EASE };
  return (
    <svg viewBox="0 0 12 12" width={12} height={12} aria-hidden className="overflow-visible">
      {[
        { on: PAUSE_L, off: PLAY_L, delay: 0 },
        { on: PAUSE_R, off: PLAY_R, delay: -0.7 },
      ].map((s, i) => (
        <g
          key={i}
          className="ssych-new-items-pill-sig"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation:
              live && moving
                ? `ssych-new-items-pill-breathe 1.4s ease-in-out ${s.delay}s infinite`
                : undefined,
          }}
        >
          <motion.path
            initial={false}
            animate={{ d: live ? s.on : s.off }}
            transition={t}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}

function Label({
  text,
  reduced,
  style,
  className,
}: {
  text: string;
  reduced: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <motion.span
      key={text}
      initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(2px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.15, ease: EASE }}
      className={cn("whitespace-nowrap", className)}
      style={style}
    >
      {text}
    </motion.span>
  );
}

function Swap({
  k,
  children,
  reduced,
}: {
  k: string;
  children: ReactNode;
  reduced: boolean;
}) {
  return (
    <span aria-hidden className="relative grid h-3 w-3 shrink-0 place-items-center">
      <AnimatePresence initial={false}>
        <motion.span
          key={k}
          className="absolute inset-0 grid place-items-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.15, ease: EASE }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export interface LiveToggleProps {
  live: boolean;
  onLiveChange: (next: boolean) => void;
  variant?: LiveToggleVariantName;
  animate?: boolean;
  labels?: { on: string; off: string };
  width?: number;
  "aria-label"?: string;
  className?: string;
}

export function LiveToggle({
  live,
  onLiveChange,
  variant,
  animate,
  labels = { on: "Live", off: "Paused" },
  width,
  "aria-label": ariaLabel,
  className,
}: LiveToggleProps) {
  const fromContext = useContext(VariantContext);
  const v = variant ?? fromContext;
  const reduced = useReducedMotion() ?? false;
  const moving = (animate ?? live) && !reduced;
  const text = live ? labels.on : labels.off;
  const w = width ?? WIDTH[v];

  return (
    <button
      type="button"
      aria-pressed={live}
      aria-label={ariaLabel ?? (live ? `${labels.on}, press to pause` : `${labels.off}, press to play`)}
      onClick={() => onLiveChange(!live)}
      className={cn(PILL, v !== "c" && "gap-1.5 px-3", live ? ON : OFF, className)}
      style={{ width: w }}
    >
      {v === "a" && (
        <>
          <Swap k={live ? "bars" : "play"} reduced={reduced}>
            {live ? <Bars moving={moving} /> : <PlayMark />}
          </Swap>
          <Label text={text} reduced={reduced} />
        </>
      )}

      {v === "b" && (
        <>
          <Swap k={live ? "pause" : "play"} reduced={reduced}>
            {live ? <PauseMark /> : <PlayMark />}
          </Swap>
          <Label text={text} reduced={reduced} />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-3 bottom-[4px] h-px overflow-hidden rounded-full"
          >
            <span
              className="absolute inset-0 bg-current transition-opacity duration-200"
              style={{ opacity: live ? 0.12 : 0 }}
            />
            {moving && (
              <span
                className="ssych-new-items-pill-sig absolute inset-y-0 left-0 w-1/3 rounded-full"
                style={{
                  background: "linear-gradient(90deg, transparent, currentColor, transparent)",
                  opacity: 0.7,
                  animation: "ssych-new-items-pill-glint 1.8s cubic-bezier(0.45, 0, 0.55, 1) infinite",
                }}
              />
            )}
          </span>
        </>
      )}

      {v === "c" && <Morph live={live} moving={moving} reduced={reduced} />}

      {v === "d" && (
        <Label
          text={text}
          reduced={reduced}
          className="ssych-new-items-pill-sig"
          style={
            live && moving
              ? { animation: "ssych-new-items-pill-weight 2.4s ease-in-out infinite" }
              : { fontWeight: live ? 560 : 500 }
          }
        />
      )}
    </button>
  );
}
