// 来源：https://teodoravadani.github.io/qodesign-free/day-night-toggle/react/（MIT，teodoravadani/qodesign-free）
// 移植说明：将 framer-motion 导入改为 motion/react，保留原作 640x256 等比缩放、太阳滚落变形弯月、云朵散落与 22 颗星光坠落曲线；Demo 默认按卡片宽度适配 240px 并提供尺寸切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import DayNightToggle from "./day-night-toggle";

type SizeKey = "sm" | "md" | "lg";

const SIZES: readonly { key: SizeKey; label: string }[] = [
  { key: "sm", label: "小号 140px" },
  { key: "md", label: "标准 240px" },
  { key: "lg", label: "大号 320px" },
];

const WIDTH_MAP: Record<SizeKey, number> = {
  sm: 140,
  md: 240,
  lg: 320,
};

export default function QodesignDayNightToggleDemo() {
  const [night, setNight] = useState(false);
  const [size, setSize] = useState<SizeKey>("md");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={SIZES} value={size} onChange={setSize} />

      <div
        className={`flex min-h-[210px] w-full flex-col items-center justify-center gap-5 rounded-xl border px-6 py-8 transition-colors duration-700 ${
          night
            ? "border-[#252d5c] bg-[#0b1026] text-[#e6ebff]"
            : "border-[#cce4ff] bg-[#eef6ff] text-[#1e3a5f]"
        }`}
      >
        <DayNightToggle
          night={night}
          onChange={setNight}
          width={WIDTH_MAP[size]}
        />

        <p className="text-xs font-medium opacity-80">
          {night ? "夜晚星空 (Night)" : "白昼晴空 (Day)"} · 点击拨钮切换昼夜
        </p>
      </div>
    </div>
  );
}
