// 来源：https://beui.dev/components/motion/color-picker | 许可证：MIT（starc007/ui-components）
// 移植说明：完整保留原作芯片变形展开 2D 画布（layoutId morph）、拖拽浮起摆锤放大镜（Loupe）、弧线跃迁预设环与 HEX/RGB/HSL 通道编辑；提供变形弹层与内联面板两种演示

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerChannels,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerHexInput,
  ColorPickerHue,
  ColorPickerPreset,
  ColorPickerPresets,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "./color-picker";

const VARIANTS = [
  { key: "popover", label: "变形弹层" },
  { key: "inline", label: "内联面板（含放大镜）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS = [
  "#3478f6",
  "#6366f1",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#10b981",
  "#06b6d4",
] as const;

export default function BeuiColorPickerDemo() {
  const [variant, setVariant] = useState<Variant>("popover");
  const [color, setColor] = useState("#3478f6");
  const [channelFormat, setChannelFormat] = useState<"rgb" | "hsl">("rgb");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "popover" ? (
        <div className="flex min-h-[430px] w-full flex-col items-center justify-start gap-4 pt-3">
          <p className="text-xs text-muted-foreground">
            点击下方色块芯片观察原位变形展开，拖动画布或滑块查看浮起放大镜
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ColorPicker value={color} onValueChange={setColor} aria-label="Accent color">
              <ColorPickerTrigger />
              <ColorPickerContent>
                <ColorPickerArea />
                <div className="flex flex-col gap-2.5">
                  <ColorPickerHue />
                  <ColorPickerAlpha />
                </div>
                <div className="flex items-center gap-2">
                  <ColorPickerHexInput />
                  <ColorPickerEyeDropper />
                </div>
                <ColorPickerPresets>
                  {PRESETS.map((hex) => (
                    <ColorPickerPreset key={hex} value={hex} />
                  ))}
                </ColorPickerPresets>
              </ColorPickerContent>
            </ColorPicker>

            <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-4 rounded-md ring-1 ring-black/10"
                style={{ backgroundColor: color }}
              />
              <span>实时色值：</span>
              <span className="font-mono font-medium text-foreground uppercase">{color}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center justify-center pt-2">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <ColorPicker value={color} onValueChange={setColor} aria-label="Inline color picker">
              <ColorPickerArea />
              <div className="flex flex-col gap-2.5">
                <ColorPickerHue />
                <ColorPickerAlpha />
              </div>
              <div className="flex items-center gap-2">
                <ColorPickerSwatch />
                <ColorPickerHexInput />
                <ColorPickerEyeDropper />
              </div>
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => setChannelFormat((f) => (f === "rgb" ? "hsl" : "rgb"))}
                  className="h-9 shrink-0 cursor-pointer rounded-lg border border-border bg-background px-2.5 font-mono text-xs font-medium text-muted-foreground uppercase transition-colors hover:text-foreground"
                >
                  {channelFormat}
                </button>
                <ColorPickerChannels format={channelFormat} />
              </div>
              <ColorPickerPresets>
                {PRESETS.map((hex) => (
                  <ColorPickerPreset key={hex} value={hex} />
                ))}
              </ColorPickerPresets>
            </ColorPicker>
          </div>
        </div>
      )}
    </div>
  );
}
