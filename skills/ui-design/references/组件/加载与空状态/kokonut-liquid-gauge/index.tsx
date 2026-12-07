// 来源：https://kokonutui.com/r/liquid-gauge.json（演示页 https://kokonutui.com/docs/components/liquid-gauge） | 许可证：MIT（kokonut-labs/kokonutui）
// 移植改动：完整保留原作 LiquidGauge（弹簧液面波浪、上升气泡、双层反色文字裁切、预警阈值、指针拖拽与键盘微调），外层增加快捷水位预设与自动灌水演示按钮方便反复体验。

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Waves } from "lucide-react";
import { Button } from "@/ui/button";
import LiquidGauge from "./liquid-gauge";

const PRESETS = [
  { label: "20%", value: 20 },
  { label: "52%", value: 52 },
  { label: "72%", value: 72 },
  { label: "94% 预警", value: 94 },
] as const;

export default function KokonutLiquidGaugeDemo() {
  const [value, setValue] = useState(72);
  const [pouring, setPouring] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const runPourDemo = () => {
    clearTimers();
    setPouring(true);
    setValue(18);
    timersRef.current.push(
      window.setTimeout(() => setValue(54), 450),
      window.setTimeout(() => setValue(82), 1150),
      window.setTimeout(() => setValue(94), 1900),
      window.setTimeout(() => setPouring(false), 2400)
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {PRESETS.map((preset) => (
          <Button
            key={preset.value}
            type="button"
            size="sm"
            variant={value === preset.value ? "default" : "outline"}
            onClick={() => {
              clearTimers();
              setPouring(false);
              setValue(preset.value);
            }}
          >
            {preset.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={runPourDemo}
          disabled={pouring}
        >
          <Waves className="size-3.5" />
          {pouring ? "灌水中…" : "灌水演示"}
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="重置到 72%"
          onClick={() => {
            clearTimers();
            setPouring(false);
            setValue(72);
          }}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      <LiquidGauge
        value={value}
        onValueChange={(next) => {
          clearTimers();
          setPouring(false);
          setValue(next);
        }}
      />

      <p className="text-center text-xs text-muted-foreground">
        上下拖拽调节水位 · 左右晃动产生波浪 · 划过液面搅动涟漪 · 选中后支持方向键微调
      </p>
    </div>
  );
}
