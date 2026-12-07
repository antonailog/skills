// Source: https://design.helpmarq.com/components/mull-hinge | License: MIT (nikolas-sapa/ns-ui)
// Ported from mull-hinge.tsx: scoped CSS variables (--nsui-mull-hinge-muted/accent), prefixed classes,
// vertical overflow-visible + extended clip bounds so large shear stays visibly glued to the marker,
// and an interactive demo covering intact, slight drift, severe drift + Mend, and torn orphan states.
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";
import { MullHinge, type MullHingeComment } from "./mull-hinge";

type PresetKey = "intact" | "drifted" | "strained" | "orphaned";

const PRESETS: {
  key: PresetKey;
  label: string;
  driftPx: number;
  orphaned: boolean;
  hint: string;
}[] = [
  {
    key: "intact",
    label: "完好贴合",
    driftPx: 0,
    orphaned: false,
    hint: "0px 漂移 · 铰链水平、不透明度 0.50",
  },
  {
    key: "drifted",
    label: "轻度偏移",
    driftPx: 28,
    orphaned: false,
    hint: "+28px · 铰链轻度剪切并随弹簧牵拉",
  },
  {
    key: "strained",
    label: "大幅漂移 · Mend",
    driftPx: 156,
    orphaned: false,
    hint: "+156px (>120px) · 角度封顶 ±38°、变薄至 0.25，浮现 Mend 按钮",
  },
  {
    key: "orphaned",
    label: "原文被删 · 撕裂",
    driftPx: 42,
    orphaned: true,
    hint: "沿预设锯齿线撕裂，卡片侧残片做阻尼摆动并保留最后已知引文",
  },
];

const INITIAL_COMMENTS: MullHingeComment[] = [
  {
    id: "c1",
    author: "Elena",
    timestamp: "14m ago",
    body: "Should we clarify whether retry backoff resets after a partial write?",
  },
  {
    id: "c2",
    author: "Marcus",
    timestamp: "6m ago",
    body: "Yes — let's keep the cap at 30s and note idempotency keys in the next paragraph.",
  },
];

export default function NsuiMullHingeDemo() {
  const [driftPx, setDriftPx] = useState(0);
  const [orphaned, setOrphaned] = useState(false);
  const [comments, setComments] =
    useState<MullHingeComment[]>(INITIAL_COMMENTS);
  const [statusNote, setStatusNote] = useState<string>(PRESETS[0].hint);
  const [isReplaying, setIsReplaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    clearTimers();
    setIsReplaying(false);
    setOrphaned(p.orphaned);
    setDriftPx(p.driftPx);
    setStatusNote(p.hint);
  };

  const handleReplay = () => {
    clearTimers();
    setIsReplaying(true);
    setOrphaned(false);
    setDriftPx(0);
    setStatusNote("步骤 1/4：锚点完好贴合 (0px)");

    const t1 = window.setTimeout(() => {
      setDriftPx(28);
      setStatusNote("步骤 2/4：上方插入段落，锚点轻度下移 (+28px)");
    }, 900);

    const t2 = window.setTimeout(() => {
      setDriftPx(156);
      setStatusNote("步骤 3/4：大幅粘贴导致漂移超 120px，Mend 按钮出现");
    }, 1900);

    const t3 = window.setTimeout(() => {
      setOrphaned(true);
      setStatusNote("步骤 4/4：原短语被删除，书脊纸铰链沿锯齿撕裂并垂摆");
      setIsReplaying(false);
    }, 3200);

    timersRef.current = [t1, t2, t3];
  };

  const handleMend = () => {
    clearTimers();
    setIsReplaying(false);
    setDriftPx(0);
    setStatusNote("已点击 Mend：接受当前位置为新基准线，铰链回弹至 0px");
  };

  const handleReply = (body: string) => {
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: "You",
        timestamp: "just now",
        body,
      },
    ]);
  };

  const activePreset = orphaned
    ? "orphaned"
    : Math.abs(driftPx) > 120
      ? "strained"
      : Math.abs(driftPx) >= 12
        ? "drifted"
        : "intact";

  return (
    <div className="nsui-mull-hinge-scope w-full space-y-4 rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
      {/* Preset & Replay Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border bg-muted/40 p-1"
          role="group"
          aria-label="锚点健康状态"
        >
          {PRESETS.map((p) => {
            const active = activePreset === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => applyPreset(p)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-foreground text-background shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReplay}
          className="h-7 gap-1.5 text-xs"
        >
          <RotateCcw
            className={cn("size-3.5", isReplaying && "animate-spin")}
          />
          {isReplaying ? "演示中..." : "重放演进"}
        </Button>
      </div>

      {/* Continuous Drift Slider */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted/25 px-3 py-2 text-xs">
        <label
          htmlFor="nsui-mull-hinge-slider"
          className="shrink-0 font-mono text-[11px] text-muted-foreground"
        >
          driftPx
        </label>
        <input
          id="nsui-mull-hinge-slider"
          type="range"
          min={-180}
          max={180}
          step={4}
          value={driftPx}
          disabled={orphaned}
          onChange={(e) => {
            clearTimers();
            setIsReplaying(false);
            const v = Number(e.target.value);
            setDriftPx(v);
            setStatusNote(
              Math.abs(v) > 120
                ? `手动拖动至 ${v > 0 ? `+${v}` : v}px（超出 120px 阈值，可点击 Mend 重新校准）`
                : `手动拖动至 ${v > 0 ? `+${v}` : v}px`,
            );
          }}
          className="h-1.5 flex-1 cursor-pointer accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
        />
        <span className="w-14 text-right font-mono text-[11px] tabular-nums text-foreground">
          {driftPx > 0 ? `+${driftPx}` : driftPx}px
        </span>
      </div>

      {/* Main MullHinge Stage (extra vertical padding keeps translated marker comfortably inside) */}
      <div className="overflow-hidden rounded-lg border bg-background/60 px-4 py-12">
        <MullHinge
          anchorQuote="exponential backoff with jitter on transient write conflicts"
          driftPx={driftPx}
          orphaned={orphaned}
          title={`${comments.length} comments`}
          comments={comments}
          onReply={handleReply}
          onMend={handleMend}
          onJumpToAnchor={() =>
            setStatusNote("已定位并聚焦到左侧锚点短语（Jump to anchor）")
          }
          hingeLength={48}
        />
      </div>

      <p className="text-xs text-muted-foreground">{statusNote}</p>
    </div>
  );
}
