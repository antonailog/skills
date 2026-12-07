// 来源: https://shadcnspace.com/components/slider | 许可证: MIT (shadcnspace/shadcnspace, Copyright (c) 2026 Shadcn Space)
// 移植说明: 完整保留原作 slider-02 悬停幽灵预览条与五档情绪滑块逻辑；因项目 src/ui 未包含 slider，同目录内置基于 radix-ui 的标准 shadcn Slider

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Slider } from "./slider";

const emojis = ["😡", "🙁", "😐", "🙂", "😍"];
const labels = ["Awful", "Poor", "Okay", "Good", "Amazing"];

const min = 1;
const max = 5;
const step = 1;

export default function ShadcnspaceEmojiSliderDemo() {
  const [value, setValue] = useState(3);
  const [preview, setPreview] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const toPct = (v: number) => ((v - min) / (max - min)) * 100;

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = ((e.clientX - rect.left) / rect.width) * (max - min) + min;
    setPreview(Math.max(min, Math.min(max, Math.round((raw - min) / step) * step + min)));
  };

  const valuePct = toPct(value);
  const previewPct = preview !== null ? toPct(preview) : null;
  const active = preview ?? value;

  return (
    <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-xs">
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Experience</span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className={cn(preview !== null && preview !== value && "opacity-75")}>
              {emojis[active - 1]} {labels[active - 1]}
            </span>
          </span>
        </div>
        <div
          ref={rootRef}
          className={cn("relative w-full py-1")}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setPreview(null)}
        >
          <Slider
            aria-label="Experience rating"
            value={[value]}
            onValueChange={(v) => {
              const val = Array.isArray(v) ? v[0] : v;
              if (typeof val === "number") setValue(val);
            }}
            min={min}
            max={max}
            step={step}
            className="cursor-pointer **:data-[slot='slider-track']:h-2! **:data-[slot='slider-thumb']:z-2"
          />
          {previewPct !== null && (
            <div
              className="pointer-events-none absolute top-1/2 z-1 h-2 -translate-y-1/2 rounded-full bg-primary/30 transition-[left,width] duration-75"
              style={{
                left: `${Math.min(valuePct, previewPct)}%`,
                width: `${Math.abs(previewPct - valuePct)}%`,
              }}
            />
          )}
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground/80">
          {labels.map((l, idx) => (
            <button
              key={l}
              type="button"
              onClick={() => setValue(idx + 1)}
              className={cn(
                "cursor-pointer transition-colors hover:text-foreground",
                value === idx + 1 && "font-medium text-foreground",
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
