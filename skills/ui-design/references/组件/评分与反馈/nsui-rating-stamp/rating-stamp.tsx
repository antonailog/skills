"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import "./rating-stamp.css";

const PRESS_FILL_MS = 90; // ink appears fast — a thud, not a fade-in
const DRAIN_FILL_MS = 170; // ink lifts gradually
const STAGGER_MS = 30; // per-mark delay, both directions

const SIZE_PX = { sm: 26, md: 34, lg: 42 } as const;

type Kind = "press" | "drain";

export interface ChopPressProps {
  /** Accessible name for the radiogroup, e.g. "Priority". */
  label: string;
  /** Number of levels. @default 5 */
  max?: number;
  /** Controlled value, 0..max. 0 = nothing stamped yet. */
  value?: number;
  /** Initial value when uncontrolled. @default 0 */
  defaultValue?: number;
  /** Fires on commit — click, or an arrow/Home/End key move. Never on hover. */
  onValueChange?: (value: number) => void;
  /** Optional word per level (index 0 = level 1), appended to that level's accessible name. */
  levelNames?: string[];
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** extra classes merged onto the rendered root element */
  className?: string;
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function clampLevel(v: number, max: number) {
  if (!Number.isFinite(v)) return 0;
  return Math.min(max, Math.max(0, Math.round(v)));
}

function sealVariant(i: number) {
  const s = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  const frac = s - Math.floor(s);
  return {
    rotate: (frac - 0.5) * 5, // -2.5..2.5deg
    rx: 3.2 + frac * 1.8, // 3.2..5 corner radius, viewBox units
  };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function ChopPress({
  label,
  max = 5,
  value,
  defaultValue = 0,
  onValueChange,
  levelNames,
  size = "md",
  className = "",
}: ChopPressProps) {
  const M = Math.max(1, Math.floor(max));
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(() => clampLevel(defaultValue, M));
  const committed = clampLevel(isControlled ? (value as number) : internal, M);

  const reducedMotion = useReducedMotion();
  const prevRef = useRef(committed);
  const [batch, setBatch] = useState(0);
  const [transitions, setTransitions] = useState<
    Map<number, { kind: Kind; delay: number }>
  >(new Map());
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const groupId = useId();

  useLayoutEffect(() => {
    const prev = prevRef.current;
    if (committed !== prev) {
      if (reducedMotion) {
        setTransitions(new Map());
      } else {
        const map = new Map<number, { kind: Kind; delay: number }>();
        if (committed > prev) {
          for (let i = prev; i < committed; i++) {
            map.set(i, { kind: "press", delay: (i - prev) * STAGGER_MS });
          }
        } else {
          for (let i = committed; i < prev; i++) {
            // right-to-left: the highest index (rightmost) drains first.
            map.set(i, { kind: "drain", delay: (prev - 1 - i) * STAGGER_MS });
          }
        }
        setTransitions(map);
        setBatch((b) => b + 1);
      }
      prevRef.current = committed;
    }
  }, [committed, reducedMotion]);

  const commit = useCallback(
    (next: number) => {
      const clamped = clampLevel(next, M);
      if (!isControlled) setInternal(clamped);
      if (clamped !== committed) onValueChange?.(clamped);
    },
    [M, isControlled, committed, onValueChange],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = Math.min(M, Math.max(1, committed + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = Math.max(1, committed - 1);
    } else if (e.key === "Home") {
      next = 1;
    } else if (e.key === "End") {
      next = M;
    } else {
      return;
    }
    e.preventDefault();
    commit(next);
    btnRefs.current[next - 1]?.focus();
  };

  const levels = useMemo(() => Array.from({ length: M }, (_, i) => i), [M]);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      data-reduced={reducedMotion || undefined}
      className={`nsui-rating-stamp-group ${className}`}
      style={{ ["--nsui-rating-stamp-size"]: `${SIZE_PX[size]}px` } as Vars}
    >
      {levels.map((i) => {
        const filled = i < committed;
        const previewTarget = hoverIndex !== null ? i <= hoverIndex : filled;
        const previewing = hoverIndex !== null && previewTarget !== filled;
        const checked = i === committed - 1;
        const t = transitions.get(i);
        const variant = sealVariant(i);
        const level = i + 1;
        const name = levelNames?.[i];
        const ariaLabel = `${level} of ${M}${name ? ` - ${name}` : ""}`;
        const tabbable = committed === 0 ? i === 0 : i === committed - 1;
        const fillMs = t?.kind === "drain" ? DRAIN_FILL_MS : PRESS_FILL_MS;

        return (
          <button
            key={i}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={ariaLabel}
            id={`${groupId}-${i}`}
            tabIndex={tabbable ? 0 : -1}
            data-transition={t?.kind}
            className="nsui-rating-stamp-seal"
            style={
              {
                "--nsui-rating-stamp-delay": `${t?.delay ?? 0}ms`,
                "--nsui-rating-stamp-fill-ms": `${fillMs}ms`,
              } as Vars
            }
            onClick={() => commit(level)}
            onMouseEnter={() => setHoverIndex(i)}
            onMouseLeave={() => setHoverIndex((h) => (h === i ? null : h))}
            onFocus={() => setHoverIndex(i)}
            onBlur={() => setHoverIndex((h) => (h === i ? null : h))}
          >
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              focusable="false"
              className="nsui-rating-stamp-glyph"
              style={{ transform: `rotate(${variant.rotate.toFixed(2)}deg)` }}
            >
              <rect
                x={3}
                y={3}
                width={26}
                height={26}
                rx={variant.rx}
                className="nsui-rating-stamp-base"
                data-filled={filled || undefined}
                data-preview={previewing || undefined}
              />
              <path
                d={`M 6 ${(6 + variant.rx).toFixed(1)} L 6 6 L ${(6 + variant.rx).toFixed(1)} 6`}
                className="nsui-rating-stamp-edge-hi"
                data-filled={filled || undefined}
              />
              <path
                d={`M ${(26 - variant.rx).toFixed(1)} 26 L 26 26 L 26 ${(26 - variant.rx).toFixed(1)}`}
                className="nsui-rating-stamp-edge-lo"
                data-filled={filled || undefined}
              />
            </svg>
            {t?.kind === "press" && (
              <span
                key={`ring-${batch}-${i}`}
                className="nsui-rating-stamp-ring"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
