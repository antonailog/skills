// 来源：https://diceui.com/docs/components/base/data-grid (sadmann7/diceui) | 许可证：MIT
// 移植说明：完整移植 DiceUI 虚拟滚动电子表格（9 种单元格编辑器、区域框选、右键菜单、查找高亮、四档行高、列宽拖拽、固定/隐藏/排序、撤销重做、新增/删除行）；将全局 Cmd+F/Cmd+Z 快捷键收敛为仅在当前网格聚焦时触发，避免候选页多 Demo 抢快捷键。

import type { ColumnDef } from "@tanstack/react-table";
import {
  CheckSquare,
  FileText,
  Lock,
  LockOpen,
  Plus,
  Redo2,
  Rows2,
  Rows3,
  Rows4,
  Search,
  Trash2,
  Undo2,
} from "lucide-react";
import * as React from "react";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { DataGrid } from "./components/data-grid";
import { useDataGrid } from "./hooks/use-data-grid";
import type { DataGridFeatures } from "./lib/data-grid-features";
import type { FileCellData, RowHeightValue } from "./lib/data-grid-types";

interface ProjectTask {
  id: string;
  title: string;
  notes: string;
  status: string;
  tags: string[];
  budget: number;
  approved: boolean;
  featured: boolean;
  dueDate: string;
  docsUrl: string;
  attachments: FileCellData[];
}

const STATUS_OPTIONS = [
  { label: "Backlog", value: "backlog" },
  { label: "In Progress", value: "in-progress" },
  { label: "In Review", value: "in-review" },
  { label: "Done", value: "done" },
  { label: "Blocked", value: "blocked" },
];

const TAG_OPTIONS = [
  { label: "Frontend", value: "frontend" },
  { label: "Backend", value: "backend" },
  { label: "Design", value: "design" },
  { label: "Infra", value: "infra" },
  { label: "AI", value: "ai" },
  { label: "Security", value: "security" },
  { label: "Perf", value: "perf" },
];

const TITLES = [
  "Virtual scroll engine tuning",
  "Design token dark mode audit",
  "OAuth2 PKCE refresh flow",
  "Webhook retry dead-letter queue",
  "Spreadsheet clipboard TSV parser",
  "Row selection keyboard focus",
  "Analytics funnel rollup query",
  "Edge cache invalidation rules",
  "Billing proration invoice PDF",
  "Real-time presence cursor sync",
  "RBAC policy evaluator cache",
  "Command palette fuzzy search",
];

const NOTES = [
  "Benchmarked 10k rows at 60fps across Safari and Chrome; keep overscan at 6.",
  "Verify contrast ratio on muted badges in high-contrast dark surfaces.",
  "Rotate refresh token on every exchange and revoke family on reuse.",
  "Exponential backoff up to 6 attempts with jitter and alert threshold.",
  "Preserve quoted newlines and embedded tabs when pasting from Sheets.",
  "Keep Shift+Arrow selection anchored while scrolling beyond viewport.",
];

const DOC_URLS = [
  "https://diceui.com/docs/components/base/data-grid",
  "https://tanstack.com/table/latest",
  "https://base-ui.com/react/overview/quick-start",
  "https://tailwindcss.com/docs",
];

function createInitialTasks(count: number): ProjectTask[] {
  return Array.from({ length: count }, (_, i) => {
    const status = STATUS_OPTIONS[i % STATUS_OPTIONS.length]!.value;
    const tagA = TAG_OPTIONS[i % TAG_OPTIONS.length]!.value;
    const tagB = TAG_OPTIONS[(i + 2) % TAG_OPTIONS.length]!.value;
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String(((i * 3) % 27) + 1).padStart(2, "0");
    return {
      id: `task-${i + 1}`,
      title: `${TITLES[i % TITLES.length]} #${i + 1}`,
      notes: NOTES[i % NOTES.length]!,
      status,
      tags: i % 3 === 0 ? [tagA, tagB] : [tagA],
      budget: 2400 + ((i * 1350) % 28000),
      approved: i % 2 === 0,
      featured: i % 4 === 0,
      dueDate: `2026-${month}-${day}`,
      docsUrl: DOC_URLS[i % DOC_URLS.length]!,
      attachments:
        i % 3 === 0
          ? [
              {
                id: `file-${i + 1}`,
                name: `spec-v${(i % 4) + 1}.pdf`,
                size: 148_000 + i * 2400,
                type: "application/pdf",
              },
            ]
          : [],
    };
  });
}

