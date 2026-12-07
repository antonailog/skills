// 自建仿制：参考 https://shadcnstore.com/blocks/application/error-pages，不是原作代码
// 布局类迷你应用框（560px）：实时时分秒倒计时、75% 总进度与可切换子任务状态、邮件恢复通知订阅、社媒动态入口及底部紧急支持带。

import * as React from "react";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  PhoneCall,
  RotateCcw,
  Shield,
  Smartphone,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  IconBrandDiscord,
  IconBrandGithub,
  IconBrandTwitter,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

type TaskStatus = "completed" | "in progress" | "pending";

interface MaintenanceTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  icon: "zap" | "shield" | "phone";
}

const INITIAL_TASKS: MaintenanceTask[] = [
  {
    id: "perf",
    title: "Performance Improvements",
    description: "Optimizing loading speeds and responsiveness",
    status: "completed",
    icon: "zap",
  },
  {
    id: "sec",
    title: "Security Updates",
    description: "Implementing latest security protocols",
    status: "in progress",
    icon: "shield",
  },
  {
    id: "mobile",
    title: "Mobile Experience",
    description: "Enhanced mobile interface and features",
    status: "pending",
    icon: "phone",
  },
];

// Initial countdown matches reference screenshot: 02:45:29
const INITIAL_SECONDS = 2 * 3600 + 45 * 60 + 29;

function nextTaskStatus(status: TaskStatus): TaskStatus {
  if (status === "pending") return "in progress";
  if (status === "in progress") return "completed";
  return "pending";
}

function calcProgress(tasks: MaintenanceTask[]): number {
  const isDefault =
    tasks[0]?.status === "completed" &&
    tasks[1]?.status === "in progress" &&
    tasks[2]?.status === "pending";
  if (isDefault) return 75;
  const total = tasks.reduce((sum, t) => {
    if (t.status === "completed") return sum + 1;
    if (t.status === "in progress") return sum + 0.5;
    return sum;
  }, 0);
  return Math.round((total / tasks.length) * 100);
}

