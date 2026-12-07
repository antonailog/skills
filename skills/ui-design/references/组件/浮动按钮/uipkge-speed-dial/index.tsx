// 来源：https://uipkge.dev/components/speed-dial ｜ 许可证：MIT（uday-a/uipkge-registry LICENSE）
// 移植改动：@radix-ui/react-slot 与 @radix-ui/react-popover 改用统一包 radix-ui；Popover 设为非模态并 portal 至卡片舞台内，定位锚点放至 Trigger 容器以避免卡片内偏移。

import { useState } from "react";
import { Copy, FilePlus, Printer, Share2, Trash2 } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  SpeedDial,
  type SpeedDialAction,
  type SpeedDialDirection,
  type SpeedDialPosition,
  type SpeedDialTrigger,
} from "./speed-dial";

const DIRECTION_TABS = [
  { key: "up", label: "向上 up" },
  { key: "down", label: "向下 down" },
  { key: "left", label: "向左 left" },
  { key: "right", label: "向右 right" },
] as const;

const POSITION_BY_DIR: Record<SpeedDialDirection, SpeedDialPosition> = {
  up: "bottom-right",
  down: "top-right",
  left: "bottom-right",
  right: "bottom-left",
};

export default function UipkgeSpeedDialDemo() {
  const [direction, setDirection] = useState<SpeedDialDirection>("up");
  const [trigger, setTrigger] = useState<SpeedDialTrigger>("click");
  const [closeOnAction, setCloseOnAction] = useState(true);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);

  const actions: SpeedDialAction[] = [
    {
      icon: FilePlus,
      label: "New document",
      handler: () => setLastAction("New document"),
    },
    {
      icon: Copy,
      label: "Copy link",
      handler: () => setLastAction("Copy link"),
    },
    {
      icon: Share2,
      label: "Share",
      handler: () => setLastAction("Share"),
    },
    {
      icon: Printer,
      label: "Print",
      handler: () => setLastAction("Print"),
    },
    {
      icon: Trash2,
      label: "Delete (disabled)",
      disabled: true,
      handler: () => setLastAction("Delete"),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={DIRECTION_TABS}
          value={direction}
          onChange={setDirection}
          ariaLabel="展开方向"
        />
        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() =>
              setTrigger((t) => (t === "click" ? "hover" : "click"))
            }
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 font-medium transition-colors",
              trigger === "hover"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            触发：{trigger === "click" ? "点击" : "悬停"}
          </button>
          <button
            type="button"
            onClick={() => setCloseOnAction((v) => !v)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 font-medium transition-colors",
              closeOnAction
                ? "border-border bg-background text-foreground"
                : "border-border bg-muted text-muted-foreground",
            )}
          >
            点选收起：{closeOnAction ? "开" : "关"}
          </button>
        </div>
      </div>

      <div
        ref={setStageEl}
        className="relative h-[380px] w-full overflow-hidden rounded-xl border bg-background"
      >
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-6 text-center">
          <p className="text-sm font-medium text-foreground">
            {trigger === "click" ? "点击" : "悬停"}角落按钮向{" "}
            <span className="font-mono">{direction}</span> 交错展开
          </p>
          <p className="text-xs text-muted-foreground">
            最后一枚子项为禁用态；点选操作后
            {closeOnAction ? "自动收起" : "保持展开"}
          </p>
          {lastAction && (
            <span className="mt-2 rounded-full border bg-muted px-3 py-1 text-xs font-medium text-foreground">
              已触发：{lastAction}
            </span>
          )}
        </div>

        <SpeedDial
          key={`${direction}-${trigger}`}
          actions={actions}
          direction={direction}
          trigger={trigger}
          closeOnAction={closeOnAction}
          position={POSITION_BY_DIR[direction]}
          absolute
          portalContainer={stageEl}
        />
      </div>
    </div>
  );
}
