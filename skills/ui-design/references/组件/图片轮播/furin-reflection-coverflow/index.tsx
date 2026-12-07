// 来源：https://furin.dev/r/coverflow.json，许可证：MIT (MTVelazquez/furin LICENSE)
// 移植说明：完整保留零依赖 Canvas 程序化专辑封面、3D Coverflow 弹簧惯性拖拽、地面玻璃倒影、自动往返轮播与键盘导航；CSS 类名与变量均加 furin-reflection-coverflow 前缀隔离，深色玻璃舞台包裹以还原原站高对比倒影质感。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Coverflow } from "./Coverflow";

type CoverflowMode = "reflection" | "autoplay" | "plain";

const MODES: readonly { key: CoverflowMode; label: string }[] = [
  { key: "reflection", label: "地面倒影（默认）" },
  { key: "autoplay", label: "自动往返" },
  { key: "plain", label: "无倒影" },
];

export default function FurinReflectionCoverflowDemo() {
  const [mode, setMode] = useState<CoverflowMode>("reflection");
  const [seed, setSeed] = useState(0);

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          换一组封面
        </button>
      </div>

      <div className="flex w-full justify-center overflow-hidden rounded-xl border border-white/10 bg-[#08090d] px-3 py-6 shadow-md">
        <Coverflow
          startIndex={4}
          coverSize={156}
          reflection={mode !== "plain"}
          autoplay={mode === "autoplay" ? 2.2 : 0}
          seed={seed}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        拖拽惯性甩切 / 点击两侧封面居中 / 左右箭头按钮 · 聚焦后支持 ← → Home End
      </p>
    </div>
  );
}
