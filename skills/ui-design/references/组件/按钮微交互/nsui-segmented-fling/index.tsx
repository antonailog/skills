// 来源：https://design.helpmarq.com/components/segmented-control-fling（ns-ui，nikolas-sapa/ns-ui registry/core/segmented-control-fling） · 许可证：MIT
// 移植：FlingSegment.tsx 只把 ns-ui 专有的 text-ns-muted / ring-ns-accent 换成本文件夹 css 里同值的变量，rounded-sm 写死成 ns-ui 的 6px，物理参数一个没动。
// Demo 照官方 demo.tsx（Sprint 24 任务卡：List / Board / Timeline 三个视图 + introFling 开场自己甩一次），配色用 ns-ui 的亮暗 token（限定在 Demo 框内）；
// 官方外层 min-h-screen 改成普通内边距，右上角加「重放」重新挂载，再看一次开场甩动。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import "./nsui-segmented-fling.css";
import { FlingSegment } from "./FlingSegment";

type Status = "Todo" | "In progress" | "Done";

interface Task {
  id: string;
  title: string;
  status: Status;
  owner: string;
  due: string;
  start: number; // day offset within the sprint window (0-9)
  span: number; // days
}

const TASKS: Task[] = [
  {
    id: "NS-224",
    title: "Reduced-motion audit for registry demos",
    status: "Done",
    owner: "NS",
    due: "Jul 17",
    start: 0,
    span: 3,
  },
  {
    id: "NS-231",
    title: "Detent capture tuning for trackpad flings",
    status: "In progress",
    owner: "KM",
    due: "Jul 21",
    start: 1,
    span: 5,
  },
  {
    id: "NS-219",
    title: "Pointer-capture edge cases on iPad",
    status: "In progress",
    owner: "JL",
    due: "Jul 23",
    start: 3,
    span: 5,
  },
  {
    id: "NS-228",
    title: "Radiogroup keyboard pass on all controls",
    status: "Todo",
    owner: "AR",
    due: "Jul 24",
    start: 5,
    span: 4,
  },
  {
    id: "NS-215",
    title: "Publish segmented-control docs page",
    status: "Todo",
    owner: "NS",
    due: "Jul 28",
    start: 7,
    span: 3,
  },
];

const COLUMNS: Status[] = ["Todo", "In progress", "Done"];

