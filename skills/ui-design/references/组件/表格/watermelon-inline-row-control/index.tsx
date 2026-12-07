// 来源：https://ui.watermelon.sh/components/inline-table-control (WatermelonCorp/watermelon-platform) | 许可证：MIT
// 移植说明：完整保留 Motion LayoutGroup 整行内联编辑微交互，为 layoutId 增加实例前缀防冲突，放入布局类迷你应用框。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { InlineTableControl, type TableItem } from "./inline-table-control";

const INITIAL_EXPENSES: TableItem[] = [
  { id: "1", expense: "Cloud Hosting", method: "Corporate Card", amount: "1,280.00" },
  { id: "2", expense: "Figma Enterprise", method: "Credit Card", amount: "540.00" },
  { id: "3", expense: "Team Offsite", method: "Debit Card", amount: "890.50" },
  { id: "4", expense: "Office Supplies", method: "Bank Transfer", amount: "245.00" },
  { id: "5", expense: "Analytics API", method: "Credit Card", amount: "320.00" },
];

export default function WatermelonInlineRowControlDemo() {
  const [data, setData] = useState<TableItem[]>(INITIAL_EXPENSES);
  const [edited, setEdited] = useState(false);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Monthly Expenses
          </h3>
          <p className="text-xs text-muted-foreground">
            Click the pencil icon on any row to expand inline edit mode
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!edited}
          onClick={() => {
            setData(INITIAL_EXPENSES.map((item) => ({ ...item })));
            setEdited(false);
          }}
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>
      </div>
      <div className="flex flex-1 items-center justify-center overflow-y-auto">
        <InlineTableControl
          data={data}
          onUpdate={(updated) => {
            setData((prev) =>
              prev.map((row) => (row.id === updated.id ? updated : row)),
            );
            setEdited(true);
          }}
        />
      </div>
    </div>
  );
}
