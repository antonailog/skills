import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type Transition,
} from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  exitFast,
  fade,
  instant,
  snappy,
  useSafeReducedMotion,
} from "./motion";

export type RollDirection = "up" | "down";

export type RollPart =
  | { kind: "digit"; key: string; digit: number; text: string }
  | { kind: "symbol"; key: string; text: string };

export type NumberRollFormat = {
  locale?: Intl.LocalesArgument;
  locales?: Intl.LocalesArgument;
  format?: Intl.NumberFormatOptions;
  formatter?: (value: number) => string;
};

export type NumberRollProps = NumberRollFormat & {
  value: number;
  direction?: "auto" | RollDirection;
  animated?: boolean;
  transition?: Transition;
  "aria-hidden"?: boolean;
  className?: string;
};

const FACES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function toRollParts(
  value: number,
  { locale, locales, format, formatter }: NumberRollFormat = {},
): RollPart[] {
  if (formatter) return stringParts(formatter(value));
  const raw = new Intl.NumberFormat(locale ?? locales, format).formatToParts(
    value,
  );
  const intDigits = raw
    .filter((p) => p.type === "integer")
    .reduce((n, p) => n + p.value.length, 0);
  const parts: RollPart[] = [];
  const seen: Record<string, number> = {};
  let place = intDigits;
  let fraction = 0;
  for (const p of raw) {
    if (p.type === "integer") {
      for (const ch of p.value) {
        place--;
        const d = digitOf(ch);
        parts.push(
          d === null
            ? { kind: "symbol", key: `i${place}:${ch}`, text: ch }
            : { kind: "digit", key: `i${place}`, digit: d, text: ch },
        );
      }
    } else if (p.type === "fraction") {
      for (const ch of p.value) {
        const d = digitOf(ch);
        parts.push(
          d === null
            ? { kind: "symbol", key: `f${fraction}:${ch}`, text: ch }
            : { kind: "digit", key: `f${fraction}`, digit: d, text: ch },
        );
        fraction++;
      }
    } else if (p.type === "group") {
      parts.push({ kind: "symbol", key: `g${place}`, text: p.value });
    } else if (p.type === "decimal") {
      parts.push({ kind: "symbol", key: "dec", text: p.value });
    } else {
      const n = (seen[p.type] = (seen[p.type] ?? -1) + 1);
      parts.push({
        kind: "symbol",
        key: `${p.type}${n}:${p.value}`,
        text: p.value,
      });
    }
  }
  return parts;
}

function stringParts(text: string): RollPart[] {
  const chars = [...text];
  return chars.map((ch, i) => {
    const place = chars.length - 1 - i;
    const d = digitOf(ch);
    return d === null
      ? { kind: "symbol", key: `s${place}:${ch}`, text: ch }
      : { kind: "digit", key: `c${place}`, digit: d, text: ch };
  });
}

function digitOf(ch: string): number | null {
  if (ch >= "0" && ch <= "9") return ch.charCodeAt(0) - 48;
  if (!/\p{Nd}/u.test(ch)) return null;
  let code = ch.codePointAt(0)!;
  let n = 0;
  while (n < 60 && /\p{Nd}/u.test(String.fromCodePoint(code - 1))) {
    code--;
    n++;
  }
  return n % 10;
}

