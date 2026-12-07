// Source: https://eased.dev/components/like-button | License: MIT (easedui/ui)
// Ported from like-button.tsx + number-roll.tsx + motion.ts + eased-tokens.json:
// scoped all Eased tokens & press curves into eased-like-button.css, inlined clean Avatar/DemoFrame
// shells matching the original Changelog demo, and added an interactive optimistic-rollback playground tab.
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { useSafeReducedMotion } from "./motion";
import { LikeButton } from "./like-button";

const VARIANTS = [
  { key: "changelog", label: "更新日志（原作演示）" },
  { key: "optimistic", label: "异步保存与失败回滚" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const REPLIES = [
  {
    name: "Jonas Weber",
    when: "2h",
    text: "The divider snapping to 50 is so good.",
    count: 18,
  },
  {
    name: "Priya Raman",
    when: "1h",
    text: "Shipping this in our changelog today.",
    count: 7,
  },
  {
    name: "Sam Lindqvist",
    when: "12m",
    text: "Does it work with two themes side by side?",
    count: 0,
  },
];

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_TONES: Record<string, string> = {
  "Maya Okafor":
    "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200",
  "Jonas Weber":
    "bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200",
  "Priya Raman":
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200",
  "Sam Lindqvist":
    "bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-200",
};

function EasedAvatar({
  name,
  size = "md",
  className = "",
}: {
  name: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const tone =
    AVATAR_TONES[name] ??
    "bg-(--eased-like-button-surface-hover) text-(--eased-like-button-text-secondary)";
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-medium select-none ring-1 ring-inset ring-black/6 dark:ring-white/10 ${
        size === "sm" ? "size-7 text-[11px]" : "size-9 text-xs"
      } ${tone} ${className}`}
    >
      {initialsOf(name)}
    </span>
  );
}

function ChangelogSpecimen() {
  const [others, setOthers] = useState(1286);
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.4 });
  const reduced = useSafeReducedMotion();

  useEffect(() => {
    if (!inView || reduced) return;
    const t = window.setInterval(
      () => setOthers((n) => n + 1 + Math.floor(Math.random() * 2)),
      3200,
    );
    return () => window.clearInterval(t);
  }, [inView, reduced]);

  return (
    <div
      ref={root}
      className="w-full overflow-hidden rounded-2xl bg-(--eased-like-button-surface) text-(--eased-like-button-text) [box-shadow:var(--eased-like-button-shadow-resting)]"
    >
      <div className="flex items-center justify-between border-b border-(--eased-like-button-line-subtle) px-4 py-2.5">
        <span className="text-[0.8125rem] font-medium text-(--eased-like-button-text)">
          Changelog
        </span>
        <span className="text-[0.75rem] text-(--eased-like-button-text-muted)">
          Oct 18
        </span>
      </div>

      <div className="flex flex-col">
        <article className="flex flex-col gap-3 border-b border-(--eased-like-button-line-subtle) p-4">
          <div className="flex items-center gap-2.5">
            <EasedAvatar name="Maya Okafor" size="md" />
            <div className="min-w-0">
              <p className="truncate text-[0.875rem] leading-[1.45] font-medium tracking-[-0.006em] text-(--eased-like-button-text)">
                Maya Okafor
              </p>
              <p className="text-[0.8125rem] leading-[1.4] text-(--eased-like-button-text-muted)">
                Design engineer · 3h
              </p>
            </div>
          </div>
          <p className="text-[0.875rem] leading-[1.45] tracking-[-0.006em] text-pretty text-(--eased-like-button-text-secondary)">
            Image Compare is live: drag the divider, flick it to an edge, or tab
            to it and use the arrows. It compares anything, not just images.
          </p>
          <div className="-ms-2.5 flex items-center gap-1">
            <LikeButton size="md" count={others} aria-label="Like post" />
            <span className="inline-flex h-9 items-center gap-2 px-2.5 text-[0.875rem] text-(--eased-like-button-text-muted) tabular-nums">
              <svg
                viewBox="0 0 16 16"
                className="size-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M2.75 7.6c0-2.6 2.3-4.35 5.25-4.35s5.25 1.75 5.25 4.35S10.95 12 8 12c-.6 0-1.17-.07-1.7-.2L3.4 13l.75-2.3A4.1 4.1 0 0 1 2.75 7.6Z" />
              </svg>
              3
            </span>
          </div>
        </article>

        <ul className="eased-like-button-row-grid gap-x-2.5 px-4 py-2 [--col:3.5rem]">
          {REPLIES.map((r) => (
            <li
              key={r.name}
              className="eased-like-button-row-grid-row items-start py-2"
            >
              <EasedAvatar name={r.name} size="sm" className="mt-px" />
              <div className="min-w-0">
                <p className="truncate text-[0.8125rem] leading-[1.4] text-(--eased-like-button-text)">
                  <span className="font-medium">{r.name}</span>{" "}
                  <span className="text-(--eased-like-button-text-muted)">
                    · {r.when}
                  </span>
                </p>
                <p className="truncate text-[0.8125rem] leading-[1.4] text-(--eased-like-button-text-secondary)">
                  {r.text}
                </p>
              </div>
              <LikeButton
                count={r.count}
                aria-label={`Like ${r.name}'s reply`}
                className="-me-2 -mt-1.5 justify-self-end"
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function OptimisticRollbackSpecimen() {
  const [simulateError, setSimulateError] = useState(true);
  const [pending, setPending] = useState(false);
  const [log, setLog] = useState<string>(
    "当前开启「模拟服务端报错」：点击点赞会立刻火花爆发并递增，650ms 后因 Promise reject 自动静默回滚",
  );

  const handleAsyncLike = (next: boolean) => {
    setPending(true);
    setLog(
      next
        ? "乐观更新已生效（+1），正在等待服务端响应…"
        : "乐观取消已生效（-1），正在等待服务端响应…",
    );
    return new Promise<void>((resolve, reject) => {
      window.setTimeout(() => {
        setPending(false);
        if (simulateError) {
          setLog("服务端返回 500：已自动回滚计数与红心高亮态（无二次爆发）");
          reject(new Error("Simulated network failure"));
        } else {
          setLog(next ? "服务端保存成功：已点赞" : "服务端保存成功：已取消点赞");
          resolve();
        }
      }, 650);
    });
  };

  return (
    <div className="w-full space-y-4 rounded-2xl bg-(--eased-like-button-surface) p-5 text-(--eased-like-button-text) [box-shadow:var(--eased-like-button-shadow-resting)]">
      {/* Optimistic Async Demo */}
      <div className="space-y-3 rounded-xl border border-(--eased-like-button-line-subtle) bg-(--eased-like-button-surface-sunken) p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[0.875rem] font-medium text-(--eased-like-button-text)">
              异步乐观更新测试
            </p>
            <p className="text-[0.75rem] text-(--eased-like-button-text-muted)">
              onLikedChange 返回 Promise，失败时自动回滚
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-(--eased-like-button-line-subtle) bg-(--eased-like-button-surface) px-2.5 py-1.5 text-xs select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => {
                setSimulateError(e.target.checked);
                setLog(
                  e.target.checked
                    ? "已开启「模拟服务端报错」：点击后 650ms 自动回滚"
                    : "已切换为「正常保存」：点击后 650ms 确认持久化",
                );
              }}
              className="accent-neutral-900 dark:accent-white"
            />
            模拟保存失败（reject）
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <LikeButton
            size="md"
            count={428}
            disabled={pending}
            onLikedChange={handleAsyncLike}
            aria-label="Like with optimistic rollback"
          />
          <span
            className={`text-xs ${
              pending
                ? "text-(--eased-like-button-text-muted)"
                : simulateError
                  ? "text-(--eased-like-button-danger-text)"
                  : "text-(--eased-like-button-text-secondary)"
            }`}
          >
            {log}
          </span>
        </div>
      </div>

      {/* Size & Format Variants */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-(--eased-like-button-line-subtle) px-3 py-2">
          <span className="shrink-0 text-xs text-(--eased-like-button-text-muted)">
            sm
          </span>
          <LikeButton size="sm" count={99} />
        </div>
        <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-(--eased-like-button-line-subtle) px-3 py-2">
          <span className="shrink-0 text-xs text-(--eased-like-button-text-muted)">
            md
          </span>
          <LikeButton size="md" count={1024} defaultLiked />
        </div>
        <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-(--eased-like-button-line-subtle) px-3 py-2">
          <span className="shrink-0 text-xs text-(--eased-like-button-text-muted)">
            compact
          </span>
          <LikeButton
            size="sm"
            count={12400}
            format={{ notation: "compact", maximumFractionDigits: 1 }}
            locale="en-US"
          />
        </div>
      </div>
    </div>
  );
}

export default function EasedLikeButtonDemo() {
  const [variant, setVariant] = useState<Variant>("changelog");

  return (
    <div className="eased-like-button-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="w-full max-w-lg">
        {variant === "changelog" ? (
          <ChangelogSpecimen />
        ) : (
          <OptimisticRollbackSpecimen />
        )}
      </div>
    </div>
  );
}
