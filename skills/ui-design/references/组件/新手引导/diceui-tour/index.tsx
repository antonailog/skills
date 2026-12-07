// 来源：https://diceui.com/docs/components/base/tour | 许可证：MIT（sadmann7/diceui）
// 移植说明：内联 4 个 @base-ui/utils 轻量 hook；通过 TourPortal container 与 contained 模式将遮罩、高亮环与 Floating UI 气泡限定在演示框内，禁用全局锁滚与自动聚焦以防干扰同屏其他候选。

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/ui/button";
import {
  Tour,
  TourArrow,
  TourClose,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourPortal,
  TourPrev,
  TourSpotlight,
  TourSpotlightRing,
  TourStep,
  TourStepCounter,
  TourTitle,
} from "./tour";

export default function DiceUITourDemo() {
  const [frameEl, setFrameEl] = React.useState<HTMLDivElement | null>(null);
  const [open, setOpen] = React.useState(true);
  const [step, setStep] = React.useState(0);
  const [status, setStatus] = React.useState<"idle" | "completed" | "skipped">("idle");

  const startTour = () => {
    setStatus("idle");
    setStep(0);
    setOpen(true);
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {open
            ? `导览进行中 · 第 ${step + 1} / 4 步（第 4 步为 required，点击遮罩不可跳过）`
            : status === "completed"
              ? "导览已完成"
              : status === "skipped"
                ? "导览已跳过"
                : "点击「Start Tour」开始导览"}
        </span>
        <Button variant="outline" size="xs" onClick={startTour}>
          <RotateCcw className="size-3" />
          重放导览
        </Button>
      </div>

      <div
        ref={setFrameEl}
        tabIndex={-1}
        className="relative flex h-[430px] w-full flex-col items-center justify-between overflow-hidden rounded-xl border bg-background p-6 outline-none"
      >
        <div className="flex flex-col items-center gap-3 pt-2">
          <div className="flex flex-col items-center gap-1">
            <h1 data-dice-target="welcome-title" className="text-xl font-bold tracking-tight">
              Welcome to Your Dashboard
            </h1>
            <p className="text-center text-sm text-muted-foreground">
              Take a quick tour to explore key features
            </p>
          </div>
          <Button size="sm" onClick={startTour}>
            Start Tour
          </Button>
        </div>

        <div className="grid w-full grid-cols-3 gap-3 pb-2">
          <div
            data-dice-target="feature-1"
            className="rounded-lg border bg-card p-3.5 text-center"
          >
            <h3 className="text-sm font-semibold">Analytics</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Track your performance metrics
            </p>
          </div>
          <div
            data-dice-target="feature-2"
            className="rounded-lg border bg-card p-3.5 text-center"
          >
            <h3 className="text-sm font-semibold">Projects</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your active projects
            </p>
          </div>
          <div
            data-dice-target="feature-3"
            className="rounded-lg border bg-card p-3.5 text-center"
          >
            <h3 className="text-sm font-semibold">Team</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Collaborate with teammates
            </p>
          </div>
        </div>

        {frameEl && (
          <Tour
            open={open}
            onOpenChange={setOpen}
            value={step}
            onValueChange={setStep}
            onComplete={() => setStatus("completed")}
            onSkip={() => setStatus("skipped")}
            contained
            autoScroll={false}
            spotlightPadding={6}
            sideOffset={14}
            stepFooter={
              <TourFooter>
                <div className="flex w-full items-center justify-between">
                  <TourStepCounter />
                  <div className="flex gap-1.5">
                    <TourPrev />
                    <TourNext />
                  </div>
                </div>
              </TourFooter>
            }
          >
            <TourPortal container={frameEl}>
              <TourSpotlight />
              <TourSpotlightRing />
              <TourStep target='[data-dice-target="welcome-title"]' side="bottom" align="center">
                <TourArrow />
                <TourHeader>
                  <TourTitle>Welcome!</TourTitle>
                  <TourDescription>
                    Let&apos;s walk through the main features of your dashboard in just a few steps.
                  </TourDescription>
                </TourHeader>
                <TourClose />
              </TourStep>
              <TourStep target='[data-dice-target="feature-1"]' side="top" align="start">
                <TourArrow />
                <TourHeader>
                  <TourTitle>Analytics Dashboard</TourTitle>
                  <TourDescription>
                    View real-time insights, track KPIs, and monitor your team&apos;s progress with interactive charts.
                  </TourDescription>
                </TourHeader>
                <TourClose />
              </TourStep>
              <TourStep target='[data-dice-target="feature-2"]' side="top" align="center">
                <TourArrow />
                <TourHeader>
                  <TourTitle>Project Management</TourTitle>
                  <TourDescription>
                    Create, organize, and track projects with powerful tools for task management and deadlines.
                  </TourDescription>
                </TourHeader>
                <TourClose />
              </TourStep>
              <TourStep target='[data-dice-target="feature-3"]' side="top" align="end" required>
                <TourArrow />
                <TourHeader>
                  <TourTitle>Team Collaboration</TourTitle>
                  <TourDescription>
                    Invite members, assign roles, and collaborate seamlessly. This step is required to continue.
                  </TourDescription>
                </TourHeader>
                <TourClose />
              </TourStep>
            </TourPortal>
          </Tour>
        )}
      </div>
    </div>
  );
}
