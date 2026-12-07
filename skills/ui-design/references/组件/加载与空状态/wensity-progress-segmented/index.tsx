// 来源：https://ui.wensity.com/primitives/progress | 许可证：MIT（wensity/registry 仓库 LICENSE）
// 移植说明：完整保留 Wensity 四套 Base UI 进度组件（SegmentedProgress / StackedProgress / Progress / CircularProgress）、5 种语义色与 3 种尺寸；将 framer-motion 改为 motion/react，并将动态注入的 CSS 移入作用域样式表 wensity-progress-segmented.css。

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  CircularProgress,
  Progress,
  SegmentedProgress,
  StackedProgress,
  type ProgressSize,
  type ProgressTone,
  type StackedProgressSegment,
} from "./progress";

const VARIANTS = [
  { key: "overview", label: "套件总览" },
  { key: "segmented", label: "分段步进" },
  { key: "stacked", label: "堆叠占比" },
  { key: "linear", label: "线性 & 语义色" },
  { key: "circular", label: "环形进度" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const STEP_LABELS = ["Account", "Workspace", "Team", "Billing", "Launch"];
const TONES: ProgressTone[] = ["neutral", "brand", "success", "warning", "danger"];
const SIZES: ProgressSize[] = ["sm", "md", "lg"];

const STACKED_PRESETS: Record<string, { title: string; max: number; segments: StackedProgressSegment[] }> = {
  balanced: {
    title: "存储配额 · 正常（78 / 100 GB）",
    max: 100,
    segments: [
      { label: "Media", value: 34, tone: "brand" },
      { label: "Docs", value: 22, tone: "success" },
      { label: "Backups", value: 14, tone: "warning" },
      { label: "Logs", value: 8, tone: "danger" },
    ],
  },
  nearLimit: {
    title: "存储配额 · 预警（96 / 100 GB）",
    max: 100,
    segments: [
      { label: "Media", value: 46, tone: "brand" },
      { label: "Docs", value: 18, tone: "success" },
      { label: "Backups", value: 16, tone: "warning" },
      { label: "Logs", value: 16, tone: "danger" },
    ],
  },
  light: {
    title: "存储配额 · 充裕（42 / 100 GB）",
    max: 100,
    segments: [
      { label: "Media", value: 16, tone: "brand" },
      { label: "Docs", value: 14, tone: "success" },
      { label: "Backups", value: 8, tone: "warning" },
      { label: "Logs", value: 4, tone: "neutral" },
    ],
  },
};

export default function WensityProgressSegmentedDemo() {
  const [variant, setVariant] = useState<VariantKey>("overview");
  const [step, setStep] = useState(3);
  const [tone, setTone] = useState<ProgressTone>("brand");
  const [size, setSize] = useState<ProgressSize>("md");
  const [presetKey, setPresetKey] = useState<keyof typeof STACKED_PRESETS>("balanced");
  const [linearVal, setLinearVal] = useState(68);

  const preset = STACKED_PRESETS[presetKey];

  return (
    <div className="wps-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[540px] rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        {variant === "overview" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  SegmentedProgress · 分段步进（{step}/{STEP_LABELS.length}）
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 w-6 p-0"
                    aria-label="上一步"
                    disabled={step <= 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                  >
                    <ChevronLeft className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 w-6 p-0"
                    aria-label="下一步"
                    disabled={step >= STEP_LABELS.length}
                    onClick={() => setStep((s) => Math.min(STEP_LABELS.length, s + 1))}
                  >
                    <ChevronRight className="size-3.5" />
                  </Button>
                </div>
              </div>
              <SegmentedProgress
                steps={STEP_LABELS.length}
                current={step}
                tone="brand"
                labels={STEP_LABELS}
              />
            </div>

            <div className="flex flex-col gap-2.5 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">{preset.title}</span>
                <div className="flex items-center gap-1">
                  {(["light", "balanced", "nearLimit"] as const).map((k) => (
                    <Button
                      key={k}
                      size="sm"
                      variant={presetKey === k ? "default" : "ghost"}
                      className="h-6 px-2 text-[11px]"
                      onClick={() => setPresetKey(k)}
                    >
                      {k === "light" ? "充裕" : k === "balanced" ? "正常" : "预警"}
                    </Button>
                  ))}
                </div>
              </div>
              <StackedProgress segments={preset.segments} max={preset.max} />
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="flex flex-col gap-3">
                <Progress label="Syncing repository" value={linearVal} tone="success" showValue />
                <Progress label="Indexing embeddings" indeterminate tone="brand" showValue />
              </div>
              <div className="flex items-center justify-center gap-3">
                <CircularProgress value={linearVal} tone="brand" size={56} />
                <CircularProgress indeterminate tone="warning" size={56} />
              </div>
            </div>
          </div>
        )}

        {variant === "segmented" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 px-2.5 text-xs"
                  disabled={step <= 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  上一步
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  className="h-7 px-2.5 text-xs"
                  disabled={step >= STEP_LABELS.length}
                  onClick={() => setStep((s) => Math.min(STEP_LABELS.length, s + 1))}
                >
                  下一步
                </Button>
                <span className="ml-1 text-xs text-muted-foreground tabular-nums">
                  Step {step} / {STEP_LABELS.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {SIZES.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={size === s ? "default" : "ghost"}
                    className="h-7 px-2 text-xs"
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TONES.map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={tone === t ? "default" : "outline"}
                  className="h-7 px-2.5 text-xs capitalize"
                  onClick={() => setTone(t)}
                >
                  {t}
                </Button>
              ))}
            </div>

            <div className="py-2">
              <SegmentedProgress
                steps={STEP_LABELS.length}
                current={step}
                size={size}
                tone={tone}
                labels={STEP_LABELS}
              />
            </div>

            <div className="border-t border-border pt-4">
              <p className="mb-2 text-xs text-muted-foreground">无标签紧凑分段（6 步）</p>
              <SegmentedProgress steps={6} current={Math.min(6, step + 1)} size={size} tone={tone} />
            </div>
          </div>
        )}

        {variant === "stacked" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(["light", "balanced", "nearLimit"] as const).map((k) => (
                  <Button
                    key={k}
                    size="sm"
                    variant={presetKey === k ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setPresetKey(k)}
                  >
                    {k === "light" ? "充裕 42%" : k === "balanced" ? "正常 78%" : "预警 96%"}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {SIZES.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={size === s ? "default" : "ghost"}
                    className="h-7 px-2 text-xs"
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-foreground">{preset.title}</span>
              <StackedProgress segments={preset.segments} max={preset.max} size={size} showLegend />
            </div>
          </div>
        )}

        {variant === "linear" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[24, 68, 100].map((v) => (
                  <Button
                    key={v}
                    size="sm"
                    variant={linearVal === v ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setLinearVal(v)}
                  >
                    {v}%
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {SIZES.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={size === s ? "default" : "ghost"}
                    className="h-7 px-2 text-xs"
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              {TONES.map((t) => (
                <Progress
                  key={t}
                  label={`${t.charAt(0).toUpperCase() + t.slice(1)} tone`}
                  value={linearVal}
                  size={size}
                  tone={t}
                  showValue
                />
              ))}
              <Progress label="Indeterminate sweep" indeterminate size={size} tone="brand" showValue />
            </div>
          </div>
        )}

        {variant === "circular" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              {[20, 55, 78, 100].map((v) => (
                <Button
                  key={v}
                  size="sm"
                  variant={linearVal === v ? "default" : "outline"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setLinearVal(v)}
                >
                  {v}%
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-around gap-5 py-2">
              {TONES.map((t) => (
                <div key={t} className="flex flex-col items-center gap-2">
                  <CircularProgress value={linearVal} tone={t} size={60} strokeWidth={6} />
                  <span className="text-xs capitalize text-muted-foreground">{t}</span>
                </div>
              ))}
              <div className="flex flex-col items-center gap-2">
                <CircularProgress indeterminate tone="brand" size={60} strokeWidth={6} />
                <span className="text-xs text-muted-foreground">indeterminate</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
