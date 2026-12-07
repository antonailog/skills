// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/empty-states/maintenance-page，不是原作代码
// 布局类迷你应用框（560px）：极简计划维护公告整页，含三行结构化维护窗口表、无操作会话自动续接安抚框及框内状态页订阅浮层。

import * as React from "react";
import { CheckCircle2, Clock, ExternalLink, Globe, X } from "lucide-react";
import { cn } from "@/lib/utils";

type TimeMode = "utc" | "local";
type NotifyChannel = "email" | "sms";

export default function SuibMaintenancePageDemo() {
  const [timeMode, setTimeMode] = React.useState<TimeMode>("utc");
  const [statusOpen, setStatusOpen] = React.useState(false);
  const [channel, setChannel] = React.useState<NotifyChannel>("email");
  const [contact, setContact] = React.useState("");
  const [subscribedContact, setSubscribedContact] = React.useState<string | null>(
    null,
  );
  const [formError, setFormError] = React.useState<string | null>(null);

  const windowTimes =
    timeMode === "utc"
      ? {
          started: "Sat Jun 14, 01:00 UTC",
          endsBy: "Sat Jun 14, 03:00 UTC",
          remaining: "1 hr 24 min remaining",
          resumeAfter: "Sat Jun 14, 03:00 UTC",
        }
      : {
          started: "Sat Jun 14, 09:00 GMT+8",
          endsBy: "Sat Jun 14, 11:00 GMT+8",
          remaining: "1 hr 24 min remaining",
          resumeAfter: "Sat Jun 14, 11:00 GMT+8",
        };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    if (!val) {
      setFormError(
        channel === "email"
          ? "Please enter an email address."
          : "Please enter a phone number.",
      );
      return;
    }
    if (channel === "email" && !val.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    setFormError(null);
    setSubscribedContact(val);
  };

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

        {/* Main maintenance card */}
        <section
          aria-labelledby="suib-maint-title"
          className="w-full max-w-[420px] rounded-2xl border border-neutral-200/90 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-900"
        >
          {/* Clock icon badge */}
          <div className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
            <Clock className="size-4" strokeWidth={1.8} />
          </div>

          <h1
            id="suib-maint-title"
            className="mt-3.5 text-[18px] leading-snug font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50"
          >
            Down for planned maintenance
          </h1>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-neutral-500 dark:text-neutral-400">
            We are upgrading the database layer. Everything will come back
            automatically when the window closes.
          </p>

          {/* Maintenance window label + subtle timezone toggle */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
              Maintenance window
            </span>
            <button
              type="button"
              onClick={() =>
                setTimeMode((m) => (m === "utc" ? "local" : "utc"))
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <Globe className="size-3" />
              {timeMode === "utc" ? "UTC" : "GMT+8"}
            </button>
          </div>

          {/* Structured 3-row table */}
          <dl className="mt-1.5 divide-y divide-neutral-200/80 overflow-hidden rounded-xl border border-neutral-200/85 text-[12.5px] dark:divide-neutral-800 dark:border-neutral-800">
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <dt className="text-neutral-500 dark:text-neutral-400">Started</dt>
              <dd className="font-medium text-neutral-950 dark:text-neutral-100">
                {windowTimes.started}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <dt className="text-neutral-500 dark:text-neutral-400">Ends by</dt>
              <dd className="font-medium text-neutral-950 dark:text-neutral-100">
                {windowTimes.endsBy}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <dt className="text-neutral-500 dark:text-neutral-400">
                Estimated remaining
              </dt>
              <dd className="font-medium text-neutral-950 tabular-nums dark:text-neutral-100">
                {windowTimes.remaining}
              </dd>
            </div>
          </dl>

          {/* Reassurance box */}
          <div className="mt-3.5 rounded-xl bg-neutral-50 px-3.5 py-3 text-[12px] leading-[1.55] text-neutral-500 dark:bg-neutral-800/65 dark:text-neutral-400">
            Nothing to do on your end. Close this tab and come back after{" "}
            {windowTimes.resumeAfter}. Acme restarts itself and your session
            picks up where it left off.
          </div>

          {/* Live status link */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setStatusOpen(true)}
              className="group inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-neutral-950 hover:underline dark:text-neutral-100"
            >
              <span>Live status at status.acme.com</span>
              <ExternalLink className="size-3.5 text-neutral-600 transition-transform group-hover:translate-x-0.5 dark:text-neutral-400" />
            </button>
            <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
              Subscribe for SMS or email when the service is back up.
            </p>
          </div>
        </section>

        {/* Footer note */}
        <p className="mt-3 max-w-[380px] text-center text-[11px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
          Maintenance is announced at least 48 hours in advance on the status
          page and by email to workspace owners.
        </p>
      </div>

      {/* In-frame status & subscription panel */}
      {statusOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[380px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-sky-500" />
                <span className="text-[13.5px] font-semibold">
                  status.acme.com
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStatusOpen(false)}
                aria-label="Close live status panel"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-[12px] text-neutral-600 dark:bg-neutral-800/70 dark:text-neutral-300">
              <div className="font-medium text-neutral-950 dark:text-neutral-100">
                Database layer upgrade in progress
              </div>
              <div className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                Primary failover complete · verifying read replicas.
              </div>
            </div>

            {subscribedContact ? (
              <div className="mt-3.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-[12px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Subscribed to recovery alert
                </div>
                <p className="mt-1 text-[11.5px] opacity-85">
                  We&apos;ll send a one-time notice to{" "}
                  <strong>{subscribedContact}</strong> when Acme is back online.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubscribedContact(null);
                    setContact("");
                  }}
                  className="mt-2 cursor-pointer text-[11.5px] font-medium underline"
                >
                  Change contact
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-3.5 space-y-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-neutral-100 p-1 text-[12px] dark:bg-neutral-800">
                  {(["email", "sms"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setChannel(c);
                        setFormError(null);
                      }}
                      className={cn(
                        "cursor-pointer rounded-md py-1 font-medium transition-colors",
                        channel === c
                          ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-700 dark:text-white"
                          : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400",
                      )}
                    >
                      {c === "email" ? "Email alert" : "SMS alert"}
                    </button>
                  ))}
                </div>

                <input
                  type={channel === "email" ? "email" : "tel"}
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={
                    channel === "email"
                      ? "you@company.com"
                      : "+1 (555) 014-8920"
                  }
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                />
                {formError && (
                  <p className="text-[11.5px] text-red-600 dark:text-red-400">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-lg bg-neutral-950 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  Subscribe to status updates
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
