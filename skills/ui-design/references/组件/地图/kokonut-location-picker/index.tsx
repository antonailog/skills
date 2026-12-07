// 来源: https://kokonutui.com/docs/components/location-picker (https://kokonutui.com/r/location-picker.json) | 许可证: MIT (kokonut-labs/kokonutui)
// 移植调整: 原封不动保留 674 行纯 React + Motion 拖动选点与路边吸附物理逻辑，放进 560px 迷你应用框并附带确认状态与重置按钮。

import { useState } from "react";
import { MapPin, RotateCcw } from "lucide-react";
import LocationPicker from "./location-picker";

export default function KokonutLocationPickerDemo() {
  const [mountKey, setMountKey] = useState(0);
  const [lastConfirmed, setLastConfirmed] = useState<{
    address: string;
    x: number;
    y: number;
  } | null>(null);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="size-3.5 text-foreground" />
          <span>拖动、点击底图或使用方向键移动大头针，松手自动吸附最近路边</span>
        </div>
        <div className="flex items-center gap-2">
          {lastConfirmed && (
            <span className="hidden rounded-full border bg-background px-2.5 py-0.5 font-mono text-[11px] text-foreground sm:inline-flex">
              已确认：{lastConfirmed.address} ({Math.round(lastConfirmed.x)},{" "}
              {Math.round(lastConfirmed.y)})
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setLastConfirmed(null);
              setMountKey((k) => k + 1);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重置
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-muted/20 p-6">
        <LocationPicker
          key={mountKey}
          onConfirm={(pickup) => setLastConfirmed(pickup)}
        />
      </div>
    </div>
  );
}
