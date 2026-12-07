// 来源：https://design.helpmarq.com/components/toast-gravity-stack （ns-ui，nikolas-sapa/ns-ui） · 许可证：MIT
// 移植：照官方 demo.tsx 原样还原（DEPLOY LOG — LIVE、开场 6 条不同权重掉落成堆、PUSH INFO / WARNING / ERROR、REPLAY 重播），去掉 min-h-screen 适配卡片高度，ns-ui 主题变量限定在 .nsui-toast-gravity-stack-scope 内。
import { useCallback, useEffect, useRef, useState } from "react";
import {
  SedimentStack,
  type SedimentSeverity,
  type SedimentStackHandle,
} from "./SedimentStack";
import "./nsui-toast-gravity-stack.css";

type DemoEvent = {
  severity: SedimentSeverity;
  title: string;
  message: string;
};

const SEQUENCE: DemoEvent[] = [
  { severity: "info", title: "Build completed", message: "turbo build · 42s · cache hit 91%" },
  { severity: "info", title: "Static assets uploaded", message: "312 files · 8.4 MB → edge network" },
  { severity: "warning", title: "Cold start p99 elevated", message: "iad1 · 1.28s (budget 800ms)" },
  { severity: "error", title: "Function crashed", message: "/api/checkout · TypeError: cart is undefined" },
  { severity: "warning", title: "Env var missing in preview", message: "STRIPE_WEBHOOK_SECRET not set" },
  { severity: "error", title: "Deploy gate failed", message: "e2e · 3 of 118 specs red" },
];

const POOL: Record<SedimentSeverity, DemoEvent[]> = {
  info: [
    { severity: "info", title: "Deploy promoted to production", message: "sha 4f2a91c · us-east" },
    { severity: "info", title: "Edge cache warmed", message: "1,204 routes prefetched" },
    { severity: "info", title: "Preview ready", message: "pr-482 · preview build in 38s" },
  ],
  warning: [
    { severity: "warning", title: "Bundle budget exceeded", message: "app/layout.js · 312 kB (budget 250 kB)" },
    { severity: "warning", title: "Slow query flagged", message: "orders.list · 840ms p95" },
    { severity: "warning", title: "Retrying webhook", message: "stripe · attempt 3 of 5" },
  ],
  error: [
    { severity: "error", title: "Migration failed", message: "20260718_orders · duplicate column" },
    { severity: "error", title: "Worker out of memory", message: "render-worker exceeded 512 MB" },
    { severity: "error", title: "Function crashed", message: "/api/checkout · TypeError: cart is undefined" },
  ],
};

export default function Demo() {
  const stackRef = useRef<SedimentStackHandle>(null);
  const timeoutsRef = useRef<number[]>([]);
  const [count, setCount] = useState(0);
  const [feed, setFeed] = useState("awaiting events…");

  const emit = useCallback((event: DemoEvent, duration?: number) => {
    stackRef.current?.push(duration === undefined ? event : { ...event, duration });
    setCount((c) => c + 1);
    const ts = new Date().toLocaleTimeString([], { hour12: false });
    setFeed(`${ts} · ${event.severity} · ${event.title}`);
  }, []);

  const runSequence = useCallback(() => {
    for (const id of timeoutsRef.current) clearTimeout(id);
    timeoutsRef.current = SEQUENCE.map((event, i) =>
      window.setTimeout(() => emit(event, 0), i * 180)
    );
  }, [emit]);

  useEffect(() => {
    runSequence();
    const timeouts = timeoutsRef;
    return () => {
      for (const id of timeouts.current) clearTimeout(id);
      timeouts.current = [];
    };
  }, [runSequence]);

  const pushRandom = useCallback(
    (severity: SedimentSeverity) => {
      const pool = POOL[severity];
      emit(pool[Math.floor(Math.random() * pool.length)]);
    },
    [emit]
  );

  const replay = useCallback(() => {
    stackRef.current?.clear();
    runSequence();
  }, [runSequence]);

  const buttonClass =
    "cursor-pointer rounded-sm border border-border px-3 py-1.5 font-mono text-[11px] tracking-widest text-(--nsui-toast-gravity-stack-muted) transition-colors duration-200 hover:border-foreground/20 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-toast-gravity-stack-accent)";

  return (
    <div className="nsui-toast-gravity-stack-scope w-full rounded-xl border border-border bg-background p-4 text-foreground">
      <div className="w-full">
        <p className="mb-3 font-mono text-xs tracking-widest text-(--nsui-toast-gravity-stack-muted)">
          ns-ui / toast-gravity-stack
        </p>
        <div className="overflow-hidden rounded-md border border-border bg-(--nsui-toast-gravity-stack-surface)">
          <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-2.5">
            <span className="font-mono text-xs tracking-widest text-(--nsui-toast-gravity-stack-muted)">
              DEPLOY LOG — LIVE
            </span>
            <span className="font-mono text-[11px] tabular-nums text-(--nsui-toast-gravity-stack-muted)">
              {count} events
            </span>
          </header>
          <div className="border-b border-border px-4 py-2">
            <p className="truncate font-mono text-[11px] text-(--nsui-toast-gravity-stack-muted)">
              <span className="text-foreground">feed</span> · {feed}
            </p>
          </div>
          <SedimentStack
            ref={stackRef}
            aria-label="Deploy notifications"
            className="h-[360px] bg-background"
          />
          <footer className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-2.5">
            <button type="button" onClick={() => pushRandom("info")} className={buttonClass}>
              PUSH INFO
            </button>
            <button type="button" onClick={() => pushRandom("warning")} className={buttonClass}>
              PUSH WARNING
            </button>
            <button
              type="button"
              data-sediment-push="error"
              onClick={() => pushRandom("error")}
              className={buttonClass}
            >
              PUSH ERROR
            </button>
            <button type="button" onClick={replay} className={`${buttonClass} ml-auto`}>
              REPLAY
            </button>
          </footer>
        </div>
        <p className="mt-2.5 font-mono text-[11px] text-(--nsui-toast-gravity-stack-muted)">
          errors thud in heavy and sink; hover pauses a toast&apos;s timer; swipe right or hit × to dismiss — the sediment above resettles
        </p>
      </div>
    </div>
  );
}
