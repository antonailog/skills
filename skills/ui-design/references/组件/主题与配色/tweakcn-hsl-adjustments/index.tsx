// 来源：https://tweakcn.com/editor/theme（jnsahaj/tweakcn）| 许可证：Apache-2.0
// 移植改动：剥离 zustand useEditorStore 改为组件内本地 state 与 checkpoint 基准色；补充本地 Radix Slider 原语；保留全部 15 个 HSL 预设双色预览按钮、展开/收起切换、Hue/Saturation/Lightness 三条滑块+数值输入联动及一键重置，并附带实时语义 Token 色卡与迷你界面预览

"use client";

// @ts-expect-error -- culori does not bundle TypeScript declarations (@types/culori not installed)
import { converter, formatHex } from "culori";

type Hsl = {
  mode: "hsl";
  h?: number;
  s?: number;
  l?: number;
};
import { ChevronDown, Moon, RotateCcw, Sun } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { Slider } from "./slider";

type HslAdjustments = {
  hueShift: number;
  saturationScale: number;
  lightnessScale: number;
};

type TokenPalette = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  "accent-foreground": string;
  destructive: string;
  "destructive-foreground": string;
  border: string;
};

type BaseThemeOption = {
  id: string;
  label: string;
  light: TokenPalette;
  dark: TokenPalette;
};

const BASE_THEMES: BaseThemeOption[] = [
  {
    id: "violet-bloom",
    label: "Violet Bloom",
    light: {
      background: "#fdfdfd",
      foreground: "#141418",
      card: "#ffffff",
      "card-foreground": "#141418",
      primary: "#7033ff",
      "primary-foreground": "#ffffff",
      secondary: "#edf0f4",
      "secondary-foreground": "#1c1d24",
      muted: "#f5f5f5",
      "muted-foreground": "#525252",
      accent: "#e2ebff",
      "accent-foreground": "#1e69dc",
      destructive: "#e54b4f",
      "destructive-foreground": "#ffffff",
      border: "#e7e7ee",
    },
    dark: {
      background: "#1a1b1e",
      foreground: "#f0f0f0",
      card: "#222327",
      "card-foreground": "#f0f0f0",
      primary: "#8c5cff",
      "primary-foreground": "#ffffff",
      secondary: "#2a2c33",
      "secondary-foreground": "#f0f0f0",
      muted: "#2a2c33",
      "muted-foreground": "#a0a0a0",
      accent: "#1e293b",
      "accent-foreground": "#79c0ff",
      destructive: "#f87171",
      "destructive-foreground": "#ffffff",
      border: "#33353a",
    },
  },
  {
    id: "modern-minimal",
    label: "Modern Minimal",
    light: {
      background: "#ffffff",
      foreground: "#333333",
      card: "#ffffff",
      "card-foreground": "#333333",
      primary: "#3b82f6",
      "primary-foreground": "#ffffff",
      secondary: "#f3f4f6",
      "secondary-foreground": "#4b5563",
      muted: "#f9fafb",
      "muted-foreground": "#6b7280",
      accent: "#e0f2fe",
      "accent-foreground": "#1e3a8a",
      destructive: "#ef4444",
      "destructive-foreground": "#ffffff",
      border: "#e5e7eb",
    },
    dark: {
      background: "#171717",
      foreground: "#e5e5e5",
      card: "#262626",
      "card-foreground": "#e5e5e5",
      primary: "#3b82f6",
      "primary-foreground": "#ffffff",
      secondary: "#262626",
      "secondary-foreground": "#e5e5e5",
      muted: "#1f1f1f",
      "muted-foreground": "#a3a3a3",
      accent: "#1e3a8a",
      "accent-foreground": "#bfdbfe",
      destructive: "#ef4444",
      "destructive-foreground": "#ffffff",
      border: "#404040",
    },
  },
  {
    id: "nature",
    label: "Nature",
    light: {
      background: "#f8f5f0",
      foreground: "#3e2723",
      card: "#fcfaf6",
      "card-foreground": "#3e2723",
      primary: "#2e7d32",
      "primary-foreground": "#ffffff",
      secondary: "#e8f5e9",
      "secondary-foreground": "#1b5e20",
      muted: "#f0e9e0",
      "muted-foreground": "#6d4c41",
      accent: "#c8e6c9",
      "accent-foreground": "#1b5e20",
      destructive: "#c62828",
      "destructive-foreground": "#ffffff",
      border: "#e0d6c9",
    },
    dark: {
      background: "#1c2a1f",
      foreground: "#f0ebe5",
      card: "#2d3a2e",
      "card-foreground": "#f0ebe5",
      primary: "#4caf50",
      "primary-foreground": "#0a1f0c",
      secondary: "#3e4a3d",
      "secondary-foreground": "#d7e0d6",
      muted: "#252f26",
      "muted-foreground": "#d7cfc4",
      accent: "#388e3c",
      "accent-foreground": "#f0ebe5",
      destructive: "#c62828",
      "destructive-foreground": "#f0ebe5",
      border: "#3e4a3d",
    },
  },
];

