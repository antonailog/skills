import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { Check } from "lucide-react";

function useGoo(blur = 7, cut = 28) {
  const id = `bencho-one-time-code-goo-${useId().replace(/:/g, "")}`;
  const goo = (
    <svg className="bencho-one-time-code-liq-defs" aria-hidden="true" focusable="false">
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

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const POP_MS = 260;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const u = clamp((v - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};

const W = 36;
const H = 44;
const G = 7;
const CAP = 128;

const MERGE = (() => {
  const k = 0.075;
  const zeta = 0.42;
  return { k, d: 1 - 2 * zeta * Math.sqrt(k) };
})();
const SHAKE_MS = 620;

export type OtpPhase = "type" | "check" | "ok" | "no";

export type OtpHandle = {
  simulateType: (digits: string, answerOverride?: "Accept" | "Reject") => void;
  reset: () => void;
};

export const Otp = forwardRef<
  OtpHandle,
  {
    length?: 4 | 6;
    answer?: "Accept" | "Reject";
    corner?: number;
    onPhaseChange?: (phase: OtpPhase) => void;
  }
>(function Otp({ length = 4, answer = "Accept", corner = 12, onPhaseChange }, ref) {
  const n = length === 4 ? 4 : 6;
  const r = clamp(corner, 0, H / 2);
  const rowW = n * W + (n - 1) * G;
  const still = stillness();

  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<OtpPhase>("type");
  const [focus, setFocus] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);

  const caret = useRef({ x: W / 2, v: 0 });
  const popAt = useRef<number[]>([]);
  const merge = useRef({ m: 0, v: 0, to: 0 });
  const shook = useRef(0);
  const timers = useRef<number[]>([]);
  const raf = useRef(0);
  const [, setTick] = useState(0);
  const live = useRef({ code, n });
  live.current = { code, n };

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const wake = () => {
    if (raf.current) return;
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      let busy = false;
      const { code: c, n: count } = live.current;

      const target = Math.min(c.length, count - 1) * (W + G) + W / 2;
      const k = caret.current;
      if (still) {
        k.x = target;
        k.v = 0;
      } else {
        k.v += (target - k.x) * 0.2 * dt;
        k.v *= Math.pow(0.62, dt);
        k.x += k.v * dt;
        if (Math.abs(target - k.x) < 0.05 && Math.abs(k.v) < 0.05) {
          k.x = target;
          k.v = 0;
        } else {
          busy = true;
        }
      }

      const mg = merge.current;
      if (mg.m !== mg.to || mg.v !== 0) {
        if (still) {
          mg.m = mg.to;
          mg.v = 0;
        } else {
          mg.v += (mg.to - mg.m) * MERGE.k * dt;
          mg.v *= Math.pow(MERGE.d, dt);
          mg.m += mg.v * dt;
          if (Math.abs(mg.to - mg.m) < 0.0008 && Math.abs(mg.v) < 0.0008) {
            mg.m = mg.to;
            mg.v = 0;
          } else {
            busy = true;
          }
        }
      }

      if (t - shook.current < SHAKE_MS + 200) busy = true;

      setTick((x) => x + 1);
      if (popAt.current.some((at) => t - at < POP_MS)) busy = true;
      raf.current = busy ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      clearTimers();
    },
    [],
  );

  useEffect(() => {
    wake();
  }, [code, n, phase]);

  const fuse = (to: 0 | 1) => {
    merge.current = { ...merge.current, to };
    wake();
  };

  useEffect(() => {
    clearTimers();
    setCode("");
    setPhase("type");
    merge.current = { m: 0, v: 0, to: 0 };
  }, [n]);

  const submitCheck = (result: "Accept" | "Reject") => {
    setPhase("check");
    later(
      () => {
        if (result !== "Reject") {
          setPhase("ok");
          fuse(1);
          input.current?.blur();
        } else {
          setPhase("no");
          shook.current = performance.now();
          wake();
          later(() => {
            setCode("");
            setPhase("type");
          }, SHAKE_MS + n * 45 + 160);
        }
      },
      still ? 0 : 420,
    );
  };

  const onChange = (raw: string) => {
    if (phase !== "type") return;
    const next = raw.replace(/\D/g, "").slice(0, n);
    if (!still && next.length > code.length) {
      const t0 = performance.now();
      for (let i = code.length; i < next.length; i++) {
        popAt.current[i] = t0 + (i - code.length) * 45;
      }
      wake();
    }
    setCode(next);
    if (next.length < n) return;
    submitCheck(answer);
  };

  const reopen = (shouldFocus = true) => {
    clearTimers();
    setCode("");
    setPhase("type");
    fuse(0);
    if (shouldFocus) input.current?.focus();
  };

  useImperativeHandle(ref, () => ({
    reset() {
      reopen(false);
    },
    simulateType(digits: string, answerOverride?: "Accept" | "Reject") {
      clearTimers();
      const targetAnswer = answerOverride ?? answer;
      const clean = digits.replace(/\D/g, "").slice(0, n);
      setCode("");
      setPhase("type");
      merge.current = { m: 0, v: 0, to: 0 };
      wake();
      for (let i = 0; i < clean.length; i++) {
        const prefix = clean.slice(0, i + 1);
        later(() => {
          if (!still) {
            popAt.current[i] = performance.now();
            wake();
          }
          setCode(prefix);
          if (prefix.length === n) {
            submitCheck(targetAnswer);
          }
        }, (i + 1) * 110);
      }
    },
  }));

  const now = performance.now();
  const raw = merge.current.m;
  const m = clamp(raw, 0, 1);
  const em = m;
  const home = (i: number) => i * (W + G);
  const mid = (rowW - W) / 2;
  const since = now - shook.current;
  const shaking = phase === "no" && since < SHAKE_MS && !still;
  const shake = (i: number) =>
    shaking
      ? 5 * Math.exp(-since / 190) * Math.sin((since / 1000) * Math.PI * 2 * 10 + i * 0.55)
      : 0;
  const cellX = (i: number) => mix(home(i), mid, em) + shake(i);
  const pop = (i: number) => {
    const at = popAt.current[i];
    if (at === undefined) return 1;
    const u = (now - at) / POP_MS;
    return u > 0 && u < 1 ? 1 + 0.04 * Math.sin(Math.PI * u) : 1;
  };
  const breath = (i: number) => {
    if (phase !== "check" || still) return pop(i);
    const u = ((now % 900) / 900) * (n + 2) - i;
    return 1 - 0.07 * (u > 0 && u < 2 ? Math.sin((u / 2) * Math.PI) : 0);
  };
  const over = raw - 1;
  const capW = CAP * smooth(0.3, 1, m) * (1 + Math.max(-0.12, over) * 0.9);
  const capSy = 1 - Math.max(-0.12, over) * 0.55;
  const cellR = mix(r, H / 2, smooth(0.15, 0.7, m));
  const typing = phase === "type" && focus;

  const { url, goo } = useGoo(3, 24);

  return (
    <div className="bencho-one-time-code-otp" data-phase={phase}>
      <div className="bencho-one-time-code-row" style={{ width: rowW, height: H }}>
        <div
          className="bencho-one-time-code-goo"
          aria-hidden="true"
          style={{ filter: still ? undefined : url }}
        >
          {Array.from({ length: n }, (_, i) => (
            <span
              key={i}
              className="bencho-one-time-code-cell"
              style={{
                width: W,
                borderRadius: cellR,
                transform: `translateX(${cellX(i).toFixed(2)}px) scale(${breath(i).toFixed(3)})`,
              }}
            />
          ))}
          {capW > 0.5 && (
            <span
              className="bencho-one-time-code-cell"
              style={{
                width: capW,
                borderRadius: H / 2,
                transform: `translateX(${((rowW - capW) / 2).toFixed(2)}px) scaleY(${capSy.toFixed(3)})`,
              }}
            />
          )}
        </div>

        {Array.from({ length: n }, (_, i) => {
          const d = code[i];
          const x = cellX(i);
          const out =
            phase === "no" && !still
              ? smooth(0, 1, (since - 300 - (n - 1 - i) * 45) / 220)
              : 0;
          return (
            <span
              key={i}
              className="bencho-one-time-code-slot"
              style={{
                width: W,
                transform: `translateX(${x.toFixed(2)}px)`,
                opacity: 1 - smooth(0, 0.45, m),
              }}
            >
              {d && (
                <span
                  key={`${i}-${d}`}
                  className="bencho-one-time-code-digit"
                  style={{ translate: `0 ${(out * 8).toFixed(2)}px`, opacity: 1 - out }}
                >
                  {d}
                </span>
              )}
            </span>
          );
        })}

        <i
          className="bencho-one-time-code-caret"
          data-on={typing && code.length < n && m < 0.08}
          style={{
            transform: `translateX(${(caret.current.x - 1).toFixed(2)}px) scaleX(${(1 + Math.min(5, Math.abs(caret.current.v) * 0.9)).toFixed(3)})`,
          }}
        />

        <span
          className="bencho-one-time-code-ok"
          style={{
            opacity: smooth(0.72, 1, m),
            scale: `${mix(0.92, 1, smooth(0.72, 1, m))}`,
          }}
        >
          <Check size={14} strokeWidth={2} aria-hidden="true" />
          Verified
        </span>

        <input
          ref={input}
          className="bencho-one-time-code-field"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onPointerDown={(e) => {
            if (phase === "ok") {
              e.preventDefault();
              reopen(true);
            }
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          data-form-type="other"
          maxLength={n}
          aria-label={phase === "ok" ? "Verified. Press to enter a new code" : `${n}-digit code`}
          spellCheck={false}
        />
      </div>
      {goo}
    </div>
  );
});
