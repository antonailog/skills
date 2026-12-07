// 来源：https://design.helpmarq.com/components/tour-spotlight | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留零依赖 SVG 羽化半影遮罩、发光高亮环与切步灯塔光束扫掠动效；将 fixed 改为相对演示框的 absolute 坐标计算，禁用挂载自动抢焦点，并按源码 meta.instruction 还原迷你应用壳与自动巡航控制。

import * as React from "react";
import { CheckCircle2, Pause, Play, Plus, RotateCcw } from "lucide-react";

import { Button } from "@/ui/button";
import { LeadingLight, type LeadingLightStep } from "./tour-spotlight";

const STEPS: LeadingLightStep[] = [
  {
    target: '[data-nsui-target="new-btn"]',
    title: "Create a new document",
    body: "Start from a blank canvas or template. The spotlight ring hugs the control while the rest of the workspace drops into penumbra.",
  },
  {
    target: '[data-nsui-target="card-notes"]',
    title: "Structured notes",
    body: "Advancing sweeps a feathered lighthouse beam straight from the old target center to the next as the SVG hole morphs.",
  },
  {
    target: '[data-nsui-target="card-activity"]',
    title: "Live collaboration feed",
    body: "Every revision and mention lands here. Hovering Next softly pre-flickers the upcoming beam sweep.",
  },
  {
    target: '[data-nsui-target="save-pill"]',
    title: "Automatic sync status",
    body: "Changes persist continuously. The step card flips above or below automatically to stay inside the frame.",
  },
];

export default function NsuiTourSpotlightDemo() {
  const [frameEl, setFrameEl] = React.useState<HTMLDivElement | null>(null);
  const [open, setOpen] = React.useState(true);
  const [active, setActive] = React.useState(0);
  const [autoPlay, setAutoPlay] = React.useState(false);

  const handleNext = React.useCallback(() => {
    setActive((prev) => {
      if (prev >= STEPS.length - 1) {
        if (autoPlay) return 0;
        setOpen(false);
        return 0;
      }
      return prev + 1;
    });
  }, [autoPlay]);

  const handleBack = React.useCallback(() => {
    setActive((prev) => Math.max(0, prev - 1));
  }, []);

  const handleRestart = () => {
    setActive(0);
    setOpen(true);
  };

  React.useEffect(() => {
    if (!open || !autoPlay) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [open, autoPlay]);

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {open
            ? `灯塔导览中 · 第 ${active + 1} / ${STEPS.length} 步（点 Next 看光束扫掠）`
            : "导览已退出，点击重放或开启自动巡航"}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant={autoPlay ? "default" : "outline"}
            size="xs"
            onClick={() => {
              if (!open) {
                setActive(0);
                setOpen(true);
              }
              setAutoPlay((v) => !v);
            }}
          >
            {autoPlay ? <Pause className="size-3" /> : <Play className="size-3" />}
            {autoPlay ? "暂停巡航" : "自动巡航"}
          </Button>
          <Button variant="outline" size="xs" onClick={handleRestart}>
            <RotateCcw className="size-3" />
            重放
          </Button>
        </div>
      </div>

      <div
        ref={setFrameEl}
        className="relative flex h-[430px] w-full flex-col overflow-hidden rounded-xl border bg-background"
      >
        {/* 迷你应用顶栏 */}
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <div className="flex items-center gap-4 text-xs">
            <span className="font-semibold tracking-tight">Beacon</span>
            <span className="text-muted-foreground">Docs</span>
            <span className="text-muted-foreground">Templates</span>
          </div>
          <div
            data-nsui-target="save-pill"
            className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-2.5 py-0.5 text-[11px] text-muted-foreground"
          >
            <CheckCircle2 className="size-3 text-emerald-500" />
            Saved
          </div>
        </div>

        {/* 工具栏 */}
        <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-2.5">
          <div>
            <div className="text-sm font-medium">Product Launch Spec</div>
            <div className="text-[11px] text-muted-foreground">Updated 2 minutes ago</div>
          </div>
          <Button
            data-nsui-target="new-btn"
            size="xs"
            onClick={handleRestart}
          >
            <Plus className="size-3" />
            New
          </Button>
        </div>

        {/* 双内容卡（高度紧凑，确保上下方有充足空间停靠提示卡不遮挡目标） */}
        <div className="grid grid-cols-2 gap-3.5 p-4">
          <div
            data-nsui-target="card-notes"
            className="flex flex-col justify-between rounded-lg border bg-card p-3"
          >
            <div>
              <div className="text-xs font-medium">Key milestones</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Finalize API schema, review onboarding copy, and verify rollout checklist.
              </p>
            </div>
            <div className="mt-2.5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono">Q4</span>
              <span>3 of 5 done</span>
            </div>
          </div>

          <div
            data-nsui-target="card-activity"
            className="flex flex-col justify-between rounded-lg border bg-card p-3"
          >
            <div>
              <div className="text-xs font-medium">Recent activity</div>
              <ul className="mt-1.5 space-y-1 text-xs text-muted-foreground">
                <li className="flex items-center justify-between">
                  <span>Maya edited Header</span>
                  <span className="font-mono text-[10px]">2m</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Alex approved PR #42</span>
                  <span className="font-mono text-[10px]">18m</span>
                </li>
              </ul>
            </div>
            <div className="mt-2.5 text-[11px] text-muted-foreground">4 collaborators online</div>
          </div>
        </div>

        <div className="mt-auto border-t bg-muted/15 px-4 py-2.5 text-[11px] text-muted-foreground">
          Tip: hover Next to pre-flicker the next lighthouse beam sweep
        </div>

        {open && frameEl && (
          <LeadingLight
            steps={STEPS}
            active={active}
            onNext={handleNext}
            onBack={handleBack}
            onExit={() => {
              setAutoPlay(false);
              setOpen(false);
            }}
            container={frameEl}
            autoFocus={false}
          />
        )}
      </div>
    </div>
  );
}
