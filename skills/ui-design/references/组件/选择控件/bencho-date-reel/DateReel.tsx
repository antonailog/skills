import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import "./date-reel.css";

export type ClockFormat = "12h" | "24h";

export interface DateReelValue {
  /** Offset in days from anchor "Today" (0 = Today, 1 = Mon, Oct 26) */
  dayOffset: number;
  /** 24-hour value 0..23 */
  hour24: number;
  /** Minute value (multiple of 5: 0..55) */
  minute: number;
}

export interface DateReelProps {
  value: DateReelValue;
  onChange: (next: DateReelValue) => void;
  clock?: ClockFormat;
  /** 0 (flat list) to 100 (tight 3D drum), default 40 */
  curve?: number;
  /** 0 (instant stop) to 100 (long glide momentum), default 50 */
  glide?: number;
  /** Card border radius in px, default 20 */
  corner?: number;
  /** Subtle border stroke */
  stroke?: boolean;
  /** Subtle mechanical tick sound volume 0..100, default 45 */
  volume?: number;
}

interface ReelOption {
  value: number;
  label: string;
}

const ITEM_HEIGHT = 36;
const VISIBLE_RADIUS = 2.65;

// Anchor: Sun, Oct 25, 2026 = "Today", so +1 is "Mon, Oct 26", -1 is "Sat, Oct 24", +2 is "Tue, Oct 27", +3 is "Wed, Oct 28".
const ANCHOR_DATE = new Date(2026, 9, 25);
const DAY_RANGE_BEFORE = 30;
const DAY_RANGE_AFTER = 30;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatDayOffsetLabel(offset: number): string {
  if (offset === 0) return "Today";
  const d = new Date(ANCHOR_DATE);
  d.setDate(ANCHOR_DATE.getDate() + offset);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatFullDateTime(
  val: DateReelValue,
  clock: ClockFormat,
): string {
  const d = new Date(ANCHOR_DATE);
  d.setDate(ANCHOR_DATE.getDate() + val.dayOffset);
  const datePart = `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
  const mm = String(val.minute).padStart(2, "0");
  if (clock === "24h") {
    const hh = String(val.hour24).padStart(2, "0");
    return `${datePart} · ${hh}:${mm}`;
  }
  const isPm = val.hour24 >= 12;
  const h12 = val.hour24 % 12 === 0 ? 12 : val.hour24 % 12;
  return `${datePart} · ${h12}:${mm} ${isPm ? "PM" : "AM"}`;
}

// Lightweight Web Audio mechanical tick synthesizer
let sharedAudioCtx: AudioContext | null = null;

function playTick(volume: number) {
  if (volume <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.012);

    const peak = Math.min(1, Math.max(0, volume / 100)) * 0.045;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.016);
  } catch {
    // Ignore audio context restrictions silently
  }
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function shortestWrappedDelta(
  itemIndex: number,
  pos: number,
  count: number,
): number {
  let d = itemIndex - mod(pos, count);
  const half = count / 2;
  if (d > half) d -= count;
  if (d < -half) d += count;
  return d;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function applyRubberBand(pos: number, min: number, max: number): number {
  if (pos < min) return min - (min - pos) * 0.34;
  if (pos > max) return max + (pos - max) * 0.34;
  return pos;
}

interface ReelColumnProps {
  ariaLabel: string;
  options: ReelOption[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  loop?: boolean;
  align: "left" | "center" | "right";
  width: number;
  curve: number;
  glide: number;
  volume: number;
}

interface VelocitySample {
  y: number;
  t: number;
}

function ReelColumn({
  ariaLabel,
  options,
  selectedIndex,
  onSelectIndex,
  loop = false,
  align,
  width,
  curve,
  glide,
  volume,
}: ReelColumnProps) {
  const count = options.length;
  const colRef = useRef<HTMLDivElement | null>(null);

  // Continuous float index rendered on screen
  const [renderPos, setRenderPos] = useState<number>(selectedIndex);

  // Physics state stored in refs for 60/120fps rAF loop
  const posRef = useRef<number>(selectedIndex);
  const velRef = useRef<number>(0); // items per second
  const targetRef = useRef<number | null>(null);
  const modeRef = useRef<"idle" | "drag" | "coast" | "snap">("idle");
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastTickIndexRef = useRef<number>(selectedIndex);
  const wheelSnapTimerRef = useRef<number | null>(null);

  // Pointer drag tracking
  const dragPointerIdRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number>(0);
  const dragStartPosRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);
  const samplesRef = useRef<VelocitySample[]>([]);

  const onSelectRef = useRef(onSelectIndex);
  onSelectRef.current = onSelectIndex;
  const glideRef = useRef(glide);
  glideRef.current = glide;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const commitIndexIfChanged = useCallback(
    (floatPos: number, emitAudio: boolean) => {
      const rounded = loop
        ? mod(Math.round(floatPos), count)
        : clamp(Math.round(floatPos), 0, count - 1);
      if (rounded !== lastTickIndexRef.current) {
        lastTickIndexRef.current = rounded;
        if (emitAudio) {
          playTick(volumeRef.current);
        }
        onSelectRef.current(rounded);
      }
    },
    [count, loop],
  );

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      if (modeRef.current === "coast") {
        // Exponential deceleration tuned by glide (0..100)
        // glide=0 -> strong friction (~16), glide=50 -> smooth (~6.2), glide=100 -> long (~2.4)
        const g = clamp(glideRef.current, 0, 100) / 100;
        const friction = 15 - g * 12.6;
        posRef.current += velRef.current * dt;
        velRef.current *= Math.exp(-friction * dt);

        if (!loop) {
          if (posRef.current < 0) {
            posRef.current = applyRubberBand(posRef.current, 0, count - 1);
            velRef.current *= Math.exp(-26 * dt);
            if (Math.abs(velRef.current) < 2.5) {
              modeRef.current = "snap";
              targetRef.current = 0;
            }
          } else if (posRef.current > count - 1) {
            posRef.current = applyRubberBand(posRef.current, 0, count - 1);
            velRef.current *= Math.exp(-26 * dt);
            if (Math.abs(velRef.current) < 2.5) {
              modeRef.current = "snap";
              targetRef.current = count - 1;
            }
          }
        }

        commitIndexIfChanged(posRef.current, true);

        if (modeRef.current === "coast" && Math.abs(velRef.current) < 1.15) {
          const projected = posRef.current + velRef.current * 0.08;
          const snapIdx = loop
            ? Math.round(projected)
            : clamp(Math.round(projected), 0, count - 1);
          modeRef.current = "snap";
          targetRef.current = snapIdx;
        }
      } else if (modeRef.current === "snap" && targetRef.current !== null) {
        // Critically damped spring to targetRef
        const target = targetRef.current;
        const displacement = target - posRef.current;
        const stiffness = 240;
        const damping = 28;
        const accel = stiffness * displacement - damping * velRef.current;
        velRef.current += accel * dt;
        posRef.current += velRef.current * dt;

        commitIndexIfChanged(posRef.current, true);

        if (Math.abs(displacement) < 0.002 && Math.abs(velRef.current) < 0.02) {
          posRef.current = loop ? mod(target, count) : clamp(target, 0, count - 1);
          velRef.current = 0;
          targetRef.current = null;
          modeRef.current = "idle";
          commitIndexIfChanged(posRef.current, false);
          setRenderPos(posRef.current);
          rafRef.current = null;
          return;
        }
      } else {
        rafRef.current = null;
        return;
      }

      setRenderPos(posRef.current);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [commitIndexIfChanged, count, loop]);

  const animateTo = useCallback(
    (targetIdx: number) => {
      const clamped = loop ? targetIdx : clamp(targetIdx, 0, count - 1);
      if (prefersReducedMotion()) {
        stopLoop();
        const normalized = loop ? mod(clamped, count) : clamped;
        posRef.current = normalized;
        velRef.current = 0;
        targetRef.current = null;
        modeRef.current = "idle";
        lastTickIndexRef.current = normalized;
        onSelectRef.current(normalized);
        setRenderPos(normalized);
        return;
      }
      targetRef.current = clamped;
      modeRef.current = "snap";
      startLoop();
    },
    [count, loop, prefersReducedMotion, startLoop, stopLoop],
  );

  // Sync when controlled prop changes externally (e.g. Reset or 12h/24h switch)
  useEffect(() => {
    const currentNormalized = loop
      ? mod(Math.round(posRef.current), count)
      : clamp(Math.round(posRef.current), 0, count - 1);
    if (modeRef.current === "idle" && currentNormalized !== selectedIndex) {
      if (loop) {
        const delta = shortestWrappedDelta(selectedIndex, posRef.current, count);
        animateTo(posRef.current + delta);
      } else {
        animateTo(selectedIndex);
      }
    }
  }, [selectedIndex, count, loop, animateTo]);

  // Reset immediately when option list length changes (e.g., 12h <-> 24h)
  const prevCountRef = useRef(count);
  useEffect(() => {
    if (prevCountRef.current !== count) {
      prevCountRef.current = count;
      stopLoop();
      posRef.current = selectedIndex;
      velRef.current = 0;
      targetRef.current = null;
      modeRef.current = "idle";
      lastTickIndexRef.current = selectedIndex;
      setRenderPos(selectedIndex);
    }
  }, [count, selectedIndex, stopLoop]);

  // Native non-passive wheel listener to prevent page scroll while rolling column
  useEffect(() => {
    const el = colRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      stopLoop();
      modeRef.current = "drag";

      // Normalize wheel delta to item units
      const deltaItems = clamp(e.deltaY / (ITEM_HEIGHT * 1.35), -1.8, 1.8);
      const nextRaw = posRef.current + deltaItems;
      posRef.current = loop
        ? nextRaw
        : clamp(nextRaw, -0.45, count - 1 + 0.45);
      velRef.current = 0;
      setRenderPos(posRef.current);
      commitIndexIfChanged(posRef.current, true);

      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
      wheelSnapTimerRef.current = window.setTimeout(() => {
        const snapIdx = loop
          ? Math.round(posRef.current)
          : clamp(Math.round(posRef.current), 0, count - 1);
        animateTo(snapIdx);
      }, 95);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
      stopLoop();
    };
  }, [animateTo, commitIndexIfChanged, count, loop, stopLoop]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stopLoop();
    if (wheelSnapTimerRef.current !== null) {
      window.clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = null;
    }

    dragPointerIdRef.current = e.pointerId;
    dragStartYRef.current = e.clientY;
    dragStartPosRef.current = posRef.current;
    dragMovedRef.current = false;
    samplesRef.current = [{ y: e.clientY, t: performance.now() }];
    velRef.current = 0;
    modeRef.current = "drag";
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    const dy = e.clientY - dragStartYRef.current;
    if (Math.abs(dy) > 4) {
      dragMovedRef.current = true;
    }

    // Dragging up (dy < 0) advances to later items (higher index)
    const rawPos = dragStartPosRef.current - dy / ITEM_HEIGHT;
    posRef.current = loop ? rawPos : applyRubberBand(rawPos, 0, count - 1);
    setRenderPos(posRef.current);
    commitIndexIfChanged(posRef.current, true);

    const now = performance.now();
    samplesRef.current.push({ y: e.clientY, t: now });
    // Keep last 90ms of samples for flick velocity
    while (
      samplesRef.current.length > 2 &&
      now - samplesRef.current[0].t > 90
    ) {
      samplesRef.current.shift();
    }
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    dragPointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // Tap to select clicked row
    if (!dragMovedRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetY = e.clientY - (rect.top + rect.height / 2);
      const stepDelta = Math.round(offsetY / ITEM_HEIGHT);
      if (stepDelta !== 0) {
        const target = Math.round(posRef.current) + stepDelta;
        animateTo(target);
        return;
      }
      animateTo(Math.round(posRef.current));
      return;
    }

    // Compute release velocity in items / second
    const samples = samplesRef.current;
    let velocity = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.004 && dt < 0.25) {
        velocity = -((last.y - first.y) / ITEM_HEIGHT) / dt;
      }
    }

    // Scale velocity gently by glide level
    const g = clamp(glideRef.current, 0, 100) / 100;
    const clampedVel = clamp(velocity, -36, 36) * (0.45 + g * 0.95);

    if (Math.abs(clampedVel) > 1.8 && !prefersReducedMotion()) {
      velRef.current = clampedVel;
      modeRef.current = "coast";
      startLoop();
    } else {
      const snapIdx = loop
        ? Math.round(posRef.current)
        : clamp(Math.round(posRef.current), 0, count - 1);
      animateTo(snapIdx);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      animateTo(Math.round(posRef.current) + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      animateTo(Math.round(posRef.current) - 1);
    } else if (e.key === "Home" && !loop) {
      e.preventDefault();
      animateTo(0);
    } else if (e.key === "End" && !loop) {
      e.preventDefault();
      animateTo(count - 1);
    }
  };

  // Determine which items are visible around renderPos
  const visibleItems = useMemo(() => {
    const items: Array<{ key: string; label: string; delta: number }> = [];
    const centerInt = Math.round(renderPos);
    const span = 3;

    for (let offset = -span; offset <= span; offset++) {
      const virtualIdx = centerInt + offset;
      let actualIdx = virtualIdx;
      if (loop) {
        actualIdx = mod(virtualIdx, count);
      } else if (virtualIdx < 0 || virtualIdx >= count) {
        continue;
      }
      const delta = virtualIdx - renderPos;
      if (Math.abs(delta) > VISIBLE_RADIUS) continue;
      items.push({
        key: `${virtualIdx}-${actualIdx}`,
        label: options[actualIdx].label,
        delta,
      });
    }
    return items;
  }, [count, loop, options, renderPos]);

  // Curve geometry: 0 = flat list, 40 = Bencho default drum, 100 = tight cylinder
  const curveNorm = clamp(curve, 0, 100) / 100;
  const effectiveAngleDeg =
    curveNorm === 0 ? 0 : 8 + curveNorm * 28; // curve=40 -> 19.2deg, curve=100 -> 36deg
  const effectiveAngleRad = (effectiveAngleDeg * Math.PI) / 180;
  const radius =
    effectiveAngleRad > 0.001
      ? ITEM_HEIGHT / Math.sin(effectiveAngleRad)
      : 0;

  return (
    <div
      ref={colRef}
      role="spinbutton"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuenow={options[selectedIndex]?.value ?? 0}
      aria-valuetext={options[selectedIndex]?.label ?? ""}
      className="bencho-date-reel-col"
      style={{ width }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
    >
      {visibleItems.map(({ key, label, delta }) => {
        const absD = Math.abs(delta);
        const isActive = absD < 0.42;

        let translateY: number;
        let rotateX = 0;
        let scale = 1;

        if (curveNorm === 0) {
          translateY = delta * ITEM_HEIGHT;
        } else {
          const angleRad = clamp(
            delta * effectiveAngleRad,
            -Math.PI * 0.46,
            Math.PI * 0.46,
          );
          translateY = radius * Math.sin(angleRad);
          rotateX = -(angleRad * 180) / Math.PI;
          // Subtle horizontal foreshortening along the drum surface
          scale = 1 - (1 - Math.cos(angleRad)) * (0.14 + curveNorm * 0.14);
        }

        // Opacity falloff matching reference screenshot (0 -> 1, 1 -> ~0.62, 2 -> ~0.32)
        const opacity = clamp(
          isActive
            ? 1
            : absD <= 1
              ? 1 - absD * 0.38
              : absD <= 2
                ? 0.62 - (absD - 1) * 0.3
                : 0.32 * Math.max(0, 1 - (absD - 2) / 0.65),
          0,
          1,
        );

        const transform =
          curveNorm === 0
            ? `translate3d(0, ${translateY.toFixed(2)}px, 0)`
            : `translate3d(0, ${translateY.toFixed(2)}px, 0) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        return (
          <div
            key={key}
            className="bencho-date-reel-item"
            data-align={align}
            data-active={isActive ? "true" : "false"}
            style={{
              transform,
              opacity: Number(opacity.toFixed(3)),
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}

export function DateReel({
  value,
  onChange,
  clock = "12h",
  curve = 40,
  glide = 50,
  corner = 20,
  stroke = false,
  volume = 45,
}: DateReelProps) {
  const dayOptions = useMemo<ReelOption[]>(() => {
    const arr: ReelOption[] = [];
    for (let offset = -DAY_RANGE_BEFORE; offset <= DAY_RANGE_AFTER; offset++) {
      arr.push({
        value: offset,
        label: formatDayOffsetLabel(offset),
      });
    }
    return arr;
  }, []);

  const hourOptions = useMemo<ReelOption[]>(() => {
    if (clock === "24h") {
      return Array.from({ length: 24 }, (_, h) => ({
        value: h,
        label: String(h).padStart(2, "0"),
      }));
    }
    return Array.from({ length: 12 }, (_, i) => ({
      value: i + 1,
      label: String(i + 1),
    }));
  }, [clock]);

  const minuteOptions = useMemo<ReelOption[]>(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const m = i * 5;
      return { value: m, label: String(m).padStart(2, "0") };
    });
  }, []);

  const periodOptions = useMemo<ReelOption[]>(
    () => [
      { value: 0, label: "AM" },
      { value: 1, label: "PM" },
    ],
    [],
  );

  // Selected indices
  const dayIndex = clamp(
    value.dayOffset + DAY_RANGE_BEFORE,
    0,
    dayOptions.length - 1,
  );
  const isPm = value.hour24 >= 12;
  const hour12 = value.hour24 % 12 === 0 ? 12 : value.hour24 % 12;
  const hourIndex = clock === "24h" ? value.hour24 : hour12 - 1;
  const minuteIndex = clamp(Math.round(value.minute / 5), 0, 11);
  const periodIndex = isPm ? 1 : 0;

  const valueRef = useRef(value);
  valueRef.current = value;

  const handleDayChange = useCallback(
    (idx: number) => {
      const nextOffset = dayOptions[idx]?.value ?? 0;
      if (nextOffset !== valueRef.current.dayOffset) {
        onChange({ ...valueRef.current, dayOffset: nextOffset });
      }
    },
    [dayOptions, onChange],
  );

  const handleHourChange = useCallback(
    (idx: number) => {
      const cur = valueRef.current;
      let nextHour24: number;
      if (clock === "24h") {
        nextHour24 = idx;
      } else {
        const h12 = idx + 1;
        const pm = cur.hour24 >= 12;
        nextHour24 = pm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
      }
      if (nextHour24 !== cur.hour24) {
        onChange({ ...cur, hour24: nextHour24 });
      }
    },
    [clock, onChange],
  );

  const handleMinuteChange = useCallback(
    (idx: number) => {
      const nextMinute = idx * 5;
      if (nextMinute !== valueRef.current.minute) {
        onChange({ ...valueRef.current, minute: nextMinute });
      }
    },
    [onChange],
  );

  const handlePeriodChange = useCallback(
    (idx: number) => {
      const cur = valueRef.current;
      const wantPm = idx === 1;
      const isCurrentlyPm = cur.hour24 >= 12;
      if (wantPm !== isCurrentlyPm) {
        const nextHour24 = wantPm
          ? (cur.hour24 % 12) + 12
          : cur.hour24 % 12;
        onChange({ ...cur, hour24: nextHour24 });
      }
    },
    [onChange],
  );

  return (
    <div
      className="bencho-date-reel-card"
      data-stroke={stroke ? "on" : "off"}
      style={
        {
          "--bencho-date-reel-radius": `${corner}px`,
        } as React.CSSProperties
      }
    >
      <div className="bencho-date-reel-band" aria-hidden="true" />
      <div className="bencho-date-reel-columns">
        <ReelColumn
          ariaLabel="Date"
          options={dayOptions}
          selectedIndex={dayIndex}
          onSelectIndex={handleDayChange}
          loop={false}
          align="right"
          width={126}
          curve={curve}
          glide={glide}
          volume={volume}
        />
        <div className="w-4 shrink-0" aria-hidden="true" />
        <ReelColumn
          ariaLabel="Hour"
          options={hourOptions}
          selectedIndex={hourIndex}
          onSelectIndex={handleHourChange}
          loop={true}
          align="right"
          width={36}
          curve={curve}
          glide={glide}
          volume={volume}
        />
        <div className="w-2 shrink-0" aria-hidden="true" />
        <ReelColumn
          ariaLabel="Minute"
          options={minuteOptions}
          selectedIndex={minuteIndex}
          onSelectIndex={handleMinuteChange}
          loop={true}
          align="center"
          width={36}
          curve={curve}
          glide={glide}
          volume={volume}
        />
        {clock === "12h" ? (
          <>
            <div className="w-2.5 shrink-0" aria-hidden="true" />
            <ReelColumn
              ariaLabel="AM or PM"
              options={periodOptions}
              selectedIndex={periodIndex}
              onSelectIndex={handlePeriodChange}
              loop={false}
              align="left"
              width={42}
              curve={curve}
              glide={glide}
              volume={volume}
            />
          </>
        ) : (
          <div className="w-3 shrink-0" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
