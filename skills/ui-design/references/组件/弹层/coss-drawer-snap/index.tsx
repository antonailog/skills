// 来源：https://coss.com/ui/docs/components/drawer（cosscom/ui）| 许可证：MIT
// 移植说明：通过 DrawerContext 向下透传 container 给 Base UI DrawerPortal，将 Backdrop/Viewport/SwipeArea 的 fixed 改为 absolute 关在预览卡片内；用 Base UI ScrollArea 实现带边缘渐隐的 DrawerPanel；集合官方 p-drawer-9（多档停靠）、p-drawer-7（三层嵌套）、p-drawer-1 + inset/四方向、p-drawer-12（响应式表单）四个变体。

import * as React from "react";
import { Monitor, Smartphone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

const VARIANTS = [
  { key: "snap", label: "多档停靠" },
  { key: "nested", label: "嵌套叠压" },
  { key: "inset", label: "悬浮 Inset · 四方向" },
  { key: "responsive", label: "响应式表单" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const SNAP_POINTS = ["210px", 1] as const;

function SnapParticle({ container }: { container: HTMLElement | null }) {
  const [snapPoint, setSnapPoint] = React.useState<
    (typeof SNAP_POINTS)[number] | null
  >(SNAP_POINTS[0]);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-xs text-muted-foreground">
        Base UI 原生手势停靠：210px 半窥 ↔ 全高，拖动时遮罩按进度同步淡出
      </p>
      <Drawer
        container={container}
        onSnapPointChange={(point) =>
          setSnapPoint(point as (typeof SNAP_POINTS)[number] | null)
        }
        position="bottom"
        snapPoint={snapPoint}
        snapPoints={[...SNAP_POINTS]}
        snapToSequentialPoints
      >
        <DrawerTrigger render={<Button variant="outline" />}>
          With snap points
        </DrawerTrigger>
        <DrawerPopup showBar>
          <DrawerHeader>
            <div className="flex items-center justify-between gap-2">
              <DrawerTitle>Snap Points</DrawerTitle>
              <div className="flex items-center gap-1">
                {SNAP_POINTS.map((p) => (
                  <Button
                    key={String(p)}
                    size="xs"
                    variant={snapPoint === p ? "default" : "outline"}
                    onClick={() => setSnapPoint(p)}
                  >
                    {p === 1 ? "Full" : "Peek"}
                  </Button>
                ))}
              </div>
            </div>
            <DrawerDescription>
              Drag the drawer to snap between a compact peek and full-height
              view.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerPanel>
            <div className="flex flex-col gap-2">
              {Array.from({ length: 14 }, (_, i) => (
                <div
                  className="flex h-11 shrink-0 items-center justify-between rounded-xl border bg-muted/60 px-3.5 text-xs text-muted-foreground"
                  key={`box-${i}`}
                >
                  <span className="font-medium text-foreground">
                    Activity item #{i + 1}
                  </span>
                  <span>Snap · Base UI</span>
                </div>
              ))}
            </div>
          </DrawerPanel>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

function NestedParticle({ container }: { container: HTMLElement | null }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-xs text-muted-foreground">
        三层嵌套抽屉（p-drawer-7）：子层滑入时父层按 --nested-drawers 自动缩退变暗
      </p>
      <Drawer container={container}>
        <DrawerTrigger render={<Button variant="outline" />}>
          Nested drawers
        </DrawerTrigger>
        <DrawerPopup showBar>
          <DrawerHeader className="text-center">
            <DrawerTitle>First step</DrawerTitle>
            <DrawerDescription>
              This is the first step. Tap the button below to continue to the
              next screen.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter
            className="justify-center sm:justify-center"
            variant="bare"
          >
            <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
            <Drawer container={container}>
              <DrawerTrigger render={<Button variant="outline" />}>
                Continue
              </DrawerTrigger>
              <DrawerPopup showBar>
                <DrawerHeader className="text-center">
                  <DrawerTitle>Second step</DrawerTitle>
                  <DrawerDescription>
                    You&apos;ve reached the second step. Tap the button below to
                    continue to the next screen.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel>
                  <div className="flex justify-center">
                    <div className="flex size-32 shrink-0 items-center justify-center rounded-xl border bg-muted text-xs text-muted-foreground">
                      Step 2 preview
                    </div>
                  </div>
                </DrawerPanel>
                <DrawerFooter
                  className="justify-center sm:justify-center"
                  variant="bare"
                >
                  <DrawerClose render={<Button variant="ghost" />}>
                    Back
                  </DrawerClose>
                  <Drawer container={container}>
                    <DrawerTrigger render={<Button variant="outline" />}>
                      Continue
                    </DrawerTrigger>
                    <DrawerPopup showBar>
                      <DrawerHeader className="text-center">
                        <DrawerTitle>Third step</DrawerTitle>
                        <DrawerDescription>
                          You&apos;ve reached the final step. You can close this
                          drawer or go back.
                        </DrawerDescription>
                      </DrawerHeader>
                      <DrawerPanel>
                        <div className="flex justify-center">
                          <div className="flex size-24 shrink-0 items-center justify-center rounded-full border bg-muted text-xs text-muted-foreground">
                            Done
                          </div>
                        </div>
                      </DrawerPanel>
                      <DrawerFooter
                        className="justify-center sm:justify-center"
                        variant="bare"
                      >
                        <DrawerClose render={<Button variant="outline" />}>
                          Close
                        </DrawerClose>
                      </DrawerFooter>
                    </DrawerPopup>
                  </Drawer>
                </DrawerFooter>
              </DrawerPopup>
            </Drawer>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

function InsetDirectionParticle({
  container,
}: {
  container: HTMLElement | null;
}) {
  const [position, setPosition] = React.useState<
    "bottom" | "right" | "left" | "top"
  >("bottom");
  const [styleVariant, setStyleVariant] = React.useState<"inset" | "default">(
    "inset",
  );

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(["bottom", "right", "left", "top"] as const).map((pos) => (
          <Button
            key={pos}
            size="xs"
            variant={position === pos ? "default" : "outline"}
            onClick={() => setPosition(pos)}
          >
            {pos}
          </Button>
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        {(["inset", "default"] as const).map((v) => (
          <Button
            key={v}
            size="xs"
            variant={styleVariant === v ? "secondary" : "ghost"}
            onClick={() => setStyleVariant(v)}
          >
            {v === "inset" ? "悬浮 Inset" : "贴边 Default"}
          </Button>
        ))}
      </div>

      <Drawer container={container} position={position}>
        <DrawerTrigger render={<Button variant="outline" />}>
          Open {position} drawer ({styleVariant})
        </DrawerTrigger>
        <DrawerPopup showBar variant={styleVariant}>
          <DrawerHeader className="text-center">
            <DrawerTitle>Notifications</DrawerTitle>
            <DrawerDescription>
              Position: <code>{position}</code> · Variant:{" "}
              <code>{styleVariant}</code>. Swipe toward the edge to dismiss.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter
            className="justify-center sm:justify-center"
            variant="bare"
          >
            <DrawerClose render={<Button variant="outline" />}>
              Close
            </DrawerClose>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

function ResponsiveParticle({ container }: { container: HTMLElement | null }) {
  const [mode, setMode] = React.useState<"mobile" | "desktop">("mobile");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [name, setName] = React.useState("Margaret Welsh");
  const [username, setUsername] = React.useState("@maggie.welsh");
  const [saved, setSaved] = React.useState(false);

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    setDialogOpen(false);
    setDrawerOpen(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const fields = (
    <>
      <div className="grid gap-1.5 text-left">
        <Label htmlFor="coss-name">Name</Label>
        <Input
          id="coss-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="grid gap-1.5 text-left">
        <Label htmlFor="coss-username">Username</Label>
        <Input
          id="coss-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
    </>
  );

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="inline-flex rounded-lg border bg-muted/60 p-0.5 text-xs">
        <button
          type="button"
          onClick={() => {
            setDialogOpen(false);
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
          移动端（Drawer）
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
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
          桌面端（Dialog）
        </button>
      </div>

      {mode === "mobile" ? (
        <Drawer
          container={container}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
        >
          <DrawerTrigger render={<Button variant="outline" />}>
            Open
          </DrawerTrigger>
          <DrawerPopup showBar>
            <DrawerHeader>
              <DrawerTitle>Edit profile</DrawerTitle>
              <DrawerDescription>
                Make changes to your profile here. Click save when you&apos;re
                done.
              </DrawerDescription>
            </DrawerHeader>
            <form className="contents" onSubmit={onSave}>
              <DrawerPanel className="grid gap-4">
                {fields}
                <div className="flex flex-col-reverse gap-2 pt-1">
                  <DrawerClose render={<Button variant="ghost" />}>
                    Cancel
                  </DrawerClose>
                  <Button type="submit">Save</Button>
                </div>
              </DrawerPanel>
            </form>
          </DrawerPopup>
        </Drawer>
      ) : (
        <>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Open
          </Button>
          {dialogOpen && (
            <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
              <div
                aria-hidden
                className="absolute inset-0 bg-black/32 backdrop-blur-sm animate-in fade-in-0"
                onClick={() => setDialogOpen(false)}
              />
              <div
                role="dialog"
                aria-label="Edit profile"
                className="relative z-10 flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setDialogOpen(false)}
                  className="absolute end-3 top-3 cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
                <div className="flex flex-col gap-1.5 p-5 pb-3 text-left">
                  <h4 className="font-semibold text-lg leading-none">
                    Edit profile
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Make changes to your profile here. Click save when
                    you&apos;re done.
                  </p>
                </div>
                <form className="contents" onSubmit={onSave}>
                  <div className="grid gap-4 px-5 pb-5">{fields}</div>
                  <div className="flex justify-end gap-2 border-t bg-muted/72 px-5 py-3.5">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Save</Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {saved && (
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          Saved: {name} ({username})
        </span>
      )}
    </div>
  );
}

export default function CossDrawerSnapDemo() {
  const [variant, setVariant] = React.useState<VariantKey>("snap");
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div
        ref={setContainer}
        className="relative flex h-[460px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-background p-6"
      >
        {variant === "snap" && <SnapParticle container={container} />}
        {variant === "nested" && <NestedParticle container={container} />}
        {variant === "inset" && (
          <InsetDirectionParticle container={container} />
        )}
        {variant === "responsive" && (
          <ResponsiveParticle container={container} />
        )}
      </div>
    </div>
  );
}
