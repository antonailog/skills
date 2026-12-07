// 来源：https://beui.dev/components/table (starc007/ui-components table + table-async) | 许可证：MIT
// 移植说明：完整移植 beUI 的虚拟滚动表格与异步分页加载表格（含 Motion 复选框、排序、拖动调宽、拖拽换序、首屏骨架屏、触底加载下一页与空状态），放进布局类迷你应用框并以 VariantTabs 切换三个场景。

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2Icon, RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Table, type TableColumn } from "./beui-table";

interface AccountRow {
  id: string;
  account: string;
  owner: string;
  plan: "Enterprise" | "Scale" | "Starter";
  region: "US-East" | "EU-West" | "AP-Tokyo" | "US-West";
  status: "Active" | "Trial" | "Paused";
  mrr: number;
  seats: number;
}

const COMPANIES = [
  "Linear Labs",
  "Northstar Cloud",
  "Vektor AI",
  "Cobalt Systems",
  "Meridian Pay",
  "Helios Robotics",
  "Kestrel Bio",
  "Aether Data",
  "Solstice Media",
  "Atlas Freight",
  "Quarry Health",
  "Harbor FinTech",
];

const OWNERS = [
  "Saurabh Sharma",
  "Maya Lin",
  "Daniel Park",
  "Sofia Alvarez",
  "Noah Wright",
  "Hana Sato",
  "Liam Patel",
  "Chloe Bennett",
];

const PLANS: AccountRow["plan"][] = ["Enterprise", "Scale", "Starter"];
const REGIONS: AccountRow["region"][] = [
  "US-East",
  "EU-West",
  "AP-Tokyo",
  "US-West",
];
const STATUSES: AccountRow["status"][] = ["Active", "Active", "Trial", "Paused"];

function makeRow(index: number): AccountRow {
  const plan = PLANS[index % PLANS.length];
  const baseMrr = plan === "Enterprise" ? 4800 : plan === "Scale" ? 1400 : 290;
  return {
    id: `ACC-${String(index + 1).padStart(5, "0")}`,
    account: `${COMPANIES[index % COMPANIES.length]} #${index + 1}`,
    owner: OWNERS[(index * 3) % OWNERS.length],
    plan,
    region: REGIONS[(index * 5) % REGIONS.length],
    status: STATUSES[index % STATUSES.length],
    mrr: baseMrr + ((index * 137) % 1800),
    seats: 5 + ((index * 11) % 240),
  };
}

const TEN_THOUSAND_ROWS: AccountRow[] = Array.from({ length: 10000 }, (_, i) =>
  makeRow(i),
);

const STATUS_STYLE: Record<AccountRow["status"], string> = {
  Active:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  Trial:
    "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  Paused: "bg-muted text-muted-foreground border-border",
};

