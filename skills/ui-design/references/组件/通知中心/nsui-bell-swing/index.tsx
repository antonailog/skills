// 来源：https://design.helpmarq.com/components/notification-bell-swing | 许可证：MIT（nikolas-sapa/ns-ui LICENSE）
// 移植说明：抽离内联 <style> 到同目录 nsui-bell-swing.css 并加 nsui-bell-swing- 前缀防冲突；补齐 registry 定义的 --ns-muted/--ns-accent 变量；focus 增加 preventScroll 防滚动跳动；外层包装无 props 的交互 Demo 供测试单条脉冲、连续突发、托盘展开清零与减弱动效降级态。

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Button } from "@/ui/button";
import "./nsui-bell-swing.css";

export interface ClapperBellItem {
  id: string;
  message: string;
}

export interface ClapperBellProps {
  /** Append-only notification list; ids not seen on a previous render are treated as arrivals. */
  items: ClapperBellItem[];
  /** extra classes merged onto the rendered root element */
  className?: string;
  /** Demo-only override to preview prefers-reduced-motion degradation */
  forceReducedMotion?: boolean;
}

const K = 90; // spring stiffness
const C = 6.4; // damping
const IMPULSE = 10; // angular velocity added per arrival (deg/s-ish, integrated in arbitrary units)
const RECOIL_RATIO = 0.22; // bell body swings opposite the clapper, smaller
const REST_EPS = 0.05;
const MAX_ANGLE = 34;
const HOVER_TILT_DEG = 2;
const ANNOUNCE_THROTTLE_MS = 4000;
const FOCUSABLE = 'button, [href], input, [tabindex]:not([tabindex="-1"])';

