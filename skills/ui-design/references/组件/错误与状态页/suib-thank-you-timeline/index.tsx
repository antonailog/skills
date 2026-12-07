// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/marketing-pro/utility-pages/thank-you-page，不是原作代码
// 布局类迷你应用框（560px）：极简操作/注册成功感谢页，黑色圆形对勾、未来 5 分钟 3 步诚实时间表与 3 分钟产品导览承接弹层。

import * as React from "react";
import { Check, Loader2, Play, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineStep {
  number: number;
  title: string;
  eta: string;
}

const STEPS: TimelineStep[] = [
  {
    number: 1,
    title: "A confirmation email is on its way",
    eta: "within a minute",
  },
  {
    number: 2,
    title: "Your workspace is being prepared",
    eta: "about 2 minutes",
  },
  {
    number: 3,
    title: "Then the setup guide takes over",
    eta: "10 minutes total",
  },
];

const TOUR_CHAPTERS = [
  {
    time: "0:00",
    title: "Workspace layout & views",
    summary: "Navigate projects, saved filters, and command search from one clean rail.",
  },
  {
    time: "1:05",
    title: "Inviting teammates & roles",
    summary: "Grant workspace roles in one click or approve incoming access requests.",
  },
  {
    time: "2:10",
    title: "Your first live workflow",
    summary: "Connect alerts, templates, and notifications so day one feels ready.",
  },
];

export default function SuibThankYouTimelineDemo() {
  const [tourOpen, setTourOpen] = React.useState(false);
  const [chapterIdx, setChapterIdx] = React.useState(0);
  // 0 = initial faithful state; 1..3 = simulated live step progression
  const [completedCount, setCompletedCount] = React.useState(0);
  const [simulating, setSimulating] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const handleSimulate = () => {
    clearTimers();
    setSimulating(true);
    setCompletedCount(0);
    timersRef.current.push(
      window.setTimeout(() => setCompletedCount(1), 650),
      window.setTimeout(() => setCompletedCount(2), 1600),
      window.setTimeout(() => {
        setCompletedCount(3);
        setSimulating(false);
      }, 2600),
    );
  };

  const handleReset = () => {
    clearTimers();
    setSimulating(false);
    setCompletedCount(0);
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      {/* Subtle corner demo control for live step simulation */}
      <div className="absolute top-3.5 right-4 z-10 flex items-center gap-1.5">
        {completedCount > 0 || simulating ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200/90 bg-white/90 px-2.5 py-1 text-[11.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSimulate}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200/90 bg-white/90 px-2.5 py-1 text-[11.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Simulate 5-min progress
          </button>
        )}
      </div>

      {/* Main centered confirmation screen */}
      <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto px-6 py-8">
        {/* Solid black circular check icon */}
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
        >
          <Check className="size-5" strokeWidth={2.25} />
        </div>

        {/* Heading */}
        <h1 className="mt-6 text-center text-[28px] leading-[1.2] font-semibold tracking-[-0.025em] text-neutral-950 dark:text-neutral-50">
          You are in. Here is the next five minutes.
        </h1>

        {/* 3-step honest expectation timeline */}
        <ol className="mt-7 w-full max-w-[468px] divide-y divide-neutral-200/80 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
          {STEPS.map((step, index) => {
            const isDone = completedCount > index;
            const isActive = simulating && completedCount === index;
            return (
              <li
                key={step.number}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold transition-colors",
                      isDone
                        ? "bg-emerald-600 text-white"
                        : isActive
                          ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                          : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
                    )}
                  >
                    {isDone ? (
                      <Check className="size-3.5" strokeWidth={2.4} />
                    ) : isActive ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      step.number
                    )}
                  </span>
                  <span className="truncate text-[13.5px] font-medium text-neutral-950 dark:text-neutral-50">
                    {step.title}
                  </span>
                </div>

                <span
                  className={cn(
                    "shrink-0 text-[12.5px] tabular-nums transition-colors",
                    isDone
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : isActive
                        ? "font-medium text-neutral-900 dark:text-neutral-100"
                        : "text-neutral-500 dark:text-neutral-400",
                  )}
                >
                  {isDone ? "Done" : isActive ? "In progress…" : step.eta}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Helper copy */}
        <p className="mt-6 max-w-[350px] text-center text-[13px] leading-[1.6] text-neutral-500 dark:text-neutral-400">
          While the workspace builds, the three minute product tour answers most
          first day questions.
        </p>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => {
            setChapterIdx(0);
            setTourOpen(true);
          }}
          className="mt-5 cursor-pointer rounded-lg bg-neutral-950 px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          Watch the three minute tour
        </button>
      </div>

      {/* In-frame three-minute product tour modal */}
      {tourOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[480px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between border-b border-neutral-200/80 px-5 py-3.5 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-white dark:text-neutral-950">
                  <Play className="size-3 fill-current" />
                </span>
                <span className="text-[13.5px] font-semibold">
                  Three minute product tour
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Close product tour"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Simulated video preview canvas */}
            <div className="bg-neutral-950 px-6 py-7 text-white">
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span>Chapter {chapterIdx + 1} of 3</span>
                <span className="font-mono">{TOUR_CHAPTERS[chapterIdx].time} / 3:00</span>
              </div>
              <div className="mt-3 text-[16px] font-semibold tracking-[-0.015em]">
                {TOUR_CHAPTERS[chapterIdx].title}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-300">
                {TOUR_CHAPTERS[chapterIdx].summary}
              </p>
              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${((chapterIdx + 1) / TOUR_CHAPTERS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Chapter selector */}
            <div className="divide-y divide-neutral-200/80 px-2 py-2 dark:divide-neutral-800">
              {TOUR_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.time}
                  type="button"
                  onClick={() => setChapterIdx(idx)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-[12.5px] transition-colors",
                    idx === chapterIdx
                      ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-800/50",
                  )}
                >
                  <span>{ch.title}</span>
                  <span className="font-mono text-[11.5px] text-neutral-400">
                    {ch.time}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
