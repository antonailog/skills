// 来源: https://bencho.dev/r/heat-word.json | 许可证: MIT (cabralorenzo/bencho 免费开源块；Bencho 名称与山羊标不在 MIT 许可内)
// 移植说明: 保留原作完整 Canvas 2D 阴影模糊灰度场与 256 阶热成像调色板查表渲染，CSS 类加 bencho-heat-word 前缀，去除未使用的全局 bencho-tokens 注入。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { HeatWord, PALETTES, SHAPES } from "./HeatWord";

type ShapeKey = (typeof SHAPES)[number];
type PaletteKey = keyof typeof PALETTES;

const SHAPE_TABS: readonly { key: ShapeKey; label: string }[] = [
  { key: "Word", label: "词形 BEND" },
  { key: "Dots", label: "墨点阵列" },
  { key: "Asterisk", label: "星芒笔画" },
];

const PALETTE_LIST: readonly { key: PaletteKey; label: string; dot: string }[] = [
  { key: "Neon", label: "Neon 红外", dot: "bg-gradient-to-r from-pink-400 via-amber-300 to-blue-600" },
  { key: "Fire", label: "Fire 烈焰", dot: "bg-gradient-to-r from-amber-200 via-orange-500 to-rose-900" },
  { key: "Sea", label: "Sea 深海", dot: "bg-gradient-to-r from-emerald-200 via-cyan-400 to-indigo-800" },
  { key: "Pop", label: "Pop 霓虹", dot: "bg-gradient-to-r from-pink-200 via-fuchsia-400 to-blue-700" },
];

export default function BenchoHeatWordDemo() {
  const [shape, setShape] = useState<ShapeKey>("Word");
  const [shapeTick, setShapeTick] = useState(0);
  const [colors, setColors] = useState<PaletteKey>("Neon");
  const [heat, setHeat] = useState(60);
  const [soft, setSoft] = useState(50);
  const [area, setArea] = useState(50);

  return (
    <div className="flex w-full flex-col items-center gap-5 py-4">
      <VariantTabs
        items={SHAPE_TABS}
        value={shape}
        onChange={(next) => {
          setShape(next);
          setShapeTick((t) => t + 1);
        }}
      />

      <div className="flex min-h-52 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-[#f7f7f6] px-4 py-6 dark:border-neutral-800 dark:bg-[#0a0a0a]">
        <HeatWord
          key={`${shape}-${shapeTick}`}
          shape={shape}
          colors={colors}
          heat={heat}
          soft={soft}
          area={area}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PALETTE_LIST.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setColors(p.key)}
            className={
              colors === p.key
                ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            }
          >
            <span className={`size-2.5 rounded-full ${p.dot}`} />
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid w-full max-w-md grid-cols-3 gap-4 text-xs text-neutral-600 dark:text-neutral-400">
        <label className="flex flex-col gap-1">
          <span className="flex justify-between">
            <span>Heat 热度</span>
            <span className="font-mono">{heat}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={heat}
            onChange={(e) => setHeat(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-neutral-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between">
            <span>Soft 柔度</span>
            <span className="font-mono">{soft}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={soft}
            onChange={(e) => setSoft(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-neutral-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between">
            <span>Area 范围</span>
            <span className="font-mono">{area}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-neutral-100"
          />
        </label>
      </div>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        将鼠标移入图形表面加热融化并显露热成像色阶，点击画布可轮换下一组字形
      </p>
    </div>
  );
}