export function ClapperBell({
  items,
  className = "",
  forceReducedMotion = false,
}: ClapperBellProps) {
  const [open, setOpen] = useState(false);
  const [badgeCount, setBadgeCount] = useState(0);
  const [announceText, setAnnounceText] = useState("");
  const [tray, setTray] = useState<ClapperBellItem[]>([]);

  const reducedRef = useRef(forceReducedMotion);
  const knownIdsRef = useRef<Set<string>>(new Set());
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);
  const lastTsRef = useRef<number | undefined>(undefined);
  const clapperRef = useRef<SVGGElement | null>(null);
  const bodyRef = useRef<SVGGElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const pendingAnnounceRef = useRef(0);
  const announceTimerRef = useRef<number | undefined>(undefined);
  const titleId = useId();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = forceReducedMotion || mq.matches;
    const onMq = () => {
      reducedRef.current = forceReducedMotion || mq.matches;
    };
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, [forceReducedMotion]);

  const applyPose = useCallback((angle: number) => {
    if (clapperRef.current) clapperRef.current.style.transform = `rotate(${angle}deg)`;
    if (bodyRef.current) bodyRef.current.style.transform = `rotate(${-angle * RECOIL_RATIO}deg)`;
  }, []);

  const tick = useCallback(
    (ts: number) => {
      const last = lastTsRef.current ?? ts;
      const dt = Math.min((ts - last) / 1000, 0.05);
      lastTsRef.current = ts;

      const a = angleRef.current;
      const v = velRef.current;
      const accel = -K * a - C * v;
      const nv = v + accel * dt;
      const na = a + nv * dt;
      angleRef.current = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, na));
      velRef.current = nv;
      applyPose(angleRef.current);

      if (Math.abs(angleRef.current) < REST_EPS && Math.abs(velRef.current) < REST_EPS) {
        angleRef.current = 0;
        velRef.current = 0;
        applyPose(0);
        lastTsRef.current = undefined;
        rafRef.current = undefined;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    },
    [applyPose],
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current === undefined) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const pulseBadge = useCallback(() => {
    const el = badgeRef.current;
    if (!el) return;
    el.classList.remove("nsui-bell-swing-badge-pulse", "nsui-bell-swing-badge-pulse-reduced");
    void el.offsetWidth; // force reflow so the animation retriggers on repeat arrivals
    el.classList.add(
      reducedRef.current ? "nsui-bell-swing-badge-pulse-reduced" : "nsui-bell-swing-badge-pulse",
    );
  }, []);

  const dampToRest = useCallback(() => {
    if (rafRef.current !== undefined) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
    lastTsRef.current = undefined;
    angleRef.current = 0;
    velRef.current = 0;
    applyPose(0);
  }, [applyPose]);

  // Detect arrivals: ids present now but not on the previous render.
  useEffect(() => {
    const prevKnown = knownIdsRef.current;
    const arrivals = items.filter((it) => !prevKnown.has(it.id));
    knownIdsRef.current = new Set(items.map((it) => it.id));
    if (arrivals.length === 0) return;

    setTray((t) => [...arrivals, ...t]);
    setBadgeCount((c) => c + arrivals.length);
    requestAnimationFrame(() => pulseBadge());

    if (!reducedRef.current) {
      velRef.current += IMPULSE * arrivals.length;
      ensureLoop();
    }

    pendingAnnounceRef.current += arrivals.length;
    window.clearTimeout(announceTimerRef.current);
    announceTimerRef.current = window.setTimeout(() => {
      const n = pendingAnnounceRef.current;
      pendingAnnounceRef.current = 0;
      setAnnounceText(`${n} new notification${n === 1 ? "" : "s"}`);
    }, ANNOUNCE_THROTTLE_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  useEffect(
    () => () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
      window.clearTimeout(announceTimerRef.current);
    },
    [],
  );

  const openTray = () => {
    setOpen(true);
    dampToRest();
    setBadgeCount(0);
  };

  const closeTray = (focusTrigger: boolean) => {
    setOpen(false);
    if (focusTrigger) buttonRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTray(true);
        return;
      }
      if (e.key !== "Tab" || !trayRef.current) return;
      const focusable = Array.from(trayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (trayRef.current?.contains(t) || buttonRef.current?.contains(t)) return;
      closeTray(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown, true);
    const focusable = trayRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    focusable?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reducedRef.current || rafRef.current !== undefined) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offset = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const sign = offset < 0 ? -1 : 1;
    const magnitude = Math.max(0.5, Math.min(1, Math.abs(offset)));
    const tilt = sign * magnitude * HOVER_TILT_DEG;
    if (bodyRef.current) bodyRef.current.style.transform = `rotate(${tilt}deg)`;
  };

  const onPointerLeave = () => {
    if (rafRef.current !== undefined) return;
    if (bodyRef.current) bodyRef.current.style.transform = "rotate(0deg)";
  };

  return (
    <div className={`nsui-bell-swing-root ${className}`}>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announceText}
      </span>

      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
        aria-label={badgeCount > 0 ? `Notifications, ${badgeCount} unread` : "Notifications"}
        className="nsui-bell-swing-trigger"
        onClick={() => (open ? closeTray(false) : openTray())}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">
          <g ref={bodyRef} style={{ transformOrigin: "13px 4px" }}>
            <path
              d="M13 3.5c-3.6 0-6 2.8-6 6.6 0 5-1.8 6.9-1.8 6.9h15.6s-1.8-1.9-1.8-6.9c0-3.8-2.4-6.6-6-6.6Z"
              fill="none"
              stroke="var(--foreground)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M10.4 19c.3 1.2 1.3 2 2.6 2s2.3-.8 2.6-2"
              fill="none"
              stroke="var(--foreground)"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
          <g ref={clapperRef} style={{ transformOrigin: "13px 11px" }}>
            <line
              x1="13"
              y1="11"
              x2="13"
              y2="16.5"
              stroke="var(--nsui-bell-swing-muted)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="13" cy="17.4" r="1.5" fill="var(--nsui-bell-swing-muted)" />
          </g>
        </svg>
        {badgeCount > 0 && (
          <span ref={badgeRef} className="nsui-bell-swing-badge" aria-hidden="true">
            {badgeCount > 9 ? "9+" : badgeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={trayRef}
          id={titleId}
          role="dialog"
          aria-label="Notifications"
          className="nsui-bell-swing-tray"
        >
          {tray.length === 0 ? (
            <p className="nsui-bell-swing-empty">No notifications yet.</p>
          ) : (
            <ul className="nsui-bell-swing-list">
              {tray.map((n) => (
                <li key={n.id} className="nsui-bell-swing-row">
                  {n.message}
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="nsui-bell-swing-close"
            onClick={() => closeTray(true)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

const SAMPLE_MESSAGES = [
  "Deployment v2.14.0 succeeded in prod-us-east",
  "Elena commented on PR #418: Refactor queue",
  "Invoice #1042 marked paid ($2,400)",
  "New sign-in from macOS Chrome (San Francisco)",
  "Build pipeline passed all 148 integration checks",
  "Sam mentioned you in #design-systems",
];

export default function NsuiBellSwingDemo() {
  const [items, setItems] = useState<ClapperBellItem[]>([
    { id: "seed-1", message: SAMPLE_MESSAGES[0]! },
    { id: "seed-2", message: SAMPLE_MESSAGES[1]! },
  ]);
  const [resetKey, setResetKey] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const seqRef = useRef(2);
  const burstTimersRef = useRef<number[]>([]);

  useEffect(
    () => () => {
      burstTimersRef.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const pushOne = () => {
    const idx = seqRef.current++;
    const msg = SAMPLE_MESSAGES[idx % SAMPLE_MESSAGES.length]!;
    setItems((prev) => [...prev, { id: `msg-${resetKey}-${idx}`, message: msg }]);
  };

  const pushBurst = () => {
    [0, 140, 280].forEach((delay) => {
      const id = window.setTimeout(() => {
        pushOne();
      }, delay);
      burstTimersRef.current.push(id);
    });
  };

  const handleReset = () => {
    burstTimersRef.current.forEach((t) => window.clearTimeout(t));
    burstTimersRef.current = [];
    seqRef.current = 0;
    setItems([]);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="flex min-h-[395px] w-full flex-col justify-between gap-4 rounded-xl border bg-background p-4">
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="default" onClick={pushOne}>
            +1 Arrival
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={pushBurst}>
            Burst ×3
          </Button>
          <Button
            type="button"
            size="sm"
            variant={reducedPreview ? "secondary" : "ghost"}
            onClick={() => setReducedPreview((v) => !v)}
          >
            {reducedPreview ? "Reduced motion: ON" : "Reduced motion"}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={handleReset}>
            Reset
          </Button>
        </div>

        <ClapperBell
          key={resetKey}
          items={items}
          forceReducedMotion={reducedPreview}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        点击 +1 Arrival 或 Burst ×3 观察阻尼谐振铃舌与铃身反冲；悬停铃铛微倾，点击展开托盘并立即阻尼归零与清空未读角标
      </p>
    </div>
  );
}
