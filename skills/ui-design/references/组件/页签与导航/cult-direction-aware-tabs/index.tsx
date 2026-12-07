// 来源：https://www.cult-ui.com/docs/components/direction-aware-tabs （nolly-studio/cult-ui，MIT License）
// 移植说明：为 layoutId 加上 useId() 前缀防止与其他候选碰撞；本地补全官方演示用的 BgAnimateButton 与内阴影样式；顶部提供 VariantTabs 切换原版演示与变高内容演示。

import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DirectionAwareTabs } from "./direction-aware-tabs";
import "./cult-direction-aware-tabs.css";

const VARIANTS = [
  { key: "default", label: "原版演示" },
  { key: "variable", label: "变高面板" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const GRADIENTS = {
  ocean: "conic-gradient(from 90deg at 50% 50%, #38bdf8 0%, #2563eb 50%, #38bdf8 100%)",
  forest: "conic-gradient(from 90deg at 50% 50%, #4ade80 0%, #059669 50%, #4ade80 100%)",
  default: "conic-gradient(from 90deg at 50% 50%, #d4d4d8 0%, #52525b 50%, #d4d4d8 100%)",
  sunset: "conic-gradient(from 90deg at 50% 50%, #fbbf24 0%, #e11d48 50%, #fbbf24 100%)",
} as const;

const SPIN_CLASS = {
  "spin-fast": "cult-direction-aware-tabs-spin-fast",
  spin: "cult-direction-aware-tabs-spin",
  "spin-slow": "cult-direction-aware-tabs-spin-slow",
} as const;

function BgAnimateButton({
  animation,
  gradient,
  children,
}: {
  animation: keyof typeof SPIN_CLASS;
  gradient: keyof typeof GRADIENTS;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="relative inline-flex h-10 cursor-pointer overflow-hidden rounded-xl p-[2px] shadow-xs transition-transform active:scale-[0.98]"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-[-1000%] ${SPIN_CLASS[animation]}`}
        style={{ background: GRADIENTS[gradient] }}
      />
      <span className="relative inline-flex h-full w-full items-center justify-center rounded-[10px] bg-neutral-950 px-5 text-sm font-medium text-white backdrop-blur-3xl">
        {children}
      </span>
    </button>
  );
}

const DEFAULT_TABS = [
  {
    id: 0,
    label: "ocean",
    content: (
      <div className="flex w-full flex-col items-center gap-3 rounded-lg border border-border/50 bg-background p-4">
        <BgAnimateButton animation="spin-fast" gradient="ocean">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin" gradient="ocean">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin-slow" gradient="ocean">
          Button
        </BgAnimateButton>
      </div>
    ),
  },
  {
    id: 1,
    label: "forest",
    content: (
      <div className="flex w-full flex-col items-center gap-3 rounded-lg border border-border/50 bg-background p-4">
        <BgAnimateButton animation="spin-fast" gradient="forest">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin" gradient="forest">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin-slow" gradient="forest">
          Button
        </BgAnimateButton>
      </div>
    ),
  },
  {
    id: 2,
    label: "default",
    content: (
      <div className="flex w-full flex-col items-center gap-3 rounded-lg border border-border/50 bg-background p-4">
        <BgAnimateButton animation="spin-fast" gradient="default">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin" gradient="default">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin-slow" gradient="default">
          Button
        </BgAnimateButton>
      </div>
    ),
  },
  {
    id: 3,
    label: "sunset",
    content: (
      <div className="flex w-full flex-col items-center gap-3 rounded-lg border border-border/50 bg-background p-4">
        <BgAnimateButton animation="spin-fast" gradient="sunset">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin" gradient="sunset">
          Button
        </BgAnimateButton>
        <BgAnimateButton animation="spin-slow" gradient="sunset">
          Button
        </BgAnimateButton>
      </div>
    ),
  },
];

const VARIABLE_TABS = [
  {
    id: 0,
    label: "Overview",
    content: (
      <div className="w-full rounded-lg border border-border/50 bg-background p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Direction-aware motion</p>
        <p className="mt-1">
          Clicking a tab to the right slides content in from the right; clicking back to the left reverses the entry vector.
        </p>
      </div>
    ),
  },
  {
    id: 1,
    label: "Details",
    content: (
      <div className="w-full space-y-2 rounded-lg border border-border/50 bg-background p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Measured auto-height</p>
        <p>
          Panel height is continuously observed with <code className="rounded bg-muted px-1 py-0.5 text-xs">react-use-measure</code> so taller or shorter tabs animate smoothly without snapping.
        </p>
        <ul className="list-disc space-y-1 pl-4 text-xs">
          <li>Spring pill indicator via shared layoutId</li>
          <li>Directional horizontal slide with 4px motion blur</li>
          <li>Zero layout jump between differently sized panels</li>
        </ul>
      </div>
    ),
  },
  {
    id: 2,
    label: "Changelog",
    content: (
      <div className="w-full rounded-lg border border-border/50 bg-background p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">v1.2 · Compact panel</p>
        <p className="mt-1 text-xs">Short single-line summary showing height contraction.</p>
      </div>
    ),
  },
];

export default function CultDirectionAwareTabsDemo() {
  const [variant, setVariant] = useState<DemoVariant>("default");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[440px]">
        <DirectionAwareTabs
          key={variant}
          tabs={variant === "default" ? DEFAULT_TABS : VARIABLE_TABS}
        />
      </div>
    </div>
  );
}
