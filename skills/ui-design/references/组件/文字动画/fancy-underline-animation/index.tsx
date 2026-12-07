// 来源: https://fancycomponents.dev/r/underline-center.json 等四份 registry | 许可证: MIT (https://github.com/danielpetho/fancy/blob/main/LICENSE)
// 移植说明: 完整收纳四套下划线动画（CenterUnderline、ComesInGoesOutUnderline、GoesOutComesInUnderline、UnderlineToBackground），行内 CSS 变量加 fancy-underline 前缀，补齐 initial 变体确保悬停移出平滑复位。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import CenterUnderline from "./underline-center";
import ComesInGoesOutUnderline from "./underline-comes-in-goes-out";
import GoesOutComesInUnderline from "./underline-goes-out-comes-in";
import UnderlineToBackground from "./underline-to-background";

type Variant = "all" | "center" | "directional" | "background";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "all", label: "四种形态总览" },
  { key: "center", label: "居中展开" },
  { key: "directional", label: "方向划动" },
  { key: "background", label: "撑满底色" },
];

export default function FancyUnderlineAnimationDemo() {
  const [variant, setVariant] = useState<Variant>("all");
  const [direction, setDirection] = useState<"left" | "right">("left");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "all" && (
        <div className="flex w-full flex-col gap-5 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-7 dark:border-neutral-800 dark:bg-neutral-950/60">
          <div className="flex items-baseline justify-between gap-4 border-b border-neutral-200/70 pb-4 dark:border-neutral-800">
            <CenterUnderline className="text-2xl font-medium tracking-tight text-[#0015ff] dark:text-blue-400">
              CENTER EXPAND
            </CenterUnderline>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              悬停居中向两侧展开
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-4 border-b border-neutral-200/70 pb-4 dark:border-neutral-800">
            <ComesInGoesOutUnderline
              direction="left"
              className="text-2xl font-medium tracking-tight text-neutral-900 dark:text-neutral-100"
            >
              COMES IN GOES OUT
            </ComesInGoesOutUnderline>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              悬停左进右出
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-4 border-b border-neutral-200/70 pb-4 dark:border-neutral-800">
            <GoesOutComesInUnderline
              direction="left"
              className="text-2xl font-medium tracking-tight text-neutral-900 dark:text-neutral-100"
            >
              GOES OUT COMES IN
            </GoesOutComesInUnderline>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              常驻下划线右出左回
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <UnderlineToBackground
              targetTextColor="#ffffff"
              className="px-1 text-2xl font-medium tracking-tight text-[#ff5941]"
            >
              UNDERLINE TO FILL
            </UnderlineToBackground>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              悬停向上撑满背景反色
            </span>
          </div>
        </div>
      )}

      {variant === "center" && (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
          <div className="flex flex-wrap items-baseline justify-center gap-x-8 gap-y-4 text-[#0015ff] dark:text-blue-400">
            <CenterUnderline className="text-base font-medium">
              Small Link (16px)
            </CenterUnderline>
            <CenterUnderline className="text-2xl font-medium">
              Medium Title (24px)
            </CenterUnderline>
            <CenterUnderline className="text-4xl font-semibold tracking-tight">
              Display (36px)
            </CenterUnderline>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            线粗与基线偏移随字号比例（underlineHeightRatio）自动计算
          </p>
        </div>
      )}

      {variant === "directional" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex w-full flex-col items-center gap-6 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
            <div className="flex flex-col items-center gap-1.5">
              <ComesInGoesOutUnderline
                key={`in-out-${direction}`}
                direction={direction}
                className="text-3xl font-medium tracking-tight text-neutral-900 dark:text-neutral-100"
              >
                EXHIBITION ARCHIVE
              </ComesInGoesOutUnderline>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                ComesInGoesOutUnderline · direction=&quot;{direction}&quot;
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <GoesOutComesInUnderline
                key={`out-in-${direction}`}
                direction={direction}
                className="text-3xl font-medium tracking-tight text-neutral-900 dark:text-neutral-100"
              >
                SELECTED WORKS
              </GoesOutComesInUnderline>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                GoesOutComesInUnderline · direction=&quot;{direction}&quot;
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>划动方向</span>
            {(["left", "right"] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirection(dir)}
                className={
                  direction === dir
                    ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 font-mono text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 font-mono text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                }
              >
                {dir}
              </button>
            ))}
          </div>
        </div>
      )}

      {variant === "background" && (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <UnderlineToBackground
              targetTextColor="#f0f0f0"
              className="px-1.5 text-2xl font-medium text-[#0015ff] dark:text-blue-400"
            >
              PORTFOLIO
            </UnderlineToBackground>
            <UnderlineToBackground
              targetTextColor="#ffffff"
              className="px-1.5 text-2xl font-medium text-[#ff5941]"
            >
              STUDIO NOTES
            </UnderlineToBackground>
            <UnderlineToBackground
              targetTextColor="#ffffff"
              className="px-1.5 text-2xl font-medium text-emerald-700 dark:text-emerald-400"
            >
              CONTACT US
            </UnderlineToBackground>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            悬停时下划线以弹簧过渡向上撑满为整块底色，文字同步反色
          </p>
        </div>
      )}

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        将鼠标悬停在各条文字链接上体验几何下划线动效
      </p>
    </div>
  );
}
