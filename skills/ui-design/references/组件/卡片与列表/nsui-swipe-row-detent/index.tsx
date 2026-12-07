// 来源：https://design.helpmarq.com/components/swipe-row-detent （ns-ui，nikolas-sapa/ns-ui） · 许可证：MIT
// 移植：完整保留 DetentSwipe 机械分档吸附（Archive 76px / Flag 152px）、过拉非线性阻力压缩武装 Delete 与 3 秒倒计时撤销条；内联 <style> 迁入 nsui-swipe-row-detent.css 并加 nsui-srd- 前缀；修正 startUndo 中 burnRef 挂载时机使倒计时进度条立即绘制。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { DetentSwipe } from "./swipe-row-detent";
import "./nsui-swipe-row-detent.css";

interface RowItem {
  id: string;
  title: string;
  subtitle: string;
  flagged?: boolean;
}

const INITIAL_ROWS: RowItem[] = [
  {
    id: "1",
    title: "Q3 design review notes",
    subtitle: "Shared by Elena · 14m ago",
  },
  {
    id: "2",
    title: "Invoice #4089 — Cloud hosting",
    subtitle: "Due Friday · $1,240.00",
  },
  {
    id: "3",
    title: "Release v2.4 checklist",
    subtitle: "8 comments · 2 blockers left",
  },
];

export default function Demo() {
  const [rows, setRows] = useState<RowItem[]>(INITIAL_ROWS);
  const [log, setLog] = useState(
    "drag left: detent 1 Archive → detent 2 Flag → overtravel Delete (3s undo)",
  );

  const handleArchive = (item: RowItem) => {
    setRows((prev) => prev.filter((r) => r.id !== item.id));
    setLog(`archived "${item.title}"`);
  };

  const handleFlag = (item: RowItem) => {
    setRows((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, flagged: !r.flagged } : r)),
    );
    setLog(
      item.flagged
        ? `unflagged "${item.title}"`
        : `flagged "${item.title}"`,
    );
  };

  const handleDelete = (item: RowItem) => {
    setRows((prev) => prev.filter((r) => r.id !== item.id));
    setLog(`deleted "${item.title}"`);
  };

  const reset = () => {
    setRows(INITIAL_ROWS);
    setLog("list reset — drag left or focus a row & press → / ← / Enter / Esc");
  };

  return (
    <div className="nsui-swipe-row-detent-scope flex w-full items-center justify-center rounded-xl border border-border bg-background px-5 py-7 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-mono text-xs tracking-widest text-(--nsui-srd-muted)">
            ns-ui / swipe-row-detent
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 font-mono text-[11px] text-(--nsui-srd-muted) transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </div>

        <div className="overflow-hidden rounded-md border border-border bg-background">
          <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="font-mono text-[11px] tracking-widest text-(--nsui-srd-muted)">
              INBOX ({rows.length})
            </span>
            <span className="font-mono text-[10px] text-(--nsui-srd-muted)">
              ← swipe or tab + arrows
            </span>
          </header>

          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <p className="font-mono text-xs text-(--nsui-srd-muted)">
                Inbox zero
              </p>
              <button
                type="button"
                onClick={reset}
                className="cursor-pointer font-mono text-xs text-foreground underline underline-offset-4"
              >
                Restore rows
              </button>
            </div>
          ) : (
            <div className="[&>*:last-child_.nsui-srd-content]:border-b-0">
              {rows.map((item) => (
                <DetentSwipe
                  key={item.id}
                  title={item.flagged ? `★ ${item.title}` : item.title}
                  subtitle={item.subtitle}
                  onArchive={() => handleArchive(item)}
                  onFlag={() => handleFlag(item)}
                  onDelete={() => handleDelete(item)}
                />
              ))}
            </div>
          )}
        </div>

        <p className="mt-3 truncate font-mono text-[11px] text-(--nsui-srd-muted)">
          {log}
        </p>
      </div>
    </div>
  );
}