export default function ShadcnstoreMaintenanceCountdownDemo() {
  const [remainingSeconds, setRemainingSeconds] =
    React.useState(INITIAL_SECONDS);
  const [tasks, setTasks] = React.useState<MaintenanceTask[]>(INITIAL_TASKS);
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = React.useState<string | null>(
    null,
  );
  const [socialNotice, setSocialNotice] = React.useState<string | null>(null);
  const [emergencyOpen, setEmergencyOpen] = React.useState(false);
  const [urgentNote, setUrgentNote] = React.useState("");
  const [urgentSent, setUrgentSent] = React.useState(false);

  const socialTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  React.useEffect(() => {
    return () => {
      if (socialTimerRef.current) window.clearTimeout(socialTimerRef.current);
    };
  }, []);

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  const progress = calcProgress(tasks);

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: nextTaskStatus(task.status) } : task,
      ),
    );
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError(null);
    setSubscribedEmail(cleaned);
  };

  const handleSocialClick = (channel: string) => {
    setSocialNotice(`Live status feed synced from ${channel}`);
    if (socialTimerRef.current) window.clearTimeout(socialTimerRef.current);
    socialTimerRef.current = window.setTimeout(
      () => setSocialNotice(null),
      2200,
    );
  };

  const handleEmergencySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urgentNote.trim()) return;
    setUrgentSent(true);
  };

  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="h-full w-full overflow-y-auto px-5 py-7 sm:px-8">
        <div className="mx-auto flex w-full max-w-[880px] flex-col items-center">
          {/* Hero icon + badge + heading */}
          <div className="flex size-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
            <Wrench className="size-7" strokeWidth={1.8} />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-[11.5px] font-medium text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
            <Clock className="size-3" />
            Scheduled Maintenance
          </div>

          <h1 className="mt-2.5 text-center text-[28px] leading-tight font-bold tracking-[-0.02em] text-neutral-950 sm:text-[32px] dark:text-neutral-50">
            We&apos;ll Be Right Back!
          </h1>
          <p className="mt-2 max-w-[520px] text-center text-[13.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            We&apos;re currently performing scheduled maintenance to improve
            your experience. Our team is working hard to get everything back
            online soon.
          </p>

          {/* Estimated Time Remaining countdown card */}
          <div className="mt-5 w-full max-w-[356px] rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-neutral-950 dark:text-neutral-100">
              <Clock className="size-4" />
              Estimated Time Remaining
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {[
                { value: hours, label: "Hours" },
                { value: minutes, label: "Minutes" },
                { value: seconds, label: "Seconds" },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center rounded-lg bg-neutral-100/85 px-2 py-2.5 dark:bg-neutral-800/80"
                >
                  <span className="text-[22px] leading-none font-bold tracking-tight text-neutral-950 tabular-nums dark:text-neutral-50">
                    {String(unit.value).padStart(2, "0")}
                  </span>
                  <span className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Middle two-column cards */}
          <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2">
            {/* Left card: Maintenance Progress */}
            <section className="flex flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-[14.5px] font-semibold text-neutral-950 dark:text-neutral-50">
                  <CheckCircle2 className="size-4" />
                  Maintenance Progress
                </h2>
                {progress !== 75 && (
                  <button
                    type="button"
                    onClick={() => setTasks(INITIAL_TASKS)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between text-[12.5px]">
                <span className="text-neutral-600 dark:text-neutral-400">
                  Overall Progress
                </span>
                <span className="font-semibold text-neutral-950 tabular-nums dark:text-neutral-100">
                  {progress}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-200/90 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-neutral-950 transition-all duration-300 dark:bg-white"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-4 space-y-2.5">
                {tasks.map((task) => {
                  const Icon =
                    task.icon === "zap"
                      ? Zap
                      : task.icon === "shield"
                        ? Shield
                        : Smartphone;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => handleToggleTask(task.id)}
                      title="Click to cycle task status"
                      className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                          <Icon className="size-3.5" />
                        </span>
                        <div>
                          <div className="text-[12.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                            {task.title}
                          </div>
                          <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                            {task.description}
                          </div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                          task.status === "completed" &&
                            "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
                          task.status === "in progress" &&
                            "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
                          task.status === "pending" &&
                            "bg-neutral-100/75 text-neutral-600 dark:bg-neutral-800/60 dark:text-neutral-400",
                        )}
                      >
                        {task.status === "completed" && (
                          <CheckCircle2 className="size-3" />
                        )}
                        {task.status === "in progress" && (
                          <Clock className="size-3" />
                        )}
                        {task.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right card: Stay Updated */}
            <section className="flex flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
              <h2 className="flex items-center gap-2 text-[14.5px] font-semibold text-neutral-950 dark:text-neutral-50">
                <Bell className="size-4" />
                Stay Updated
              </h2>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                Get notified the moment we&apos;re back online. We&apos;ll send
                you an email as soon as maintenance is complete.
              </p>

              {subscribedEmail ? (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/75 p-3.5 text-[12.5px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/35 dark:text-emerald-200">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    You&apos;re on the list!
                  </div>
                  <p className="mt-1 text-[12px] opacity-85">
                    We&apos;ll email <strong>{subscribedEmail}</strong> the
                    moment systems are back online.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubscribedEmail(null);
                      setEmail("");
                    }}
                    className="mt-2 cursor-pointer text-[11.5px] font-medium underline"
                  >
                    Use another email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNotifySubmit} className="mt-4 space-y-2.5">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="Enter your email address"
                    aria-label="Enter your email address"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                  {emailError && (
                    <p className="text-[11.5px] text-red-600 dark:text-red-400">
                      {emailError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium text-white transition-colors",
                      hasValidEmail
                        ? "bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                        : "bg-neutral-500/85 hover:bg-neutral-600 dark:bg-neutral-700 dark:hover:bg-neutral-600",
                    )}
                  >
                    <Mail className="size-3.5" />
                    Notify Me When Ready
                  </button>
                </form>
              )}

              <div className="mt-5 border-t border-neutral-200/80 pt-4 text-center dark:border-neutral-800">
                <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  Follow us for real-time updates:
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSocialClick("Twitter")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <IconBrandTwitter className="size-3.5" />
                    Twitter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialClick("GitHub")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <IconBrandGithub className="size-3.5" />
                    GitHub
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialClick("Discord")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <IconBrandDiscord className="size-3.5" />
                    Discord
                  </button>
                </div>
                {socialNotice && (
                  <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                    {socialNotice}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Bottom Emergency Contact Banner */}
          <section className="mt-5 flex w-full flex-col items-center rounded-xl border border-red-200/80 bg-[#fdeaea] px-5 py-5 text-center dark:border-red-900/50 dark:bg-red-950/35">
            <AlertCircle
              className="size-6 text-red-600 dark:text-red-400"
              strokeWidth={1.8}
            />
            <h3 className="mt-2 text-[13.5px] font-semibold text-red-600 dark:text-red-400">
              Need Immediate Assistance?
            </h3>
            <p className="mt-1 text-[12px] text-red-600/85 dark:text-red-300/85">
              If you have an urgent matter that can&apos;t wait, please contact
              our emergency support.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmergencyOpen(true);
                setUrgentSent(false);
              }}
              className="mt-3 cursor-pointer rounded-md border border-red-200 bg-white px-3.5 py-1.5 text-[12px] font-medium text-red-600 shadow-2xs transition-colors hover:bg-red-50 dark:border-red-800/80 dark:bg-neutral-900 dark:text-red-300 dark:hover:bg-red-950/60"
            >
              Emergency Contact
            </button>
          </section>
        </div>
      </div>

      {/* In-frame Emergency Support Panel */}
      {emergencyOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[390px] rounded-2xl border border-red-200/80 bg-white p-5 shadow-xl dark:border-red-900/50 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <PhoneCall className="size-4" />
                <span className="text-[14px] font-semibold">
                  Emergency Support Desk
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEmergencyOpen(false)}
                aria-label="Close emergency support"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                <X className="size-4" />
              </button>
            </div>

            {urgentSent ? (
              <div className="mt-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-[12.5px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Priority ticket #EMG-4092 escalated
                </div>
                <p className="mt-1 text-[11.5px] opacity-85">
                  On-call incident commander has been paged. Average response
                  time is under 5 minutes.
                </p>
                <button
                  type="button"
                  onClick={() => setEmergencyOpen(false)}
                  className="mt-3 w-full cursor-pointer rounded-lg bg-neutral-950 py-1.5 text-[12px] font-medium text-white dark:bg-white dark:text-neutral-950"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleEmergencySubmit} className="mt-3 space-y-3">
                <p className="text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  24/7 hotline:{" "}
                  <strong className="font-mono text-neutral-900 dark:text-neutral-100">
                    +1 (800) 555-0199
                  </strong>{" "}
                  or send a priority escalation below.
                </p>
                <textarea
                  rows={3}
                  value={urgentNote}
                  onChange={(e) => setUrgentNote(e.target.value)}
                  placeholder="Briefly describe the business-critical impact..."
                  className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 placeholder:text-neutral-400 focus:border-red-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEmergencyOpen(false)}
                    className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-1.5 text-[12px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!urgentNote.trim()}
                    className="cursor-pointer rounded-lg bg-red-600 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Page On-Call Engineer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
