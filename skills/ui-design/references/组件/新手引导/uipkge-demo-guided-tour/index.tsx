// 来源：https://uipkge.dev/blocks/demo-guided-tour | 许可证：MIT（uday-a/uipkge-registry）
// 移植说明：通过 VariantTabs 同时呈现两套官方 MIT 源码——原生零 fixed 的框内分步导览 DemoGuidedTour，以及支持封面图、SVG 遮罩镂空与 default/primary 主题切换的通用 Tour 原语（已适配容器内挂载）。

import * as React from "react";
import { Database, GitPullRequest, Layers, RotateCcw } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { DemoGuidedTour } from "./demo-guided-tour";
import { Tour, type TourStep } from "./tour";

const VARIANTS = [
  { key: "block", label: "框内步进块 (DemoGuidedTour)" },
  { key: "primitive", label: "遮罩原语 (Tour Primitive)" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

// 内联 SVG 封面图（离线单文件可用）
const COVER_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="180" viewBox="0 0 560 180">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#3f3f46"/>
        </linearGradient>
      </defs>
      <rect width="560" height="180" fill="url(#g)"/>
      <circle cx="470" cy="40" r="88" fill="#6366f1" fill-opacity="0.22"/>
      <rect x="28" y="34" width="160" height="16" rx="8" fill="#ffffff" fill-opacity="0.2"/>
      <rect x="28" y="64" width="290" height="10" rx="5" fill="#ffffff" fill-opacity="0.12"/>
      <rect x="28" y="96" width="110" height="44" rx="10" fill="#ffffff" fill-opacity="0.14"/>
      <rect x="152" y="96" width="110" height="44" rx="10" fill="#6366f1" fill-opacity="0.5"/>
      <rect x="276" y="96" width="110" height="44" rx="10" fill="#ffffff" fill-opacity="0.14"/>
    </svg>`,
  );

const PRIMITIVE_STEPS: TourStep[] = [
  {
    target: '[data-uipkge="catalog"]',
    title: "Data catalogue",
    description: "Highlight any element with an SVG rounded cutout and evenodd click-through hit layer.",
    cover: COVER_SVG,
  },
  {
    target: '[data-uipkge="pr"]',
    title: "Review metric changes",
    description: "Cards reposition above or below the target automatically based on available frame space.",
  },
  {
    title: "Centered intro / outro step",
    description: "Omit target to center the card over the dimmed backdrop as a modal-style summary.",
    finishButtonText: "Got it",
  },
];

function PrimitiveTourPreview() {
  const [frameEl, setFrameEl] = React.useState<HTMLDivElement | null>(null);
  const [open, setOpen] = React.useState(true);
  const [current, setCurrent] = React.useState(0);
  const [cardType, setCardType] = React.useState<"default" | "primary">("default");

  const restart = () => {
    setCurrent(0);
    setOpen(true);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>支持 default / primary 主题、封面图与无目标居中步</span>
        <div className="flex items-center gap-1.5">
          <Button
            variant={cardType === "default" ? "default" : "outline"}
            size="xs"
            onClick={() => setCardType("default")}
          >
            Default 卡片
          </Button>
          <Button
            variant={cardType === "primary" ? "default" : "outline"}
            size="xs"
            onClick={() => setCardType("primary")}
          >
            Primary 卡片
          </Button>
          <Button variant="outline" size="xs" onClick={restart}>
            <RotateCcw className="size-3" />
            重放
          </Button>
        </div>
      </div>

      <div
        ref={setFrameEl}
        className="relative flex h-[430px] w-full flex-col gap-4 overflow-clip rounded-xl border bg-background p-5"
      >
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Layers className="size-4" />
            Metrics Registry
          </div>
          <Button size="xs" variant="outline" onClick={restart}>
            Launch Tour
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div
            data-uipkge="catalog"
            className="rounded-lg border bg-card p-3"
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <Database className="size-3.5 text-muted-foreground" />
              warehouse.orders
            </div>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              synced 4m ago · 14.2M rows
            </p>
          </div>
          <div
            data-uipkge="pr"
            className="rounded-lg border bg-card p-3"
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <GitPullRequest className="size-3.5 text-muted-foreground" />
              PR #219 · revenue_net
            </div>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              2 checks passed · ready
            </p>
          </div>
        </div>

        <div className="mt-auto rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
          Downstream consumers: Exec summary · Finance close pack · Partner API
        </div>

        {frameEl && (
          <Tour
            open={open}
            current={current}
            steps={PRIMITIVE_STEPS}
            type={cardType}
            container={frameEl}
            onOpenChange={setOpen}
            onCurrentChange={setCurrent}
          />
        )}
      </div>
    </div>
  );
}

export default function UipkgeGuidedTourDemo() {
  const [variant, setVariant] = React.useState<VariantKey>("block");

  return (
    <div className="w-full space-y-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "block" ? <DemoGuidedTour /> : <PrimitiveTourPreview />}
    </div>
  );
}