const ROW_HEIGHTS: { value: RowHeightValue; label: string }[] = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "tall", label: "Tall" },
  { value: "extra-tall", label: "Extra Tall" },
];

export default function DiceUiDataGridDemo() {
  const [data, setData] = React.useState<ProjectTask[]>(() =>
    createInitialTasks(60),
  );
  const [readOnly, setReadOnly] = React.useState(false);

  const columns = React.useMemo<ColumnDef<DataGridFeatures, ProjectTask>[]>(
    () => [
      {
        id: "select",
        size: 44,
        enableSorting: false,
        enableHiding: false,
        enableResizing: false,
        enablePinning: false,
        enableOrdering: false,
        header: ({ table }) => (
          <div className="flex size-full items-center justify-center">
            <Checkbox
              aria-label="Select all rows"
              checked={
                table.getIsAllRowsSelected() ||
                (table.getIsSomeRowsSelected() && "indeterminate")
              }
              onCheckedChange={(val) => table.toggleAllRowsSelected(!!val)}
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="group/row-sel flex size-full items-center justify-center">
            <span
              className={
                row.getIsSelected()
                  ? "hidden"
                  : "text-xs text-muted-foreground tabular-nums group-hover/row-sel:hidden"
              }
            >
              {row.index + 1}
            </span>
            <Checkbox
              aria-label={`Select row ${row.index + 1}`}
              checked={row.getIsSelected()}
              onCheckedChange={(val) => row.toggleSelected(!!val)}
              className={
                row.getIsSelected()
                  ? "flex"
                  : "hidden group-hover/row-sel:flex"
              }
            />
          </div>
        ),
      },
      {
        id: "title",
        accessorKey: "title",
        header: "Task",
        size: 240,
        meta: {
          label: "Task",
          variant: "text",
        },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Status",
        size: 150,
        meta: {
          label: "Status",
          variant: "select",
          options: STATUS_OPTIONS,
        },
      },
      {
        id: "tags",
        accessorKey: "tags",
        header: "Tags",
        size: 190,
        meta: {
          label: "Tags",
          variant: "multi-select",
          options: TAG_OPTIONS,
        },
      },
      {
        id: "budget",
        accessorKey: "budget",
        header: "Budget",
        size: 130,
        meta: {
          label: "Budget",
          variant: "number",
          min: 0,
          step: 100,
          format: {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
          },
        },
      },
      {
        id: "dueDate",
        accessorKey: "dueDate",
        header: "Due Date",
        size: 140,
        meta: {
          label: "Due Date",
          variant: "date",
        },
      },
      {
        id: "approved",
        accessorKey: "approved",
        header: "Approved",
        size: 110,
        meta: {
          label: "Approved",
          variant: "boolean",
          control: "checkbox",
        },
      },
      {
        id: "featured",
        accessorKey: "featured",
        header: "Live",
        size: 95,
        meta: {
          label: "Live",
          variant: "boolean",
          control: "switch",
        },
      },
      {
        id: "notes",
        accessorKey: "notes",
        header: "Notes",
        size: 240,
        meta: {
          label: "Notes",
          variant: "long-text",
        },
      },
      {
        id: "docsUrl",
        accessorKey: "docsUrl",
        header: "Reference URL",
        size: 200,
        meta: {
          label: "Reference URL",
          variant: "url",
        },
      },
      {
        id: "attachments",
        accessorKey: "attachments",
        header: "Files",
        size: 180,
        meta: {
          label: "Files",
          variant: "file",
          multiple: true,
          maxFiles: 4,
          icon: FileText,
        },
      },
    ],
    [],
  );

  const grid = useDataGrid({
    data,
    columns,
    getRowId: (row) => row.id,
    onDataChange: (nextData) => setData(nextData),
    readOnly,
    enableSearch: true,
    enablePaste: true,
    enableRowDeletion: true,
    enableUndoRedo: true,
    initialState: {
      columnPinning: { start: ["select", "title"], end: [] },
    },
    createRow: () => ({
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `New task #${data.length + 1}`,
      notes: "",
      status: "backlog",
      tags: ["frontend"],
      budget: 5000,
      approved: false,
      featured: false,
      dueDate: "2026-12-01",
      docsUrl: "https://diceui.com",
      attachments: [],
    }),
    uploadFiles: async ({ files }) =>
      files.map((file, idx) => ({
        id: `upload-${Date.now()}-${idx}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
      })),
  });

  const { table } = grid;

  return (
    <div className="relative flex h-[560px] w-full flex-col gap-2.5 overflow-hidden rounded-xl border bg-background p-3">
      <table.Subscribe
        selector={(state) => ({
          rowSelection: state.rowSelection,
          rowHeight: state.rowHeight,
          undoRedo: state.undoRedo,
        })}
      >
        {({ rowSelection, rowHeight, undoRedo }) => {
          const selectedRowIds = Object.keys(rowSelection ?? {}).filter(
            (key) => rowSelection?.[key],
          );
          const RowHeightIcon =
            rowHeight === "short"
              ? Rows4
              : rowHeight === "medium"
                ? Rows3
                : Rows2;

          return (
            <div
              role="toolbar"
              aria-label="Data grid controls"
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Sprint Tracker
                </span>
                <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                  {data.length} rows · 9 editors
                </span>
                {selectedRowIds.length > 0 && (
                  <div className="flex items-center gap-1.5 rounded-md border bg-muted/60 px-2 py-0.5 text-xs">
                    <CheckSquare className="size-3.5 text-primary" />
                    <span>{selectedRowIds.length} selected</span>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          table.deleteRows(selectedRowIds);
                          table.clearRowSelection();
                        }}
                        className="ml-1 inline-flex cursor-pointer items-center gap-1 font-medium text-destructive hover:underline"
                      >
                        <Trash2 className="size-3" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.undo()}
                  disabled={readOnly || !undoRedo.canUndo}
                  title="Undo"
                >
                  <Undo2 className="size-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.redo()}
                  disabled={readOnly || !undoRedo.canRedo}
                  title="Redo"
                >
                  <Redo2 className="size-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    table.getSearchOpen()
                      ? table.closeSearch()
                      : table.openSearch()
                  }
                >
                  <Search className="size-3.5" />
                  Find
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <RowHeightIcon className="size-3.5" />
                      {ROW_HEIGHTS.find((h) => h.value === rowHeight)?.label ??
                        "Short"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {ROW_HEIGHTS.map((option) => (
                      <DropdownMenuItem
                        key={option.value}
                        onClick={() => table.setRowHeight(option.value)}
                      >
                        {option.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  variant={readOnly ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setReadOnly((prev) => !prev)}
                >
                  {readOnly ? (
                    <>
                      <Lock className="size-3.5" />
                      Read-only
                    </>
                  ) : (
                    <>
                      <LockOpen className="size-3.5" />
                      Editable
                    </>
                  )}
                </Button>
                {!readOnly && (
                  <Button
                    size="sm"
                    onClick={() => {
                      void grid.onRowAdd?.();
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Row
                  </Button>
                )}
              </div>
            </div>
          );
        }}
      </table.Subscribe>

      <DataGrid {...grid} height={490} className="min-h-0 flex-1" />
    </div>
  );
}
