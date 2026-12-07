// 来源: https://ui.minidev.pro/docs/query-builder | 许可证: MIT (amankaushik481/minidev-ui)
// 移植说明: 将 MiniDev 语义色变量映射到工程 shadcn 主题变量，IconButton 使用 @/ui/button 的 icon-sm 变体，附带实时表达式回显与重置。

import * as React from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/ui/button"
import { QueryBuilder, type Clause } from "./query-builder"

const INITIAL_CLAUSES: Clause[] = [
  { id: "1", field: "status", op: "is", value: "open" },
  { id: "2", field: "assignee", op: "is", value: "me" },
]

export default function MinidevQueryBuilderDemo() {
  const [clauses, setClauses] = React.useState<Clause[]>(INITIAL_CLAUSES)

  const expression = clauses.length
    ? clauses
        .map((c) => `${c.field} ${c.op} ${c.value ? `"${c.value}"` : '""'}`)
        .join(" AND ")
    : "No active filters (matches all records)"

  return (
    <div className="w-full space-y-3">
      <QueryBuilder
        value={clauses}
        onChange={setClauses}
        fields={["status", "assignee", "priority", "label"]}
        operators={["is", "is not", "contains"]}
      />
      <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
        <code className="min-w-0 truncate text-muted-foreground">
          {expression}
        </code>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={() => setClauses(INITIAL_CLAUSES)}
          className="shrink-0 text-muted-foreground"
        >
          <RotateCcw className="size-3" />
          Reset
        </Button>
      </div>
    </div>
  )
}