const DEFAULT_HSL: HslAdjustments = {
  hueShift: 0,
  saturationScale: 1,
  lightnessScale: 1,
};

function adjustColorByHsl(
  color: string,
  hueShift: number,
  saturationScale: number,
  lightnessScale: number
): string {
  const hsl = converter("hsl")(color);
  if (!hsl || hsl.s === undefined || hsl.l === undefined) {
    return color;
  }

  // Keep pure white/black neutral under hue shifts, while allowing lightness/saturation scale
  const h = hsl.h ?? 0;
  const adjustedHsl: Hsl = {
    mode: "hsl",
    h: (((h + hueShift) % 360) + 360) % 360,
    s: Math.min(1, Math.max(0, hsl.s * saturationScale)),
    l: Math.min(1, Math.max(0.06, hsl.l * lightnessScale)),
  };

  return formatHex(adjustedHsl) ?? color;
}

const HSL_PRESETS = [
  // Hue Adjustments
  { label: "Hue (-120°)", hueShift: -120, saturationScale: 1, lightnessScale: 1 },
  { label: "Hue (-60°)", hueShift: -60, saturationScale: 1, lightnessScale: 1 },
  { label: "Hue (+60°)", hueShift: 60, saturationScale: 1, lightnessScale: 1 },
  { label: "Hue (+120°)", hueShift: 120, saturationScale: 1, lightnessScale: 1 },
  { label: "Hue Invert", hueShift: 180, saturationScale: 1, lightnessScale: 1 },

  // Saturation Adjustments
  { label: "Grayscale", hueShift: 0, saturationScale: 0, lightnessScale: 1 },
  { label: "Muted", hueShift: 0, saturationScale: 0.6, lightnessScale: 1 },
  { label: "Vibrant", hueShift: 0, saturationScale: 1.4, lightnessScale: 1 },

  // Lightness Adjustments
  { label: "Dimmer", hueShift: 0, saturationScale: 1, lightnessScale: 0.8 },
  { label: "Brighter", hueShift: 0, saturationScale: 1, lightnessScale: 1.2 },

  // Combined Adjustments
  { label: "H(+30) S(-50) L(-5%)", hueShift: 30, saturationScale: 0.5, lightnessScale: 0.95 },
  { label: "H(-20) S(+20) L(+5%)", hueShift: -20, saturationScale: 1.2, lightnessScale: 1.05 },
  { label: "H(+20) S(-30) L(-5%)", hueShift: 20, saturationScale: 0.7, lightnessScale: 0.95 },
  { label: "H(-10) S(-25) L(+10%)", hueShift: -10, saturationScale: 0.75, lightnessScale: 1.1 },
  { label: "H(+60) S(+50) L(+10%)", hueShift: 60, saturationScale: 1.5, lightnessScale: 1.1 },
];

function SliderWithInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  unit = "px",
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  unit?: string;
}) {
  const [localValue, setLocalValue] = useState(value.toString());

  useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalValue(raw);
    const num = parseFloat(raw.replace(",", "."));
    if (!Number.isNaN(num)) {
      onChange(Math.max(min, Math.min(max, num)));
    }
  };

  const slug = label.replace(/\s+/g, "-").toLowerCase();

  return (
    <div className="flex items-center gap-2 py-1">
      <Label
        htmlFor={`tweakcn-hsl-slider-${slug}`}
        className="w-16 shrink-0 text-[11px] font-medium text-muted-foreground"
      >
        {label}
      </Label>
      <Slider
        id={`tweakcn-hsl-slider-${slug}`}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(values) => {
          const newValue = values[0];
          setLocalValue(newValue.toString());
          onChange(newValue);
        }}
        className="min-w-0 flex-1"
      />
      <div className="flex shrink-0 items-center gap-1">
        <Input
          id={`tweakcn-hsl-input-${slug}`}
          type="number"
          value={localValue}
          onChange={handleChange}
          onBlur={() => setLocalValue(value.toString())}
          min={min}
          max={max}
          step={step}
          className="h-6 w-14 px-1.5 text-xs tabular-nums"
        />
        <span className="w-6 text-[11px] text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

