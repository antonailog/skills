// 自建仿制：参考 https://21st.dev/@moumensoliman/components/command-palette，不是原作代码
// 多步参数胶囊命令面板：输入过滤 + 匹配字符下划线 + 命令与参数收成行内胶囊 + 多条命令串联暂存（and）+ 高度平滑过渡 + 键盘操作（框内生效，不自动聚焦）。

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CornerDownLeft, RotateCcw, Search, X } from "lucide-react";
import useMeasure from "react-use-measure";
import { cn } from "@/lib/utils";

interface StepOption {
  id: string;
  label: string;
  initials?: string;
  dotColor?: string;
}

interface CommandStep {
  key: string;
  placeholder: string;
  options: StepOption[];
}

interface CommandDef {
  id: string;
  label: string;
  shortcut: string;
  steps: CommandStep[];
  formatSummary: (args: StepOption[]) => string;
}

interface StagedCommand {
  command: CommandDef;
  args: StepOption[];
}

const COMMANDS: CommandDef[] = [
  {
    id: "assign",
    label: "Assign to...",
    shortcut: "A",
    steps: [
      {
        key: "person",
        placeholder: "Assign to who?",
        options: [
          { id: "ava", label: "Ava Chen", initials: "AC" },
          { id: "marco", label: "Marco Diaz", initials: "MD" },
          { id: "priya", label: "Priya Nair", initials: "PN" },
          { id: "sam", label: "Sam Okafor", initials: "SO" },
        ],
      },
      {
        key: "priority",
        placeholder: "Set priority",
        options: [
          { id: "urgent", label: "Urgent", dotColor: "#ef4444" },
          { id: "high", label: "High", dotColor: "#f97316" },
          { id: "normal", label: "Normal", dotColor: "#3b82f6" },
          { id: "low", label: "Low", dotColor: "#94a3b8" },
        ],
      },
    ],
    formatSummary: (args) => {
      const person = args[0]?.label ?? "";
      const priority = args[1]?.label ?? "";
      return `Assigned to ${person} · ${priority} priority`;
    },
  },
  {
    id: "move",
    label: "Move to project",
    shortcut: "M",
    steps: [
      {
        key: "project",
        placeholder: "Move to which project?",
        options: [
          { id: "roadmap", label: "Roadmap" },
          { id: "backlog", label: "Backlog" },
          { id: "launch", label: "Launch" },
        ],
      },
    ],
    formatSummary: (args) => `Moved to ${args[0]?.label ?? ""}`,
  },
  {
    id: "archive",
    label: "Archive",
    shortcut: "E",
    steps: [],
    formatSummary: () => "Archived",
  },
];

/** 简易模糊匹配：返回分数与命中字符下标，用于排序与下划线高亮 */
function fuzzyMatch(text: string, query: string): { score: number; indices: number[] } | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, indices: [] };
  const lower = text.toLowerCase();

  // 优先连续子串
  const subIdx = lower.indexOf(q);
  if (subIdx !== -1) {
    const indices = Array.from({ length: q.length }, (_, i) => subIdx + i);
    const bonus = subIdx === 0 ? 100 : lower[subIdx - 1] === " " ? 70 : 40;
    return { score: bonus - subIdx, indices };
  }

  // 次选有序字符匹配
  const indices: number[] = [];
  let qi = 0;
  let streak = 0;
  let score = 0;
  for (let i = 0; i < lower.length && qi < q.length; i++) {
    if (lower[i] === q[qi]) {
      indices.push(i);
      streak += 1;
      score += streak * 5 + (i === 0 || lower[i - 1] === " " ? 10 : 0);
      qi += 1;
    } else {
      streak = 0;
    }
  }
  return qi === q.length ? { score, indices } : null;
}

