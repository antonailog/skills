// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/marketing-pro/utility-pages/access-denied-403，不是原作代码
// 布局类迷你应用框（560px）：极简白底 403 无权限页，含已登录账号身份行、具名管理员一键申请权限、切换账号与返回个人工作区交互。

import * as React from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  FolderKanban,
  Loader2,
  Lock,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AccountOption {
  email: string;
  label: string;
  hasAccess: boolean;
}

const ACCOUNTS: AccountOption[] = [
  { email: "dana@northbeam.io", label: "Personal · No access", hasAccess: false },
  { email: "dana.chen@acme-corp.com", label: "Work · Member", hasAccess: true },
  { email: "ops@northbeam.io", label: "Service · No access", hasAccess: false },
];

const WORKSPACES = [
  { name: "Northbeam Design", role: "Editor", members: 14, updated: "2h ago" },
  { name: "Personal Sandbox", role: "Owner", members: 1, updated: "Yesterday" },
  { name: "Q4 Launch Docs", role: "Viewer", members: 28, updated: "3d ago" },
];

function AdminAvatar() {
  return (
    <div
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800"
    >
      <svg viewBox="0 0 40 40" className="size-9" fill="none">
        <circle cx="20" cy="20" r="20" className="fill-neutral-100 dark:fill-neutral-800" />
        {/* Hair & silhouette in clean monochrome editorial line art */}
        <path
          d="M11.5 18.5C11.5 12.2 15.2 8.5 20.4 8.5C25.7 8.5 28.8 12.2 28.8 18.2C28.8 21.2 28 24.5 26.8 26.2C25.5 24 23.2 23 20 23C16.8 23 14.3 24.1 13.1 26.2C12 24.4 11.5 21.5 11.5 18.5Z"
          className="fill-neutral-900 dark:fill-neutral-100"
        />
        <circle cx="20" cy="18.2" r="5.6" className="fill-white dark:fill-neutral-900" />
        <path
          d="M14.5 16.5C16.2 16.2 18.4 15.2 20.1 13.4C21.2 14.8 23.3 15.8 25.5 16.1"
          className="stroke-neutral-900 dark:stroke-neutral-100"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18.1" cy="18.3" r="0.85" className="fill-neutral-900 dark:fill-neutral-100" />
        <circle cx="21.9" cy="18.3" r="0.85" className="fill-neutral-900 dark:fill-neutral-100" />
        <path
          d="M18.4 20.7C19.3 21.4 20.7 21.4 21.6 20.7"
          className="stroke-neutral-900 dark:stroke-neutral-100"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 36C11.4 30.3 15.2 27.2 20 27.2C24.8 27.2 28.6 30.3 29.5 36"
          className="fill-neutral-900 dark:fill-neutral-100"
        />
        <path
          d="M17.8 27.3L20 30.5L22.2 27.3"
          className="fill-white dark:fill-neutral-900"
        />
      </svg>
    </div>
  );
}

