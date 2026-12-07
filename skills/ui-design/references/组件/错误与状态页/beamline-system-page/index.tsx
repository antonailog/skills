// 自建仿制：参考 https://beamline.io/components/system-page，不是原作代码
// 布局类迷你应用框（560px）：暗色微光弧线 4 态系统整页套件（Not found / Something broke / Maintenance / Offline），
// 完整还原 404 搜索与去处列表、500 首次重试失败第二次恢复、维护倒计时与状态检查、离线 3 次尝试重连成功状态机。

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Home,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./beamline-system-page.css";

type SystemStateKey = "not-found" | "server-error" | "maintenance" | "offline";
type GlowThemeKey = "amber-cyan" | "aurora" | "mono";

const STATE_TABS: readonly { key: SystemStateKey; label: string }[] = [
  { key: "not-found", label: "404 Not found" },
  { key: "server-error", label: "500 Something broke" },
  { key: "maintenance", label: "503 Maintenance" },
  { key: "offline", label: "Offline" },
];

const THEME_OPTIONS: readonly { key: GlowThemeKey; label: string; dot: string }[] = [
  { key: "amber-cyan", label: "Prism", dot: "bg-gradient-to-tr from-sky-400 to-amber-500" },
  { key: "aurora", label: "Aurora", dot: "bg-gradient-to-tr from-emerald-400 to-violet-400" },
  { key: "mono", label: "Silver", dot: "bg-gradient-to-tr from-neutral-500 to-neutral-100" },
];

interface DestinationItem {
  id: string;
  title: string;
  description: string;
  path: string;
  featured: boolean;
}

const DESTINATIONS: DestinationItem[] = [
  {
    id: "pipeline",
    title: "Pipeline",
    description: "Deals by stage",
    path: "/workspace/pipeline",
    featured: true,
  },
  {
    id: "reports",
    title: "Reports",
    description: "Revenue, win rate, forecasts",
    path: "/workspace/reports",
    featured: true,
  },
  {
    id: "help",
    title: "Help centre",
    description: "Guides and answers",
    path: "/help",
    featured: true,
  },
  {
    id: "billing",
    title: "Billing & invoices",
    description: "Plans, usage, payment methods",
    path: "/settings/billing",
    featured: false,
  },
  {
    id: "people",
    title: "Team directory",
    description: "Members, roles, invitations",
    path: "/settings/people",
    featured: false,
  },
  {
    id: "api",
    title: "API keys",
    description: "Tokens, webhooks, audit logs",
    path: "/developers/keys",
    featured: false,
  },
];

