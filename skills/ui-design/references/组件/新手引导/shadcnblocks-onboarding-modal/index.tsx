// 自建仿制：参考 https://www.shadcnblocks.com/block/onboarding2，不是原作代码
// 实现说明：独立仿制 Shadcn Blocks Onboarding 2 模糊工作区背景 + 左右双栏彩色 5 步欢迎弹窗，全部限制在演示框内（非全局 fixed/Radix Dialog），支持完整 5 步表单/多选/账号关联/扩展引导/试用激活及完成后解除模糊查看工作区与重放。

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Leaf,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils";

const TOTAL_STEPS = 5;

const INDUSTRIES = [
  "Technology",
  "Finance",
  "Healthcare",
  "Retail",
  "Other",
] as const;

const TEAM_SIZES = [
  "Just me",
  "2-10 people",
  "11-50 people",
  "51-200 people",
  "200+ people",
] as const;

const ROLES = [
  "Founder / CEO",
  "Sales",
  "Marketing",
  "Operations",
  "Other",
] as const;

const GOALS = [
  "Close more deals",
  "Grow my network",
  "Track my pipeline",
  "Automate outreach",
  "Collaborate with team",
  "Find new prospects",
  "Retain customers",
  "Analyze performance",
  "Streamline workflow",
  "Something else",
] as const;

const STEP_ACCENT_BG: Record<number, string> = {
  0: "bg-[#FED4A4] dark:bg-amber-950/75",
  1: "bg-[#C2DCFE] dark:bg-sky-950/75",
  2: "bg-[#FECFE8] dark:bg-pink-950/75",
  3: "bg-[#B9F6CA] dark:bg-emerald-950/75",
  4: "bg-[#DDD6FE] dark:bg-violet-950/75",
};

const CHART_BARS = [42, 32, 86, 48, 22, 34, 52, 24, 22, 68, 30, 74];

