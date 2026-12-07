// 来源：https://eased.dev/r/skeleton.json & https://eased.dev/r/skeleton-demo.json（演示页 https://eased.dev/components/skeleton） | 许可证：MIT（easedui/ui）
// 移植改动：将 Eased 的 eased-tokens 与 keyframes 收窄到 .eased-skeleton-sync-scope 并加前缀避免撞名；内联轻量的 Eased DemoFrame 与 initials Avatar；增加「自动加载交接 / 常驻骨架扫光」切换便于反复观察全页同相位扫光与零抖动交接。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Skeleton, SkeletonText } from "./skeleton";
import "./eased-skeleton-sync.css";

type Activity = {
  id: string;
  who: string;
  did: string;
  what: string;
  when: string;
  hue: number;
};

const FEED: Activity[] = [
  {
    id: "1",
    who: "Maya Okafor",
    did: "merged",
    what: "Checkout: smart address paste",
    when: "4m",
    hue: 25,
  },
  {
    id: "2",
    who: "Jonas Weber",
    did: "commented on",
    what: "Pricing page copy, v3",
    when: "18m",
    hue: 225,
  },
  {
    id: "3",
    who: "Priya Raman",
    did: "opened",
    what: "Skeleton flashes on fast networks",
    when: "1h",
    hue: 155,
  },
  {
    id: "4",
    who: "Leo Martín",
    did: "shipped",
    what: "Changelog 2.4",
    when: "3h",
    hue: 310,
  },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function EasedAvatar({ name, hue }: { name: string; hue: number }) {
  return (
    <span
      aria-label={name}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium select-none"
      style={{
        backgroundColor: `oklch(92% 0.04 ${hue})`,
        color: `oklch(34% 0.08 ${hue})`,
      }}
    >
      {initials(name)}
    </span>
  );
}

const MODES = [
  { key: "auto", label: "活动流交接（1.4s）" },
  { key: "pinned", label: "常驻同相位扫光" },
] as const;

type DemoMode = (typeof MODES)[number]["key"];

/** Simulates a request: 1.4s on the first load and on every reload. */
function useFeed() {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ attempt: number; items: Activity[] } | null>(
    null
  );
  useEffect(() => {
    const t = window.setTimeout(() => setData({ attempt, items: FEED }), 1400);
    return () => window.clearTimeout(t);
  }, [attempt]);
  const loading = data?.attempt !== attempt;
  return {
    items: loading || !data ? null : data.items,
    loading,
    reload: () => setAttempt((a) => a + 1),
  };
}

export default function EasedSkeletonSyncDemo() {
  const [mode, setMode] = useState<DemoMode>("auto");
  const { items, loading: feedLoading, reload } = useFeed();
  const loading = mode === "pinned" ? true : feedLoading;

  return (
    <div className="eased-skeleton-sync-scope flex w-full flex-col items-center gap-3">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={(next) => {
          setMode(next);
          if (next === "auto") {
            reload();
          }
        }}
      />

      {/* Eased standard DemoFrame: 420px tall, 28rem max-w, 16px panel radius, 48px header */}
      <div className="relative flex h-[420px] w-full max-w-[28rem] min-w-0 flex-col overflow-hidden rounded-(--ess-radius-panel) border border-(--ess-line-subtle) bg-(--ess-surface) text-[0.875rem]/[1.45] tracking-[-0.006em] text-(--ess-text)">
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--ess-line-subtle) px-4">
          <div className="flex min-w-0 items-center gap-2 font-medium text-(--ess-text)">
            <p className="truncate">Activity</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--ess-text-muted) tabular-nums">
              {loading ? "Loading…" : "Updated just now"}
            </div>
            <button
              type="button"
              onClick={() => {
                if (mode === "pinned") {
                  setMode("auto");
                }
                reload();
              }}
              disabled={mode === "auto" && feedLoading}
              className="eased-skeleton-sync-ghost -me-2 inline-flex h-8 cursor-pointer items-center justify-center rounded-(--ess-radius-control-sm) px-2.5 text-[0.8125rem] font-medium select-none"
            >
              Reload
            </button>
          </div>
        </div>

        <ul aria-busy={loading} className="flex flex-col p-1.5">
          {(items ?? FEED).map((a) => (
            <li
              key={a.id}
              className="flex min-w-0 items-start gap-3 rounded-(--ess-radius-control) px-2.5 py-3"
            >
              <Skeleton loading={loading} className="size-8 shrink-0 rounded-full">
                <EasedAvatar name={a.who} hue={a.hue} />
              </Skeleton>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex min-w-0 items-baseline justify-between gap-3">
                  <Skeleton loading={loading} text className="min-w-0">
                    <p className="truncate text-[0.8125rem]/[1.4] text-(--ess-text)">
                      <span className="font-medium">{a.who}</span>{" "}
                      <span className="text-(--ess-text-secondary)">{a.did}</span>
                    </p>
                  </Skeleton>
                  <Skeleton loading={loading} text className="shrink-0">
                    <span className="text-[0.75rem]/[1.4] text-(--ess-text-muted) tabular-nums">
                      {a.when}
                    </span>
                  </Skeleton>
                </div>
                <Skeleton loading={loading} text className="min-w-0 self-start">
                  <p className="truncate text-[0.8125rem]/[1.4] text-(--ess-text-secondary)">
                    {a.what}
                  </p>
                </Skeleton>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-auto border-t border-(--ess-line-subtle) p-4">
          <p className="mb-2 text-[0.75rem]/[1.4] font-medium tracking-[0.04em] text-(--ess-text-muted) uppercase">
            Release notes
          </p>
          <div aria-busy={loading} className="relative">
            <p
              className={`text-pretty text-[0.8125rem]/[1.45] text-(--ess-text-secondary) ${
                loading
                  ? "opacity-0"
                  : "transition-opacity duration-(--ess-duration-standard) ease-(--ess-ease-enter) motion-reduce:duration-(--ess-duration-instant)"
              }`}
            >
              Skeletons now share one shimmer across the page, and hand off to
              content in place.
            </p>
            <SkeletonText
              lines={2}
              loading={loading}
              className="absolute inset-0 overflow-clip"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
