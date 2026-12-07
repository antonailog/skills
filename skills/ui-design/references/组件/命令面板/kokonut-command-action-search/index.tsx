// 来源：https://kokonutui.com/docs/components/action-search-bar （kokonut-labs/kokonutui，action-search-bar 2.0），许可证 MIT
// 移植改动：组件本体 action-search-bar.tsx 照原文，只把 ⌘K 的 window 监听（+ IntersectionObserver / 悬停判断）换成挂在 Demo 框上的监听，焦点在框内才生效；
//   原作本身就是页面上的一条搜索栏（它就是触发器），所以没有另加「⌘K 搜索」按钮，搜索栏放在 520px 迷你页面的顶部，defaultOpen 默认展开、不抢焦点；
//   onSelect 用计时器模拟异步动作（行内转圈 → 对勾 → 400ms 后收起，原作逻辑），链接类条目（Documentation 等）不返回 Promise，直接对勾；框底显示「执行了 xxx」。
import { useRef, useState } from "react";
import ActionSearchBar, { type CommandItem } from "./action-search-bar";

const DELAY: Record<string, number> = { invite: 1400, "new-document": 900 };

export default function Demo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [ran, setRan] = useState<string | null>(null);

  const onSelect = (item: CommandItem, path: CommandItem[]) => {
    const label = [...path.map((p) => p.label.replace(/…$/, "")), item.label].join(" › ");
    if (item.href) {
      setRan(label);
      return;
    }
    return new Promise<void>((resolve) =>
      window.setTimeout(() => {
        setRan(label);
        resolve();
      }, DELAY[item.id] ?? 700),
    );
  };

  return (
    <div
      ref={frameRef}
      tabIndex={-1}
      className="relative h-[520px] w-full overflow-hidden rounded-xl border bg-zinc-50 outline-none dark:bg-zinc-900"
    >
      {/* 一块简单的页面背景 */}
      <div className="flex h-full flex-col">
        <div className="flex h-12 shrink-0 items-center gap-2 border-b bg-white px-4 text-sm font-medium dark:bg-zinc-950">
          <span className="size-5 rounded-md bg-zinc-900 dark:bg-zinc-100" />
          Acme
        </div>
        <div className="flex flex-1 flex-col gap-3 px-6 pt-24">
          <div className="h-4 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 grid grid-cols-3 gap-3">
            <div className="h-24 rounded-lg border bg-white dark:bg-zinc-950" />
            <div className="h-24 rounded-lg border bg-white dark:bg-zinc-950" />
            <div className="h-24 rounded-lg border bg-white dark:bg-zinc-950" />
          </div>
          <div className="h-3 w-3/5 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>

      <div className="absolute inset-x-0 top-[68px] flex justify-center px-4">
        <ActionSearchBar defaultOpen hotkeyScope={frameRef} onSelect={onSelect} />
      </div>

      {ran && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-neutral-900/90 px-3 py-1 text-xs whitespace-nowrap text-white shadow-md dark:bg-neutral-100/90 dark:text-neutral-900">
          执行了 {ran}
        </div>
      )}
    </div>
  );
}
