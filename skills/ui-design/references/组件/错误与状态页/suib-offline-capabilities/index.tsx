// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/empty-states/offline-state，不是原作代码
// 布局类迷你应用框（560px）：极简白底离线能力对照整页，左右双栏明示本地可用与暂停同步能力，附自动排队重放保证及网络状态切换演示。

import * as React from "react";
import { Check, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

const STILL_WORKS = [
  "Cached views and pages you have already opened",
  "Drafts save locally every 30 seconds",
  "Browsing your recent activity feed",
];

const PAUSED_UNTIL_RECONNECT = [
  "Syncing changes to teammates in real time",
  "Live updates on shared documents and tasks",
  "Sending or receiving notifications",
];

type NetworkPhase = "offline" | "reconnecting" | "online";

export default function SuibOfflineCapabilitiesDemo() {
  const [phase, setPhase] = React.useState<NetworkPhase>("offline");
  const [queuedDrafts, setQueuedDrafts] = React.useState(2);

  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleToggleNetwork = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (phase === "offline") {
      setPhase("reconnecting");
      timerRef.current = window.setTimeout(() => {
        setPhase("online");
        setQueuedDrafts(0);
      }, 1100);
    } else if (phase === "online") {
      setPhase("offline");
      setQueuedDrafts(2);
    }
  };

  const handleSaveLocalDraft = () => {
    if (phase !== "offline") return;
    setQueuedDrafts((n) => n + 1);
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      {/* Subtle in-frame demo simulator bar */}
      <div className="absolute top-3.5 right-4 z-10 flex items-center gap-2">
        {phase === "offline" && (
          <button
            type="button"
            onClick={handleSaveLocalDraft}
            className="cursor-pointer rounded-md border border-neutral-200/90 bg-white/90 px-2.5 py-1 text-[11.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Save local draft ({queuedDrafts} queued)
          </button>
        )}
        <button
          type="button"
          onClick={handleToggleNetwork}
          disabled={phase === "reconnecting"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200/90 bg-white/90 px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950 disabled:cursor-default disabled:opacity-70 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          {phase === "reconnecting" ? (
            <>
              <RefreshCw className="size-3 animate-spin" />
              Reconnecting…
            </>
          ) : phase === "online" ? (
            <>
              <WifiOff className="size-3" />
              Go offline
            </>
          ) : (
            <>
              <Wifi className="size-3" />
              Simulate reconnect
            </>
          )}
        </button>
      </div>

      {/* Centered offline capabilities card */}
      <div className="flex h-full w-full items-center justify-center overflow-y-auto px-6 py-8">
        <section
          aria-labelledby="suib-offline-heading"
          className="w-full max-w-[680px] rounded-2xl border border-neutral-200/90 bg-white px-8 py-7 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-neutral-900"
        >
          {/* Header with circular icon */}
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full transition-colors",
                phase === "online"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                  : "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100",
              )}
            >
              {phase === "online" ? (
                <Wifi className="size-5" strokeWidth={1.8} />
              ) : phase === "reconnecting" ? (
                <RefreshCw className="size-5 animate-spin" strokeWidth={1.8} />
              ) : (
                <WifiOff className="size-5" strokeWidth={1.8} />
              )}
            </div>

            <div className="min-w-0 pt-0.5">
              <h1
                id="suib-offline-heading"
                className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50"
              >
                {phase === "online"
                  ? "You are back online"
                  : phase === "reconnecting"
                    ? "Reconnecting to Acme…"
                    : "You are offline"}
              </h1>
              <p className="mt-1 text-[13.5px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
                {phase === "online"
                  ? "Connection restored. All queued local saves have been replayed in order."
                  : phase === "reconnecting"
                    ? `Network detected. Replaying ${queuedDrafts} queued local ${queuedDrafts === 1 ? "draft" : "drafts"}…`
                    : "No internet connection detected. Acme will reconnect the moment your network is back."}
              </p>
            </div>
          </div>

          {/* Two-column capability comparison */}
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10">
            {/* Left: Still works */}
            <div>
              <h2 className="text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">
                Still works
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] leading-[1.5] text-neutral-900 dark:text-neutral-100">
                {STILL_WORKS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-[8px] size-[5px] shrink-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Paused until you reconnect */}
            <div>
              <h2 className="text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">
                {phase === "online" ? "Resumed" : "Paused until you reconnect"}
              </h2>
              <ul
                className={cn(
                  "mt-3.5 space-y-2.5 text-[13.5px] leading-[1.5] transition-colors",
                  phase === "online"
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-500 dark:text-neutral-400",
                )}
              >
                {PAUSED_UNTIL_RECONNECT.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    {phase === "online" ? (
                      <Check
                        aria-hidden="true"
                        className="mt-[3px] size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="mt-[8px] size-[5px] shrink-0 rounded-full bg-neutral-400/75 dark:bg-neutral-600"
                      />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom reassurance banner */}
          <div className="mt-7 rounded-xl bg-neutral-50 px-4 py-3.5 text-[12.5px] leading-[1.6] text-neutral-500 dark:bg-neutral-800/60 dark:text-neutral-400">
            {phase === "online" ? (
              <span className="text-neutral-700 dark:text-neutral-300">
                Sync complete. Live collaboration, shared documents, and notifications
                are active again.
              </span>
            ) : (
              <>
                When your connection returns we sync your drafts automatically. Nothing
                is lost: every local save is queued and replays in the order you made
                it.
                {queuedDrafts > 2 && (
                  <span className="ml-1.5 font-medium text-neutral-700 dark:text-neutral-200">
                    ({queuedDrafts} drafts currently queued locally.)
                  </span>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
