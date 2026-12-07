// 来源：https://ui.tripled.work/components/dynamic-spotlight-cta （https://ui.tripled.work/r/dynamic-spotlight-cta-shadcnui.json），许可证 MIT（moumen-soliman/uitripled）
// 移植：framer-motion 导入改为 motion/react，保留全部光标弹簧追踪径向聚光灯、反相遮罩层、14 枚确定性漂浮微粒与 useReducedMotion 降级；放入 560px 迷你落地页框中居中展示，支持切换聚光灯半径与暗色表面对比，并为「Get started」按钮补充框内点击反馈及重放入场。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { DynamicSpotlightCTA } from "./dynamic-spotlight-cta";

const VARIANTS = [
  { key: "default", label: "默认光束（240px）" },
  { key: "tight", label: "聚焦光束（150px）" },
  { key: "dark", label: "暗色区块对比" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function UitripledSpotlightCtaDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [replayKey, setReplayKey] = useState(0);
  const [clicked, setClicked] = useState(false);

  const handleAction = () => {
    setClicked(true);
    window.setTimeout(() => setClicked(false), 1800);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setVariant(next);
            setClicked(false);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          <RotateCcw className="size-3.5" />
          重放入场
        </Button>
      </div>

      <div
        className={cn(
          "relative flex h-[560px] w-full flex-col justify-center overflow-hidden rounded-xl border bg-background px-6 py-8 transition-colors",
          variant === "dark" && "dark"
        )}
      >
        <div className="mx-auto w-full max-w-5xl">
          <DynamicSpotlightCTA
            key={`${variant}-${replayKey}`}
            radius={variant === "tight" ? 150 : 240}
            intensity={variant === "tight" ? 0.95 : 0.85}
            action={{
              label: clicked ? "Workspace ready ✓" : "Get started",
              onClick: handleAction,
            }}
          />
        </div>
      </div>
    </div>
  );
}
