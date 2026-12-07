// 来源：https://design.helpmarq.com/components/toast-undo-fuse （ns-ui，nikolas-sapa/ns-ui） · 许可证：MIT
// 移植：照官方 demo.tsx 原样还原（INBOX 三条归档按钮 + 常驻 ShortFuse 导火索撤销条 + 状态日志），去掉 min-h-screen 改为卡片内边距，ns-ui 主题色限定在 .nsui-toast-undo-fuse-scope 内。
import { useCallback, useState } from "react";
import { ShortFuse } from "./ShortFuse";
import "./nsui-toast-undo-fuse.css";

const ITEMS = [
  { id: 1, title: "Q3 planning notes", subtitle: "Shared doc · edited 2h ago" },
  { id: 2, title: "Invoice #4021", subtitle: "Paid · $1,240.00" },
  { id: 3, title: "Design review thread", subtitle: "12 replies · unread" },
];

export default function Demo() {
  const [slot, setSlot] = useState<{ key: number; index: number }>({
    key: 0,
    index: 0,
  });
  const [log, setLog] = useState("archived on load — hover or Tab to pause");

  const archive = useCallback((index: number) => {
    setSlot((s) => ({ key: s.key + 1, index }));
    setLog(`archived "${ITEMS[index].title}" — hover or Tab to pause`);
  }, []);

  const advance = useCallback(
    (reason: "undone" | "dismissed") => {
      const item = ITEMS[slot.index];
      setLog(
        reason === "undone"
          ? `restored "${item.title}"`
          : `"${item.title}" gone — fuse burned out`
      );
      setSlot((s) => ({ key: s.key + 1, index: (s.index + 1) % ITEMS.length }));
    },
    [slot.index]
  );

  const item = ITEMS[slot.index];

  return (
    <div className="nsui-toast-undo-fuse-scope flex w-full items-center justify-center rounded-xl border border-border bg-background px-6 py-8 text-foreground">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-(--nsui-toast-undo-fuse-muted)">
          ns-ui / toast-undo-fuse
        </p>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <header className="border-b border-border px-4 py-3">
            <span className="font-mono text-xs tracking-widest text-(--nsui-toast-undo-fuse-muted)">
              INBOX
            </span>
          </header>
          <ul className="divide-y divide-border">
            {ITEMS.map((it, i) => (
              <li
                key={it.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground">{it.title}</p>
                  <p className="truncate text-xs text-(--nsui-toast-undo-fuse-muted)">
                    {it.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => archive(i)}
                  className="shrink-0 cursor-pointer rounded-[6px] border border-border px-2.5 py-1 font-mono text-[11px] tracking-widest text-(--nsui-toast-undo-fuse-muted) transition-colors duration-150 hover:border-foreground/20 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-toast-undo-fuse-accent)"
                >
                  ARCHIVE
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3">
          <ShortFuse
            key={slot.key}
            message={`"${item.title}" archived`}
            duration={6000}
            onUndo={() => advance("undone")}
            onDismiss={() => advance("dismissed")}
          />
        </div>

        <p className="mt-3 truncate font-mono text-[11px] text-(--nsui-toast-undo-fuse-muted)">
          {log}
        </p>
      </div>
    </div>
  );
}
