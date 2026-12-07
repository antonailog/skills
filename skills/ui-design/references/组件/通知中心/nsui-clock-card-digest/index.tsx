// 来源：https://design.helpmarq.com/components/clock-card | 许可证：MIT（nikolas-sapa/ns-ui LICENSE）
// 移植说明：抽离内联 <style> 到同目录 nsui-clock-card-digest.css 并加 nsui-clock-card-digest- 前缀防冲突；补齐 registry 定义的 --ns-muted/--ns-accent 语义色并确保深色模式下按钮文案对比度；按原作说明提供 3 位不同抬升深度的协作者卡片、Simulate new punch 注入与 prefers-reduced-motion 降级预览。

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/ui/button";
import "./nsui-clock-card-digest.css";

export interface ClockCardBurst {
  id: string;
  section: string;
  start: string;
  end: string;
  unread?: boolean;
}

export interface ClockCardCollaborator {
  id: string;
  name: string;
  bursts: ClockCardBurst[];
}

export interface ClockCardRackProps {
  collaborators: ClockCardCollaborator[];
  onMarkCaughtUp?: (collaboratorId: string) => void;
  ariaLabel?: string;
  className?: string;
  /** Demo-only override to preview prefers-reduced-motion degradation */
  forceReducedMotion?: boolean;
}

const MAX_PROUD_PX = 6;
const BASE_PROUD_PX = 2;
const HOUR_MS = 3_600_000;

