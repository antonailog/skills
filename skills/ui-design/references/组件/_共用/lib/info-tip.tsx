import { useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { cn } from "@/lib/utils";

/** Portal 浮层信息提示：桌面悬停即现、窄屏点击切换，不受卡片 overflow-hidden 裁切 */
export function InfoTip({
  label,
  children,
  align = "end",
  className,
}: {
  label: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | null>(null);

  const clear = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };
  const show = () => {
    clear();
    timer.current = window.setTimeout(() => setOpen(true), 90);
  };
  const hide = () => {
    clear();
    timer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onMouseEnter={show}
          onMouseLeave={hide}
          className={cn(
            "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-700 shadow-2xs transition-colors hover:border-neutral-500 hover:bg-neutral-50 hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-blue-600/30 dark:border-neutral-600 dark:bg-neutral-800/80 dark:text-neutral-200 dark:hover:border-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
            className,
          )}
        >
          <Info className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={8}
        collisionPadding={12}
        onMouseEnter={clear}
        onMouseLeave={hide}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-80 max-w-[calc(100vw-24px)] rounded-xl border-neutral-200 bg-popover p-3.5 text-xs leading-relaxed text-popover-foreground shadow-lg dark:border-neutral-700"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