const COLUMNS: TableColumn<AccountRow>[] = [
  {
    key: "id",
    header: "ID",
    width: "120px",
    sortable: true,
    cell: (row) => (
      <span className="font-mono text-xs text-muted-foreground">{row.id}</span>
    ),
  },
  {
    key: "account",
    header: "Account",
    width: "220px",
    sortable: true,
    cell: (row) => <span className="font-medium">{row.account}</span>,
  },
  {
    key: "owner",
    header: "Owner",
    width: "160px",
    sortable: true,
  },
  {
    key: "plan",
    header: "Plan",
    width: "120px",
    sortable: true,
  },
  {
    key: "region",
    header: "Region",
    width: "120px",
    sortable: true,
  },
  {
    key: "status",
    header: "Status",
    width: "110px",
    sortable: true,
    cell: (row) => (
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[row.status]}`}
      >
        {row.status}
      </span>
    ),
  },
  {
    key: "mrr",
    header: "MRR",
    width: "115px",
    align: "right",
    sortable: true,
    sortValue: (row) => row.mrr,
    cell: (row) => (
      <span className="tabular-nums font-medium">
        ${row.mrr.toLocaleString("en-US")}
      </span>
    ),
  },
  {
    key: "seats",
    header: "Seats",
    width: "96px",
    align: "right",
    sortable: true,
    sortValue: (row) => row.seats,
    cell: (row) => <span className="tabular-nums">{row.seats}</span>,
  },
];

const VARIANTS = [
  { key: "virtual", label: "10,000 行虚拟滚动" },
  { key: "async", label: "异步骨架 & 触底加载" },
  { key: "empty", label: "空状态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const ASYNC_PAGE_SIZE = 25;
const ASYNC_MAX_ROWS = 150;

export default function BeuiVirtualAsyncTableDemo() {
  const [variant, setVariant] = useState<Variant>("virtual");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "ACC-00001",
    "ACC-00003",
  ]);

  // Async infinite scroll state
  const [asyncRows, setAsyncRows] = useState<AccountRow[]>([]);
  const [asyncLoading, setAsyncLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const loadInitialAsync = useCallback(() => {
    clearTimer();
    setAsyncRows([]);
    setAsyncLoading(true);
    timerRef.current = setTimeout(() => {
      setAsyncRows(TEN_THOUSAND_ROWS.slice(0, ASYNC_PAGE_SIZE));
      setAsyncLoading(false);
    }, 850);
  }, [clearTimer]);

  const loadNextPage = useCallback(() => {
    if (asyncLoading || asyncRows.length >= ASYNC_MAX_ROWS) return;
    setAsyncLoading(true);
    clearTimer();
    timerRef.current = setTimeout(() => {
      setAsyncRows((prev) => {
        const nextCount = Math.min(ASYNC_MAX_ROWS, prev.length + ASYNC_PAGE_SIZE);
        return TEN_THOUSAND_ROWS.slice(0, nextCount);
      });
      setAsyncLoading(false);
    }, 650);
  }, [asyncLoading, asyncRows.length, clearTimer]);

  useEffect(() => {
    if (variant === "async") {
      loadInitialAsync();
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [variant, loadInitialAsync, clearTimer]);

  const emptyColumns = useMemo(() => COLUMNS.slice(0, 6), []);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-6 py-3">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {variant === "virtual" && (
            <>
              <span>
                共 <strong className="text-foreground tabular-nums">10,000</strong>{" "}
                行 · 已选{" "}
                <strong className="text-foreground tabular-nums">
                  {selectedIds.length}
                </strong>{" "}
                行
              </span>
              <span className="hidden sm:inline">
                支持列排序、拖边界调宽、拖左侧手柄换序
              </span>
            </>
          )}
          {variant === "async" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                {asyncLoading && <Loader2Icon className="size-3.5 animate-spin" />}
                已加载{" "}
                <strong className="text-foreground tabular-nums">
                  {asyncRows.length}
                </strong>{" "}
                / {ASYNC_MAX_ROWS} 行
                {asyncRows.length < ASYNC_MAX_ROWS && "（滚至底部自动加载）"}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-7 gap-1.5 text-xs"
                onClick={loadInitialAsync}
              >
                <RotateCcwIcon className="size-3" />
                重放首屏骨架
              </Button>
            </>
          )}
          {variant === "empty" && <span>无数据空状态回退</span>}
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-5">
        {variant === "virtual" && (
          <Table
            data={TEN_THOUSAND_ROWS}
            columns={COLUMNS}
            getRowId={(r) => r.id}
            selectable
            selectedRowIds={selectedIds}
            onSelectionChange={setSelectedIds}
            resizable
            reorderable
            rowHeight={44}
            height={452}
          />
        )}

        {variant === "async" && (
          <Table
            data={asyncRows}
            columns={COLUMNS}
            getRowId={(r) => r.id}
            selectable
            resizable
            loading={asyncLoading}
            skeletonRows={3}
            onEndReached={
              asyncRows.length < ASYNC_MAX_ROWS ? loadNextPage : undefined
            }
            rowHeight={44}
            height={452}
          />
        )}

        {variant === "empty" && (
          <Table
            data={[]}
            columns={emptyColumns}
            height={452}
            emptyState={
              <div className="flex flex-col items-center gap-1 py-10">
                <p className="text-sm font-medium text-foreground">
                  No accounts found
                </p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your filters or creating a new account record.
                </p>
              </div>
            }
          />
        )}
      </div>
    </div>
  );
}
