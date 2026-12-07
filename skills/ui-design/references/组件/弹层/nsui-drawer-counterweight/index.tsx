// 来源：https://design.helpmarq.com/components/drawer-counterweight（nikolas-sapa/ns-ui）| 许可证：MIT
// 移植说明：原作使用原生 <dialog>.showModal() 进入 top-layer 并固定在视口右侧；为关在候选预览卡片内，改为非模态 <dialog open> + 同级 absolute 遮罩层，去掉 autoFocus 防止抢焦点，完整保留 rAF 双弹簧物理引擎、-0.6x 配重块反向行程、平衡刻度判定及甩动速度覆盖。

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { SashWeight } from "./drawer-counterweight";

const SPECS = [
  { label: "Opening spring", value: "k = 260, ζ ≈ 0.74" },
  { label: "Closing spring", value: "k = 260, ζ ≈ 0.93" },
  { label: "Counterweight ratio", value: "-0.6× drag delta" },
  { label: "Balance tick", value: "50% track travel" },
  { label: "Fling override", value: "> 500 px/s" },
];

export default function NsuiDrawerCounterweightDemo() {
  const [open, setOpen] = useState(false);
  const [layerOpacity, setLayerOpacity] = useState(85);
  const [gridSnap, setGridSnap] = useState(true);

  return (
    <div className="relative flex h-[440px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-background p-5">
      {/* 模拟画布/文档背景，体现侧边检查器抽屉的上下文 */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Canvas Inspector
          </p>
          <p className="text-sm font-semibold text-foreground">
            Sash-window counterweight rail
          </p>
        </div>
        <span className="rounded-sm border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {open ? "Weight: Down (Open)" : "Weight: Up (Closed)"}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <div className="grid w-full max-w-xs grid-cols-3 gap-2 opacity-60">
          <div className="h-14 rounded-md border border-dashed border-border bg-muted/40" />
          <div className="h-14 rounded-md border border-dashed border-border bg-muted/60" />
          <div className="h-14 rounded-md border border-dashed border-border bg-muted/40" />
        </div>

        <SashWeight
          open={open}
          onOpenChange={setOpen}
          trigger={
            <>
              <SlidersHorizontal className="size-3.5" />
              Open inspector
            </>
          }
          title="Layer properties"
          description="Drag the left counterweight rail past the center tick to release and shut, or let go early to spring back."
        >
          <div className="space-y-4">
            <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">Opacity</span>
                <span className="tabular-nums text-muted-foreground">
                  {layerOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={layerOpacity}
                onChange={(e) => setLayerOpacity(Number(e.target.value))}
                aria-label="Layer opacity"
                className="w-full accent-foreground"
              />
              <label className="flex cursor-pointer items-center justify-between pt-1 text-xs text-muted-foreground">
                <span>Snap to 4px grid</span>
                <input
                  type="checkbox"
                  checked={gridSnap}
                  onChange={(e) => setGridSnap(e.target.checked)}
                  className="accent-foreground"
                />
              </label>
            </div>

            <dl className="divide-y divide-border rounded-md border border-border text-xs">
              {SPECS.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                >
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="font-mono text-[11px] text-foreground">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </SashWeight>

        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          打开后按住抽屉最左侧的细长轨道向右拖：铅锤配重块会以 -0.6× 速度向上滑，越过中线刻度松手即弹回关闭。
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
        <span>Zero dependencies · Native &lt;dialog&gt;</span>
        <span className="tabular-nums">Opacity {layerOpacity}% · Grid {gridSnap ? "On" : "Off"}</span>
      </div>
    </div>
  );
}
