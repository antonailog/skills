// bencho.dev 演示页右侧调参面板的简化版：Fill / Stroke 用分段按钮，数值用滑条（外观照原站：浅灰底、深一档的填充、数值在右）
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function KnobPanel({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[300px] space-y-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
      {children}
    </div>
  );
}

export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex h-[38px] items-center justify-between rounded-[10px] bg-neutral-100 pr-1.5 pl-3 text-[13px] dark:bg-neutral-800">
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <div className="flex gap-0.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={o === value}
            onClick={() => onChange(o)}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 leading-none",
              o === value
                ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Slider({
  label,
  min,
  max,
  value,
  onChange,
  unit = "",
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-[38px] items-center justify-between overflow-hidden rounded-[10px] bg-neutral-100 px-3 text-[13px] dark:bg-neutral-800">
      <span aria-hidden className="absolute inset-y-0 left-0 bg-neutral-200 dark:bg-neutral-700" style={{ width: `${pct}%` }}>
        <span className="absolute top-1/2 right-1.5 h-3.5 w-px -translate-y-1/2 bg-neutral-400" />
      </span>
      <span className="relative text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className="relative text-neutral-900 tabular-nums dark:text-white">
        {value}
        {unit}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </label>
  );
}

/** 页面深浅色（html.dark），Fill 默认跟着它 */
export function usePageDark() {
  const read = () => document.documentElement.classList.contains("dark");
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

export type Fill = "Light" | "Dark";
export type Stroke = "Off" | "On";

/** Fill 默认跟页面主题走，用户点过以后以点的为准 */
export function useFill() {
  const dark = usePageDark();
  const [picked, setPicked] = useState<Fill | null>(null);
  return [picked ?? (dark ? "Dark" : "Light"), setPicked] as const;
}
