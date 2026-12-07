// 来源：https://www.kibo-ui.com/components/table (shadcnblocks/kibo) | 许可证：MIT
// 移植说明：未安装 jotai，TableProvider 改用组件内 useState 管理排序状态（避免跨实例串扰）；改用 @tanstack/react-table/legacy 适配已安装的 v9；DropdownMenu 设为非模态；配官方风格的产品功能路线图示例数据与空状态切换。

import { useMemo, useState } from "react";
import { ChevronRightIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import {
  TableBody,
  TableCell,
  TableColumnHeader,
  TableHead,
  TableHeader,
  TableHeaderGroup,
  TableProvider,
  TableRow,
  type ColumnDef,
} from "./kibo-table";

interface RoadmapFeature {
  id: string;
  name: string;
  startAt: Date;
  endAt: Date;
  status: {
    id: string;
    name: string;
    color: string;
  };
  owner: {
    name: string;
    initials: string;
    hue: string;
  };
  group: string;
  product: string;
  release: string;
}

const sampleFeatures: RoadmapFeature[] = [
  {
    id: "feat-1",
    name: "Compound Table Primitives",
    startAt: new Date("2026-01-12"),
    endAt: new Date("2026-02-28"),
    status: { id: "done", name: "Done", color: "#10B981" },
    owner: { name: "Hayden Bleasel", initials: "HB", hue: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
    group: "Core UI",
    product: "Design System",
    release: "v2.4",
  },
  {
    id: "feat-2",
    name: "Gantt Timeline Canvas",
    startAt: new Date("2026-02-04"),
    endAt: new Date("2026-04-15"),
    status: { id: "in-progress", name: "In Progress", color: "#F59E0B" },
    owner: { name: "Elena Vance", initials: "EV", hue: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
    group: "Planning",
    product: "Roadmap App",
    release: "v2.5",
  },
  {
    id: "feat-3",
    name: "AI Command Composer",
    startAt: new Date("2026-03-01"),
    endAt: new Date("2026-05-10"),
    status: { id: "in-progress", name: "In Progress", color: "#F59E0B" },
    owner: { name: "Marcus Chen", initials: "MC", hue: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
    group: "Intelligence",
    product: "Workspace",
    release: "v2.5",
  },
  {
    id: "feat-4",
    name: "Kanban Board Drag Sync",
    startAt: new Date("2026-01-20"),
    endAt: new Date("2026-03-05"),
    status: { id: "done", name: "Done", color: "#10B981" },
    owner: { name: "Priya Nair", initials: "PN", hue: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
    group: "Planning",
    product: "Roadmap App",
    release: "v2.4",
  },
  {
    id: "feat-5",
    name: "Multi-Region Webhook Relay",
    startAt: new Date("2026-04-02"),
    endAt: new Date("2026-06-18"),
    status: { id: "planned", name: "Planned", color: "#6B7280" },
    owner: { name: "Devon Brooks", initials: "DB", hue: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
    group: "Platform",
    product: "Cloud API",
    release: "v3.0",
  },
  {
    id: "feat-6",
    name: "Zero-Downtime Schema Migrations",
    startAt: new Date("2026-03-18"),
    endAt: new Date("2026-05-24"),
    status: { id: "in-progress", name: "In Progress", color: "#F59E0B" },
    owner: { name: "Sora Takahashi", initials: "ST", hue: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300" },
    group: "Infrastructure",
    product: "Cloud API",
    release: "v2.6",
  },
  {
    id: "feat-7",
    name: "Audit Log Streaming Export",
    startAt: new Date("2026-05-01"),
    endAt: new Date("2026-07-12"),
    status: { id: "planned", name: "Planned", color: "#6B7280" },
    owner: { name: "Clara Jensen", initials: "CJ", hue: "bg-teal-500/15 text-teal-700 dark:text-teal-300" },
    group: "Security",
    product: "Enterprise",
    release: "v3.0",
  },
  {
    id: "feat-8",
    name: "Declarative Theme Token Editor",
    startAt: new Date("2026-02-14"),
    endAt: new Date("2026-03-29"),
    status: { id: "done", name: "Done", color: "#10B981" },
    owner: { name: "Liam O'Connor", initials: "LO", hue: "bg-orange-500/15 text-orange-700 dark:text-orange-300" },
    group: "Core UI",
    product: "Design System",
    release: "v2.4",
  },
];

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);

const VARIANTS = [
  { key: "roadmap", label: "复合组件表（含排序与自定义插槽）" },
  { key: "empty", label: "空状态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function KiboCompoundTableDemo() {
  const [variant, setVariant] = useState<Variant>("roadmap");

  const columns = useMemo<ColumnDef<RoadmapFeature>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Avatar className="size-6">
                <AvatarFallback
                  className={`text-[10px] font-semibold ${row.original.owner.hue}`}
                >
                  {row.original.owner.initials}
                </AvatarFallback>
              </Avatar>
              <span
                className="absolute right-0 bottom-0 size-2 rounded-full ring-2 ring-background"
                style={{ backgroundColor: row.original.status.color }}
              />
            </div>
            <div>
              <span className="font-medium">{row.original.name}</span>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>{row.original.product}</span>
                <ChevronRightIcon className="size-3" />
                <span>{row.original.group}</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "startAt",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Start At" />
        ),
        cell: ({ row }) => formatDate(row.original.startAt),
      },
      {
        accessorKey: "endAt",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="End At" />
        ),
        cell: ({ row }) => formatDate(row.original.endAt),
      },
      {
        id: "status",
        accessorFn: (row) => row.status.name,
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: row.original.status.color }}
            />
            <span>{row.original.status.name}</span>
          </div>
        ),
      },
      {
        id: "owner",
        accessorFn: (row) => row.owner.name,
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Owner" />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.owner.name}</span>
        ),
      },
      {
        accessorKey: "release",
        header: ({ column }) => (
          <TableColumnHeader column={column} title="Release" />
        ),
        cell: ({ row }) => (
          <span className="inline-flex items-center rounded-md border bg-muted/50 px-2 py-0.5 font-mono text-xs">
            {row.original.release}
          </span>
        ),
      },
    ],
    [],
  );

  const data = useMemo(
    () => (variant === "empty" ? [] : sampleFeatures),
    [variant],
  );

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-6 py-3">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          点击任意列头打开下拉菜单切换 Asc / Desc 排序
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto w-full max-w-6xl rounded-lg border bg-card">
          <TableProvider columns={columns} data={data}>
            <TableHeader>
              {({ headerGroup }) => (
                <TableHeaderGroup
                  headerGroup={headerGroup}
                  key={headerGroup.id}
                >
                  {({ header }) => (
                    <TableHead header={header} key={header.id} />
                  )}
                </TableHeaderGroup>
              )}
            </TableHeader>
            <TableBody>
              {({ row }) => (
                <TableRow key={row.id} row={row}>
                  {({ cell }) => <TableCell cell={cell} key={cell.id} />}
                </TableRow>
              )}
            </TableBody>
          </TableProvider>
        </div>
      </div>
    </div>
  );
}