function HighlightedLabel({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>;
  const set = new Set(indices);
  return (
    <>
      {text.split("").map((ch, i) =>
        set.has(i) ? (
          <span
            key={i}
            className="underline decoration-neutral-400 decoration-[1.5px] underline-offset-[3px] dark:decoration-neutral-500"
          >
            {ch}
          </span>
        ) : (
          <React.Fragment key={i}>{ch}</React.Fragment>
        ),
      )}
    </>
  );
}

const CHIP_SPRING = { type: "spring" as const, stiffness: 520, damping: 34, mass: 0.7 };
const LIST_SPRING = { type: "spring" as const, stiffness: 460, damping: 36 };

export default function MoumenCommandArgsChipsDemo() {
  const [query, setQuery] = React.useState("");
  const [staged, setStaged] = React.useState<StagedCommand[]>([]);
  const [building, setBuilding] = React.useState<StagedCommand | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [appliedSummary, setAppliedSummary] = React.useState<string | null>(null);
  const [replaying, setReplaying] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const timersRef = React.useRef<number[]>([]);
  const toastTimerRef = React.useRef<number | null>(null);
  const [measureRef, bounds] = useMeasure();

  const clearReplayTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setReplaying(false);
  }, []);

  React.useEffect(() => {
    return () => {
      clearReplayTimers();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearReplayTimers]);

  const currentStep: CommandStep | null = building
    ? building.command.steps[building.args.length] ?? null
    : null;

  const stagedIds = React.useMemo(() => new Set(staged.map((s) => s.command.id)), [staged]);

  // 计算当前视图的可选项（顶层命令列表 或 当前步骤的参数选项）
  const commandMatches = React.useMemo(() => {
    if (building) return [];
    return COMMANDS.filter((cmd) => !stagedIds.has(cmd.id))
      .map((cmd) => {
        const m = fuzzyMatch(cmd.label, query);
        return m ? { cmd, ...m } : null;
      })
      .filter((x): x is { cmd: CommandDef; score: number; indices: number[] } => x !== null)
      .sort((a, b) => b.score - a.score);
  }, [building, stagedIds, query]);

  const optionMatches = React.useMemo(() => {
    if (!currentStep) return [];
    return currentStep.options
      .map((opt) => {
        const m = fuzzyMatch(opt.label, query);
        return m ? { opt, ...m } : null;
      })
      .filter((x): x is { opt: StepOption; score: number; indices: number[] } => x !== null)
      .sort((a, b) => b.score - a.score);
  }, [currentStep, query]);

  const itemCount = building ? optionMatches.length : commandMatches.length;

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query, building?.command.id, building?.args.length, staged.length]);

  const selectCommand = React.useCallback((cmd: CommandDef) => {
    setAppliedSummary(null);
    setQuery("");
    if (cmd.steps.length === 0) {
      setStaged((prev) => [...prev, { command: cmd, args: [] }]);
    } else {
      setBuilding({ command: cmd, args: [] });
    }
  }, []);

  const selectOption = React.useCallback(
    (opt: StepOption) => {
      if (!building) return;
      const nextArgs = [...building.args, opt];
      setQuery("");
      if (nextArgs.length >= building.command.steps.length) {
        setStaged((prev) => [...prev, { command: building.command, args: nextArgs }]);
        setBuilding(null);
      } else {
        setBuilding({ command: building.command, args: nextArgs });
      }
    },
    [building],
  );

  const canApply = staged.length > 0 && !building;

  const handleApply = React.useCallback(() => {
    if (!canApply) return;
    const summary = staged.map((s) => s.command.formatSummary(s.args)).join(" · ");
    setStaged([]);
    setBuilding(null);
    setQuery("");
    setAppliedSummary(summary);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setAppliedSummary(null);
    }, 3200);
  }, [canApply, staged]);

  const handleClearAll = React.useCallback(() => {
    clearReplayTimers();
    setStaged([]);
    setBuilding(null);
    setQuery("");
    setAppliedSummary(null);
  }, [clearReplayTimers]);

  const handlePopLastChip = React.useCallback(() => {
    if (building) {
      if (building.args.length > 0) {
        setBuilding({
          command: building.command,
          args: building.args.slice(0, -1),
        });
      } else {
        setBuilding(null);
      }
      return;
    }
    if (staged.length > 0) {
      const last = staged[staged.length - 1];
      const rest = staged.slice(0, -1);
      setStaged(rest);
      if (last.args.length > 0) {
        setBuilding({
          command: last.command,
          args: last.args.slice(0, -1),
        });
      }
    }
  }, [building, staged]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (replaying) clearReplayTimers();

    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      if (canApply) {
        e.preventDefault();
        handleApply();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (itemCount > 0) setActiveIndex((i) => (i + 1) % itemCount);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (itemCount > 0) setActiveIndex((i) => (i - 1 + itemCount) % itemCount);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (building) {
        const picked = optionMatches[activeIndex];
        if (picked) selectOption(picked.opt);
      } else {
        const picked = commandMatches[activeIndex];
        if (picked) selectCommand(picked.cmd);
        else if (canApply) handleApply();
      }
      return;
    }
    if (e.key === "Backspace" && query === "") {
      if (building || staged.length > 0) {
        e.preventDefault();
        handlePopLastChip();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
      } else if (building) {
        setBuilding(null);
      } else if (staged.length > 0) {
        setStaged([]);
      }
    }
  };

  /** 自动重放：演示 assign 过滤 → 选人员 → 选优先级 → 串联 Move to project → Apply */
  const handleReplay = () => {
    clearReplayTimers();
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setStaged([]);
    setBuilding(null);
    setQuery("");
    setAppliedSummary(null);
    setReplaying(true);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    const assignCmd = COMMANDS[0];
    const moveCmd = COMMANDS[1];

    const typed = "assign";
    typed.split("").forEach((_, idx) => {
      schedule(250 + idx * 85, () => setQuery(typed.slice(0, idx + 1)));
    });
    schedule(1050, () => {
      setQuery("");
      setBuilding({ command: assignCmd, args: [] });
    });
    schedule(1850, () => {
      setBuilding({ command: assignCmd, args: [assignCmd.steps[0].options[0]] });
    });
    schedule(2650, () => {
      setStaged([
        {
          command: assignCmd,
          args: [assignCmd.steps[0].options[0], assignCmd.steps[1].options[0]],
        },
      ]);
      setBuilding(null);
    });
    schedule(3450, () => {
      setBuilding({ command: moveCmd, args: [] });
    });
    schedule(4250, () => {
      setStaged([
        {
          command: assignCmd,
          args: [assignCmd.steps[0].options[0], assignCmd.steps[1].options[0]],
        },
        {
          command: moveCmd,
          args: [moveCmd.steps[0].options[0]],
        },
      ]);
      setBuilding(null);
    });
    schedule(5150, () => {
      setStaged([]);
      setBuilding(null);
      setQuery("");
      setAppliedSummary("Assigned to Ava Chen · Urgent priority · Moved to Roadmap");
      setReplaying(false);
    });
  };

  const placeholder = currentStep ? currentStep.placeholder : "Type a command";
  const viewKey = building
    ? `step-${building.command.id}-${building.args.length}`
    : `root-${staged.map((s) => s.command.id).join(",")}`;
  const hasAnything = staged.length > 0 || building !== null || query.length > 0;

  return (
    <div className="flex w-full flex-col items-center gap-3 py-4">
      <div className="flex w-full max-w-[440px] items-center justify-between px-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        <span>点选命令逐步填参，Backspace 退回上一枚胶囊</span>
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-600 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3" />
          重放
        </button>
      </div>

      <div
        onKeyDown={handleKeyDown}
        className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-[0_12px_36px_rgb(0,0,0,0.4)]"
      >
        {/* 顶部输入区 + 行内参数胶囊 */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex min-h-[50px] cursor-text flex-wrap items-center gap-1.5 border-b border-neutral-200/80 px-3.5 py-2.5 dark:border-neutral-800"
        >
          <Search className="mr-0.5 size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />

          <AnimatePresence initial={false} mode="popLayout">
            {staged.map((entry, idx) => (
              <React.Fragment key={entry.command.id}>
                {idx > 0 && (
                  <motion.span
                    layout
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={CHIP_SPRING}
                    className="px-0.5 text-xs text-neutral-400 dark:text-neutral-500"
                  >
                    and
                  </motion.span>
                )}
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={CHIP_SPRING}
                  className="inline-flex h-[26px] items-center rounded-[7px] bg-neutral-950 px-2.5 text-[13px] font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
                >
                  {entry.command.label}
                </motion.span>
                {entry.args.map((arg) => (
                  <motion.span
                    layout
                    key={`${entry.command.id}-${arg.id}`}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    transition={CHIP_SPRING}
                    className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] bg-neutral-100 px-2.5 text-[13px] font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
                  >
                    {arg.dotColor && (
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: arg.dotColor }}
                      />
                    )}
                    {arg.label}
                  </motion.span>
                ))}
              </React.Fragment>
            ))}

            {building && (
              <React.Fragment key={`building-${building.command.id}`}>
                {staged.length > 0 && (
                  <motion.span
                    layout
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={CHIP_SPRING}
                    className="px-0.5 text-xs text-neutral-400 dark:text-neutral-500"
                  >
                    and
                  </motion.span>
                )}
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={CHIP_SPRING}
                  className="inline-flex h-[26px] items-center rounded-[7px] bg-neutral-950 px-2.5 text-[13px] font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
                >
                  {building.command.label}
                </motion.span>
                {building.args.map((arg) => (
                  <motion.span
                    layout
                    key={`b-${arg.id}`}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    transition={CHIP_SPRING}
                    className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] bg-neutral-100 px-2.5 text-[13px] font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
                  >
                    {arg.dotColor && (
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: arg.dotColor }}
                      />
                    )}
                    {arg.label}
                  </motion.span>
                ))}
              </React.Fragment>
            )}
          </AnimatePresence>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              if (replaying) clearReplayTimers();
              setAppliedSummary(null);
              setQuery(e.target.value);
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="min-w-[110px] flex-1 bg-transparent py-0.5 text-[14px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
          />
        </div>

        {/* 中间列表区：高度随步骤平滑过渡 */}
        <motion.div
          animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
          transition={LIST_SPRING}
          className="overflow-hidden"
        >
          <div ref={measureRef} className="p-1.5">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              role="listbox"
              className="flex flex-col"
            >
              {building ? (
                optionMatches.length > 0 ? (
                  optionMatches.map(({ opt, indices }, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          if (replaying) clearReplayTimers();
                          selectOption(opt);
                          inputRef.current?.focus();
                        }}
                        className={cn(
                          "relative flex h-10 w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 text-left text-[14px] transition-colors",
                          active
                            ? "text-neutral-950 dark:text-neutral-50"
                            : "text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`moumen-command-args-chips-hl-${viewKey}`}
                            transition={{ type: "spring", stiffness: 520, damping: 38 }}
                            className="absolute inset-0 rounded-[9px] bg-neutral-100/95 dark:bg-neutral-800/80"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5">
                          {opt.initials && (
                            <span className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-200/80 text-[10px] font-semibold tracking-tight text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                              {opt.initials}
                            </span>
                          )}
                          {opt.dotColor && (
                            <span
                              className="ml-0.5 size-2 rounded-full"
                              style={{ backgroundColor: opt.dotColor }}
                            />
                          )}
                          <span className="font-normal">
                            <HighlightedLabel text={opt.label} indices={indices} />
                          </span>
                        </span>
                        {active && (
                          <CornerDownLeft className="relative z-10 size-3.5 text-neutral-400 dark:text-neutral-500" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="px-3 py-6 text-center text-xs text-neutral-400">
                    No matching options
                  </div>
                )
              ) : commandMatches.length > 0 ? (
                commandMatches.map(({ cmd, indices }, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        if (replaying) clearReplayTimers();
                        selectCommand(cmd);
                        inputRef.current?.focus();
                      }}
                      className={cn(
                        "relative flex h-10 w-full cursor-pointer items-center justify-between rounded-[9px] px-3 text-left text-[14px] transition-colors",
                        active
                          ? "text-neutral-950 dark:text-neutral-50"
                          : "text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`moumen-command-args-chips-hl-${viewKey}`}
                          transition={{ type: "spring", stiffness: 520, damping: 38 }}
                          className="absolute inset-0 rounded-[9px] bg-neutral-100/95 dark:bg-neutral-800/80"
                        />
                      )}
                      <span className={cn("relative z-10", active && "font-medium")}>
                        <HighlightedLabel text={cmd.label} indices={indices} />
                      </span>
                      <kbd
                        className={cn(
                          "relative z-10 inline-flex size-5 items-center justify-center rounded-[5px] border font-sans text-[11px] font-medium",
                          active
                            ? "border-neutral-200/80 bg-white text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                            : "border-neutral-200/70 bg-neutral-50 text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-500",
                        )}
                      >
                        {cmd.shortcut}
                      </kbd>
                    </button>
                  );
                })
              ) : staged.length === COMMANDS.length ? (
                <div className="px-3 py-5 text-center text-xs text-neutral-400">
                  All commands staged · click Apply or press ⌘↵
                </div>
              ) : (
                <div className="px-3 py-6 text-center text-xs text-neutral-400">
                  No matching commands
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* 底栏：步骤进度 / 已暂存数 / 执行反馈 + 清空 + Apply */}
        <div className="flex min-h-[46px] items-center justify-between border-t border-neutral-200/80 px-3.5 py-2 dark:border-neutral-800">
          <AnimatePresence mode="wait" initial={false}>
            {appliedSummary ? (
              <motion.div
                key="applied"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex min-w-0 items-center gap-2 text-[12.5px] font-medium text-neutral-900 dark:text-neutral-100"
              >
                <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">{appliedSummary}</span>
              </motion.div>
            ) : (
              <motion.div
                key="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="flex w-full items-center justify-between gap-2"
              >
                <span className="truncate text-[12px] text-neutral-400 tabular-nums dark:text-neutral-500">
                  {building && currentStep ? (
                    <>
                      {building.command.label} · {currentStep.key} {building.args.length + 1} of{" "}
                      {building.command.steps.length}
                    </>
                  ) : staged.length > 0 ? (
                    <>
                      <span className="font-medium text-neutral-500 dark:text-neutral-400">
                        {staged.length}
                      </span>{" "}
                      staged · add another or apply
                    </>
                  ) : (
                    `${COMMANDS.length} commands`
                  )}
                </span>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Clear commands"
                    disabled={!hasAnything}
                    onClick={handleClearAll}
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-md transition-colors",
                      hasAnything
                        ? "cursor-pointer text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                        : "cursor-default text-neutral-300 dark:text-neutral-700",
                    )}
                  >
                    <X className="size-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={!canApply}
                    onClick={handleApply}
                    title="⌘⏎"
                    aria-label={
                      staged.length > 0 ? `Apply ${staged.length} staged command` : "Apply"
                    }
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-150",
                      canApply
                        ? "cursor-pointer bg-neutral-950 text-white active:scale-[0.96] dark:bg-white dark:text-neutral-950"
                        : "cursor-default bg-neutral-100 text-neutral-400 dark:bg-neutral-800/80 dark:text-neutral-500",
                    )}
                  >
                    <Check className="size-3.5" />
                    <span>Apply</span>
                    {staged.length > 0 && (
                      <span
                        className={cn(
                          "inline-flex min-w-[16px] items-center justify-center rounded px-1 py-0 text-[10px] font-semibold tabular-nums",
                          canApply
                            ? "bg-white/20 text-white dark:bg-black/15 dark:text-neutral-950"
                            : "bg-neutral-200/80 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400",
                        )}
                      >
                        {staged.length}
                      </span>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
