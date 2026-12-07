// 来源：https://beui.dev/components/motion/theme-toggle（MIT，starc007/ui-components）
// 移植说明：去掉 next-themes 与站内 i18n 耦合，改为同步读写 html.dark 并以 MutationObserver 同步；将 View Transition CSS、keyframes 与 @property 移至独立 CSS 并加 beui-theme-toggle- 前缀防冲突；保留 ActionSwapIcon 弹簧微交互与四种切屏模式（blinds/circle/circle-blur/rectangle）及 6 种展开起点。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ThemeToggle,
  type RectStart,
  type ThemeVariant,
} from "./theme-toggle";

const VARIANTS: readonly { key: ThemeVariant; label: string }[] = [
  { key: "blinds", label: "百叶窗 (Slats)" },
  { key: "circle", label: "圆形扩散" },
  { key: "circle-blur", label: "圆形柔焦" },
  { key: "rectangle", label: "矩形展开" },
];

const STARTS: readonly { key: RectStart; label: string }[] = [
  { key: "bottom-up", label: "底部向上" },
  { key: "center", label: "中心" },
  { key: "top-left", label: "左上" },
  { key: "top-right", label: "右上" },
  { key: "bottom-left", label: "左下" },
  { key: "bottom-right", label: "右下" },
];

export default function BeUIThemeToggleDemo() {
  const [variant, setVariant] = useState<ThemeVariant>("blinds");
  const [start, setStart] = useState<RectStart>("bottom-up");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => mo.disconnect();
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex w-full flex-col items-center gap-4 rounded-xl border border-border bg-card px-6 py-8 text-card-foreground shadow-xs transition-colors">
        <ThemeToggle
          variant={variant}
          start={start}
          className="size-11 cursor-pointer rounded-full border border-border bg-background text-foreground shadow-xs transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          iconClassName="size-5"
        />

        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="text-sm font-medium">
            当前：{isDark ? "深色模式 (Dark)" : "浅色模式 (Light)"}
          </p>
          <p className="text-xs text-muted-foreground">
            {variant === "blinds"
              ? "点击触发 72px 百叶窗条带整页切屏 + 弹簧图标替换"
              : `点击触发 ${variant}（${STARTS.find((s) => s.key === start)?.label}）整页切屏`}
          </p>
        </div>

        {variant !== "blinds" && (
          <div className="flex flex-wrap justify-center gap-1">
            {STARTS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setStart(item.key)}
                className={`cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                  start === item.key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