export default function SuibAccessDenied403Demo() {
  const [account, setAccount] = React.useState<AccountOption>(ACCOUNTS[0]);
  const [requestState, setRequestState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [overlay, setOverlay] = React.useState<"none" | "switch" | "workspaces">("none");

  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleRequestAccess = () => {
    if (requestState !== "idle") return;
    setRequestState("sending");
    timerRef.current = window.setTimeout(() => {
      setRequestState("sent");
    }, 550);
  };

  const handleSelectAccount = (next: AccountOption) => {
    setAccount(next);
    setRequestState("idle");
    setOverlay("none");
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto px-6 py-8">
        {account.hasAccess ? (
          <div className="flex w-full max-w-[440px] flex-col items-center text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Check className="size-5" strokeWidth={2.2} />
            </div>
            <h1 className="mt-4 text-[24px] leading-tight font-semibold tracking-[-0.025em]">
              Door unlocked
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Signed in as{" "}
              <code className="font-mono text-[12.5px] text-neutral-900 dark:text-neutral-100">
                {account.email}
              </code>
              . This account has member access to the workspace.
            </p>
            <button
              type="button"
              onClick={() => handleSelectAccount(ACCOUNTS[0])}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-[13px] font-medium text-neutral-900 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3.5" />
              Return to 403 view
            </button>
          </div>
        ) : (
          <div className="flex w-full max-w-[520px] flex-col items-center">
            {/* HTTP status code */}
            <div className="font-mono text-[12px] tracking-[0.06em] text-neutral-500 dark:text-neutral-400">
              403
            </div>

            {/* Primary heading */}
            <h1 className="mt-3 text-center text-[32px] leading-[1.16] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-neutral-50">
              This page is behind a door
              <br />
              you don&apos;t have a key to
            </h1>

            {/* Subtitle */}
            <p className="mt-4 max-w-[460px] text-center text-[14px] leading-[1.6] text-neutral-500 dark:text-neutral-400">
              You&apos;re signed in fine, this workspace just hasn&apos;t granted your
              account access to it. That&apos;s usually one click for the right person,
              shown below.
            </p>

            {/* Identity & named admin approval card */}
            <div className="mt-7 w-full max-w-[440px] overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-900">
              {/* Signed-in identity row */}
              <div className="flex items-center justify-between gap-3 border-b border-neutral-200/80 px-5 py-3.5 dark:border-neutral-800">
                <span className="text-[13px] text-neutral-500 dark:text-neutral-400">
                  Signed in as
                </span>
                <code className="font-mono text-[12.5px] font-medium text-neutral-900 dark:text-neutral-100">
                  {account.email}
                </code>
              </div>

              {/* Admin row */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <AdminAvatar />
                  <div className="min-w-0">
                    <div className="text-[13.5px] leading-snug font-semibold text-neutral-950 dark:text-neutral-50">
                      Omar Haddad
                    </div>
                    <div className="mt-0.5 text-[12.5px] leading-[1.35] text-neutral-500 dark:text-neutral-400">
                      Workspace admin, can grant access
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestAccess}
                  disabled={requestState !== "idle"}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition-colors",
                    requestState === "sent"
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                      : "bg-neutral-950 text-white hover:bg-neutral-800 disabled:cursor-default disabled:opacity-80 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
                  )}
                >
                  {requestState === "sending" && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  {requestState === "sent" && <Check className="size-3.5" />}
                  {requestState === "idle"
                    ? "Request access"
                    : requestState === "sending"
                      ? "Sending..."
                      : "Requested"}
                </button>
              </div>

              {requestState === "sent" && (
                <div className="flex items-center justify-between border-t border-neutral-200/80 bg-neutral-50/90 px-5 py-2.5 text-[12px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-300">
                  <span>Email sent to Omar Haddad · Pending approval</span>
                  <button
                    type="button"
                    onClick={() => setRequestState("idle")}
                    className="ml-3 shrink-0 cursor-pointer font-medium text-neutral-900 hover:underline dark:text-neutral-100"
                  >
                    Withdraw
                  </button>
                </div>
              )}
            </div>

            {/* Secondary actions */}
            <div className="mt-6 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => setOverlay("switch")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-[13px] font-medium text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                <ArrowLeftRight className="size-3.5 text-neutral-600 dark:text-neutral-400" />
                Switch account
              </button>

              <button
                type="button"
                onClick={() => setOverlay("workspaces")}
                className="cursor-pointer text-[13px] font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-300"
              >
                Back to my workspaces
              </button>
            </div>

            {/* Footer expiry note */}
            <div className="mt-7 flex items-center justify-center gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
              <Lock className="size-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
              <span>Requests notify the admin by email and expire after 7 days.</span>
            </div>
          </div>
        )}
      </div>

      {/* In-frame Switch Account overlay */}
      {overlay === "switch" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/30 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[380px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Switch account</h2>
              <button
                type="button"
                onClick={() => setOverlay("none")}
                aria-label="Close account switcher"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-[12px] text-neutral-500 dark:text-neutral-400">
              Pick another signed-in session to retry this workspace.
            </p>
            <div className="mt-3.5 space-y-2">
              {ACCOUNTS.map((item) => {
                const selected = item.email === account.email;
                return (
                  <button
                    key={item.email}
                    type="button"
                    onClick={() => handleSelectAccount(item)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      selected
                        ? "border-neutral-900 bg-neutral-50 dark:border-neutral-100 dark:bg-neutral-800/80"
                        : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/50",
                    )}
                  >
                    <div>
                      <div className="font-mono text-[12.5px] font-medium text-neutral-950 dark:text-neutral-50">
                        {item.email}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                        {item.label}
                      </div>
                    </div>
                    {selected && <Check className="size-4 text-neutral-900 dark:text-neutral-100" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* In-frame Workspaces overlay */}
      {overlay === "workspaces" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/30 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[400px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="size-4 text-neutral-600 dark:text-neutral-400" />
                <h2 className="text-[14px] font-semibold">My workspaces</h2>
              </div>
              <button
                type="button"
                onClick={() => setOverlay("none")}
                aria-label="Close workspaces list"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-3 divide-y divide-neutral-200/80 rounded-xl border border-neutral-200/80 dark:divide-neutral-800 dark:border-neutral-800">
              {WORKSPACES.map((ws) => (
                <div
                  key={ws.name}
                  className="flex items-center justify-between px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                      {ws.name}
                    </div>
                    <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                      {ws.members} {ws.members === 1 ? "member" : "members"} · Active{" "}
                      {ws.updated}
                    </div>
                  </div>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    {ws.role}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOverlay("none")}
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neutral-950 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <ArrowLeft className="size-3.5" />
              Back to 403 page
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
