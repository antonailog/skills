// 自建仿制：参考 https://beamline.io/components/empty-states，不是原作代码
// 移植改动：按原站五大空状态（首次使用、筛选归零、加载失败、无权限、离线自动重连）与紧凑表格空态共 6 张实景面板自建完整交互与动效，适配深浅双色主题，提供全部面板总览与单面板聚焦切换。

import { useEffect, useRef, useState } from "react";
import {
  Check,
  FilePlus2,
  Lock,
  RefreshCw,
  RotateCcw,
  SearchX,
  WifiOff,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./beamline-empty-states.css";
import {
  BrokenSignalIcon,
  ConnectionSwitch,
  EmptyStateButton,
  EmptyStatePanel,
  EmptyStateView,
  ErrorIdRow,
  FilterChipList,
  type FilterChipItem,
} from "./empty-state";

const VIEWS = [
  { key: "all", label: "总览" },
  { key: "first-use", label: "首次" },
  { key: "no-results", label: "筛选" },
  { key: "error", label: "报错" },
  { key: "no-access", label: "权限" },
  { key: "offline", label: "离线" },
  { key: "compact", label: "紧凑" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const INITIAL_FILTERS: FilterChipItem[] = [
  { id: "stage", label: "Stage: Won" },
  { id: "owner", label: "Owner: Lena Novak" },
  { id: "region", label: "Region: APAC" },
];

const SAMPLE_DEALS = ["Halvane Labs", "Corvella Health", "Ostridge Cloud"] as const;
const ERROR_ID = "req_7Hc2kQ9w";

function PanelResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-white/[0.06] dark:hover:text-neutral-200"
    >
      <RotateCcw className="size-3" />
      <span>Reset</span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. First use: Reports                                                      */
/* -------------------------------------------------------------------------- */
function ReportsPanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [createdText, setCreatedText] = useState<string | null>(null);

  useEffect(() => {
    setCreatedText(null);
  }, [resetSeed]);

  return (
    <EmptyStatePanel
      title="Reports"
      className={focused ? "min-h-[300px]" : "min-h-[268px]"}
      headerRight={
        createdText ? (
          <PanelResetButton onClick={() => setCreatedText(null)} />
        ) : undefined
      }
    >
      <AnimatePresence mode="wait">
        {createdText ? (
          <motion.p
            key="created"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300"
          >
            {createdText}
          </motion.p>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex w-full justify-center"
          >
            <EmptyStateView
              icon={<FilePlus2 className="size-[18px]" strokeWidth={1.6} />}
              title="No reports yet"
              description="Your reports will live here. Create the first one, or start from a sample."
              actions={
                <>
                  <EmptyStateButton
                    variant="primary"
                    onClick={() => setCreatedText("Draft report 1 created.")}
                  >
                    Create report
                  </EmptyStateButton>
                  <EmptyStateButton
                    variant="ghost"
                    onClick={() =>
                      setCreatedText("Sample report “Q3 pipeline” created.")
                    }
                  >
                    Use a sample
                  </EmptyStateButton>
                </>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Filtered zero: Deals                                                    */
/* -------------------------------------------------------------------------- */
function DealsPanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [query, setQuery] = useState("halvane");
  const [filters, setFilters] = useState<FilterChipItem[]>(INITIAL_FILTERS);

  useEffect(() => {
    setQuery("halvane");
    setFilters(INITIAL_FILTERS);
  }, [resetSeed]);

  const hasResults = query === "" && filters.length === 0;
  const isDirty = query !== "halvane" || filters.length !== INITIAL_FILTERS.length;

  const reset = () => {
    setQuery("halvane");
    setFilters(INITIAL_FILTERS);
  };

  const title = query
    ? `No results for “${query}”`
    : "No deals match these filters";

  const description =
    query && filters.length > 0
      ? "Check the spelling, or remove a filter to widen the search."
      : query
        ? "Check the spelling or try a shorter search."
        : "Remove a filter to see matching deals.";

  return (
    <EmptyStatePanel
      title="Deals"
      className={focused ? "min-h-[300px]" : "min-h-[268px]"}
      bodyClassName={hasResults ? "items-stretch justify-start p-4" : undefined}
      headerRight={
        <>
          {isDirty && <PanelResetButton onClick={reset} />}
          <span className="text-[11.5px] tabular-nums text-neutral-400 dark:text-neutral-500">
            {hasResults ? `${SAMPLE_DEALS.length} deals` : "0 deals"}
          </span>
        </>
      }
    >
      <AnimatePresence mode="wait">
        {hasResults ? (
          <motion.ul
            key="list"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex w-full flex-col gap-3 text-left"
          >
            {SAMPLE_DEALS.map((deal) => (
              <li
                key={deal}
                className="text-[12.5px] font-medium text-neutral-700 dark:text-neutral-200"
              >
                {deal}
              </li>
            ))}
          </motion.ul>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex w-full justify-center"
          >
            <EmptyStateView
              icon={<SearchX className="size-[18px]" strokeWidth={1.6} />}
              title={title}
              description={description}
              extra={
                filters.length > 0 ? (
                  <FilterChipList
                    items={filters}
                    onRemove={(id) =>
                      setFilters((prev) => prev.filter((item) => item.id !== id))
                    }
                  />
                ) : undefined
              }
              actions={
                <>
                  {filters.length > 0 && (
                    <EmptyStateButton
                      variant="primary"
                      onClick={() => setFilters([])}
                    >
                      Clear filters
                    </EmptyStateButton>
                  )}
                  {query !== "" && (
                    <EmptyStateButton
                      variant="ghost"
                      onClick={() => setQuery("")}
                    >
                      Clear search
                    </EmptyStateButton>
                  )}
                </>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Load error: Revenue by plan (first retry fails on purpose, second wins) */
/* -------------------------------------------------------------------------- */
function RevenuePanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [supportNoted, setSupportNoted] = useState(false);
  const retryTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
  };

  useEffect(() => {
    clearTimers();
    setAttempt(0);
    setRetrying(false);
    setLoaded(false);
    setCopied(false);
    setSupportNoted(false);
  }, [resetSeed]);

  useEffect(() => clearTimers, []);

  const handleReset = () => {
    clearTimers();
    setAttempt(0);
    setRetrying(false);
    setLoaded(false);
    setCopied(false);
    setSupportNoted(false);
  };

  const handleRetry = () => {
    if (retrying) return;
    setSupportNoted(false);
    setRetrying(true);
    const nextAttempt = attempt + 1;
    retryTimer.current = window.setTimeout(() => {
      setRetrying(false);
      setAttempt(nextAttempt);
      if (nextAttempt >= 2) {
        setLoaded(true);
      }
    }, 850);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(ERROR_ID).catch(() => {});
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const status = supportNoted
    ? {
        tone: "muted" as const,
        text: `Support ticket prefilled with ${ERROR_ID}.`,
      }
    : attempt === 1
      ? {
          tone: "error" as const,
          text: "It failed again. Try once more.",
        }
      : null;

  return (
    <EmptyStatePanel
      title="Revenue by plan"
      className={focused ? "min-h-[300px]" : "min-h-[280px]"}
      headerRight={
        loaded || attempt > 0 || supportNoted ? (
          <PanelResetButton onClick={handleReset} />
        ) : undefined
      }
    >
      <AnimatePresence mode="wait">
        {loaded ? (
          <motion.p
            key="loaded"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-center text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300"
          >
            Revenue loaded: $482,900 this quarter.
          </motion.p>
        ) : (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex w-full justify-center"
          >
            <EmptyStateView
              icon={<BrokenSignalIcon />}
              title="This didn’t load"
              description="Something went wrong on our side. Your data is safe; trying again usually fixes it."
              actions={
                <>
                  <EmptyStateButton
                    variant="primary"
                    loading={retrying}
                    onClick={handleRetry}
                  >
                    <RefreshCw className="size-3.5 shrink-0" />
                    <span>{attempt >= 1 ? "Try again" : "Retry"}</span>
                  </EmptyStateButton>
                  <EmptyStateButton
                    variant="ghost"
                    onClick={() => setSupportNoted(true)}
                  >
                    Contact support
                  </EmptyStateButton>
                </>
              }
              footer={
                <ErrorIdRow
                  errorId={ERROR_ID}
                  copied={copied}
                  onCopy={handleCopy}
                />
              }
              status={status}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. No permission: Q4 forecast                                              */
/* -------------------------------------------------------------------------- */
function ForecastPanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  };

  useEffect(() => {
    clearTimer();
    setState("idle");
  }, [resetSeed]);

  useEffect(() => clearTimer, []);

  const handleRequest = () => {
    if (state !== "idle") return;
    setState("sending");
    timer.current = window.setTimeout(() => {
      setState("sent");
    }, 850);
  };

  return (
    <EmptyStatePanel
      title="Q4 forecast"
      className={focused ? "min-h-[300px]" : "min-h-[280px]"}
      headerRight={
        state === "sent" ? (
          <PanelResetButton
            onClick={() => {
              clearTimer();
              setState("idle");
            }}
          />
        ) : undefined
      }
    >
      <EmptyStateView
        icon={<Lock className="size-[18px]" strokeWidth={1.6} />}
        title="You don’t have access to the Q4 forecast"
        description="Priya Nair manages who can see it. Ask for access and they get an email."
        actions={
          state === "sent" ? (
            <EmptyStateButton variant="subtle" disabled>
              <Check className="size-3.5 shrink-0" />
              <span>Request sent</span>
            </EmptyStateButton>
          ) : (
            <EmptyStateButton
              variant="primary"
              loading={state === "sending"}
              onClick={handleRequest}
            >
              Request access
            </EmptyStateButton>
          )
        }
        status={
          state === "sent"
            ? {
                tone: "success",
                text: "We’ll email you when Priya Nair answers.",
              }
            : null
        }
      />
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Offline & auto-reconnecting: Inbox                                      */
/* -------------------------------------------------------------------------- */
function InboxPanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [offlineError, setOfflineError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  };

  useEffect(() => {
    clearTimer();
    setConnected(false);
    setLoading(false);
    setOfflineError(false);
    setReloadCount(0);
  }, [resetSeed]);

  useEffect(() => clearTimer, []);

  const triggerReload = (isOnline: boolean) => {
    clearTimer();
    setLoading(true);
    setOfflineError(false);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      if (isOnline) {
        setReloadCount((c) => c + 1);
      } else {
        setOfflineError(true);
      }
    }, 900);
  };

  const handleToggleConnection = () => {
    const next = !connected;
    setConnected(next);
    if (next) {
      triggerReload(true);
    } else {
      clearTimer();
      setLoading(false);
      setOfflineError(false);
    }
  };

  const status = !connected
    ? offlineError
      ? { tone: "error" as const, text: "Still can’t reach the server." }
      : null
    : !loading && reloadCount > 0
      ? {
          tone: "success" as const,
          text: "Reloaded.",
          detail: `onRetry ran ${reloadCount}×`,
        }
      : null;

  return (
    <EmptyStatePanel
      title="Inbox"
      className={focused ? "min-h-[300px]" : "min-h-[268px]"}
      headerRight={
        <ConnectionSwitch
          checked={connected}
          onToggle={handleToggleConnection}
        />
      }
    >
      <EmptyStateView
        icon={<WifiOff className="size-[18px]" strokeWidth={1.6} />}
        title={connected ? "Back online" : "You’re offline"}
        description={
          connected
            ? "Your connection is back. Reloading what didn’t load."
            : "Showing what was saved on this device. This page reloads by itself when your connection is back."
        }
        actions={
          <EmptyStateButton
            variant={connected ? "primary" : "subtle"}
            loading={loading}
            reloadingShimmer={connected && loading}
            onClick={() => triggerReload(connected)}
          >
            <RefreshCw className="size-3.5 shrink-0" />
            <span>Try again</span>
          </EmptyStateButton>
        }
        status={status}
      />
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Compact size (table bodies): Accounts · compact                         */
/* -------------------------------------------------------------------------- */
function AccountsCompactPanel({
  resetSeed,
  focused,
}: {
  resetSeed: number;
  focused: boolean;
}) {
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setCleared(false);
  }, [resetSeed]);

  return (
    <EmptyStatePanel
      title="Accounts · compact"
      className={focused ? "min-h-[260px]" : "min-h-[268px]"}
      headerRight={
        cleared ? (
          <PanelResetButton onClick={() => setCleared(false)} />
        ) : undefined
      }
    >
      <AnimatePresence mode="wait">
        {cleared ? (
          <motion.p
            key="loaded"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300"
          >
            All 214 accounts.
          </motion.p>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex w-full justify-center"
          >
            <EmptyStateView
              size="compact"
              icon={<SearchX className="size-4" strokeWidth={1.6} />}
              title="No results for “northwnd”"
              description="Check the spelling or try a shorter search."
              actions={
                <EmptyStateButton
                  variant="ghost"
                  onClick={() => setCleared(true)}
                >
                  Clear search
                </EmptyStateButton>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </EmptyStatePanel>
  );
}

/* -------------------------------------------------------------------------- */
/* Default Demo Export                                                        */
/* -------------------------------------------------------------------------- */
export default function BeamlineEmptyStatesDemo() {
  const [view, setView] = useState<ViewKey>("all");
  const [resetSeed, setResetSeed] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
        <button
          type="button"
          onClick={() => setResetSeed((s) => s + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-[12px] font-medium text-neutral-600 shadow-xs transition-colors hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
        >
          <RotateCcw className="size-3.5" />
          <span>重置全部</span>
        </button>
      </div>

      <div
        className={cn(
          "w-full rounded-2xl border border-neutral-200/90 bg-neutral-100/70 p-3 dark:border-white/[0.08] dark:bg-[#09090b]",
        )}
      >
        {view === "all" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ReportsPanel resetSeed={resetSeed} focused={false} />
            <DealsPanel resetSeed={resetSeed} focused={false} />
            <RevenuePanel resetSeed={resetSeed} focused={false} />
            <ForecastPanel resetSeed={resetSeed} focused={false} />
            <InboxPanel resetSeed={resetSeed} focused={false} />
            <AccountsCompactPanel resetSeed={resetSeed} focused={false} />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[440px]">
            {view === "first-use" && (
              <ReportsPanel resetSeed={resetSeed} focused />
            )}
            {view === "no-results" && (
              <DealsPanel resetSeed={resetSeed} focused />
            )}
            {view === "error" && <RevenuePanel resetSeed={resetSeed} focused />}
            {view === "no-access" && (
              <ForecastPanel resetSeed={resetSeed} focused />
            )}
            {view === "offline" && <InboxPanel resetSeed={resetSeed} focused />}
            {view === "compact" && (
              <AccountsCompactPanel resetSeed={resetSeed} focused />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
