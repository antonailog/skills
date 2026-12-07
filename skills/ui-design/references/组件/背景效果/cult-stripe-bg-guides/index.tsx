// 来源：https://www.cult-ui.com/r/stripe-bg-guides.json（演示页 https://www.cult-ui.com/docs/components/stripe-bg-guides） · 许可证：MIT（nolly-studio/cult-ui）
// 移植说明：默认 contained=true 限定在卡片内；将原作无效的 hsl(var(--accent)) 默认流光色替换为原作注释色 #D2F583 与主题色，并调优小尺寸容器下的左右内边距、线条对比度与流光行程（-30%~105%）以便在卡片内清晰观察。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { StripeBgGuides } from "./stripe-bg-guides";

const VARIANTS = [
  { key: "light", label: "浅色流光" },
  { key: "dark", label: "深色柠绿" },
  { key: "down", label: "六列下行" },
  { key: "static", label: "静态参考线" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function CultStripeBgGuidesDemo() {
  const [variant, setVariant] = useState<Variant>("light");

  const isDark = variant === "dark";

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div
        className={`relative flex h-[360px] w-full flex-col justify-between overflow-hidden rounded-xl border p-6 transition-colors ${
          isDark
            ? "border-neutral-800 bg-[#0b0c10] text-white"
            : "border-neutral-200 bg-white text-neutral-900"
        }`}
      >
        <StripeBgGuides
          contained
          darkMode={isDark}
          columnCount={variant === "down" ? 6 : variant === "dark" ? 5 : 4}
          solidLines={variant === "down" ? [1, 6] : variant === "dark" ? [1, 5] : [1, 4]}
          animated={variant !== "static"}
          direction={variant === "down" ? "top-to-bottom" : "both"}
          animationDuration={variant === "down" ? 4.5 : 6}
          animationDelay={0.65}
          glowSize="96px"
          glowColor={isDark ? "#D2F583" : "#6366f1"}
          glowOpacity={isDark ? 0.85 : 0.75}
          randomize={variant !== "down"}
          randomInterval={6000}
          maxActiveColumns={3}
          easing={variant === "down" ? "easeInOut" : "spring"}
        />

        <div className="relative z-10 flex items-center justify-between px-3 text-xs">
          <span
            className={`rounded-full border px-2.5 py-0.5 font-medium ${
              isDark
                ? "border-white/15 bg-white/5 text-lime-300"
                : "border-indigo-200 bg-indigo-50/80 text-indigo-700"
            }`}
          >
            Architectural Grid
          </span>
          <span className={isDark ? "text-neutral-400" : "text-neutral-400"}>
            {variant === "down" ? "6 cols · top-to-bottom" : variant === "static" ? "4 cols · static" : isDark ? "5 cols · #D2F583" : "4 cols · both"}
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-sm space-y-2 px-3">
          <h3 className="text-2xl font-semibold tracking-tight">
            Financial infrastructure for the internet
          </h3>
          <p className={`text-sm leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
            虚实竖向参考线与沿列滑过的柔和微光，为 SaaS 区块建立清晰克制的版式秩序。
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3 px-3">
          {["99.999% SLA", "135+ Currencies", "< 40ms Latency"].map((item) => (
            <div
              key={item}
              className={`rounded-lg border px-3 py-2 text-xs font-medium backdrop-blur-[2px] ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-neutral-200"
                  : "border-neutral-200/80 bg-white/75 text-neutral-700"
              }`}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