function BeamArcBackdrop({
  theme,
  variant,
}: {
  theme: GlowThemeKey;
  variant: SystemStateKey;
}) {
  const palette = React.useMemo(() => {
    if (theme === "aurora") {
      return {
        top: "rgba(167, 139, 250, 0.34)",
        mid: "rgba(52, 211, 153, 0.24)",
        strokeTop: "#c4b5fd",
        strokeMid: "#34d399",
        strokeEnd: "rgba(16, 185, 129, 0.04)",
      };
    }
    if (theme === "mono") {
      return {
        top: "rgba(255, 255, 255, 0.2)",
        mid: "rgba(163, 163, 163, 0.14)",
        strokeTop: "#e5e5e5",
        strokeMid: "#737373",
        strokeEnd: "rgba(255, 255, 255, 0.03)",
      };
    }
    if (variant === "server-error") {
      return {
        top: "rgba(239, 68, 68, 0.36)",
        mid: "rgba(217, 119, 6, 0.22)",
        strokeTop: "#f87171",
        strokeMid: "#f59e0b",
        strokeEnd: "rgba(245, 158, 11, 0.04)",
      };
    }
    if (variant === "offline") {
      return {
        top: "rgba(56, 189, 248, 0.28)",
        mid: "rgba(37, 99, 235, 0.22)",
        strokeTop: "#7dd3fc",
        strokeMid: "#38bdf8",
        strokeEnd: "rgba(14, 165, 233, 0.04)",
      };
    }
    // Default Prism (matches reference screenshot: warm amber upper arc -> cool cyan lower arc)
    return {
      top: "rgba(217, 108, 56, 0.38)",
      mid: "rgba(24, 148, 206, 0.30)",
      strokeTop: "#f3a871",
      strokeMid: "#38bdf8",
      strokeEnd: "rgba(14, 116, 144, 0.04)",
    };
  }, [theme, variant]);

  const gradId = React.useId().replace(/:/g, "");

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Ambient top-right warm bloom */}
      <div
        className="beamline-system-page-glow-pulse absolute -top-24 right-[-6%] h-[420px] w-[420px] rounded-full blur-[90px]"
        style={{
          background: `radial-gradient(circle, ${palette.top} 0%, transparent 70%)`,
        }}
      />
      {/* Ambient lower-center cool cyan sweep */}
      <div
        className="absolute bottom-[-120px] left-[36%] h-[360px] w-[460px] rounded-full blur-[100px]"
        style={{
          background: `radial-gradient(circle, ${palette.mid} 0%, transparent 72%)`,
        }}
      />
      {/* Crisp curved light filament inspired by the reference prism arc */}
      <svg
        viewBox="0 0 1200 600"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-95"
      >
        <defs>
          <linearGradient
            id={`beam-stroke-${gradId}`}
            x1="1030"
            y1="20"
            x2="430"
            y2="560"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={palette.strokeTop} stopOpacity="0.05" />
            <stop offset="28%" stopColor={palette.strokeTop} stopOpacity="0.88" />
            <stop offset="62%" stopColor={palette.strokeMid} stopOpacity="0.62" />
            <stop offset="100%" stopColor={palette.strokeEnd} stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={`beam-ribbon-${gradId}`}
            x1="1050"
            y1="30"
            x2="470"
            y2="540"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={palette.strokeTop} stopOpacity="0" />
            <stop offset="32%" stopColor={palette.strokeTop} stopOpacity="0.28" />
            <stop offset="68%" stopColor={palette.strokeMid} stopOpacity="0.24" />
            <stop offset="100%" stopColor={palette.strokeMid} stopOpacity="0" />
          </linearGradient>
          <filter id={`beam-blur-${gradId}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Soft broad ribbon */}
        <path
          d="M 1035 18 C 945 270, 775 430, 445 560"
          stroke={`url(#beam-ribbon-${gradId})`}
          strokeWidth="72"
          strokeLinecap="round"
          filter={`url(#beam-blur-${gradId})`}
        />
        {/* Secondary subtle parallel edge */}
        <path
          d="M 1072 48 C 972 292, 804 452, 500 572"
          stroke={`url(#beam-stroke-${gradId})`}
          strokeWidth="1.2"
          strokeOpacity="0.4"
        />
        {/* Primary crisp filament */}
        <path
          d="M 1020 26 C 932 268, 766 426, 448 548"
          stroke={`url(#beam-stroke-${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function BeamlineSystemPageDemo() {
  const [activeState, setActiveState] = React.useState<SystemStateKey>("not-found");
  const [glowTheme, setGlowTheme] = React.useState<GlowThemeKey>("amber-cyan");

  // 404 state
  const [query, setQuery] = React.useState("");
  const [navNotice, setNavNotice] = React.useState<string | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  // 500 state: fails once, recovers on second try
  const [errorAttempts, setErrorAttempts] = React.useState(0);
  const [errorRetrying, setErrorRetrying] = React.useState(false);
  const [errorRecovered, setErrorRecovered] = React.useState(false);
  const [copiedErrorId, setCopiedErrorId] = React.useState(false);
  const [statusOverlayOpen, setStatusOverlayOpen] = React.useState(false);

  // Maintenance state
  const [maintSeconds, setMaintSeconds] = React.useState(1 * 3600 + 24 * 60 + 18);
  const [maintCheckedAt, setMaintCheckedAt] = React.useState<string | null>(null);
  const [maintChecking, setMaintChecking] = React.useState(false);
  const [maintEmail, setMaintEmail] = React.useState("");
  const [maintSubscribed, setMaintSubscribed] = React.useState(false);

  // Offline state: returns on the third try
  const [offlineAttempts, setOfflineAttempts] = React.useState(0);
  const [offlineRetrying, setOfflineRetrying] = React.useState(false);
  const [offlineRecovered, setOfflineRecovered] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);
  const schedule = React.useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  React.useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  React.useEffect(() => {
    const interval = window.setInterval(() => {
      setMaintSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const filteredDestinations = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DESTINATIONS.filter((item) => item.featured);
    return DESTINATIONS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      searchInputRef.current?.focus();
      setNavNotice("Type a keyword such as pipeline, reports, or billing.");
      return;
    }
    if (filteredDestinations.length > 0) {
      const top = filteredDestinations[0];
      setNavNotice(`Jumped to ${top.title} (${top.path}) for "${q}"`);
    } else {
      setNavNotice(`No matching records found for "${q}"`);
    }
  };

  const handleCopyErrorId = () => {
    const code = "err_8k2m9p4x";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedErrorId(true);
    schedule(() => setCopiedErrorId(false), 1800);
  };

  const handleRetry500 = () => {
    if (errorRetrying) return;
    setErrorRetrying(true);
    const nextAttempt = errorAttempts + 1;
    schedule(() => {
      setErrorRetrying(false);
      setErrorAttempts(nextAttempt);
      if (nextAttempt >= 2) {
        setErrorRecovered(true);
      }
    }, 750);
  };

  const handleReset500 = () => {
    setErrorAttempts(0);
    setErrorRetrying(false);
    setErrorRecovered(false);
    setStatusOverlayOpen(false);
  };

  const handleCheckMaintenance = () => {
    if (maintChecking) return;
    setMaintChecking(true);
    schedule(() => {
      setMaintChecking(false);
      setMaintCheckedAt("Database replica sync 72% · still inside scheduled window");
    }, 650);
  };

  const handleMaintSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintEmail.trim() || !maintEmail.includes("@")) return;
    setMaintSubscribed(true);
  };

  const handleOfflineRetry = () => {
    if (offlineRetrying) return;
    setOfflineRetrying(true);
    const nextAttempt = offlineAttempts + 1;
    schedule(() => {
      setOfflineRetrying(false);
      setOfflineAttempts(nextAttempt);
      if (nextAttempt >= 3) {
        setOfflineRecovered(true);
      }
    }, 700);
  };

  const handleResetOffline = () => {
    setOfflineAttempts(0);
    setOfflineRetrying(false);
    setOfflineRecovered(false);
  };

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      activeState === "not-found" &&
      e.key === "/" &&
      document.activeElement !== searchInputRef.current &&
      !(document.activeElement instanceof HTMLInputElement)
    ) {
      e.preventDefault();
      searchInputRef.current?.focus();
    }
  };

  const formatDuration = (total: number) => {
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={STATE_TABS}
          value={activeState}
          onChange={(k) => {
            setActiveState(k);
            setNavNotice(null);
            setStatusOverlayOpen(false);
          }}
          ariaLabel="Beamline 系统页状态"
        />
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-1">
          {THEME_OPTIONS.map((t) => {
            const active = glowTheme === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setGlowTheme(t.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className={cn("size-2 rounded-full", t.dot)} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mini app frame (1500x560 layout module container) */}
      <div
        tabIndex={-1}
        onKeyDown={handleContainerKeyDown}
        className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-[#070709] text-white outline-none"
      >
        <BeamArcBackdrop theme={glowTheme} variant={activeState} />

        {/* Top-left subtle amber demo hint matching reference screenshot */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-3.5 text-[11.5px]">
          <span className="font-medium tracking-[0.01em] text-amber-500/85">
            Demo · Try again fails once; offline returns on the third try
          </span>
          <span className="hidden text-neutral-500 sm:inline">
            {activeState === "not-found" && "GET /workspace/q3-archive"}
            {activeState === "server-error" && "500 · eu-west-1"}
            {activeState === "maintenance" && "503 · maintenance window"}
            {activeState === "offline" && "ERR_INTERNET_DISCONNECTED"}
          </span>
        </div>

        {/* Main centered scrollable content area */}
        <div className="relative z-10 flex h-[calc(100%-34px)] w-full flex-col items-center justify-center overflow-y-auto px-5 py-4">
          {activeState === "not-found" && (
            <div className="flex w-full max-w-[480px] flex-col items-center text-center">
              <div className="bg-gradient-to-b from-neutral-100 via-neutral-300 to-neutral-500 bg-clip-text text-[74px] leading-none font-semibold tracking-[-0.04em] text-transparent select-none">
                404
              </div>
              <h2 className="mt-2.5 text-[23px] font-semibold tracking-[-0.02em] text-white">
                This page isn&apos;t here
              </h2>
              <p className="mt-2 max-w-[390px] text-[13px] leading-relaxed text-neutral-400">
                The link may be old, or the page moved. Search for it, or start
                from home.
              </p>

              {/* Search row */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-5 flex w-full max-w-[440px] items-center gap-2"
              >
                <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-black/55 px-3 py-2 backdrop-blur-md transition-colors focus-within:border-white/25">
                  <Search className="size-3.5 shrink-0 text-neutral-500" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (navNotice) setNavNotice(null);
                    }}
                    placeholder="Search pages, records, people"
                    aria-label="Search pages, records, people"
                    className="w-full bg-transparent text-[13px] text-white placeholder:text-neutral-500 focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="cursor-pointer rounded p-0.5 text-neutral-500 hover:text-neutral-200"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => searchInputRef.current?.focus()}
                      title="Focus search"
                      className="cursor-pointer rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 hover:text-neutral-200"
                    >
                      /
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="shrink-0 cursor-pointer rounded-lg border border-white/10 bg-white/[0.07] px-3.5 py-2 text-[13px] font-medium text-neutral-200 backdrop-blur-md transition-colors hover:bg-white/[0.13]"
                >
                  Search
                </button>
              </form>

              {/* Primary white Go home CTA */}
              <button
                type="button"
                onClick={() =>
                  setNavNotice("Navigated to Home (/workspace/overview)")
                }
                className="mt-3.5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-neutral-950 shadow-[0_0_24px_rgba(255,255,255,0.16)] transition-transform hover:bg-neutral-100 active:scale-[0.98]"
              >
                <Home className="size-3.5" />
                Go home
              </button>

              {navNotice && (
                <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11.5px] text-emerald-300">
                  <Sparkles className="size-3" />
                  <span>{navNotice}</span>
                  <button
                    type="button"
                    onClick={() => setNavNotice(null)}
                    className="cursor-pointer text-emerald-200/70 hover:text-white"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}

              {/* Destination list card */}
              <div className="mt-4 w-full max-w-[460px] overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-left backdrop-blur-md">
                {filteredDestinations.length === 0 ? (
                  <div className="px-4 py-5 text-center text-[12.5px] text-neutral-400">
                    No destinations match &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.07]">
                    {filteredDestinations.slice(0, 3).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setNavNotice(`Opened ${item.title} (${item.path})`)
                        }
                        className="group flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                      >
                        <div>
                          <div className="text-[13px] font-medium text-neutral-100">
                            {item.title}
                          </div>
                          <div className="text-[11.5px] text-neutral-500">
                            {item.description}
                          </div>
                        </div>
                        <ArrowRight className="size-3.5 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-neutral-200" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeState === "server-error" && (
            <div className="flex w-full max-w-[460px] flex-col items-center text-center">
              {errorRecovered ? (
                <div className="w-full rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-6 backdrop-blur-md">
                  <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <h2 className="mt-3.5 text-xl font-semibold text-white">
                    Service recovered
                  </h2>
                  <p className="mt-1.5 text-[13px] text-neutral-300">
                    Upstream API responded with 200 OK on retry #{errorAttempts}.
                    Your session state remained intact.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset500}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-neutral-950 hover:bg-neutral-100"
                  >
                    <RotateCcw className="size-3.5" />
                    Replay 500 error
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-gradient-to-b from-neutral-100 via-neutral-300 to-neutral-500 bg-clip-text text-[74px] leading-none font-semibold tracking-[-0.04em] text-transparent select-none">
                    500
                  </div>
                  <h2 className="mt-2.5 text-[23px] font-semibold tracking-[-0.02em] text-white">
                    Something broke on our side
                  </h2>
                  <p className="mt-2 max-w-[400px] text-[13px] leading-relaxed text-neutral-400">
                    An unexpected error interrupted this request. Your changes
                    were not lost — try again or share the ID below with support.
                  </p>

                  {/* Copyable error reference */}
                  <div className="mt-5 flex w-full max-w-[360px] items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-left">
                      <span className="text-[11px] text-neutral-500">
                        Error ID
                      </span>
                      <code className="font-mono text-[13px] text-neutral-200">
                        err_8k2m9p4x
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyErrorId}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 text-[11px] text-neutral-300 hover:bg-white/[0.12]"
                    >
                      {copiedErrorId ? (
                        <>
                          <Check className="size-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* Action buttons */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleRetry500}
                      disabled={errorRetrying}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-neutral-950 shadow-[0_0_24px_rgba(255,255,255,0.16)] transition-opacity hover:bg-neutral-100 disabled:opacity-65"
                    >
                      <RefreshCw
                        className={cn(
                          "size-3.5",
                          errorRetrying && "animate-spin",
                        )}
                      />
                      {errorRetrying ? "Retrying..." : "Try again"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusOverlayOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-4 py-2 text-[13px] font-medium text-neutral-200 hover:bg-white/[0.11]"
                    >
                      System status
                      <ExternalLink className="size-3.5 text-neutral-400" />
                    </button>
                  </div>

                  {/* Feedback after 1st failed retry */}
                  {errorAttempts === 1 && !errorRetrying && (
                    <div className="mt-4 flex w-full max-w-[400px] items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-3.5 py-2.5 text-left text-[12px] text-amber-200">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
                      <span>
                        Attempt 1 failed (502 Bad Gateway). Click{" "}
                        <strong className="font-medium text-white">
                          Try again
                        </strong>{" "}
                        once more to simulate recovery.
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeState === "maintenance" && (
            <div className="flex w-full max-w-[460px] flex-col items-center text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[11.5px] font-medium text-amber-300">
                <Wrench className="size-3" />
                Scheduled maintenance · 503
              </div>
              <h2 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-white">
                We&apos;ll be back shortly
              </h2>
              <p className="mt-2 max-w-[400px] text-[13px] leading-relaxed text-neutral-400">
                We&apos;re upgrading primary storage nodes for faster query
                response. Active sessions will resume automatically.
              </p>

              {/* Status details card */}
              <div className="mt-5 w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-left backdrop-blur-md">
                <div className="grid grid-cols-2 divide-x divide-white/[0.07] border-b border-white/[0.07]">
                  <div className="px-4 py-3">
                    <div className="text-[11px] text-neutral-500">
                      Maintenance window
                    </div>
                    <div className="mt-1 text-[13px] font-medium text-neutral-100">
                      01:00 – 03:00 UTC
                    </div>
                  </div>
                  <div className="px-4 py-3">
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500">
                      <Clock className="size-3" />
                      Estimated remaining
                    </div>
                    <div className="mt-1 font-mono text-[13px] font-medium text-amber-300 tabular-nums">
                      {formatDuration(maintSeconds)}
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-neutral-400">
                      Schema migration &amp; index rebuild
                    </span>
                    <span className="font-mono text-neutral-200">72%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-amber-400 to-sky-400" />
                  </div>
                </div>
              </div>

              {/* Check status + notify form */}
              <div className="mt-4 flex w-full flex-col gap-2.5 sm:flex-row">
                {maintSubscribed ? (
                  <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[12.5px] text-emerald-300">
                    <CheckCircle2 className="size-3.5" />
                    We&apos;ll email {maintEmail} once live
                  </div>
                ) : (
                  <form
                    onSubmit={handleMaintSubscribe}
                    className="flex flex-1 items-center gap-2"
                  >
                    <input
                      type="email"
                      value={maintEmail}
                      onChange={(e) => setMaintEmail(e.target.value)}
                      placeholder="you@company.com"
                      aria-label="Email for maintenance updates"
                      className="w-full rounded-lg border border-white/10 bg-black/55 px-3 py-2 text-[12.5px] text-white placeholder:text-neutral-500 focus:border-white/25 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[12.5px] font-medium text-neutral-950 hover:bg-neutral-100"
                    >
                      <Bell className="size-3.5" />
                      Notify me
                    </button>
                  </form>
                )}
                <button
                  type="button"
                  onClick={handleCheckMaintenance}
                  disabled={maintChecking}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3.5 py-2 text-[12.5px] font-medium text-neutral-200 hover:bg-white/[0.12] disabled:opacity-60"
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5",
                      maintChecking && "animate-spin",
                    )}
                  />
                  Check status
                </button>
              </div>
              {maintCheckedAt && (
                <div className="mt-2.5 text-[11.5px] text-neutral-400">
                  {maintCheckedAt}
                </div>
              )}
            </div>
          )}

          {activeState === "offline" && (
            <div className="flex w-full max-w-[460px] flex-col items-center text-center">
              {offlineRecovered ? (
                <div className="w-full rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-6 backdrop-blur-md">
                  <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <Wifi className="size-5" />
                  </div>
                  <h2 className="mt-3.5 text-xl font-semibold text-white">
                    Connection restored
                  </h2>
                  <p className="mt-1.5 text-[13px] text-neutral-300">
                    Reconnected on attempt 3 of 3. Queued mutations have been
                    synced cleanly.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetOffline}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-neutral-950 hover:bg-neutral-100"
                  >
                    <RotateCcw className="size-3.5" />
                    Simulate offline again
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-neutral-300 backdrop-blur-md">
                    <WifiOff className="size-6" />
                  </div>
                  <h2 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-white">
                    You&apos;re offline
                  </h2>
                  <p className="mt-2 max-w-[390px] text-[13px] leading-relaxed text-neutral-400">
                    Beamline can&apos;t reach the network right now. Check your
                    Wi-Fi or VPN connection and try reconnecting.
                  </p>

                  {/* 3-attempt progress dots */}
                  <div className="mt-5 flex items-center gap-2">
                    {[1, 2, 3].map((step) => {
                      const failed = offlineAttempts >= step;
                      return (
                        <span
                          key={step}
                          className={cn(
                            "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px]",
                            failed
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                              : "border-white/10 bg-white/[0.03] text-neutral-500",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              failed ? "bg-amber-400" : "bg-neutral-600",
                            )}
                          />
                          Try {step}
                        </span>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleOfflineRetry}
                    disabled={offlineRetrying}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-neutral-950 shadow-[0_0_24px_rgba(255,255,255,0.16)] hover:bg-neutral-100 disabled:opacity-65"
                  >
                    <RefreshCw
                      className={cn(
                        "size-3.5",
                        offlineRetrying && "animate-spin",
                      )}
                    />
                    {offlineRetrying ? "Reconnecting..." : "Reconnect"}
                  </button>

                  {offlineAttempts > 0 && !offlineRetrying && (
                    <div className="mt-3.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[12px] text-neutral-300">
                      {offlineAttempts === 1
                        ? "Attempt 1 failed · Network unreachable. Two more attempts until link returns."
                        : "Attempt 2 failed · Waiting for DNS lease. Next attempt will reconnect."}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* In-frame status modal (no Radix Dialog to prevent global Esc clashes) */}
        {statusOverlayOpen && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="w-full max-w-[380px] rounded-2xl border border-white/12 bg-[#111216] p-5 text-left shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-amber-400" />
                  <span className="text-sm font-semibold text-white">
                    status.beamline.io
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusOverlayOpen(false)}
                  aria-label="Close status panel"
                  className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                Elevated 5xx error rates detected in <code className="text-neutral-200">eu-west-1</code>. Incident <code className="text-neutral-200">err_8k2m9p4x</code> is correlated with automatic failover.
              </p>
              <div className="mt-3.5 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Core API</span>
                  <span className="text-amber-300">Degraded</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Web App</span>
                  <span className="text-emerald-400">Operational</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-300">Auth &amp; SSO</span>
                  <span className="text-emerald-400">Operational</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusOverlayOpen(false)}
                className="mt-4 w-full cursor-pointer rounded-lg bg-white py-2 text-xs font-medium text-neutral-950 hover:bg-neutral-100"
              >
                Back to error page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
