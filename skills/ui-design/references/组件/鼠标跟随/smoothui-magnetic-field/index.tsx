// 来源: https://smoothui.dev/docs/components/magnetic-field | 许可证: MIT（https://github.com/educlopez/smoothui/blob/main/LICENSE）
// 移植说明: 原样保留 MagneticField.tsx 物理弹簧积分器与 attract/repel/orbit 三模式，用 VariantTabs 切换磁场模式并提供倾角旋转开关。

import { useState } from "react";
import {
  Atom,
  Compass,
  Cpu,
  Flame,
  Globe,
  Layers,
  Orbit,
  Radar,
  Sparkles,
  Wand2,
  Waves,
  Zap,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import MagneticField, {
  type MagneticFieldItem,
  type MagneticFieldMode,
} from "./MagneticField";

const MODES = [
  { key: "attract", label: "吸引 Attract" },
  { key: "repel", label: "排斥 Repel" },
  { key: "orbit", label: "环绕 Orbit" },
] as const satisfies readonly { key: MagneticFieldMode; label: string }[];

const TILES = [
  { id: "sparkles", label: "Spark", Icon: Sparkles, tint: "text-amber-500" },
  { id: "orbit", label: "Orbit", Icon: Orbit, tint: "text-sky-500" },
  { id: "zap", label: "Pulse", Icon: Zap, tint: "text-violet-500" },
  { id: "compass", label: "North", Icon: Compass, tint: "text-emerald-500" },
  { id: "atom", label: "Core", Icon: Atom, tint: "text-cyan-500" },
  { id: "flame", label: "Heat", Icon: Flame, tint: "text-orange-500" },
  { id: "layers", label: "Stack", Icon: Layers, tint: "text-indigo-500" },
  { id: "radar", label: "Field", Icon: Radar, tint: "text-teal-500" },
  { id: "globe", label: "Mesh", Icon: Globe, tint: "text-blue-500" },
  { id: "waves", label: "Wave", Icon: Waves, tint: "text-rose-500" },
  { id: "cpu", label: "Node", Icon: Cpu, tint: "text-fuchsia-500" },
  { id: "wand", label: "Flux", Icon: Wand2, tint: "text-lime-600 dark:text-lime-400" },
];

const FIELD_ITEMS: MagneticFieldItem[] = TILES.map(({ id, label, Icon, tint }) => ({
  id,
  element: (
    <div className="flex h-16 w-24 select-none flex-col items-center justify-center gap-1.5 rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm transition-colors hover:border-neutral-400 dark:border-neutral-700/80 dark:bg-neutral-900/95 dark:hover:border-neutral-500">
      <Icon className={`size-4.5 ${tint}`} strokeWidth={2} />
      <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
        {label}
      </span>
    </div>
  ),
}));

export default function SmoothUIMagneticFieldDemo() {
  const [mode, setMode] = useState<MagneticFieldMode>("attract");
  const [rotate, setRotate] = useState(true);

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <button
          type="button"
          aria-pressed={rotate}
          onClick={() => setRotate((prev) => !prev)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            rotate
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          }`}
        >
          倾角旋转：{rotate ? "开" : "关"}
        </button>
      </div>

      <MagneticField
        items={FIELD_ITEMS}
        mode={mode}
        rotate={rotate}
        radius={190}
        strength={0.48}
        stiffness={180}
        damping={18}
        className="flex min-h-[300px] w-full flex-wrap items-center justify-center gap-4 overflow-hidden rounded-2xl border border-border bg-background p-8 shadow-sm"
      />
    </div>
  );
}
