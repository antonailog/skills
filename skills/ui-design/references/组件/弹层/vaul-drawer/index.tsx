// 来源：https://vaul.emilkowal.ski & https://ui.shadcn.com/r/styles/new-york-v4/drawer.json | 许可证：MIT（emilkowalski/vaul + shadcn/ui）
// 移植说明：通过 Drawer.Portal container 关在预览卡片内，将 Overlay/Content 的 fixed 改为 absolute，关闭对 document.body 的缩放与样式修改（改为卡片内微缩背景演示），并整合 Move Goal / Snap Points / Nested / Responsive 四个官方交互变体。

import * as React from "react";
import { Minus, Plus, Smartphone, Monitor, Layers, X } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Drawer,
  DrawerNestedRoot,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

const VARIANTS = [
  { key: "goal", label: "基础 · 目标调节" },
  { key: "snap", label: "多档停靠" },
  { key: "nested", label: "嵌套抽屉" },
  { key: "responsive", label: "响应式表单" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const GOAL_DATA = [
  { goal: 400 },
  { goal: 300 },
  { goal: 200 },
  { goal: 300 },
  { goal: 200 },
  { goal: 278 },
  { goal: 189 },
  { goal: 239 },
  { goal: 300 },
  { goal: 200 },
  { goal: 278 },
  { goal: 189 },
  { goal: 349 },
];

const SNAP_POINTS = ["180px", "320px", 1] as const;

function GoalDrawerDemo({
  container,
  onOpenChange,
}: {
  container: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [goal, setGoal] = React.useState(350);
  const [savedGoal, setSavedGoal] = React.useState<number | null>(null);

  const handleOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange(next);
  };

  function adjust(delta: number) {
    setGoal((g) => Math.max(200, Math.min(400, g + delta)));
  }

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Daily Activity
        </p>
        <p className="text-2xl font-bold tracking-tight tabular-nums">
          {savedGoal ?? goal}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            kcal/day
          </span>
        </p>
      </div>
      <Drawer open={open} onOpenChange={handleOpen} container={container}>
        <DrawerTrigger asChild>
          <Button variant="outline">Open Drawer</Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm">
            <DrawerHeader className="pb-2">
              <DrawerTitle>Move Goal</DrawerTitle>
              <DrawerDescription>
                Set your daily activity goal. Drag down to dismiss.
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4 pb-0">
              <div className="flex items-center justify-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 shrink-0 rounded-full"
                  onClick={() => adjust(-10)}
                  disabled={goal <= 200}
                >
                  <Minus className="size-4" />
                  <span className="sr-only">Decrease</span>
                </Button>
                <div className="flex-1 text-center">
                  <div className="text-6xl font-bold tracking-tighter tabular-nums">
                    {goal}
                  </div>
                  <div className="text-[0.70rem] text-muted-foreground uppercase">
                    Calories/day
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 shrink-0 rounded-full"
                  onClick={() => adjust(10)}
                  disabled={goal >= 400}
                >
                  <Plus className="size-4" />
                  <span className="sr-only">Increase</span>
                </Button>
              </div>
              <div className="mt-2 h-[96px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={GOAL_DATA}>
                    <Bar
                      dataKey="goal"
                      radius={[3, 3, 0, 0]}
                      style={{
                        fill: "var(--foreground)",
                        opacity: 0.9,
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <DrawerFooter className="pt-3">
              <Button
                onClick={() => {
                  setSavedGoal(goal);
                  handleOpen(false);
                }}
              >
                Submit
              </Button>
              <DrawerClose asChild>
                <Button variant="outline">Cancel</Button>
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
      <p className="text-xs text-muted-foreground">
        打开时背景微缩后退，顶部手柄支持向下拖拽关闭
      </p>
    </div>
  );
}

function SnapDrawerDemo({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState(false);
  const [snap, setSnap] = React.useState<number | string | null>(SNAP_POINTS[0]);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-xs text-muted-foreground">
        三档停靠：180px（半窥） / 320px（中屏） / 100%（全展开）
      </p>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSnap(SNAP_POINTS[0]);
        }}
        container={container}
        snapPoints={[...SNAP_POINTS]}
        activeSnapPoint={snap}
        setActiveSnapPoint={setSnap}
        fadeFromIndex={1}
      >
        <DrawerTrigger asChild>
          <Button variant="outline">Open Snap Drawer</Button>
        </DrawerTrigger>
        <DrawerContent className="h-full max-h-[94%]">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col overflow-hidden">
            <DrawerHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <DrawerTitle>Snap Points</DrawerTitle>
                <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  档位：{snap === 1 ? "100%" : String(snap ?? "-")}
                </span>
              </div>
              <DrawerDescription>
                向上/向下拖动抽屉，或点击下方按钮在停靠点间切换。
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex items-center justify-center gap-1.5 px-4 pb-3">
              {SNAP_POINTS.map((p) => (
                <Button
                  key={String(p)}
                  size="xs"
                  variant={snap === p ? "default" : "outline"}
                  onClick={() => setSnap(p)}
                >
                  {p === 1 ? "Full" : p}
                </Button>
              ))}
            </div>
            <div
              className={cn(
                "flex-1 space-y-2.5 px-4 pb-6",
                snap === 1 ? "overflow-y-auto" : "overflow-hidden",
              )}
            >
              {[
                { title: "Physics-based damping", desc: "Overscroll resistance & velocity flick to dismiss" },
                { title: "Fade-from-index overlay", desc: "Backdrop fades in cleanly from the second snap point" },
                { title: "Scroll handoff", desc: "Content scrolls smoothly once expanded to the top snap point" },
                { title: "Keyboard & screen reader", desc: "Built on Radix Dialog primitives with Escape support" },
                { title: "Touch & pointer ready", desc: "Works with both mouse drag and mobile touch gestures" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border bg-muted/40 p-3 text-left"
                >
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function NestedDrawerDemo({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-xs text-muted-foreground">
        在抽屉内再打开子抽屉，父抽屉自动后缩并露顶边
      </p>
      <Drawer open={open} onOpenChange={setOpen} container={container}>
        <DrawerTrigger asChild>
          <Button variant="outline">
            <Layers className="size-4" />
            Open Nested Drawer
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-[340px]">
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
            <DrawerHeader>
              <DrawerTitle>Drawer for React</DrawerTitle>
              <DrawerDescription>
                Vaul supports nested drawers out of the box. Open a second layer
                below to see the parent step back.
              </DrawerDescription>
            </DrawerHeader>
            <div className="mt-auto px-4 pb-5 flex flex-col gap-2">
              <DrawerNestedRoot container={container}>
                <DrawerTrigger asChild>
                  <Button>Open Second Drawer</Button>
                </DrawerTrigger>
                <DrawerContent className="h-[290px]">
                  <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
                    <DrawerHeader>
                      <DrawerTitle>Nested Layer</DrawerTitle>
                      <DrawerDescription>
                        Drag this drawer down or click close to reveal the parent
                        drawer cleanly underneath.
                      </DrawerDescription>
                    </DrawerHeader>
                    <div className="px-4 py-2">
                      <div className="rounded-lg border bg-muted/50 p-3 text-xs text-muted-foreground">
                        Nested drawers preserve independent drag gestures and
                        automatic stacking displacement.
                      </div>
                    </div>
                    <DrawerFooter>
                      <DrawerClose asChild>
                        <Button variant="outline">Close Nested</Button>
                      </DrawerClose>
                    </DrawerFooter>
                  </div>
                </DrawerContent>
              </DrawerNestedRoot>
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function ResponsiveDrawerDemo({ container }: { container: HTMLElement | null }) {
  const [mode, setMode] = React.useState<"mobile" | "desktop">("mobile");
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("shadcn@example.com");
  const [username, setUsername] = React.useState("@shadcn");
  const [savedNotice, setSavedNotice] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const form = (
    <form onSubmit={handleSubmit} className="grid items-start gap-4">
      <div className="grid gap-2">
        <Label htmlFor="vaul-email">Email</Label>
        <Input
          type="email"
          id="vaul-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="vaul-username">Username</Label>
        <Input
          id="vaul-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <Button type="submit">Save changes</Button>
    </form>
  );

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="inline-flex rounded-lg border bg-muted/60 p-0.5 text-xs">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setMode("mobile");
          }}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
            mode === "mobile"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Smartphone className="size-3.5" />
          窄屏（Drawer）
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setMode("desktop");
          }}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
            mode === "desktop"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Monitor className="size-3.5" />
          桌面（Dialog）
        </button>
      </div>

      {mode === "mobile" ? (
        <Drawer open={open} onOpenChange={setOpen} container={container}>
          <DrawerTrigger asChild>
            <Button variant="outline">Edit Profile</Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="mx-auto w-full max-w-sm">
              <DrawerHeader className="text-left">
                <DrawerTitle>Edit profile</DrawerTitle>
                <DrawerDescription>
                  Make changes to your profile here. Click save when you&apos;re
                  done.
                </DrawerDescription>
              </DrawerHeader>
              <div className="px-4">{form}</div>
              <DrawerFooter className="pt-2">
                <DrawerClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <>
          <Button variant="outline" onClick={() => setOpen(true)}>
            Edit Profile
          </Button>
          {open && (
            <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
              <div
                aria-hidden
                className="absolute inset-0 bg-black/50 animate-in fade-in-0"
                onClick={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-label="Edit profile"
                className="relative z-10 grid w-full max-w-[380px] gap-4 rounded-lg border bg-background p-5 text-left shadow-lg animate-in fade-in-0 zoom-in-95"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-3.5 right-3.5 cursor-pointer rounded-xs p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
                <div className="flex flex-col gap-1">
                  <h4 className="text-base font-semibold leading-none">
                    Edit profile
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Make changes to your profile here. Click save when
                    you&apos;re done.
                  </p>
                </div>
                {form}
              </div>
            </div>
          )}
        </>
      )}

      {savedNotice && (
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          已保存：{username}
        </span>
      )}
    </div>
  );
}

export default function VaulDrawerDemo() {
  const [variant, setVariant] = React.useState<VariantKey>("goal");
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  const [scaled, setScaled] = React.useState(false);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setScaled(false);
            setVariant(next);
          }}
        />
      </div>

      {/* 卡片内隔离舞台：模拟 shouldScaleBackground 暗底 + 框内绝对定位 Portal 容器 */}
      <div
        ref={setContainer}
        className="relative h-[450px] w-full overflow-hidden rounded-xl border bg-neutral-950/90 dark:bg-black"
      >
        <div
          className={cn(
            "flex h-full w-full flex-col items-center justify-center bg-background p-6 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
            scaled && "origin-top scale-[0.94] translate-y-2 rounded-xl opacity-90",
          )}
        >
          {variant === "goal" && (
            <GoalDrawerDemo container={container} onOpenChange={setScaled} />
          )}
          {variant === "snap" && <SnapDrawerDemo container={container} />}
          {variant === "nested" && <NestedDrawerDemo container={container} />}
          {variant === "responsive" && (
            <ResponsiveDrawerDemo container={container} />
          )}
        </div>
      </div>
    </div>
  );
}
