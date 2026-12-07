// 来源：https://reui.io/components/color-picker | 许可证：MIT（keenthemes/reui）
// 移植说明：完整保留自研 OKLCH/HSB/HSL/RGB/HEX 色彩转换引擎与全部原语；将 Base UI 的 render prop 适配为宿主 Radix Popover/DropdownMenu 的 asChild，并用 lucide-react 替换文档 IconPlaceholder，汇集环形色轮（c-color-picker-8）、完整取色器与 OKLCH --primary 调参（c-color-picker-6）三个变体

import { useState, type CSSProperties } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/input-group";
import { Label } from "@/ui/label";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelInput,
  ColorPickerContent,
  ColorPickerCopy,
  ColorPickerFields,
  ColorPickerInput,
  ColorPickerPanel,
  ColorPickerSlider,
  ColorPickerTrigger,
  ColorPickerWheel,
  getForegroundColor,
  isColorInSrgb,
  parseColor,
} from "./color-picker";

const VARIANTS = [
  { key: "wheel", label: "环形色轮" },
  { key: "full", label: "完整面板与弹层" },
  { key: "oklch", label: "OKLCH Token 调参" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const OKLCH_CHANNELS = [
  { channel: "lightness", short: "L" },
  { channel: "chroma", short: "C" },
  { channel: "hue", short: "H" },
] as const;

const PRESET_SWATCHES = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#18181b",
];

function HueWheelVariant() {
  const [value, setValue] = useState<string | null>("#f43f5e");

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
      <div className="flex flex-col items-center gap-5">
        <ColorPicker value={value} onValueChange={setValue} aria-label="Brush">
          <ColorPickerWheel className="size-56">
            <ColorPickerArea className="size-full" />
          </ColorPickerWheel>
          <ColorPickerFields
            formats={["hex", "rgb", "hsl", "hsb", "oklch"]}
            className="w-64"
          />
        </ColorPicker>
      </div>
    </div>
  );
}

function FullPickerVariant() {
  const [value, setValue] = useState<string | null>("#6366f1");
  const [popoverValue, setPopoverValue] = useState<string | null>("#10b981");
  const [hostEl, setHostEl] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setHostEl} className="relative flex w-full flex-col items-center gap-5">
      <div className="flex w-full max-w-md flex-wrap items-center justify-center gap-3">
        <div className="w-44">
          <ColorPicker
            value={popoverValue}
            onValueChange={setPopoverValue}
            alpha
            swatches={PRESET_SWATCHES}
            portalContainer={hostEl}
            aria-label="Button trigger color"
          >
            <ColorPickerTrigger className="w-full" />
            <ColorPickerContent align="start" />
          </ColorPicker>
        </div>
        <div className="w-48">
          <ColorPicker
            value={value}
            onValueChange={setValue}
            alpha
            swatches={PRESET_SWATCHES}
            portalContainer={hostEl}
            aria-label="Editable input color"
          >
            <ColorPickerInput />
            <ColorPickerContent align="end" />
          </ColorPicker>
        </div>
      </div>

      <div className="w-full max-w-xs rounded-xl border border-border bg-card p-4 shadow-xs">
        <ColorPicker
          value={value}
          onValueChange={setValue}
          alpha
          swatches={PRESET_SWATCHES}
          aria-label="Inline color panel"
        >
          <ColorPickerPanel />
        </ColorPicker>
      </div>
    </div>
  );
}

function OklchTokenVariant() {
  const [primary, setPrimary] = useState<string | null>("oklch(62.3% 0.214 259.815)");
  const color = parseColor(primary);
  const foreground = color ? getForegroundColor(color) : null;
  const theme =
    primary && foreground
      ? ({
          "--primary": primary,
          "--primary-foreground": foreground,
        } as CSSProperties)
      : undefined;

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xs">
      <div className="mb-4 space-y-1">
        <h4 className="text-sm font-semibold text-card-foreground">Primary color</h4>
        <p className="text-xs text-muted-foreground">
          Tune the --primary token in OKLCH, the format shadcn and Tailwind v4 themes use.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <ColorPicker
          value={primary}
          onValueChange={setPrimary}
          format="oklch"
          aria-label="Primary color"
        >
          <div className="grid gap-3">
            {OKLCH_CHANNELS.map(({ channel, short }) => (
              <div
                key={channel}
                className="grid grid-cols-[1rem_1fr_4.75rem] items-center gap-3"
              >
                <span aria-hidden="true" className="text-xs font-medium text-muted-foreground">
                  {short}
                </span>
                <ColorPickerSlider channel={channel} colorSpace="oklch" />
                <InputGroup>
                  <ColorPickerChannelInput channel={channel} colorSpace="oklch" />
                </InputGroup>
              </div>
            ))}
          </div>
          <InputGroup className="mt-3">
            <InputGroupInput
              readOnly
              value={`--primary: ${primary ?? "none"};`}
              aria-label="CSS variable"
              className="font-mono text-xs"
            />
            <InputGroupAddon align="inline-end">
              <ColorPickerCopy size="icon-xs" />
            </InputGroupAddon>
          </InputGroup>
        </ColorPicker>

        <div className="flex flex-wrap items-center gap-3" style={theme}>
          <Button>Save changes</Button>
          <Badge>New</Badge>
          <div className="flex items-center gap-2">
            <Checkbox id="reui-primary-notify" defaultChecked />
            <Label htmlFor="reui-primary-notify">Notify team</Label>
          </div>
          {color && !isColorInSrgb(color) && (
            <Badge
              variant="outline"
              className="ms-auto border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            >
              Outside sRGB
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReuiColorPickerDemo() {
  const [variant, setVariant] = useState<Variant>("wheel");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "wheel" && <HueWheelVariant />}
      {variant === "full" && <FullPickerVariant />}
      {variant === "oklch" && <OklchTokenVariant />}
    </div>
  );
}
