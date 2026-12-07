// 来源：https://furin.dev/components/parallax-card（https://raw.githubusercontent.com/MTVelazquez/furin/main/registry/parallax-card/ParallaxCard.tsx），许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原作七层 CSS 3D 视差卡片与手写弹簧物理；增加 VariantTabs 用于切换默认暮色行星、深景深极光与零景深平铺对比。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ParallaxCard } from "./ParallaxCard";

const VARIANTS = [
  { key: "default", label: "默认暮色" },
  { key: "deep", label: "极光深景深 (1.4x)" },
  { key: "flat", label: "零景深对比 (0x)" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function FurinParallaxCardDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");

  const props =
    variant === "deep"
      ? {
          eyebrow: "Deep space",
          children: "Horizon",
          caption: "Amplified Z-axis layer separation.",
          depth: 1.4,
          tilt: 16,
          skyFrom: "#071a3d",
          skyTo: "#38d9c0",
          accent: "#8ee8ff",
        }
      : variant === "flat"
        ? {
            eyebrow: "Flat mode",
            children: "Explore",
            caption: "depth = 0, no Z-axis separation.",
            depth: 0,
            tilt: 14,
            skyFrom: "#12104a",
            skyTo: "#ff7a8a",
            accent: "#ffb36b",
          }
        : {
            eyebrow: "New world",
            children: "Explore",
            caption: "Layers at different depths.",
            depth: 1,
            tilt: 14,
            skyFrom: "#12104a",
            skyTo: "#ff7a8a",
            accent: "#ffb36b",
          };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="w-full py-2">
        <ParallaxCard width={280} {...props} />
      </div>
      <p className="text-xs text-muted-foreground">移动光标至卡片上体验七层 Z 轴景深错位与镜面高光追踪</p>
    </div>
  );
}