function safeTime(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function formatClock(iso: string): string {
  const t = safeTime(iso);
  if (!t) return "--:--";
  return new Date(t).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function proudOffsetPx(bursts: ClockCardBurst[]): number {
  let unreadHours = 0;
  let unreadCount = 0;
  for (const b of bursts) {
    if (!b.unread) continue;
    unreadCount++;
    unreadHours += Math.max(0, safeTime(b.end) - safeTime(b.start)) / HOUR_MS;
  }
  if (unreadCount === 0) return 0;
  return Math.min(MAX_PROUD_PX, BASE_PROUD_PX + unreadHours / 12);
}

function latestPunch(bursts: ClockCardBurst[]): number {
  let latest = -Infinity;
  for (const b of bursts) latest = Math.max(latest, safeTime(b.end));
  return latest;
}

export function ClockCardRack({
  collaborators,
  onMarkCaughtUp,
  ariaLabel = "Catch-up digest",
  className = "",
  forceReducedMotion = false,
}: ClockCardRackProps) {
  const uid = useId();
  const [sysReduced, setSysReduced] = useState(false);
  const reducedMotion = forceReducedMotion || sysReduced;
  const [enteringIds, setEnteringIds] = useState<Set<string>>(() => new Set());
  const [liveMsg, setLiveMsg] = useState("");
  const seenIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSysReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const allIds = new Set<string>();
    for (const c of collaborators) for (const b of c.bursts) allIds.add(b.id);

    const seen = seenIdsRef.current;
    if (seen === null) {
      seenIdsRef.current = allIds;
      return;
    }

    const fresh = new Set<string>();
    for (const id of allIds) if (!seen.has(id)) fresh.add(id);
    seenIdsRef.current = allIds;

    if (fresh.size === 0 || reducedMotion) return;
    setEnteringIds((prev) => new Set([...prev, ...fresh]));
    const t = window.setTimeout(() => {
      setEnteringIds((prev) => {
        const next = new Set(prev);
        for (const id of fresh) next.delete(id);
        return next;
      });
    }, 360);
    return () => window.clearTimeout(t);
  }, [collaborators, reducedMotion]);

  const sorted = [...collaborators].sort(
    (a, b) => latestPunch(b.bursts) - latestPunch(a.bursts),
  );

  function markCaughtUp(c: ClockCardCollaborator) {
    onMarkCaughtUp?.(c.id);
    setLiveMsg(`Caught up with ${c.name}`);
  }

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={["nsui-clock-card-digest-rack", className].filter(Boolean).join(" ")}
    >
      <div aria-hidden="true" className="nsui-clock-card-digest-datum" />

      <div className="nsui-clock-card-digest-slots">
        {sorted.map((c) => {
          const bursts = [...c.bursts].sort((a, b) => safeTime(b.start) - safeTime(a.start));
          const unreadCount = bursts.filter((b) => b.unread).length;
          const offset = proudOffsetPx(bursts);
          const headingId = `${uid}-${c.id}-name`;
          const countText =
            unreadCount > 0
              ? `${unreadCount} unread burst${unreadCount === 1 ? "" : "s"}`
              : "Caught up";

          return (
            <section
              key={c.id}
              aria-labelledby={headingId}
              data-proud={unreadCount > 0}
              className="nsui-clock-card-digest-card"
              style={
                { "--nsui-clock-card-digest-offset": `${offset}px` } as CSSProperties
              }
            >
              <header className="nsui-clock-card-digest-head">
                <h3 id={headingId} className="nsui-clock-card-digest-name">
                  {c.name}
                </h3>
                <span className="nsui-clock-card-digest-count">{countText}</span>
                <button
                  type="button"
                  onClick={() => markCaughtUp(c)}
                  disabled={unreadCount === 0}
                  aria-label={`Mark ${c.name} caught up`}
                  className="nsui-clock-card-digest-caughtup"
                >
                  Mark caught up
                </button>
              </header>

              {bursts.length === 0 ? (
                <p className="nsui-clock-card-digest-empty">No activity yet.</p>
              ) : (
                <ul role="list" className="nsui-clock-card-digest-rows">
                  {bursts.map((b) => (
                    <li
                      key={b.id}
                      data-entering={enteringIds.has(b.id)}
                      className="nsui-clock-card-digest-row"
                    >
                      <div className="nsui-clock-card-digest-row-clip">
                        <span className="nsui-clock-card-digest-section">{b.section}</span>
                        <span className="nsui-clock-card-digest-times">
                          <time dateTime={b.start}>{formatClock(b.start)}</time>
                          {" – "}
                          <time dateTime={b.end}>{formatClock(b.end)}</time>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <div aria-live="polite" className="sr-only">
        {liveMsg}
      </div>
    </div>
  );
}

const INITIAL_COLLABORATORS: ClockCardCollaborator[] = [
  {
    id: "mina",
    name: "Mina Park",
    bursts: [
      {
        id: "m-2",
        section: "revised pricing rollout notes",
        start: "2026-10-18T11:10:00",
        end: "2026-10-18T14:40:00",
        unread: true,
      },
      {
        id: "m-1",
        section: "edited section 2 — billing edge cases",
        start: "2026-10-18T08:00:00",
        end: "2026-10-18T10:30:00",
        unread: true,
      },
    ],
  },
  {
    id: "devon",
    name: "Devon Brooks",
    bursts: [
      {
        id: "d-1",
        section: "annotated API rate-limit spec",
        start: "2026-10-18T13:15:00",
        end: "2026-10-18T13:42:00",
        unread: true,
      },
    ],
  },
  {
    id: "sora",
    name: "Sora Tanaka",
    bursts: [
      {
        id: "s-1",
        section: "signed off onboarding checklist",
        start: "2026-10-18T09:20:00",
        end: "2026-10-18T09:48:00",
        unread: false,
      },
    ],
  },
];

const SIMULATED_PUNCHES: { collaboratorId: string; section: string; durationMin: number }[] = [
  { collaboratorId: "sora", section: "pushed webhook retry sequence", durationMin: 35 },
  { collaboratorId: "devon", section: "resolved 4 review comments in section 3", durationMin: 28 },
  { collaboratorId: "mina", section: "updated Q4 launch milestones", durationMin: 40 },
];

function cloneInitial(): ClockCardCollaborator[] {
  return INITIAL_COLLABORATORS.map((c) => ({
    ...c,
    bursts: c.bursts.map((b) => ({ ...b })),
  }));
}

export default function NsuiClockCardDigestDemo() {
  const [collaborators, setCollaborators] = useState<ClockCardCollaborator[]>(cloneInitial);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const seqRef = useRef(0);
  const clockRef = useRef(Date.parse("2026-10-18T15:05:00"));

  const handleMarkCaughtUp = (collaboratorId: string) => {
    setCollaborators((prev) =>
      prev.map((c) =>
        c.id === collaboratorId
          ? { ...c, bursts: c.bursts.map((b) => ({ ...b, unread: false })) }
          : c,
      ),
    );
  };

  const simulateNewPunch = () => {
    const idx = seqRef.current++;
    const spec = SIMULATED_PUNCHES[idx % SIMULATED_PUNCHES.length]!;
    const startMs = clockRef.current;
    const endMs = startMs + spec.durationMin * 60_000;
    clockRef.current = endMs + 12 * 60_000;

    const toLocalIso = (ms: number) => {
      const d = new Date(ms);
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
    };

    const newBurst: ClockCardBurst = {
      id: `sim-${resetKey}-${idx}`,
      section: spec.section,
      start: toLocalIso(startMs),
      end: toLocalIso(endMs),
      unread: true,
    };

    setCollaborators((prev) =>
      prev.map((c) =>
        c.id === spec.collaboratorId ? { ...c, bursts: [newBurst, ...c.bursts] } : c,
      ),
    );
  };

  const handleReset = () => {
    seqRef.current = 0;
    clockRef.current = Date.parse("2026-10-18T15:05:00");
    setCollaborators(cloneInitial());
    setResetKey((k) => k + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col gap-3 rounded-xl border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="default" onClick={simulateNewPunch}>
            Simulate new punch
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
      </div>

      <ClockCardRack
        key={resetKey}
        collaborators={collaborators}
        onMarkCaughtUp={handleMarkCaughtUp}
        forceReducedMotion={reducedPreview}
      />

      <p className="text-center text-xs text-muted-foreground">
        有未读爆发的卡片高出基准线（最多 6px），点「Mark caught up」回落齐平；点「Simulate new punch」注入新打卡行并自动重排
      </p>
    </div>
  );
}
