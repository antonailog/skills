// 来源：https://design.helpmarq.com/components/command-palette-rotary （ns-ui，nikolas-sapa/ns-ui，原始 https://design.helpmarq.com/r/command-palette-rotary.json） · 许可证：MIT
// 移植：component.tsx 原样保留（ns-ui 颜色类换成带 id 前缀的变量，加 onExecute / onDismiss 两个可选回调）；原作是页内嵌的面板，没有弹层外壳。
// Demo 按候选页命令面板的统一做法：520px 的框里放一块简单页面和「⌘K 搜索」按钮，面板默认打开，盖一层框内遮罩（不 portal、不锁页面滚动）；
// Enter 确认后在框底显示「执行了 xxx」并收起，Esc 没有可取消的东西时收起，点遮罩收起；框内按 ⌘K / Ctrl+K 重新打开并聚焦罗盘。
// 拖动、滚轮、方向键、左右按钮、点选、打字预览照原作；默认目的地与方位角照原作 DEFAULT_DESTINATIONS。
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { PeriscopeSweep } from "./component";
import "./nsui-command-rotary.css";

export default function Demo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  const [focusOnOpen, setFocusOnOpen] = useState(false);
  const [value, setValue] = useState("overview");
  const [ran, setRan] = useState<string | null>(null);

  const openByUser = () => {
    setFocusOnOpen(true);
    setOpen(true);
    if (open) frameRef.current?.querySelector<HTMLElement>("[role=listbox]")?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (open && focusOnOpen) {
      frameRef.current?.querySelector<HTMLElement>("[role=listbox]")?.focus({ preventScroll: true });
      setFocusOnOpen(false);
    }
  }, [open, focusOnOpen]);

  const close = () => {
    const hadFocus = frameRef.current?.querySelector("[role=listbox]")?.contains(document.activeElement);
    setOpen(false);
    if (hadFocus) frameRef.current?.querySelector<HTMLElement>("[data-trigger]")?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={frameRef}
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          openByUser();
        }
      }}
      className="nsui-command-rotary relative h-[520px] w-full overflow-hidden rounded-xl border border-border bg-background text-foreground outline-none"
    >
      {/* 简单的页面背景 */}
      <div className="flex h-12 items-center justify-between border-b border-border px-4">
        <span className="text-sm font-medium">Acme</span>
        <button
          type="button"
          data-trigger
          onClick={openByUser}
          className="inline-flex h-8 w-56 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">搜索</span>
          <kbd className="rounded border border-border bg-muted px-1.5 font-mono text-[10px]">⌘K</kbd>
        </button>
      </div>
      <div className="space-y-3 p-6">
        <div className="h-5 w-40 rounded bg-muted" />
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-lg border border-border bg-muted/40" />
          ))}
        </div>
        <div className="h-3 w-3/4 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>

      {open && (
        <>
          <div className="absolute inset-0 z-10 bg-background/70 backdrop-blur-sm" onClick={close} />
          <div className="absolute inset-x-0 top-16 z-20 mx-auto w-full max-w-[30rem] px-4">
            <PeriscopeSweep
              value={value}
              onValueChange={setValue}
              onExecute={(_, label) => {
                setRan(label);
                close();
              }}
              onDismiss={close}
            />
          </div>
        </>
      )}

      <p aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-30 text-center text-xs text-muted-foreground">
        {ran ? `执行了 ${ran}` : ""}
      </p>
    </div>
  );
}
