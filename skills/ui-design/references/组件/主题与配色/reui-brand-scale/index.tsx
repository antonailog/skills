// 来源：https://reui.io/components/color-picker（https://reui.io/r/c-color-picker-14.json + https://reui.io/r/color-picker.json）| 许可证：MIT（keenthemes/reui）
// 移植改动：按本地 @/ui/* 路径自包含内置 ReUI color-picker 原语与 shadcn Card/Field 结构；ColorPicker 弹层通过 portalContainer 挂载到 Demo 框内；保留原作 OKLCH 11 级色阶算法（50–950）与一键复制 CSS 变量，补充点击单格色块复制 HEX、常用品牌基色快选及 CSS 变量实时预览

"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Label } from "@/ui/label";
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerInput,
  ColorPickerSwatch,
  formatColor,
  parseColor,
  type ColorPickerColor,
} from "./color-picker";

function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm",
        className
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("font-semibold leading-none", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  );
}

function Field({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="field"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn("text-sm font-medium leading-none", className)}
      {...props}
    />
  );
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/* Tailwind's blue scale in OKLCH: lightness per step, and chroma relative to
   500. The base color becomes 500 and the curve bends around its lightness. */
const LIGHTNESS = [
  97, 93.2, 88.2, 80.9, 70.7, 62.3, 54.6, 48.8, 42.4, 37.9, 28.2,
];
const CHROMA = [0.07, 0.15, 0.28, 0.47, 0.77, 1, 1.14, 1.14, 0.93, 0.68, 0.43];

function buildScale(base: ColorPickerColor) {
  const oklch = parseColor(formatColor(base, "oklch"));
  if (!oklch) return [];
  const [lightness, chroma, hue] = oklch.channels;
  return STEPS.map((step, index) => {
    const target = LIGHTNESS[index];
    const l =
      index < 5
        ? 100 - ((100 - target) * (100 - lightness)) / (100 - 62.3)
        : (target * lightness) / 62.3;
    const color: ColorPickerColor = {
      space: "oklch",
      channels: [l, chroma * CHROMA[index], hue],
      alpha: 1,
    };
    return { step, value: formatColor(color, "hex") };
  });
}

const BRAND_PRESETS = [
  { name: "Violet", hex: "#7c3aed" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Amber", hex: "#d97706" },
  { name: "Cyan", hex: "#0891b2" },
];

export default function ReuiBrandScaleDemo() {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(
    null
  );
  const [base, setBase] = useState<string | null>("#7c3aed");
  const [copied, setCopied] = useState(false);
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [showCss, setShowCss] = useState(false);

  const parsed = parseColor(base);
  const scale = parsed ? buildScale(parsed) : [];
  const css = scale
    .map(({ step, value }) => `--brand-${step}: ${value};`)
    .join("\n");

  const handleCopySwatch = async (step: number, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedStep(step);
      setTimeout(() => {
        setCopiedStep((prev) => (prev === step ? null : prev));
      }, 1200);
    } catch {
      setCopiedStep(null);
    }
  };

  return (
    <div
      ref={setPortalContainer}
      className="relative flex w-full flex-col items-center gap-3"
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Brand scale</CardTitle>
          <CardDescription>11 shades from one base color.</CardDescription>
          <CardAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!css}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(css);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? (
                <>
                  <CheckIcon className="mr-1 size-3.5 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon className="mr-1 size-3.5" />
                  Copy CSS
                </>
              )}
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-5">
            <Field>
              <FieldLabel htmlFor="reui-brand-base">Base color</FieldLabel>
              <ColorPicker
                id="reui-brand-base"
                value={base}
                portalContainer={portalContainer}
                onValueChange={(next) => {
                  setBase(next);
                  setCopied(false);
                }}
              >
                <ColorPickerInput />
                <ColorPickerContent />
              </ColorPicker>
            </Field>

            <ol className="grid grid-cols-11 gap-1">
              {scale.map(({ step, value }) => {
                const isCopied = copiedStep === step;
                return (
                  <li key={step} className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopySwatch(step, value)}
                      title={`Copy --brand-${step}: ${value}`}
                      aria-label={`Copy shade ${step}, ${value}`}
                      className="group relative w-full cursor-pointer rounded-[4px] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ColorPickerSwatch
                        color={value}
                        aria-label={`${step}, ${value}`}
                        className="h-10 w-full"
                      />
                      {isCopied && (
                        <span className="absolute inset-0 flex items-center justify-center rounded-[4px] bg-black/45 text-[9px] font-medium text-white">
                          ✓
                        </span>
                      )}
                    </button>
                    <span className="text-[0.625rem] text-muted-foreground tabular-nums">
                      {step}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Quick presets + CSS toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <div className="flex items-center gap-1.5">
                {BRAND_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    aria-label={`Use ${preset.name} (${preset.hex})`}
                    title={`${preset.name} ${preset.hex}`}
                    onClick={() => {
                      setBase(preset.hex);
                      setCopied(false);
                    }}
                    className={cn(
                      "h-5 w-5 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110 dark:border-white/20",
                      base?.toLowerCase() === preset.hex &&
                        "ring-2 ring-ring ring-offset-1 ring-offset-background"
                    )}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowCss((v) => !v)}
                className="cursor-pointer text-[11px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {showCss ? "隐藏 CSS 变量" : "查看 CSS 变量"}
              </button>
            </div>

            {showCss && css && (
              <pre className="max-h-36 overflow-auto rounded-lg border bg-muted/50 p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                {css}
              </pre>
            )}

            <span role="status" className="sr-only">
              {copied ? "CSS variables copied" : ""}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
