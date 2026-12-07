// https://ui.tinkererslabs.com/docs/components/csv-viewer/ | License: MIT (Tinkerers-Labs/mischief-ui)
// 保留原作 CsvViewer 的表头数值优先/字符串排序、maxRows 超长截断提示、120ms 防闪烁延迟加载、空态与错误态；
// 因环境未安装 papaparse，默认解析器改为内置 RFC 4180 CSV 解析器（同样支持字符串与 File 对象），并演示全部 4 种状态。

import { useMemo, useRef, useState } from "react";
import { RotateCcw, Upload } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { CsvViewer, type CsvParser } from "./csv-viewer";

const INVOICES_CSV = `Invoice,Customer,Seats,Amount,Status,Due Date
INV-1041,Northwind Systems,45,12400,Paid,2026-03-01
INV-1042,Helios Robotics,18,4850,Paid,2026-03-04
INV-1043,Meridian Studio,12,3200,Pending,2026-03-10
INV-1044,Cobalt Analytics,120,28900,Paid,2026-03-12
INV-1045,Sable BioLabs,64,16500,Overdue,2026-02-28
INV-1046,Loomis Freight,9,2150,Paid,2026-03-14
INV-1047,Verve Design Co.,28,7400,Pending,2026-03-18
INV-1048,Kestrel Cloud,85,21300,Paid,2026-03-19
INV-1049,Bramble Energy,32,8900,Overdue,2026-02-25
INV-1050,Asterisk Media,14,3750,Paid,2026-03-21
INV-1051,Cinder Hardware,50,14200,Pending,2026-03-24
INV-1052,Halcyon Labs,6,1480,Paid,2026-03-26`;

const VARIANTS = [
  { key: "ready", label: "表格排序 + 截断" },
  { key: "loading", label: "延迟加载态" },
  { key: "empty", label: "空表格态" },
  { key: "error", label: "错误告警态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("ready");
  const [maxRows, setMaxRows] = useState(8);
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slowParser = useMemo<CsvParser>(() => {
    return async (src) => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const text = src instanceof File ? await src.text() : src;
      const lines = text.trim().split(/\r?\n/);
      const [header = "", ...rest] = lines;
      return {
        fields: header.split(","),
        rows: rest.map((line) => line.split(",")),
      };
    };
  }, []);

  const failingParser = useMemo<CsvParser>(() => {
    return async () => {
      throw new Error(
        'CsvViewer needs the "papaparse" package, or a valid CSV source.',
      );
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

        {variant === "ready" && (
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setMaxRows((m) => (m === 8 ? 200 : 8))}
            >
              {maxRows === 8 ? "显示全部 12 行" : "截断前 8 行"}
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-3" />
              {customFile ? customFile.name : "选本地 CSV"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                if (f) setCustomFile(f);
              }}
            />
          </div>
        )}

        {variant === "loading" && (
          <Button
            variant="outline"
            size="xs"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            <RotateCcw className="size-3" />
            重放加载
          </Button>
        )}
      </div>

      {variant === "ready" && (
        <CsvViewer
          source={customFile ?? INVOICES_CSV}
          maxRows={maxRows}
          label="Invoices CSV"
        />
      )}

      {variant === "loading" && (
        <CsvViewer
          key={`loading-${replayKey}`}
          source={INVOICES_CSV}
          parser={slowParser}
          maxRows={8}
          loadingLabel="Reading the file…"
        />
      )}

      {variant === "empty" && (
        <CsvViewer
          table={{ fields: ["Invoice", "Customer", "Amount"], rows: [] }}
          emptyLabel="This file has no rows."
        />
      )}

      {variant === "error" && (
        <CsvViewer source="broken.csv" parser={failingParser} />
      )}
    </div>
  );
}
