// 来源：https://caliperui.site/docs/components/wavy-progress | 许可证：MIT（caliperui.site Free parts are MIT）
// 移植说明：零动画库依赖，完整保留 Material 3 Expressive 行进波浪（linear / circular）、完成自动拉直、不定长扫光与 prefers-reduced-motion 降级；CSS 变量与 keyframes 作用域限定为 .cwp-scope / cwp-*。

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { WavyProgress } from "./wavy-progress";

const VARIANTS = [
  { key: "overview", label: "线性 + 环形总览" },
  { key: "linear", label: "线性波浪（Linear）" },
  { key: "circular", label: "环形波浪（Circular）" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function CaliperWavyProgressDemo() {
  const [variant, setVariant] = useState<VariantKey>("overview");
  const [value, setValue] = useState<number>(62);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setValue((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [playing]);

  const replay = () => {
    setValue(0);
    setPlaying(true);
  };

  return (
    <div className="cwp-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[520px] rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        {/* Interactive controls */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {[0, 35, 62, 100].map((p) => (
              <Button
                key={p}
                size="sm"
                variant={value === p ? "default" : "outline"}
                className="h-7 px-2.5 text-xs"
                onClick={() => {
                  setPlaying(false);
                  setValue(p);
                }}
              >
                {p === 100 ? "100% 拉直" : `${p}%`}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="h-7 gap-1 px-2.5 text-xs"
              onClick={() => {
                if (value >= 100) {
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
              aria-label="从头重放"
              onClick={replay}
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </div>

        <label className="mb-6 flex flex-col gap-1.5 text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>拖动调节进度（0–99% 波浪行进，100% 平滑拉直）</span>
            <span className="font-medium text-foreground tabular-nums">{value}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={value}
            onChange={(e) => {
              setPlaying(false);
              setValue(Number(e.target.value));
            }}
            className="w-full accent-neutral-900 dark:accent-neutral-100"
          />
        </label>

        {variant === "overview" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Linear · 行进波浪</span>
                <span>{value >= 100 ? "已完成（拉直）" : "行进中"}</span>
              </div>
              <WavyProgress value={value} label="Linear progress" showValue />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">Linear · 不定长扫动（indeterminate）</span>
              <WavyProgress label="Loading" />
            </div>

            <div className="flex flex-wrap items-center justify-around gap-6 border-t border-border pt-5">
              <div className="flex flex-col items-center gap-2">
                <WavyProgress variant="circular" size={64} value={value} label="Circular progress" showValue />
                <span className="text-xs text-muted-foreground">定长波浪环</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <WavyProgress variant="circular" size={64} label="Indeterminate circular" />
                <span className="text-xs text-muted-foreground">不定长旋转环</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <WavyProgress variant="circular" size={64} value={100} label="Complete circular" showValue />
                <span className="text-xs text-muted-foreground">100% 拉直态</span>
              </div>
            </div>
          </div>
        )}

        {variant === "linear" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">可交互定长波浪</span>
              <WavyProgress value={value} label="Interactive linear" showValue />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">下载中（38%）</span>
              <WavyProgress value={38} label="Downloading" showValue />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">不定长处理态（无 value）</span>
              <WavyProgress label="Processing" />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">已完成自动拉直（100%）</span>
              <WavyProgress value={100} label="Done" showValue />
            </div>
          </div>
        )}

        {variant === "circular" && (
          <div className="flex flex-wrap items-end justify-around gap-6 py-2">
            <div className="flex flex-col items-center gap-2">
              <WavyProgress variant="circular" size={44} value={value} label="Small circular" showValue />
              <span className="text-xs text-muted-foreground">44px</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <WavyProgress variant="circular" size={64} value={value} label="Medium circular" showValue />
              <span className="text-xs text-muted-foreground">64px</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <WavyProgress variant="circular" size={84} value={value} label="Large circular" showValue />
              <span className="text-xs text-muted-foreground">84px</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <WavyProgress variant="circular" size={64} label="Indeterminate ring" />
              <span className="text-xs text-muted-foreground">不定长</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
