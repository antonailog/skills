// 来源：https://beui.dev/r/loader.json（演示页 https://beui.dev/components/motion/loader） | 许可证：MIT（starc007/ui-components）
// 移植改动：完整保留全部 17 种 Motion 动效加载器与 ease/i18n 模块，仅将 Metaballs SVG filter id 加上 beui-loader-suite- 前缀防碰撞；Demo 提供全套 17 态总览、分组筛选及尺寸/速度实时调参。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Loader, type LoaderVariant } from "./loader";

const GROUPS = [
  { key: "all", label: "全部 17 态" },
  { key: "core", label: "基础与点阵" },
  { key: "ascii", label: "终端 ASCII" },
  { key: "physics", label: "几何与物理" },
] as const;

type GroupKey = (typeof GROUPS)[number]["key"];

const GROUP_VARIANTS: Record<GroupKey, readonly LoaderVariant[]> = {
  all: [
    "spinner",
    "dots",
    "bars",
    "dot-matrix",
    "dither",
    "ascii",
    "ascii-line",
    "ascii-braille",
    "ascii-blocks",
    "ascii-bounce",
    "morph",
    "comet",
    "scramble",
    "metaballs",
    "newton",
    "helix",
    "percent",
  ],
  core: ["spinner", "dots", "bars", "dot-matrix", "dither"],
  ascii: ["ascii", "ascii-line", "ascii-braille", "ascii-blocks", "ascii-bounce"],
  physics: ["morph", "comet", "scramble", "metaballs", "newton", "helix", "percent"],
};

const SIZES = [24, 32, 42] as const;
const SPEEDS = [
  { value: 0.6, label: "快 0.6s" },
  { value: 1, label: "标准 1s" },
  { value: 1.8, label: "慢 1.8s" },
] as const;

export default function BeuiLoaderSuiteDemo() {
  const [group, setGroup] = useState<GroupKey>("all");
  const [size, setSize] = useState<number>(32);
  const [speed, setSpeed] = useState<number>(1);

  const visible = GROUP_VARIANTS[group];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={GROUPS} value={group} onChange={setGroup} />
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 text-xs">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`cursor-pointer rounded-md px-2 py-0.5 font-mono transition-colors ${
                  size === s
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}px
              </button>
            ))}
          </div>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 text-xs">
            {SPEEDS.map((sp) => (
              <button
                key={sp.value}
                type="button"
                onClick={() => setSpeed(sp.value)}
                className={`cursor-pointer rounded-md px-2 py-0.5 transition-colors ${
                  speed === sp.value
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {visible.map((variant) => (
          <div
            key={variant}
            className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-background px-2.5 py-4 ${
              variant === "scramble" ? "col-span-2" : ""
            }`}
          >
            <div className="flex h-12 items-center justify-center">
              <Loader variant={variant} size={size} speed={speed} />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {variant}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