function StatusDot({ status }: { status: Status }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${
        status === "Done"
          ? "bg-foreground"
          : status === "In progress"
            ? "bg-foreground/50"
            : "border border-foreground/40 bg-transparent"
      }`}
    />
  );
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-[10px] text-(--nsui-fling-muted)">
      {initials}
    </span>
  );
}

function ListView() {
  return (
    <ul className="divide-y divide-border">
      {TASKS.map((t) => (
        <li
          key={t.id}
          className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-foreground/[0.03]"
        >
          <StatusDot status={t.status} />
          <span className="w-16 shrink-0 font-mono text-xs text-(--nsui-fling-muted)">
            {t.id}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm text-foreground">
            {t.title}
          </span>
          <span className="hidden shrink-0 font-mono text-xs text-(--nsui-fling-muted) sm:block">
            {t.due}
          </span>
          <Avatar initials={t.owner} />
        </li>
      ))}
    </ul>
  );
}

function BoardView() {
  return (
    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
      {COLUMNS.map((col) => {
        const cards = TASKS.filter((t) => t.status === col);
        return (
          <div key={col} className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <StatusDot status={col} />
              <span className="font-mono text-xs uppercase tracking-wider text-(--nsui-fling-muted)">
                {col}
              </span>
              <span className="ml-auto font-mono text-xs text-(--nsui-fling-muted)">
                {cards.length}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {cards.map((t) => (
                <div
                  key={t.id}
                  className="rounded-[6px] border border-border bg-background p-3 transition-colors hover:border-foreground/25"
                >
                  <p className="font-mono text-[11px] text-(--nsui-fling-muted)">{t.id}</p>
                  <p className="mt-1 text-sm leading-snug text-foreground">
                    {t.title}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] text-(--nsui-fling-muted)">
                      {t.due}
                    </span>
                    <Avatar initials={t.owner} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TimelineView() {
  return (
    <div className="p-5">
      <div className="mb-2 flex">
        <span className="w-16 shrink-0" />
        <div className="flex flex-1 justify-between font-mono text-[10px] text-(--nsui-fling-muted)">
          <span>Jul 14</span>
          <span>Jul 16</span>
          <span>Jul 18</span>
          <span>Jul 20</span>
          <span>Jul 23</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {TASKS.map((t) => (
          <div key={t.id} className="flex items-center">
            <span className="w-16 shrink-0 font-mono text-xs text-(--nsui-fling-muted)">
              {t.id}
            </span>
            <div className="relative h-7 flex-1 overflow-hidden rounded-[6px] [background-image:repeating-linear-gradient(to_right,var(--border)_0_1px,transparent_1px_10%)]">
              <div
                className={`absolute top-1 bottom-1 flex items-center gap-2 overflow-hidden rounded-[6px] border border-border px-2 ${
                  t.status === "Done" ? "bg-foreground/15" : "bg-background"
                }`}
                style={{
                  left: `${t.start * 10}%`,
                  width: `${t.span * 10}%`,
                }}
              >
                <StatusDot status={t.status} />
                <span className="truncate text-xs text-foreground">
                  {t.title}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlingSegmentDemo() {
  const [view, setView] = useState("list");
  const inProgress = TASKS.filter((t) => t.status === "In progress").length;

  return (
    <div className="flex flex-col items-center justify-center gap-8 px-6 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-(--nsui-fling-muted)">
        ns-ui / segmented-control-fling — grab the pill, fling it
      </p>

      <div className="w-full max-w-2xl rounded-[12px] border border-border bg-(--nsui-fling-surface)">
        <div className="flex flex-wrap items-center gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">
              Sprint 24 — Interaction polish
            </h2>
            <p className="mt-0.5 font-mono text-xs text-(--nsui-fling-muted)">
              {TASKS.length} tasks · {inProgress} in progress
            </p>
          </div>
          <button
            type="button"
            className="rounded-[6px] border border-border px-3 py-1.5 text-xs font-medium text-(--nsui-fling-muted) transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--nsui-fling-accent)"
          >
            Filter
          </button>
          <FlingSegment
            aria-label="Task view"
            introFling
            options={[
              { value: "list", label: "List" },
              { value: "board", label: "Board" },
              { value: "timeline", label: "Timeline" },
            ]}
            value={view}
            onValueChange={setView}
          />
        </div>

        <div className="min-h-[300px]">
          {view === "list" && <ListView />}
          {view === "board" && <BoardView />}
          {view === "timeline" && <TimelineView />}
        </div>

        <div className="flex items-center justify-between border-t border-border px-5 py-3">
          <p className="font-mono text-xs text-(--nsui-fling-muted)">
            view / {view} · updated 2 min ago
          </p>
          <p className="font-mono text-xs text-(--nsui-fling-muted)">sprint ends Jul 25</p>
        </div>
      </div>

      <p className="max-w-md text-center text-xs text-(--nsui-fling-muted)">
        Click a segment and it switches instantly. Or grab the pill (the raised
        tab with the grip dots), throw it, and it coasts, bounces off the ends,
        and snaps into the nearest segment. Arrow keys work too.
      </p>
    </div>
  );
}

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="nsui-segmented-fling-scope relative w-full overflow-hidden rounded-xl border border-border bg-background text-foreground">
      <button
        type="button"
        onClick={() => setRun((r) => r + 1)}
        className="absolute top-3 right-3 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-(--nsui-fling-muted) transition-colors hover:text-foreground"
      >
        <RotateCcw className="size-3.5" />
        重放
      </button>
      <FlingSegmentDemo key={run} />
    </div>
  );
}
