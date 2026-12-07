// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/empty-states/error-page-500，不是原作代码
// 布局类迷你应用框（560px）：极简白底居中 500 错误卡片，含可复制 Incident ID、值班已告警说明、带 2 次重试上限反馈的 Retry 与框内状态页预览。

import * as React from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const INCIDENT_ID = "inc_9f4k2d71";

export default function SuibErrorPage500Demo() {
  const [copied, setCopied] = React.useState(false);
  const [retrying, setRetrying] = React.useState(false);
  const [retryCount, setRetryCount] = React.useState(0);
  const [statusOpen, setStatusOpen] = React.useState(false);

  const timerRef = React.useRef<number | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(INCIDENT_ID).catch(() => {});
    }
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleRetry = () => {
    if (retrying || retryCount >= 2) return;
    setRetrying(true);
    timerRef.current = window.setTimeout(() => {
      setRetrying(false);
      setRetryCount((prev) => prev + 1);
    }, 750);
  };

  const handleReset = () => {
    setRetryCount(0);
    setRetrying(false);
  };

  const retryLocked = retryCount >= 2;

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#fafafa] text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto px-4 py-4">
        {/* Brand header */}
        <div className="mb-3.5 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-6 rounded-[7px] bg-neutral-950 dark:bg-white"
          />
          <span className="text-[14.5px] font-semibold tracking-[-0.01em] text-neutral-950 dark:text-neutral-50">
            Acme
          </span>
        </div>

        {/* Main 500 card */}
        <section
          aria-labelledby="suib-500-title"
          className="w-full max-w-[420px] rounded-2xl border border-neutral-200/90 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-900"
        >
          {/* Icon badge */}
          <div className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
            <AlertTriangle className="size-4" strokeWidth={1.8} />
          </div>

          {/* Heading & calm explanation */}
          <h1
            id="suib-500-title"
            className="mt-3.5 text-[18px] leading-snug font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50"
          >
            Something broke on our side
          </h1>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-neutral-500 dark:text-neutral-400">
            The request failed in our API, not in your browser. Nothing you did
            caused it, and nothing was saved half done.
          </p>

          {/* Incident ID copyable box */}
          <div className="mt-4 rounded-xl bg-neutral-50 px-3.5 py-3 dark:bg-neutral-800/65">
            <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
              Incident ID, give support this
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <code className="font-mono text-[13.5px] font-medium text-neutral-950 dark:text-neutral-100">
                {INCIDENT_ID}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy incident ID"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[11.5px] text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      Copied
                    </span>
                  </>
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-[1.45] text-neutral-500 dark:text-neutral-400">
              It maps to the exact request and stack trace, so support skips the
              back and forth.
            </p>
          </div>

          {/* What we already know */}
          <div className="mt-3.5">
            <div className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
              What we already know
            </div>
            <p className="mt-1 text-[13px] leading-[1.55] text-neutral-500 dark:text-neutral-400">
              The on call engineer was paged at the same moment you saw this
              page. You do not need to report it.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying || retryLocked}
              className={cn(
                "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
              )}
            >
              <RefreshCw
                className={cn("size-3.5", retrying && "animate-spin")}
              />
              {retrying
                ? "Retrying..."
                : retryLocked
                  ? "Stopped after 2 failed retries"
                  : "Retry"}
            </button>

            <button
              type="button"
              onClick={() => setStatusOpen(true)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-[13px] font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              <ExternalLink className="size-3.5 text-neutral-600 dark:text-neutral-400" />
              status.acme.com
            </button>
          </div>

          {/* Subtle retry feedback */}
          {retryCount > 0 && !retrying && (
            <div className="mt-2.5 flex items-center justify-between rounded-lg border border-neutral-200/80 bg-neutral-50 px-3 py-1.5 text-[11.5px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-300">
              <span>
                {retryCount === 1
                  ? "Retry 1 returned 500. You can try once more."
                  : "Retry failed twice. Check status.acme.com instead."}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="ml-2 inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-neutral-900 hover:underline dark:text-neutral-100"
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            </div>
          )}
        </section>

        {/* Bottom footnote */}
        <p className="mt-3 max-w-[360px] text-center text-[11px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
          If retry fails twice, stop retrying. The status page posts within
          minutes once an incident is confirmed.
        </p>
      </div>

      {/* In-frame status.acme.com preview sheet */}
      {statusOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[380px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-amber-500" />
                <span className="text-[13.5px] font-semibold">
                  status.acme.com
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStatusOpen(false)}
                aria-label="Close status page preview"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-[12px] text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="font-medium">
                Investigating · Elevated API 500 errors
              </div>
              <div className="mt-1 text-[11.5px] opacity-85">
                On-call engineering acknowledged incident{" "}
                <code className="font-mono">{INCIDENT_ID}</code> 2 minutes ago.
              </div>
            </div>
            <div className="mt-3 divide-y divide-neutral-200/80 rounded-xl border border-neutral-200/80 text-[12px] dark:divide-neutral-800 dark:border-neutral-800">
              <div className="flex items-center justify-between px-3.5 py-2">
                <span className="text-neutral-600 dark:text-neutral-400">
                  REST &amp; GraphQL API
                </span>
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  Degraded
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2">
                <span className="text-neutral-600 dark:text-neutral-400">
                  Web Dashboard
                </span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2">
                <span className="text-neutral-600 dark:text-neutral-400">
                  Webhooks
                </span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  Operational
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatusOpen(false)}
              className="mt-4 w-full cursor-pointer rounded-lg bg-neutral-950 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Return to error page
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