export function NumberRoll({
  value,
  locale: localeProp,
  locales,
  format,
  formatter,
  direction = "auto",
  animated = true,
  transition = snappy,
  "aria-hidden": ariaHidden = false,
  className = "",
}: NumberRollProps) {
  const reduced = useSafeReducedMotion();
  const roll = animated && !reduced;
  const locale = localeProp ?? locales;

  const [last, setLast] = useState({ value, dir: 1 as 1 | -1 });
  if (value !== last.value) {
    const grew = Math.abs(value) >= Math.abs(last.value);
    setLast({
      value,
      dir:
        direction === "up"
          ? 1
          : direction === "down"
            ? -1
            : grew
              ? 1
              : -1,
    });
  }
  const dir = direction === "auto" ? last.dir : direction === "up" ? 1 : -1;

  const formatKey = JSON.stringify(format ?? null);
  const options = useMemo(
    () => JSON.parse(formatKey) as Intl.NumberFormatOptions | null,
    [formatKey],
  );
  const parts = useMemo(
    () =>
      toRollParts(value, { locale, format: options ?? undefined, formatter }),
    [value, locale, options, formatter],
  );
  const label = parts.map((p) => p.text).join("");

  const enterY = `${dir * 50}%`;

  const width = useMotionValue<number | "auto">("auto");
  const box = useRef<HTMLSpanElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const settings = useRef({ roll, transition, label });
  useLayoutEffect(() => {
    settings.current = { roll, transition, label };
  });

  const fresh = useRef(false);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    fresh.current = true;
    let next = 0;
    const frame = requestAnimationFrame(() => {
      next = requestAnimationFrame(() => {
        fresh.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(next);
    };
  }, [label]);

  useLayoutEffect(() => {
    const el = digits.current!;
    let spring: AnimationPlaybackControls | undefined;
    const jump = (to: number | "auto") => {
      spring?.stop();
      width.jump(to);
      if (box.current) {
        box.current.style.width = typeof to === "number" ? `${to}px` : to;
      }
    };
    const ro = new ResizeObserver(([entry]) => {
      const { roll, transition } = settings.current;
      if (!el.getClientRects().length) {
        return jump("auto");
      }
      const to = entry.borderBoxSize[0].inlineSize;
      const changed = fresh.current;
      fresh.current = false;
      if (roll && changed && width.get() !== "auto") {
        spring = animate(width, to, transition);
      } else {
        jump(to);
      }
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      spring?.stop();
    };
  }, [width]);

  return (
    <motion.span
      ref={box}
      style={{ width }}
      className={`relative inline-flex whitespace-nowrap tabular-nums ${className}`}
    >
      {!ariaHidden && <span className="sr-only">{label}</span>}
      <span ref={digits} aria-hidden className="inline-flex select-none">
        <AnimatePresence mode="popLayout" initial={false}>
          {parts.map((part) => (
            <motion.span
              key={part.key}
              layout={roll ? "position" : false}
              layoutDependency={label}
              className="inline-block whitespace-pre"
              initial={
                roll
                  ? { opacity: 0, y: enterY, filter: "blur(2px)" }
                  : { opacity: 0 }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                roll
                  ? {
                      opacity: 0,
                      y: `${-dir * 50}%`,
                      filter: "blur(2px)",
                      transition: exitFast,
                    }
                  : { opacity: 0, transition: instant }
              }
              transition={
                roll ? { ...transition, opacity: fade, filter: fade } : instant
              }
            >
              {part.kind === "digit" ? (
                <Digit
                  digit={part.digit}
                  zero={part.text.codePointAt(0)! - part.digit}
                  dir={dir}
                  roll={roll}
                  transition={transition}
                />
              ) : (
                part.text
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

const around = (x: number) => ((((x + 5) % 10) + 10) % 10) - 5;

type DigitProps = {
  digit: number;
  zero: number;
  dir: 1 | -1;
  roll: boolean;
  transition: Transition;
};

function Digit({ digit, zero, dir, roll, transition }: DigitProps) {
  const pos = useMotionValue(digit);
  const shown = useRef(digit);
  const target = useRef(digit);

  useEffect(() => {
    const from = shown.current;
    if (digit === from) return;
    shown.current = digit;
    const steps =
      dir > 0 ? (digit - from + 10) % 10 : -((from - digit + 10) % 10);
    target.current += steps;
    if (roll) animate(pos, target.current, transition);
    else pos.jump(target.current);
  }, [digit, dir, roll, transition, pos]);

  return (
    <span className="relative inline-block overflow-clip [margin-block:-0.15em] [padding-block:0.15em] [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)]">
      <span className="invisible">{String.fromCodePoint(zero)}</span>
      {FACES.map((face) => (
        <Face
          key={face}
          face={face}
          glyph={String.fromCodePoint(zero + face)}
          pos={pos}
        />
      ))}
    </span>
  );
}

function Face({
  face,
  glyph,
  pos,
}: {
  face: number;
  glyph: string;
  pos: MotionValue<number>;
}) {
  const y = useTransform(pos, (p) => `${around(face - p) * 100}%`);
  return (
    <motion.span
      style={{ y }}
      className="absolute inset-0 text-center [padding-block:0.15em]"
    >
      {glyph}
    </motion.span>
  );
}