function GoogleGlyph() {
  return (
    <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24">
      <circle cx="12" cy="12" fill="#1877F2" r="11" />
      <path
        d="M15.4 12.6l.4-2.8h-2.7V8c0-.8.4-1.5 1.6-1.5h1.2V4.1s-1.1-.2-2.2-.2c-2.2 0-3.7 1.4-3.7 3.8v2.1H7.5v2.8H10v6.8h3.1v-6.8h2.3z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default function ShadcnblocksOnboardingModalDemo() {
  const [isOpen, setIsOpen] = useState(true);
  const [step, setStep] = useState(0);

  // Step 1 form state
  const [firstName, setFirstName] = useState("Alex");
  const [lastName, setLastName] = useState("Morgan");
  const [company, setCompany] = useState("Acme Inc.");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [role, setRole] = useState("");

  // Step 2 multi-select goals
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    "Close more deals",
  ]);

  // Step 3 account linking
  const [googleConnected, setGoogleConnected] = useState(false);
  const [facebookConnected, setFacebookConnected] = useState(false);

  // Step 4 extension installed state
  const [extensionAdded, setExtensionAdded] = useState(false);

  // Step 5 billing cadence
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");
  const [chosenPlan, setChosenPlan] = useState<"Pro Trial" | "Free Plan">(
    "Pro Trial",
  );

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  };

  const goNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      setIsOpen(false);
    }
  };

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const restart = () => {
    setStep(0);
    setIsOpen(true);
  };

  const hasLinkedAccount = googleConnected || facebookConnected;

  return (
    <div className="relative flex min-h-[470px] w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200/90 bg-[#ececed] p-3 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
      {/* Blurred SaaS Workspace Backdrop */}
      <div
        aria-hidden={isOpen}
        className={cn(
          "absolute inset-0 flex bg-[#f6f6f7] transition-all duration-500 dark:bg-zinc-950",
          isOpen ? "scale-[1.01] blur-[5px] select-none" : "blur-0",
        )}
      >
        {/* Mock Sidebar */}
        <div className="hidden w-40 shrink-0 flex-col gap-3 border-r border-zinc-200/80 bg-white/80 p-4 sm:flex dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center gap-2 pb-1">
            <div className="flex size-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
              S
            </div>
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Workspace
            </span>
          </div>
          <div className="space-y-2 pt-1">
            {[82, 68, 76, 60, 72].map((w, idx) => (
              <div
                key={idx}
                className={cn(
                  "h-5 rounded-md",
                  idx === 0
                    ? "bg-zinc-200/90 dark:bg-zinc-800"
                    : "bg-zinc-200/55 dark:bg-zinc-800/60",
                )}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        </div>

        {/* Mock Main Workspace */}
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Welcome back, {firstName || "Alex"} {lastName}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {company || "Acme Inc."}
                {role ? ` · ${role}` : ""} · {chosenPlan}
              </p>
            </div>
            {!isOpen && (
              <button
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                onClick={restart}
                type="button"
              >
                <RotateCcw className="size-3.5" />
                重新打开欢迎向导
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-[11px] text-zinc-500">Selected goals</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {selectedGoals.length}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-400">
                {selectedGoals[0] || "None selected"}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-[11px] text-zinc-500">Connected accounts</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {(googleConnected ? 1 : 0) + (facebookConnected ? 1 : 0)}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-400">
                {googleConnected && facebookConnected
                  ? "Google, Facebook"
                  : googleConnected
                    ? "Google"
                    : facebookConnected
                      ? "Facebook"
                      : "Skipped"}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-[11px] text-zinc-500">Browser extension</p>
              <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {extensionAdded ? "Active" : "Later"}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-400">
                {industry || "General workspace"}
              </p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-12 gap-3">
            <div className="col-span-7 flex flex-col justify-between rounded-lg border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Workspace Activity
              </p>
              <div className="flex h-28 items-end gap-1.5 pt-2">
                {CHART_BARS.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-xs bg-zinc-800/80 dark:bg-zinc-300/80"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="col-span-5 flex flex-col gap-2 rounded-lg border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Quick Checklist
              </p>
              {(selectedGoals.length > 0
                ? selectedGoals.slice(0, 4)
                : ["Explore dashboard", "Invite teammates", "Import contacts"]
              ).map((g) => (
                <div
                  key={g}
                  className="flex items-center gap-2 rounded-md bg-zinc-50 px-2 py-1.5 text-[11px] text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">{g}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Dim Overlay when Modal Open */}
      {isOpen && (
        <div className="pointer-events-none absolute inset-0 bg-black/[0.04] dark:bg-black/35" />
      )}

      {/* Split Colorful Onboarding Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative z-10 grid w-full max-w-[600px] grid-cols-1 overflow-hidden border border-black/10 bg-white shadow-2xl min-[520px]:grid-cols-[40%_60%] dark:border-white/10 dark:bg-zinc-950"
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Left White Column */}
            <div className="flex min-h-[385px] flex-col justify-between bg-white p-5 dark:bg-zinc-950">
              <div className="space-y-3">
                {step > 0 ? (
                  <button
                    className="-ml-1 inline-flex cursor-pointer items-center gap-0.5 text-[11.5px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
                    onClick={goBack}
                    type="button"
                  >
                    <ChevronLeft className="size-3.5" />
                    Back
                  </button>
                ) : (
                  <div className="h-4" />
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2.5"
                    exit={{ opacity: 0, y: -4 }}
                    initial={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                  >
                    {step === 0 && (
                      <>
                        <h2 className="text-[21px] leading-[1.18] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          Tell us about yourself
                        </h2>
                        <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                          A few quick questions to personalize your experience.
                        </p>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <h2 className="text-[21px] leading-[1.18] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          What would you like to achieve?
                        </h2>
                        <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                          Select all that apply. This helps us tailor your
                          dashboard and recommendations.
                        </p>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <h2 className="text-[21px] leading-[1.18] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          Link your accounts
                        </h2>
                        <ul className="space-y-2.5 pt-1 text-[11.5px] leading-snug text-zinc-500 dark:text-zinc-400">
                          <li className="flex items-start gap-2">
                            <User className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                            <span>
                              Automatically sync your contacts, meetings, and
                              conversations
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Shield className="size-3.5 shrink-0 text-zinc-400" />
                            <span>Your data stays private and secure</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Lock className="size-3.5 shrink-0 text-zinc-400" />
                            <span>Enterprise-grade encryption</span>
                          </li>
                        </ul>
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <h2 className="text-[21px] leading-[1.18] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          Supercharge your browsing
                        </h2>
                        <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                          Our extension lets you save contacts and take notes
                          from any webpage with one click.
                        </p>
                      </>
                    )}

                    {step === 4 && (
                      <>
                        <h2 className="text-[21px] leading-[1.18] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          Try Pro free for 14 days
                        </h2>
                        <p className="text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                          Unlock automated outreach, pipeline analytics, and
                          team collaboration. No credit card required.
                        </p>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Left Footer: Actions + 5-dot Pagination */}
              <div className="mt-6 space-y-3">
                {step === 0 && (
                  <button
                    className="h-9 w-full cursor-pointer rounded-md bg-zinc-900 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                    onClick={goNext}
                    type="button"
                  >
                    Next
                  </button>
                )}

                {step === 1 && (
                  <button
                    className={cn(
                      "h-9 w-full cursor-pointer rounded-md text-xs font-medium text-white shadow-xs transition-colors",
                      selectedGoals.length > 0
                        ? "bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                        : "bg-zinc-600 hover:bg-zinc-700 dark:bg-zinc-700",
                    )}
                    onClick={goNext}
                    type="button"
                  >
                    Next
                  </button>
                )}

                {step === 2 && hasLinkedAccount && (
                  <button
                    className="h-9 w-full cursor-pointer rounded-md bg-zinc-900 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                    onClick={goNext}
                    type="button"
                  >
                    Next
                  </button>
                )}

                {step === 3 && (
                  <div className="space-y-2">
                    <button
                      className="w-full cursor-pointer py-1 text-center text-[11.5px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
                      onClick={goNext}
                      type="button"
                    >
                      Maybe Later
                    </button>
                    <button
                      className="h-9 w-full cursor-pointer rounded-md bg-zinc-800 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                      onClick={() => {
                        setExtensionAdded(true);
                        goNext();
                      }}
                      type="button"
                    >
                      {extensionAdded
                        ? "Extension Added · Continue"
                        : "Get the Extension"}
                    </button>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-2">
                    <button
                      className="w-full cursor-pointer py-1 text-center text-[11.5px] font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                      onClick={() => {
                        setChosenPlan("Free Plan");
                        setIsOpen(false);
                      }}
                      type="button"
                    >
                      Continue with Free
                    </button>
                    <button
                      className="h-9 w-full cursor-pointer rounded-md bg-zinc-900 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                      onClick={() => {
                        setChosenPlan("Pro Trial");
                        setIsOpen(false);
                      }}
                      type="button"
                    >
                      Start 14-Day Free Trial
                    </button>
                  </div>
                )}

                {/* 5-step Dot Progress Indicator (clickable for quick preview) */}
                <div
                  aria-label="Onboarding progress"
                  className="flex items-center justify-center gap-1.5 pt-0.5"
                >
                  {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
                    const reached = idx <= step;
                    return (
                      <button
                        key={idx}
                        aria-current={idx === step ? "step" : undefined}
                        aria-label={`Step ${idx + 1} of ${TOTAL_STEPS}`}
                        className={cn(
                          "size-1.5 cursor-pointer rounded-full transition-all",
                          reached
                            ? "bg-zinc-900 dark:bg-zinc-100"
                            : "bg-zinc-200 ring-1 ring-zinc-300/80 hover:bg-zinc-300 dark:bg-zinc-700 dark:ring-zinc-600",
                        )}
                        onClick={() => setStep(idx)}
                        type="button"
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Pastel Accent Column */}
            <div
              className={cn(
                "flex min-h-[385px] flex-col justify-center p-4 transition-colors duration-300 sm:p-5",
                STEP_ACCENT_BG[step],
              )}
            >
              <AnimatePresence mode="wait">
                {/* Step 1: Profile Form (Warm Apricot) */}
                {step === 0 && (
                  <motion.div
                    key="step-0"
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-2.5"
                    exit={{ opacity: 0, x: -10 }}
                    initial={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="block space-y-1">
                        <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                          First Name
                        </span>
                        <input
                          className="h-8 w-full rounded-md border border-black/5 bg-white px-2.5 text-xs text-zinc-900 shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Alex"
                          type="text"
                          value={firstName}
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                          Last Name
                        </span>
                        <input
                          className="h-8 w-full rounded-md border border-black/5 bg-white px-2.5 text-xs text-zinc-900 shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Morgan"
                          type="text"
                          value={lastName}
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                        Where do you work?
                      </span>
                      <input
                        className="h-8 w-full rounded-md border border-black/5 bg-white px-2.5 text-xs text-zinc-900 shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme Inc."
                        type="text"
                        value={company}
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                        What industry are you in?
                      </span>
                      <div className="relative">
                        <select
                          className={cn(
                            "h-8 w-full cursor-pointer appearance-none rounded-md border border-black/5 bg-white pr-7 pl-2.5 text-xs shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900",
                            industry
                              ? "text-zinc-900 dark:text-zinc-100"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                          onChange={(e) => setIndustry(e.target.value)}
                          value={industry}
                        >
                          <option value="">Select an industry</option>
                          {INDUSTRIES.map((ind) => (
                            <option key={ind} value={ind}>
                              {ind}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-zinc-400" />
                      </div>
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                        How many people are on your team?
                      </span>
                      <div className="relative">
                        <select
                          className={cn(
                            "h-8 w-full cursor-pointer appearance-none rounded-md border border-black/5 bg-white pr-7 pl-2.5 text-xs shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900",
                            teamSize
                              ? "text-zinc-900 dark:text-zinc-100"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                          onChange={(e) => setTeamSize(e.target.value)}
                          value={teamSize}
                        >
                          <option value="">Select a team size</option>
                          {TEAM_SIZES.map((sz) => (
                            <option key={sz} value={sz}>
                              {sz}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-zinc-400" />
                      </div>
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                        What best describes your role?
                      </span>
                      <div className="relative">
                        <select
                          className={cn(
                            "h-8 w-full cursor-pointer appearance-none rounded-md border border-black/5 bg-white pr-7 pl-2.5 text-xs shadow-2xs outline-none focus:ring-2 focus:ring-zinc-900/20 dark:border-white/10 dark:bg-zinc-900",
                            role
                              ? "text-zinc-900 dark:text-zinc-100"
                              : "text-zinc-500 dark:text-zinc-400",
                          )}
                          onChange={(e) => setRole(e.target.value)}
                          value={role}
                        >
                          <option value="">Select a role</option>
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-zinc-400" />
                      </div>
                    </label>
                  </motion.div>
                )}

                {/* Step 2: Goals Multi-Select Pills (Soft Sky Blue) */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    animate={{ opacity: 1, x: 0 }}
                    className="grid grid-cols-2 gap-2"
                    exit={{ opacity: 0, x: -10 }}
                    initial={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                  >
                    {GOALS.map((goal) => {
                      const active = selectedGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          aria-pressed={active}
                          className={cn(
                            "flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-full px-2 py-2 text-left text-[10px] font-medium tracking-[-0.01em] transition-all",
                            active
                              ? "bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-900/15 dark:bg-zinc-900 dark:text-zinc-50 dark:ring-white/20"
                              : "bg-white/55 text-zinc-900 hover:bg-white/80 dark:bg-zinc-900/55 dark:text-zinc-100 dark:hover:bg-zinc-900/80",
                          )}
                          onClick={() => toggleGoal(goal)}
                          type="button"
                        >
                          <span
                            className={cn(
                              "flex size-3.5 shrink-0 items-center justify-center rounded-[3px] transition-colors",
                              active
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                                : "bg-white shadow-2xs ring-1 ring-black/10 dark:bg-zinc-800 dark:ring-white/15",
                            )}
                          >
                            {active && <Check className="size-2.5 stroke-[3]" />}
                          </span>
                          <span className="whitespace-nowrap">{goal}</span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {/* Step 3: Link Accounts (Soft Pink) */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col items-center justify-center gap-3"
                    exit={{ opacity: 0, x: -10 }}
                    initial={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                  >
                    <button
                      className={cn(
                        "inline-flex h-9 min-w-[172px] cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-xs font-medium shadow-xs transition-all",
                        googleConnected
                          ? "bg-white/70 text-zinc-500 dark:bg-zinc-900/70 dark:text-zinc-400"
                          : "bg-white text-zinc-900 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-100",
                      )}
                      onClick={() => setGoogleConnected((prev) => !prev)}
                      type="button"
                    >
                      <GoogleGlyph />
                      <span>
                        {googleConnected ? "Connected" : "Continue with Google"}
                      </span>
                    </button>

                    <button
                      className={cn(
                        "inline-flex h-9 min-w-[172px] cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-xs font-medium shadow-xs transition-all",
                        facebookConnected
                          ? "bg-white/70 text-zinc-500 dark:bg-zinc-900/70 dark:text-zinc-400"
                          : "bg-white text-zinc-900 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-100",
                      )}
                      onClick={() => setFacebookConnected((prev) => !prev)}
                      type="button"
                    >
                      <FacebookGlyph />
                      <span>
                        {facebookConnected
                          ? "Connected"
                          : "Continue with Facebook"}
                      </span>
                    </button>

                    <button
                      className="mt-1 cursor-pointer text-[11.5px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
                      onClick={goNext}
                      type="button"
                    >
                      Skip for now
                    </button>
                  </motion.div>
                )}

                {/* Step 4: Browser Extension Preview (Fresh Mint Green) */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    animate={{ opacity: 1, x: 0 }}
                    className="flex h-full flex-col justify-between gap-4"
                    exit={{ opacity: 0, x: -10 }}
                    initial={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                  >
                    {/* Mini Dashboard Preview with Mint Bottom Fade */}
                    <div className="relative overflow-hidden rounded-lg border border-black/8 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-zinc-900">
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2 text-[9px] text-zinc-500 dark:border-zinc-800">
                        <div className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">
                            Overview
                          </span>
                          <span>Customers</span>
                          <span>Settings</span>
                        </div>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[8px] dark:bg-zinc-800">
                          Search…
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          Dashboard
                        </span>
                        <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[8px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                          Download
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {[
                          { label: "Total Revenue", val: "$45,231.89" },
                          { label: "Subscriptions", val: "+2,350" },
                          { label: "Sales", val: "+12,234" },
                        ].map((m) => (
                          <div
                            key={m.label}
                            className="rounded border border-zinc-100 p-1.5 dark:border-zinc-800"
                          >
                            <div className="text-[7px] text-zinc-400">
                              {m.label}
                            </div>
                            <div className="mt-0.5 text-[10px] font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                              {m.val}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-2 grid grid-cols-12 gap-2">
                        <div className="col-span-7 rounded border border-zinc-100 p-1.5 dark:border-zinc-800">
                          <div className="text-[7px] font-medium text-zinc-500">
                            Overview
                          </div>
                          <div className="mt-1.5 flex h-16 items-end gap-1">
                            {CHART_BARS.slice(0, 10).map((h, idx) => (
                              <div
                                key={idx}
                                className="flex-1 rounded-t-[1px] bg-zinc-800/80 dark:bg-zinc-300/80"
                                style={{ height: `${h}%` }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="col-span-5 space-y-1.5 rounded border border-zinc-100 p-1.5 dark:border-zinc-800">
                          <div className="text-[7px] font-medium text-zinc-500">
                            Recent Sales
                          </div>
                          {[
                            { name: "Olivia Martin", amt: "+$1,999" },
                            { name: "Jackson Lee", amt: "+$39" },
                            { name: "Isabella N.", amt: "+$299" },
                          ].map((row) => (
                            <div
                              key={row.name}
                              className="flex items-center justify-between text-[7.5px]"
                            >
                              <span className="truncate text-zinc-700 dark:text-zinc-300">
                                {row.name}
                              </span>
                              <span className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                                {row.amt}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Soft gradient fade into mint background */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#B9F6CA] via-[#B9F6CA]/75 to-transparent dark:from-emerald-950/95 dark:via-emerald-950/60" />
                    </div>

                    {/* Social Proof Footer */}
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-medium text-zinc-900 dark:text-zinc-100">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Leaf className="size-3 fill-current" />
                        50k+ active users
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <span>Rated 4.9/5</span>
                        <span className="inline-flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className="size-2.5 fill-current" />
                          ))}
                        </span>
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Trial Activation Card (Soft Lavender) */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    animate={{ opacity: 1, x: 0 }}
                    className="rounded-xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900"
                    exit={{ opacity: 0, x: -10 }}
                    initial={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                        <Sparkles className="size-3" />
                        Pro Trial
                      </span>
                      <div className="inline-flex rounded-full bg-zinc-100 p-0.5 text-[10px] dark:bg-zinc-800">
                        {(["annual", "monthly"] as const).map((cycle) => (
                          <button
                            key={cycle}
                            className={cn(
                              "cursor-pointer rounded-full px-2 py-0.5 font-medium capitalize transition-colors",
                              billing === cycle
                                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-700 dark:text-zinc-50"
                                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400",
                            )}
                            onClick={() => setBilling(cycle)}
                            type="button"
                          >
                            {cycle}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                        $0
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        for 14 days, then{" "}
                        <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {billing === "annual" ? "$24/mo" : "$29/mo"}
                        </strong>
                      </span>
                    </div>

                    <div className="my-3 h-px bg-zinc-100 dark:bg-zinc-800" />

                    <ul className="space-y-2 text-[11.5px] text-zinc-700 dark:text-zinc-300">
                      {[
                        "Unlimited contacts, deals & custom pipelines",
                        "Automated email sequences & enrichment",
                        "Team analytics & shared workspace views",
                        "Cancel anytime before trial ends",
                      ].map((perk) => (
                        <li key={perk} className="flex items-center gap-2">
                          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                            <Check className="size-2.5 stroke-[3]" />
                          </span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
