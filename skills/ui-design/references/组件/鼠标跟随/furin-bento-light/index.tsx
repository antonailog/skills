// 来源: https://furin.dev/components/bento-light/ | 许可证: MIT（https://github.com/MTVelazquez/furin/blob/main/LICENSE）
// 移植说明: 原样保留 BentoLight.tsx 与带 .furin-bento-light 前缀的 BentoLight.css，外层配深色背景框还原官方演示视觉，并用 VariantTabs 切换自动巡游冰蓝光、暖琥珀光及仅鼠标触发模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BentoLight } from "./BentoLight";

const VARIANTS = [
  { key: "auto", label: "自动巡游（默认蓝光）" },
  { key: "amber", label: "暖琥珀溢光" },
  { key: "manual", label: "仅鼠标吸附" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function FurinBentoLightDemo() {
  const [variant, setVariant] = useState<Variant>("auto");

  const config =
    variant === "auto"
      ? { color: "#8ab4ff", radius: 230, autoplay: 2.2 }
      : variant === "amber"
        ? { color: "#f59e0b", radius: 250, autoplay: 2.2 }
        : { color: "#a78bfa", radius: 230, autoplay: 0 };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="flex w-full max-w-[560px] justify-center rounded-2xl border border-neutral-800 bg-[#0a0b0e] py-6 shadow-lg">
        <BentoLight
          color={config.color}
          radius={config.radius}
          autoplay={config.autoplay}
          width={480}
        />
      </div>
    </div>
  );
}