function HslPresetButton({
  label,
  hueShift,
  saturationScale,
  lightnessScale,
  baseBg,
  basePrimary,
  baseSecondary = "#888888",
  onClick,
  selected,
}: {
  label: string;
  hueShift: number;
  saturationScale: number;
  lightnessScale: number;
  baseBg: string;
  basePrimary: string;
  baseSecondary?: string;
  onClick: () => void;
  selected: boolean;
}) {
  const previewBg = adjustColorByHsl(baseBg, hueShift, saturationScale, lightnessScale);
  const previewPrimary = adjustColorByHsl(
    basePrimary,
    hueShift,
    saturationScale,
    lightnessScale
  );
  const previewSecondary = adjustColorByHsl(
    baseSecondary,
    hueShift,
    saturationScale,
    lightnessScale
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          onClick={onClick}
          size="sm"
          variant="outline"
          aria-label={label}
          className={cn(
            "relative h-8 w-full overflow-hidden rounded-md p-0 shadow-sm transition-all duration-200",
            "hover:scale-105 hover:shadow-md",
            selected ? "ring-1 ring-primary ring-offset-1" : "border border-border"
          )}
          style={{ background: previewBg }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-full w-full">
              <div
                className="h-full w-1/2 rounded-l-md"
                style={{ background: previewPrimary }}
              />
              <div
                className="h-full w-1/2 rounded-r-md"
                style={{ background: previewSecondary }}
              />
            </div>
          </div>
          {selected && (
            <div className="absolute right-0.5 bottom-0.5 h-2 w-2 rounded-full bg-primary ring-1 ring-background" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs font-medium">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

const PREVIEW_TOKENS: { key: keyof TokenPalette; label: string }[] = [
  { key: "primary", label: "primary" },
  { key: "secondary", label: "secondary" },
  { key: "accent", label: "accent" },
  { key: "destructive", label: "destructive" },
  { key: "muted", label: "muted" },
  { key: "border", label: "border" },
];

export default function TweakcnHslAdjustmentsDemo() {
  const [baseThemeId, setBaseThemeId] = useState(BASE_THEMES[0].id);
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [hsl, setHsl] = useState<HslAdjustments>(DEFAULT_HSL);
  const [isExpanded, setIsExpanded] = useState(false);

  const baseTheme =
    BASE_THEMES.find((t) => t.id === baseThemeId) ?? BASE_THEMES[0];
  const baseStyles = baseTheme[mode];

  const adjustedStyles = useMemo(() => {
    const out = {} as TokenPalette;
    (Object.keys(baseStyles) as (keyof TokenPalette)[]).forEach((key) => {
      out[key] = adjustColorByHsl(
        baseStyles[key],
        hsl.hueShift,
        hsl.saturationScale,
        hsl.lightnessScale
      );
    });
    return out;
  }, [baseStyles, hsl]);

  const isDirty =
    hsl.hueShift !== DEFAULT_HSL.hueShift ||
    hsl.saturationScale !== DEFAULT_HSL.saturationScale ||
    hsl.lightnessScale !== DEFAULT_HSL.lightnessScale;

  const handleHslChange = useCallback(
    (property: keyof HslAdjustments, value: number) => {
      setHsl((prev) => ({ ...prev, [property]: value }));
    },
    []
  );

  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl border bg-background p-4 shadow-sm">
      {/* Top bar: base theme + mode + reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {BASE_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBaseThemeId(t.id)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                t.id === baseThemeId
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 px-0"
            onClick={() => setMode((m) => (m === "light" ? "dark" : "light"))}
            aria-label="Toggle preview mode"
          >
            {mode === "light" ? (
              <Sun className="size-3.5" />
            ) : (
              <Moon className="size-3.5" />
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            disabled={!isDirty}
            onClick={() => setHsl(DEFAULT_HSL)}
          >
            <RotateCcw className="size-3" />
            Reset
          </Button>
        </div>
      </div>

      {/* Original TweakCN HslAdjustmentControls */}
      <div className="@container">
        <div
          className={cn(
            "-m-1 mb-2 grid grid-cols-5 gap-2 overflow-hidden p-1 transition-all duration-300 ease-in-out @sm:grid-cols-7 @md:grid-cols-9",
            !isExpanded ? "h-10" : "h-auto"
          )}
        >
          {HSL_PRESETS.map((preset) => (
            <HslPresetButton
              key={preset.label}
              label={preset.label}
              hueShift={preset.hueShift}
              saturationScale={preset.saturationScale}
              lightnessScale={preset.lightnessScale}
              baseBg={baseStyles.background}
              basePrimary={baseStyles.primary}
              baseSecondary={baseStyles.secondary}
              selected={
                hsl.hueShift === preset.hueShift &&
                hsl.saturationScale === preset.saturationScale &&
                hsl.lightnessScale === preset.lightnessScale
              }
              onClick={() =>
                setHsl({
                  hueShift: preset.hueShift,
                  saturationScale: preset.saturationScale,
                  lightnessScale: preset.lightnessScale,
                })
              }
            />
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mb-2 flex h-7 w-full items-center justify-center text-xs text-muted-foreground"
          onClick={() => setIsExpanded((v) => !v)}
        >
          {isExpanded ? "Hide" : "Show more"} presets
          <ChevronDown
            className={cn(
              "ml-1 h-4 w-4 transition-transform duration-200",
              isExpanded && "rotate-180"
            )}
          />
        </Button>

        <div className="space-y-1">
          <SliderWithInput
            value={hsl.hueShift}
            onChange={(value) => handleHslChange("hueShift", value)}
            unit="deg"
            min={-180}
            max={180}
            step={1}
            label="Hue"
          />
          <SliderWithInput
            value={hsl.saturationScale}
            onChange={(value) => handleHslChange("saturationScale", value)}
            unit="x"
            min={0}
            max={2}
            step={0.01}
            label="Saturation"
          />
          <SliderWithInput
            value={hsl.lightnessScale}
            onChange={(value) => handleHslChange("lightnessScale", value)}
            unit="x"
            min={0.2}
            max={2}
            step={0.01}
            label="Lightness"
          />
        </div>
      </div>

      {/* Live shifted theme preview */}
      <div
        className="rounded-lg border p-3.5 transition-colors duration-150"
        style={{
          backgroundColor: adjustedStyles.background,
          color: adjustedStyles.foreground,
          borderColor: adjustedStyles.border,
        }}
      >
        <div
          className="rounded-md border p-3"
          style={{
            backgroundColor: adjustedStyles.card,
            color: adjustedStyles["card-foreground"],
            borderColor: adjustedStyles.border,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold">Live Shifted Theme</p>
              <p
                className="text-[11px]"
                style={{ color: adjustedStyles["muted-foreground"] }}
              >
                H {hsl.hueShift > 0 ? `+${hsl.hueShift}` : hsl.hueShift}° · S{" "}
                {hsl.saturationScale.toFixed(2)}x · L{" "}
                {hsl.lightnessScale.toFixed(2)}x
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="rounded-md px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: adjustedStyles.primary,
                  color: adjustedStyles["primary-foreground"],
                }}
              >
                Primary
              </span>
              <span
                className="rounded-md px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: adjustedStyles.secondary,
                  color: adjustedStyles["secondary-foreground"],
                }}
              >
                Secondary
              </span>
              <span
                className="rounded-md px-2 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: adjustedStyles.accent,
                  color: adjustedStyles["accent-foreground"],
                }}
              >
                Accent
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {PREVIEW_TOKENS.map(({ key, label }) => (
              <div key={key} className="flex flex-col items-center gap-1">
                <div
                  className="h-6 w-full rounded border"
                  style={{
                    backgroundColor: adjustedStyles[key],
                    borderColor: adjustedStyles.border,
                  }}
                />
                <span
                  className="font-mono text-[9px] leading-none"
                  style={{ color: adjustedStyles["muted-foreground"] }}
                >
                  {adjustedStyles[key]}
                </span>
                <span className="text-[9px] leading-none opacity-75">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
