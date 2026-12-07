// 来源：https://eased.dev/components/checkbox（checkbox.json、checkbox-demo.json、eased-motion.json、eased-tokens.json）｜许可证：MIT（easedui/ui）
// 移植说明：将 Eased 的颜色、圆角、阴影与弹簧曲线以 --eased-cb-* 前缀隔离到局部样式表，不写 @theme；保留三点单路径对勾⇄半选横杠变形与 Export to CSV 完整交互。

import { useState, type ReactNode } from "react";
import { Checkbox, CheckboxGroup } from "./checkbox";
import "./eased-checkbox.css";

const COLUMNS = [
  { value: "invoice", label: "Invoice number" },
  { value: "customer", label: "Customer" },
  { value: "amount", label: "Amount" },
  { value: "status", label: "Status" },
  { value: "due", label: "Due date" },
];

function DemoFrame({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex w-full max-w-sm flex-col overflow-hidden rounded-(--eased-cb-radius-panel) bg-(--eased-cb-surface)"
      style={{ boxShadow: "var(--eased-cb-shadow-resting)" }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-(--eased-cb-line-subtle) px-(--eased-cb-pad) py-3">
        <span className="eased-checkbox-indeterminate-text-ui font-medium text-(--eased-cb-text)">
          {title}
        </span>
        {meta && (
          <span className="eased-checkbox-indeterminate-text-ui-sm tabular-nums text-(--eased-cb-text-muted)">
            {meta}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function EasedCheckboxIndeterminateDemo() {
  const [value, setValue] = useState<string[]>(["invoice", "amount", "status"]);

  return (
    <div className="eased-checkbox-indeterminate-scope flex w-full justify-center">
      <DemoFrame
        title="Export to CSV"
        meta={`${value.length} of ${COLUMNS.length} columns`}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-(--eased-cb-pad) py-3">
          <CheckboxGroup
            aria-label="Columns"
            value={value}
            onValueChange={setValue}
            allValues={COLUMNS.map((c) => c.value)}
          >
            <Checkbox parent>All columns</Checkbox>
            <div className="ms-1.5 flex flex-col border-s border-(--eased-cb-line-subtle) ps-4">
              {COLUMNS.map((c) => (
                <Checkbox key={c.value} value={c.value}>
                  {c.label}
                </Checkbox>
              ))}
            </div>
          </CheckboxGroup>
          <div className="flex flex-col border-t border-(--eased-cb-line-subtle) pt-3">
            <Checkbox
              defaultChecked
              description="Adds a row with the total of each number column."
            >
              Include totals
            </Checkbox>
            <Checkbox disabled description="Available on the Business plan.">
              Schedule a weekly export
            </Checkbox>
          </div>
        </div>
      </DemoFrame>
    </div>
  );
}
