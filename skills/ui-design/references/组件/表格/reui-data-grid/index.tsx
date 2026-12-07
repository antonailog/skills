// 来源：https://reui.io/components/data-grid (keenthemes/reui data-grid + c-data-grid-14/15/16/21/22/26) | 许可证：MIT
// 移植说明：完整移植 ReUI TanStack Table v9 DataGrid 套件与 6 个官方示例（固定列+拖宽、CRUD 筛选、汇总底栏、拖拽排序行、骨架加载、列宽拖拽），顶部用 VariantTabs 切换；外部头像/国旗图改为离线无网络依赖的纯本地回退。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Pattern as DragRowsPattern } from "./c-data-grid-14";
import { Pattern as ResizablePattern } from "./c-data-grid-15";
import { Pattern as PinnedPattern } from "./c-data-grid-16";
import { Pattern as SkeletonPattern } from "./c-data-grid-21";
import { Pattern as CrudPattern } from "./c-data-grid-22";
import { Pattern as AggregatesPattern } from "./c-data-grid-26";

const VARIANTS = [
  { key: "pinned", label: "固定列 + 拖宽" },
  { key: "crud", label: "CRUD 搜索筛选" },
  { key: "aggregates", label: "列级汇总底栏" },
  { key: "dnd-rows", label: "拖拽排序行" },
  { key: "skeleton", label: "骨架屏加载" },
  { key: "resizing", label: "列宽拖拽" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function ReUiDataGridDemo() {
  const [variant, setVariant] = useState<VariantKey>("pinned");

  return (
    <div className="relative flex h-[560px] w-full flex-col gap-3 overflow-hidden rounded-xl border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          ReUI Data Grid Suite · TanStack Table v9
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {variant === "pinned" && <PinnedPattern />}
        {variant === "crud" && <CrudPattern />}
        {variant === "aggregates" && <AggregatesPattern />}
        {variant === "dnd-rows" && <DragRowsPattern />}
        {variant === "skeleton" && <SkeletonPattern />}
        {variant === "resizing" && <ResizablePattern />}
      </div>
    </div>
  );
}
