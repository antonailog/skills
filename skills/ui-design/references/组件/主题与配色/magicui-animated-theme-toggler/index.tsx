// 来源：https://magicui.design/docs/components/animated-theme-toggler（MIT，magicuidesign/magicui）
// 移植说明：保留原作 View Transition API 与 7 种 clip-path 几何扩散逻辑，将 ::view-transition-* 样式限定在 html[data-magicui-theme-vt="active"] 下避免与其他候选冲突，去掉非必要的 localStorage 写入，补充 7 形态切换与扩散原点选择。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  AnimatedThemeToggler,
  type TransitionVariant,
} from "./animated-theme-toggler";

const VARIANTS: readonly { key: TransitionVariant; label: string }[] = [
  { key: "circle", label: "圆形" },
  { key: "diamond", label: "菱形" },
  { key: "hexagon", label: "六边形" },
  { key: "star", label: "星形" },
  { key: "square", label: "正方形" },
  { key: "rectangle", label: "矩形" },
  { key: "triangle", label: "三角形" },
];

export default function MagicUIAnimatedThemeTogglerDemo() {
  const [variant, setVariant] = useState<TransitionVariant>("circle");
  const [fromCenter, setFromCenter] = useState(false);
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
        <AnimatedThemeToggler
          variant={variant}
          fromCenter={fromCenter}
          duration={500}
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-5"
        />

        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm font-medium">
            当前：{isDark ? "深色模式 (Dark)" : "浅色模式 (Light)"}
          </p>
          <p className="text-xs text-muted-foreground">
            点击按钮触发整页 View Transition {variant} 遮罩扩散
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/60 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setFromCenter(false)}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
              !fromCenter
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            按钮原点
          </button>
          <button
            type="button"
            onClick={() => setFromCenter(true)}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
              fromCenter
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            视口中心
          </button>
        </div>
      </div>
    </div>
  );
}
