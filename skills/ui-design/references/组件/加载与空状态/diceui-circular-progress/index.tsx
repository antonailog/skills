// 来源：https://www.diceui.com/docs/components/circular-progress | 许可证：MIT（sadmann7/diceui 仓库 LICENSE.md）
// 移植说明：完整保留 Dice UI 基于 @base-ui/react（merge-props / use-render）的五件套组合式无障碍环形进度原语，将 cn 路径指向 @/lib/utils，旋转 keyframes 限定为 .dcp-scope / dcp-spin-around。

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  CircularProgress,
  CircularProgressCombined,
  CircularProgressIndicator,
  CircularProgressRange,
  CircularProgressTrack,
  CircularProgressValueText,
} from "./circular-progress";

const VARIANTS = [
  { key: "interactive", label: "交互与状态演示" },
  { key: "composition", label: "组合原语配方" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function DiceUICircularProgressDemo() {
  const [variant, setVariant] = useState<VariantKey>("interactive");
  const [value, setValue] = useState<number | null>(68);
  const [size, setSize] = useState(76);
  const [thickness, setThickness] = useState(6);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setValue((prev) => {
        const cur = prev ?? 0;
        if (cur >= 100) {
          setPlaying(false);
          return 100;
        }
        return Math.min(100, cur + 5);
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [playing]);

  const replay = () => {
    setValue(0);
    setPlaying(true);
  };

  return (
    <div className="dcp-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[520px] rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        {variant === "interactive" ? (
          <div className="flex flex-col gap-5">
            {/* Stage */}
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-border bg-muted/25 px-4 py-6">
              <div className="flex flex-col items-center gap-2">
                <CircularProgress value={value} size={size} thickness={thickness}>
                  <CircularProgressIndicator>
                    <CircularProgressTrack />
                    <CircularProgressRange />
                  </CircularProgressIndicator>
                  <CircularProgressValueText className={size >= 72 ? "text-base font-semibold" : "text-xs font-medium"} />
                </CircularProgress>
                <span className="text-xs text-muted-foreground">
                  {value === null ? "indeterminate" : value === 100 ? "complete" : "loading"}
                </span>
              </div>

              <div className="h-14 w-px bg-border max-sm:hidden" />

              <div className="flex items-center gap-5">
                <div className="flex flex-col items-center gap-2">
                  <CircularProgressCombined value={null} size={52} thickness={4} />
                  <span className="text-[11px] text-muted-foreground">不定长</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <CircularProgressCombined value={100} size={52} thickness={4} />
                  <span className="text-[11px] text-muted-foreground">完成态</span>
                </div>
              </div>
            </div>

            {/* Preset actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[0, 35, 68, 100].map((v) => (
                  <Button
                    key={v}
                    size="sm"
                    variant={value === v ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => {
                      setPlaying(false);
                      setValue(v);
                    }}
                  >
                    {v}%
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant={value === null ? "default" : "outline"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    setPlaying(false);
                    setValue(null);
                  }}
                >
                  Indeterminate
                </Button>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1 px-2.5 text-xs"
                  onClick={() => {
                    if (value === null || value >= 100) {
                      replay();
                    } else {
                      setPlaying((p) => !p);
                    }
                  }}
                >
                  {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                  {playing ? "暂停" : "自动推进"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  aria-label="重放"
                  onClick={replay}
                >
                  <RotateCcw className="size-3.5" />
                </Button>
              </div>
            </div>

            {/* Sliders for size & thickness */}
            <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                <span className="flex justify-between">
                  <span>直径 size</span>
                  <span className="font-mono text-foreground">{size}px</span>
                </span>
                <input
                  type="range"
                  min={36}
                  max={112}
                  step={4}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full accent-neutral-900 dark:accent-neutral-100"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                <span className="flex justify-between">
                  <span>描边粗细 thickness</span>
                  <span className="font-mono text-foreground">{thickness}px</span>
                </span>
                <input
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={thickness}
                  onChange={(e) => setThickness(Number(e.target.value))}
                  className="w-full accent-neutral-900 dark:accent-neutral-100"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Multi-size */}
            <div>
              <p className="mb-3 text-xs font-medium text-muted-foreground">不同直径与线宽</p>
              <div className="flex flex-wrap items-end justify-around gap-4">
                {[
                  { s: 36, t: 3, v: 42 },
                  { s: 48, t: 4, v: 65 },
                  { s: 64, t: 6, v: 82 },
                  { s: 80, t: 8, v: 100 },
                ].map((item) => (
                  <div key={item.s} className="flex flex-col items-center gap-1.5">
                    <CircularProgress value={item.v} size={item.s} thickness={item.t}>
                      <CircularProgressIndicator>
                        <CircularProgressTrack />
                        <CircularProgressRange />
                      </CircularProgressIndicator>
                      <CircularProgressValueText className={item.s <= 40 ? "text-[10px]" : "text-xs"} />
                    </CircularProgress>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {item.s}px / {item.t}px
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom colors, value text & external value text */}
            <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-border p-3">
                <CircularProgress
                  value={4}
                  max={5}
                  size={60}
                  thickness={5}
                  getValueText={(v, _min, m) => `${v}/${m}`}
                >
                  <CircularProgressIndicator>
                    <CircularProgressTrack className="text-emerald-500/20" />
                    <CircularProgressRange className="text-emerald-600 dark:text-emerald-400" />
                  </CircularProgressIndicator>
                  <CircularProgressValueText className="text-xs font-semibold text-emerald-700 dark:text-emerald-300" />
                </CircularProgress>
                <span className="text-[11px] text-muted-foreground">自定义 getValueText</span>
              </div>

              <div className="flex flex-col items-center gap-2 rounded-xl border border-border p-3">
                <CircularProgress value={74} size={60} thickness={6}>
                  <CircularProgressIndicator>
                    <CircularProgressTrack className="text-amber-500/20" />
                    <CircularProgressRange className="text-amber-500" />
                  </CircularProgressIndicator>
                  <CircularProgressValueText className="text-xs font-semibold" />
                </CircularProgress>
                <span className="text-[11px] text-muted-foreground">自定义轨道配色</span>
              </div>

              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border p-3">
                <CircularProgress value={72} size={44} thickness={4} className="gap-2.5">
                  <CircularProgressIndicator>
                    <CircularProgressTrack />
                    <CircularProgressRange className="text-blue-600 dark:text-blue-400" />
                  </CircularProgressIndicator>
                  <CircularProgressValueText className="static text-xs font-semibold text-foreground" />
                </CircularProgress>
                <span className="text-[11px] text-muted-foreground">外置 ValueText</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
