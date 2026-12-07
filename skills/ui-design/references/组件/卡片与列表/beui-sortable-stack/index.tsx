// 来源: https://beui.dev/components/motion/sortable-stack | 许可: MIT（starc007/ui-components 仓库 LICENSE）
// 移植改动: 完整保留原作 SortableList/Group/Item/Handle/ItemContent/Undo 原语及 ease.ts、i18n.tsx 依赖，路径改为同目录相对导入；提供 5 条任务优先级演示数据

import { SortableStack } from "./sortable-stack";

type TaskItem = {
  id: string;
  title: string;
  meta: string;
  tag: string;
};

const INITIAL_TASKS: TaskItem[] = [
  {
    id: "tokens",
    title: "Finalize motion spring tokens",
    meta: "Design system · 20m",
    tag: "P0",
  },
  {
    id: "a11y",
    title: "Audit keyboard handle announcements",
    meta: "Accessibility · 35m",
    tag: "P1",
  },
  {
    id: "undo",
    title: "Verify undo reorder focus restoration",
    meta: "Interactions · 15m",
    tag: "P1",
  },
  {
    id: "docs",
    title: "Write composable API examples",
    meta: "Documentation · 45m",
    tag: "P2",
  },
];

export default function BeuiSortableStackDemo() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center">
      <SortableStack
        defaultItems={INITIAL_TASKS}
        getItemLabel={(item) => item.title}
        label="Release checklist"
        renderItem={(item, index) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {item.title}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {item.meta}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {item.tag}
              </span>
              <span className="w-4 text-right font-mono text-xs tabular-nums text-muted-foreground">
                {index + 1}
              </span>
            </div>
          </div>
        )}
      />
    </div>
  );
}
