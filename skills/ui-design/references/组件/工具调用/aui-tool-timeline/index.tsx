// 来源：https://www.assistant-ui.com/elements/tool-timeline（https://r.assistant-ui.com/elements-tool-timeline.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：tool-timeline / surfaces / range 原样；collapsible-root 跟仓库 main 用 Base UI；tw-shimmer 展开成带前缀的 shimmer.css。
// Demo：「动画演示」照官方 demo/elements/tool-timeline.tsx（PHASES 1s×4 流式 → 2.4s 停留展开 → 收起），useStoryPhases / useElapsed 在本文件里重写成不依赖 DemoStage 的版本；
// 其余几个切换照官方 states/tool-timeline.tsx 的四种状态，原作 onOpenChange 是空操作，这里接到本地 state 上让它能点开收起。
import "./shimmer.css";
import { useEffect, useState } from "react";
import { FileSearchIcon, PenLineIcon, RotateCcw, SearchIcon, SparklesIcon, TerminalIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ToolTimeline, type TimelineStat, type TimelineStep } from "./tool-timeline";

const STEPS: TimelineStep[] = [
  { verb: "Thinking", chip: "planning the change", icon: SparklesIcon },
  { verb: "Read", chip: "thread.tsx", icon: FileSearchIcon },
  { verb: "Ran", chip: "pnpm vitest", icon: TerminalIcon },
  { verb: "Edited", chip: "composer.tsx", icon: PenLineIcon },
];

const STATS: TimelineStat[] = [
  { file: "composer.tsx", added: 14, removed: 3 },
  { file: "use-draft.ts", added: 42 },
];

const PHASES = [1000, 1000, 1000, 1000, 2400, 0] as const;

/** 官方 use-demo.ts 的 useStoryPhases 去掉 DemoStage 联动：按时长走一遍，停在最后一相；takeOver 让用户接管 */
function useStoryPhases(durations: readonly number[]) {
  const [phase, setPhase] = useState(0);
  const [running, setRunning] = useState(durations.length > 1);

  useEffect(() => {
    if (!running) return;
    let index = 0;
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      id = setTimeout(() => {
        index += 1;
        setPhase(index);
        if (index >= durations.length - 1) {
          setRunning(false);
          return;
        }
        next();
      }, durations[index]);
    };
    next();
    return () => clearTimeout(id);
  }, [durations, running]);

  return { phase, running, takeOver: () => setRunning(false) };
}

/** 官方 useElapsed：running 时每 100ms 加一（十分之一秒），每次进入 running 清零 */
function useElapsed(running: boolean) {
  const [tenths, setTenths] = useState(0);
  const [syncedRunning, setSyncedRunning] = useState(running);
  if (syncedRunning !== running) {
    setSyncedRunning(running);
    if (running) setTenths(0);
  }
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTenths((t) => t + 1), 100);
    return () => clearInterval(id);
  }, [running]);
  return tenths;
}

function ToolTimelineDemo() {
  const { phase, running, takeOver } = useStoryPhases(PHASES);
  const [userOpen, setUserOpen] = useState<boolean | null>(null);

  const streaming = running && phase < STEPS.length;
  const elapsed = useElapsed(streaming);
  const open = running ? phase !== PHASES.length - 1 : (userOpen ?? false);
  const visibleSteps = streaming ? phase + 1 : STEPS.length;

  return (
    <ToolTimeline
      steps={STEPS}
      visibleSteps={visibleSteps}
      streaming={streaming}
      open={open}
      onOpenChange={(next) => {
        takeOver();
        setUserOpen(next);
      }}
      restingLabel="4 steps · 2 files changed"
      activeLabel={`Working for ${Math.floor(elapsed / 10)}s`}
      stats={STATS}
    />
  );
}

const base = {
  steps: STEPS,
  stats: STATS,
  restingLabel: "4 steps · 2 files changed",
  activeLabel: "Working for 3s",
};

const LONG_STEPS: TimelineStep[] = [
  { verb: "Thinking", chip: "tracing the remote thread list", icon: SparklesIcon },
  {
    verb: "Read",
    chip: "packages/react/src/runtimes/remote-thread-list/RemoteThreadListThreadListRuntimeCore.tsx",
    icon: FileSearchIcon,
  },
  { verb: "Searched", chip: "unstable_RemoteThreadListAdapter", icon: SearchIcon },
  { verb: "Edited", chip: "packages/react/src/runtimes/remote-thread-list/EMPTY_THREAD_CORE.tsx", icon: PenLineIcon },
  { verb: "Edited", chip: "packages/react/src/runtimes/remote-thread-list/OptimisticState.ts", icon: PenLineIcon },
  { verb: "Ran", chip: "pnpm --filter @assistant-ui/react vitest run remote-thread-list", icon: TerminalIcon },
  { verb: "Ran", chip: "pnpm turbo build --filter=@assistant-ui/react", icon: TerminalIcon },
];
const LONG_STATS: TimelineStat[] = [
  { file: "RemoteThreadListThreadListRuntimeCore.tsx", added: 128, removed: 61 },
  { file: "EMPTY_THREAD_CORE.tsx", added: 9, removed: 2 },
  { file: "OptimisticState.ts", added: 37, removed: 14 },
  { file: "remote-thread-list.test.ts", added: 204 },
  { file: "legacy-adapter.ts", removed: 88 },
];

function StaticState({ which }: { which: Exclude<Variant, "demo"> }) {
  const [open, setOpen] = useState(which !== "collapsed");
  if (which === "streaming") {
    return <ToolTimeline {...base} stats={[]} visibleSteps={2} streaming open={open} onOpenChange={setOpen} />;
  }
  if (which === "collapsed") {
    return <ToolTimeline {...base} visibleSteps={STEPS.length} streaming={false} open={open} onOpenChange={setOpen} />;
  }
  if (which === "no-changes") {
    return (
      <ToolTimeline
        {...base}
        steps={[
          { verb: "Searched", chip: "useDraft", icon: SearchIcon },
          { verb: "Read", chip: "use-draft.ts", icon: FileSearchIcon },
          { verb: "Read", chip: "composer.tsx", icon: FileSearchIcon },
        ]}
        stats={[]}
        visibleSteps={3}
        streaming={false}
        open={open}
        onOpenChange={setOpen}
        restingLabel="3 steps · no files changed"
      />
    );
  }
  return (
    <ToolTimeline
      {...base}
      steps={LONG_STEPS}
      stats={LONG_STATS}
      visibleSteps={7}
      streaming={false}
      open={open}
      onOpenChange={setOpen}
      restingLabel="7 steps · 5 files changed"
    />
  );
}

const VARIANTS = [
  { key: "demo", label: "动画演示" },
  { key: "streaming", label: "流式中" },
  { key: "collapsed", label: "已收起" },
  { key: "no-changes", label: "无文件改动" },
  { key: "long", label: "长会话" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("demo");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRun((r) => r + 1);
          }}
        />
        {variant === "demo" && (
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        )}
      </div>
      <div className="flex min-h-[260px] w-full justify-center rounded-xl border border-border bg-background p-6">
        {variant === "demo" ? <ToolTimelineDemo key={run} /> : <StaticState key={`${variant}${run}`} which={variant} />}
      </div>
    </div>
  );
}
