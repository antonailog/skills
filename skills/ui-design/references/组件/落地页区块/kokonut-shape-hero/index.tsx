// 来源：https://kokonutui.com/docs/components/shape-hero （registry https://kokonutui.com/r/shape-hero.json）· 许可证：MIT（kokonut-labs/kokonutui）
// 移植：完整保留原作零依赖 2D 刚体胶囊物理引擎（重力掉落、堆叠、鼠标抓取抛掷碰撞）；按布局类迷你应用框（h-[560px]）适配顶部留白（pt-10 pb-8），并在框上方提供「重放掉落」按钮以便反复观看入场物理过程。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { ShapeHero } from "./shape-hero";

export default function KokonutShapeHeroDemo() {
  const [runId, setRunId] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>拖动或甩动下方任意胶囊几何体，体验 2D 刚体碰撞与堆叠物理</span>
        <button
          type="button"
          onClick={() => setRunId((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          <RotateCcw className="size-3.5" />
          重放掉落
        </button>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <ShapeHero
          key={runId}
          as="h2"
          className="h-full min-h-0 pt-10 pb-8 sm:pt-12"
        />
      </div>
    </div>
  );
}
