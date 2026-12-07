// 来源：https://tourcn.vercel.app | 许可证：MIT（bundui/tourcn）
// 移植说明：为 TourProvider 新增 container 容器挂载，box-shadow 聚光灯、clip-path 穿透遮罩与 Base UI Popover 全部约束在演示框内；默认从第 2 步启动以便直接展示圆角镂空与贴边气泡，点 Back 可看第 1 步无目标居中欢迎态。

import * as React from "react";
import { Mail, Play, RotateCcw, Sparkles, TrendingUp, Users } from "lucide-react";

import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { TourProvider, useTour, type TourStep } from "./tour";

function TourWorkspace({
  autoStartRef,
  inviteEmail,
  setInviteEmail,
  invitedCount,
  onInvite,
}: {
  autoStartRef: React.MutableRefObject<boolean>;
  inviteEmail: string;
  setInviteEmail: (v: string) => void;
  invitedCount: number;
  onInvite: () => void;
}) {
  const tour = useTour();

  React.useEffect(() => {
    if (!autoStartRef.current) {
      autoStartRef.current = true;
      tour.start(undefined, 1);
    }
  }, [autoStartRef, tour]);

  return (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="flex items-center justify-between border-b pb-3.5">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            A
          </div>
          <div>
            <div className="text-sm font-semibold leading-none">Acme Studio</div>
            <div className="mt-0.5 text-[11px] text-muted-foreground">Workspace overview</div>
          </div>
        </div>
        <Button size="xs" variant="outline" onClick={() => tour.start(undefined, 0)}>
          <Play className="size-3" />
          Start tour
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 py-4">
        <div
          data-tourcn="dashboard"
          className="rounded-xl border bg-card p-3.5 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Shipped this week</span>
            <TrendingUp className="size-3.5 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">24 deploys</div>
          <p className="mt-1 text-xs text-muted-foreground">+18% from last sprint</p>
        </div>

        <div
          data-tourcn="billing"
          className="rounded-xl border bg-card p-3.5 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Plan & usage</span>
            <Sparkles className="size-3.5 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">Pro Trial</div>
          <p className="mt-1 text-xs text-muted-foreground">12 days remaining</p>
        </div>
      </div>

      <div
        data-tourcn="invite"
        className="rounded-xl border bg-card p-3.5 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Users className="size-3.5 text-muted-foreground" />
            Invite teammates
          </div>
          <span className="text-[11px] text-muted-foreground">
            {invitedCount > 0 ? `已邀请 ${invitedCount} 位成员` : "高亮时可直接输入"}
          </span>
        </div>
        <div className="mt-2.5 flex gap-2">
          <Input
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="teammate@acme.dev"
            className="h-8 text-xs"
          />
          <Button size="sm" className="h-8 px-3 text-xs" onClick={onInvite}>
            <Mail className="size-3" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

function TourToolbar({
  status,
  onRestart,
}: {
  status: string;
  onRestart: (startIndex: number) => void;
}) {
  const tour = useTour();
  return (
    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
      <span>
        {tour.active
          ? `第 ${tour.index + 1} / ${tour.total} 步 · 可点圆点跳步，高亮区域支持穿透点击`
          : status || "导览已结束，点击右侧按钮重放"}
      </span>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="xs" onClick={() => onRestart(0)}>
          <RotateCcw className="size-3" />
          从欢迎步重放
        </Button>
      </div>
    </div>
  );
}

export default function TourcnGuidedTourDemo() {
  const [frameEl, setFrameEl] = React.useState<HTMLDivElement | null>(null);
  const autoStartRef = React.useRef(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [invitedCount, setInvitedCount] = React.useState(0);
  const [status, setStatus] = React.useState("");

  const steps = React.useMemo<TourStep[]>(
    () => [
      {
        title: "Welcome to Acme",
        content:
          "Omit target to show a centered welcome step over a fully dimmed backdrop.",
      },
      {
        target: '[data-tourcn="dashboard"]',
        title: "Your dashboard",
        content:
          "Everything you shipped this week, in one place. The box-shadow cutout slides smoothly between targets.",
        side: "bottom",
        align: "start",
      },
      {
        target: '[data-tourcn="invite"]',
        title: "Invite your team",
        content:
          "Interactive highlighting punches a clip-path hole so this input stays clickable while the rest is dimmed.",
        side: "top",
        align: "center",
        interactive: true,
      },
      {
        target: '[data-tourcn="billing"]',
        side: "bottom",
        align: "end",
        render: ({ prev, next, stop, index, total }) => (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Sparkles className="size-3.5" />
              </span>
              <span className="text-sm font-medium">Custom render step</span>
              <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">
                {index + 1} / {total}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Any step can pass a custom <code className="rounded bg-muted px-1 py-0.5 text-[11px]">render</code> callback with full control over layout and actions.
            </p>
            <div className="flex items-center justify-between pt-1">
              <Button variant="ghost" size="xs" onClick={stop}>
                Later
              </Button>
              <div className="flex gap-1.5">
                <Button variant="outline" size="xs" onClick={prev}>
                  Back
                </Button>
                <Button size="xs" onClick={next}>
                  Finish
                </Button>
              </div>
            </div>
          </div>
        ),
      },
    ],
    [],
  );

  const handleInvite = () => {
    setInvitedCount((c) => c + 1);
    setInviteEmail("");
  };

  return (
    <TourProvider
      steps={steps}
      container={frameEl}
      padding={8}
      radius={12}
      scrollIntoView={false}
      overlayClick="stop"
      onEnd={(reason) =>
        setStatus(reason === "finished" ? "导览已完成" : "已关闭导览")
      }
    >
      <TourcnInner
        setFrameEl={setFrameEl}
        frameEl={frameEl}
        autoStartRef={autoStartRef}
        inviteEmail={inviteEmail}
        setInviteEmail={setInviteEmail}
        invitedCount={invitedCount}
        onInvite={handleInvite}
        status={status}
      />
    </TourProvider>
  );
}

function TourcnInner({
  setFrameEl,
  frameEl,
  autoStartRef,
  inviteEmail,
  setInviteEmail,
  invitedCount,
  onInvite,
  status,
}: {
  setFrameEl: React.Dispatch<React.SetStateAction<HTMLDivElement | null>>;
  frameEl: HTMLDivElement | null;
  autoStartRef: React.MutableRefObject<boolean>;
  inviteEmail: string;
  setInviteEmail: (v: string) => void;
  invitedCount: number;
  onInvite: () => void;
  status: string;
}) {
  const tour = useTour();

  return (
    <div className="w-full space-y-2.5">
      <TourToolbar
        status={status}
        onRestart={(idx) => tour.start(undefined, idx)}
      />
      <div
        ref={setFrameEl}
        tabIndex={-1}
        className="relative h-[430px] w-full overflow-clip rounded-xl border bg-background outline-none"
      >
        {frameEl && (
          <TourWorkspace
            autoStartRef={autoStartRef}
            inviteEmail={inviteEmail}
            setInviteEmail={setInviteEmail}
            invitedCount={invitedCount}
            onInvite={onInvite}
          />
        )}
      </div>
    </div>
  );
}
